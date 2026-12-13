import { test } from "node:test";
import assert from "node:assert/strict";
import { passage } from "../src/scripts/flight/passage.ts";
import { catchTime, eyeStart, streetRate } from "../src/scripts/flight/cuts.ts";
import { pondCrops, ponds, rippleLimit } from "../src/scripts/flight/ponds.ts";
import { ranges } from "../src/scripts/flight/sectors.ts";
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
    radius: 1,
  }));
  assert.deepEqual([...ranges(bins, lens, 132)], [{ first: 1, count: 1 }]);
  assert.deepEqual([...ranges(bins, lens)], [{ first: 1, count: 2 }]);
  assert.deepEqual(
    [...ranges(bins, { ...lens, waterline: undefined })],
    [{ first: 0, count: 3 }]
  );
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
  for (let i = 0; i < 2; i++) {
    assert.ok(queue.ready());
    queue.begin();
    queue.end();
  }
  assert.equal(queue.ready(), false);
  issued[0].done = true;
  assert.ok(queue.ready());
  queue.begin();
  queue.end();
  assert.equal(issued[2], issued[0]);
  assert.equal(queue.ready(), false);
  queue.dispose();
  assert.deepEqual(deleted, issued.slice(0, 2));
});
