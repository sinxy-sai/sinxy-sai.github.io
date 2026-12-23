import { test } from "node:test";
import assert from "node:assert/strict";
import { passage } from "../src/scripts/flight/passage.ts";
import { catchTime, eyeStart, streetRate } from "../src/scripts/flight/cuts.ts";
import {
  pondCrops,
  ponds,
  rippleLimit,
  riverCrops,
} from "../src/scripts/flight/ponds.ts";
import { bounds, frustum, ranges } from "../src/scripts/flight/sectors.ts";
import { frameQueue } from "../src/scripts/flight/gl.ts";

test("city light takes over from the river and matches the iris on a seek", () => {
  const view = t => passage(t, 1.6, true, false, 0, 0);
  assert.equal(view(0).city, 0);
  for (let i = 0; i <= 324; i++) {
    const { river, city } = view(i * 0.1 * streetRate);
    assert.ok(Math.abs(river + city - 1) < 1e-9);
  }
  for (const second of [eyeStart, 25, 8.5, 15, 20, 30, 23])
    assert.equal(view(second * streetRate).city, 1);
  assert.equal(view(catchTime).city, 0);
  const mid = view((eyeStart * streetRate + catchTime) / 2);
  assert.ok(Math.abs(mid.city - 0.5) < 1e-9);
});

test("cropped mirrors cover water and ripples during the whole bank", () => {
  for (const aspect of [0.5, 1, 1.6]) {
    for (let tick = 244; tick <= 310; tick += 2) {
      for (const yaw of [-5, 0, 5]) {
        const view = passage(
          tick * 0.1 * streetRate,
          aspect,
          yaw !== 0,
          false,
          yaw,
          0
        );
        const crops = pondCrops(view);
        for (const { left, top, right, bottom } of crops) {
          assert.ok(left >= 0 && left < right && right <= 1);
          assert.ok(top >= 0 && top < bottom && bottom <= 1);
        }
        for (const { rows } of ponds) {
          for (const [a, b] of rows) {
            for (const point of [a, b, [(a[0] + b[0]) / 2, a[1], a[2]]]) {
              const [x, y, z] = view.project(point);
              if (z < 1 || x < 0 || y < 0 || x > 1 || y > 1) continue;
              assert.ok(
                crops.some(
                  r =>
                    r.left <= Math.max(0, x - rippleLimit) &&
                    r.right >= Math.min(1, x + rippleLimit) &&
                    r.top <= Math.max(0, y - rippleLimit) &&
                    r.bottom >= Math.min(1, y + rippleLimit)
                ),
                "water clipped at " + tick / 10 + " s"
              );
            }
          }
        }
      }
    }
  }
  const view = passage(25 * streetRate, 692 / 699, false, true, 0, 0);
  const area = pondCrops(view).reduce(
    (sum, r) => sum + (r.right - r.left) * (r.bottom - r.top),
    0
  );
  assert.ok(area > 0 && area < 0.2);
});

test("a mirror skips foreground bins below the water and distant leaf detail", () => {
  const lens = {
    position: [0, -10, 0],
    forward: [0, 0, 1],
    right: [1, 0, 0],
    up: [0, 1, 0],
    x: 0.5,
    y: 0.5,
    aspect: 1,
    focal: 1,
    t: 20,
    waterline: 0,
  };
  const bins = [5, 40, 160].map((z, first) => ({
    first,
    count: 1,
    center: [0, z === 5 ? -10 : 1, z],
    half: [1, 1, 1],
  }));
  assert.deepEqual(
    [...ranges(bins, frustum(lens), 132)],
    [{ first: 1, count: 1 }]
  );
  assert.deepEqual([...ranges(bins, frustum(lens))], [{ first: 1, count: 2 }]);
  assert.deepEqual(
    [...ranges(bins, frustum({ ...lens, waterline: undefined }))],
    [{ first: 0, count: 3 }]
  );
});

test("river crops keep displaced samples on both banks and in the pools", () => {
  const river = [
    [-850, -6, 285],
    [850, -6, 285],
    [850, -6, -185],
    [-850, -6, -185],
  ];
  const pool = [
    [108.7, 20.06, 873.805],
    [113.3, 20.06, 873.805],
    [113.3, 20.06, 862.195],
    [108.7, 20.06, 862.195],
  ];
  const water = [river, pool];
  const samples = [...pool];
  for (let z = -15; z <= 285; z += 10)
    for (let x = -850; x <= 850; x += 25) samples.push([x, -6, z]);
  for (const aspect of [0.48, 1, 1.76, 2.4]) {
    for (const yaw of [-4, 0, 4]) {
      for (let i = 0; i <= 31; i++) {
        const view = passage(
          i / 5,
          aspect,
          yaw !== 0,
          aspect < 1,
          yaw,
          -yaw * 0.5
        );
        const crops = riverCrops(view, water);
        const dx = Math.abs(view.right[1]),
          dy = Math.abs(view.up[1]);
        const mx = 2 * view.focal * (dx * 0.733 * 0.079 + dy * 0.5 * 0.013);
        const my =
          2 * view.focal * aspect * (dy * 0.733 * 0.079 + dx * 0.5 * 0.013);
        for (const p of samples) {
          const [x, y, z] = view.project(p);
          if (z < 1 || x < 0 || x > 1 || y < 0 || y > 1) continue;
          assert.ok(
            crops.some(
              r =>
                r.left <= Math.max(0, x - mx) &&
                r.right >= Math.min(1, x + mx) &&
                r.top <= Math.max(0, y - my) &&
                r.bottom >= Math.min(1, y + my)
            ),
            "missing reflected sample at " + i / 5 + "s"
          );
        }
      }
    }
  }
  const [crop] = riverCrops(passage(0, 1.76, false, false, 0, 0), [river]);
  assert.ok(crop.top > 0.3);
});

test("box culling separates tall towers from the edge and retains moving traffic", () => {
  const view = {
    position: [0, 0, 0],
    forward: [0, 0, 1],
    right: [1, 0, 0],
    up: [0, 1, 0],
    focal: 1,
    aspect: 1,
    x: 0.65,
    y: 0.5,
    t: 0,
  };
  const visible = frustum(view);
  assert.equal(visible({ center: [45, 50, 100], half: [2, 100, 2] }), false);
  assert.equal(visible({ center: [-65, 50, 100], half: [2, 100, 2] }), true);
  const car = {
    corners: [
      [50, 1, 100],
      [52, 1, 100],
      [52, 0, 100],
      [50, 0, 100],
    ],
    velocity: 0,
    across: true,
  };
  assert.equal(visible(bounds([car])), false);
  assert.equal(visible(bounds([{ ...car, velocity: -1 }])), true);
});

test("playback polls only the oldest GPU query and can run without the extension", () => {
  assert.equal(frameQueue({ getExtension: () => null }), undefined);
  const issued = [],
    deleted = [];
  const ext = {
    TIME_ELAPSED_EXT: 1,
    QUERY_RESULT_AVAILABLE_EXT: 2,
    createQueryEXT: () => ({ done: false }),
    beginQueryEXT(target, query) {
      assert.equal(target, 1);
      query.done = false;
      issued.push(query);
    },
    endQueryEXT(target) {
      assert.equal(target, 1);
    },
    getQueryObjectEXT(query, key) {
      assert.equal(key, 2);
      return query.done;
    },
    deleteQueryEXT(query) {
      deleted.push(query);
    },
  };
  const queue = frameQueue({ getExtension: () => ext });
  for (let i = 0; i < 3; i++) {
    assert.ok(queue.ready());
    queue.begin();
    queue.end();
  }
  assert.equal(queue.ready(), false);
  issued[0].done = true;
  assert.ok(queue.ready());
  queue.begin();
  queue.end();
  assert.equal(issued[3], issued[0]);
  assert.equal(queue.ready(), false);
  queue.dispose();
  assert.deepEqual(deleted, issued.slice(0, 3));
});
