import { hash, type V } from "./airship";
import { material as m } from "./atlas";
import type { Blocks } from "./blocks";
import { panel as p } from "./district";
import { drum } from "./downtown";
import { pedestrian, tree } from "./sidewalks";

const steel = 0x839aa4,
  white = 0xf9feff,
  ivory = 0xdfd7be,
  edge = 0x93d9eb;
const ground = 19.56,
  cx = 101,
  cz = 889;

// Two extruded outlines suspended independently of the glass. Trace the
// bite and the leaf with cubic arcs, including the edge visible from above.
function emblem(b: Blocks) {
  const front = cz - 8.95;
  type Pair = [number, number];
  function shape(centre: Pair, start: Pair, curves: number[][]) {
    const vertex = ([x, y]: Pair, z: number): V => [
      cx + x * 3.84,
      31.62 + y * 3.84,
      front + z,
    ];
    let prev = start;
    for (const [ax, ay, bx, by, x, y] of curves) {
      const [px, py] = prev;
      for (let i = 1; i <= 10; i++) {
        const u = i / 10,
          s = 1 - u;
        const cubic = (p: number, a: number, c: number, q: number) =>
          p * s ** 3 + 3 * a * s * s * u + 3 * c * s * u * u + q * u ** 3;
        const next: Pair = [cubic(px, ax, bx, x), cubic(py, ay, by, y)];
        for (const depth of [0, 0.43]) {
          const mid = vertex(centre, depth);
          b.quad(
            vertex(prev, depth),
            vertex(next, depth),
            mid,
            mid,
            white,
            p.lamp
          );
        }
        b.quad(
          vertex(prev, 0),
          vertex(next, 0),
          vertex(next, 0.43),
          vertex(prev, 0.43),
          0xc7eaf5
        );
        prev = next;
      }
    }
  }
  shape(
    [-0.19, 0],
    [0, 0.56],
    [
      [-0.21, 0.56, -0.38, 0.82, -0.72, 0.56],
      [-1.14, 0.24, -0.93, -0.54, -0.57, -0.91],
      [-0.38, -1.1, -0.24, -0.86, 0, -0.86],
      [0.24, -0.86, 0.37, -1.09, 0.58, -0.88],
      [0.72, -0.73, 0.83, -0.52, 0.88, -0.37],
      [0.5, -0.2, 0.48, 0.22, 0.82, 0.44],
      [0.51, 0.85, 0.19, 0.56, 0, 0.56],
    ]
  );
  shape(
    [0.24, 0.92],
    [-0.013, 0.674],
    [
      [0.19, 0.666, 0.476, 0.895, 0.456, 1.198],
      [0.191, 1.166, -0.033, 0.919, -0.013, 0.674],
    ]
  );
  for (const x of [cx - 1.32, cx + 1.32])
    b.bar([x, 33.9, front + 0.21], [x, 39.58, front + 0.21], 0.042, steel);
}

function pavilion(b: Blocks) {
  const roof = ground + 20;
  b.plane(cx, roof, cz, 20, 20, 0x56718d, p.glass);
  for (const s of [-1, 1]) {
    const x = cx + 10 * s,
      z = cz + 10 * s;
    b.wall(cx - 10, ground, z, 20, 0, 20, 0xabedff, p.glass);
    b.wall(x, ground, cz - 10, 0, 20, 20, 0xabedff, p.glass);
    b.bar([x, roof, cz - 10], [x, roof, cz + 10], 0.22, edge, true);
    b.bar([cx - 10, roof, z], [cx + 10, roof, z], 0.22, edge, true);
    b.box(x, ground, cz, 0.22, 0.43, 20.22, steel);
    b.box(cx, ground, z, 19.86, 0.42, 0.22, steel);
    for (const d of [-1, 1]) {
      b.bar([x, ground, cz + 10 * d], [x, roof, cz + 10 * d], 0.18, edge, true);
      const u = cx + 5 * d,
        v = cz + 5 * d;
      b.bar([u, ground, z], [u, roof, z], 0.087, edge, true);
      b.bar([x, ground, v], [x, roof, v], 0.087, edge, true);
      b.bar([u, roof - 0.15, z], [u, roof - 0.15, cz], 0.13, edge);
      b.bar([x, roof - 0.29, v], [cx, roof - 0.29, v], 0.13, edge);
      for (const h of [ground + 0.77, roof - 0.48]) {
        b.box(u, h, z, 0.28, 0.24, 0.27, white);
        b.box(x, h, v, 0.28, 0.24, 0.27, white);
      }
    }
  }
  // Entrance portals, stainless elevator and stair wrapping its shaft.
  for (let i = -1; i <= 1; i++) {
    const x = cx + i * 3.32;
    b.box(x, ground, cz - 10.22, 0.145, 5.21, 0.31, white);
    if (i)
      b.box(cx + i * 0.28, ground + 1.11, cz - 10.42, 0.127, 1.92, 0.19, steel);
  }
  b.box(cx, ground + 5.2, cz - 10.18, 7, 0.19, 1.03, white);
  drum(b, cx, cz + 2, ground, 25.33, 2.13, 2.13, 0xd8eef4, 32);
  drum(b, cx, cz + 2, 25.34, 25.57, 2.23, 2.23, white, 32);
  const pt = (i: number, r: number, h: number): V => {
    const a = i * 0.185;
    return [
      cx + r * Math.cos(a),
      ground + 0.15 + i * 0.163 + h,
      cz + 2 + r * Math.sin(a),
    ];
  };
  for (let i = 0; i < 33; i++) {
    const a = pt(i, 2.28, 0),
      c = pt(i, 5.33, 0);
    b.quad(a, c, pt(i + 1, 5.33, -0.163), pt(i + 1, 2.28, -0.163), 0xc7e0df);
    b.bar(a, c, 0.152, 0xffc583, true);
    b.bar(pt(i, 5.29, 1.11), pt(i + 1, 5.29, 1.11), 0.108, white);
    if (i % 2 === 0) b.bar(c, pt(i, 5.29, 1.11), 0.066, steel);
  }
  for (const s of [-1, 1])
    for (const j of [-1, 0, 1]) {
      const x = cx + s * 7.29,
        z = cz + j * 5;
      b.box(x, ground, z, 2.18, 1.11, 3.86, 0xe2a467);
      b.box(x, ground + 1.12, z, 2.25, 0.16, 3.94, 0xffbe79, p.lamp);
      for (let k = -1; k <= 1; k++)
        b.box(x, ground + 1.31, z + k, 0.15, 0.67, 0.66, 0xbcd7e3);
    }
  emblem(b);
}

export function fifthAvenue(b: Blocks) {
  // A raised stone apron connects Broadway to the park's south edge.
  b.box(104, 19.14, 886, 46, 0.42, 57, 0xc3c9c9, 0, m.granite);
  for (let j = 0; j < 3; j++)
    b.box(cx, 19.17 + j * 0.11, 856.6 + j * 0.34, 18, 0.12, 0.36, 0xe7ebdf);
  for (const s of [-1, 1]) {
    const x = cx + s * 15.92;
    for (let i = 0; i < 9; i++) {
      const z = 864 + i * 5.56;
      drum(b, x, z, ground + 0.012, ground + 0.23, 1.51, 1.39, steel, 12);
      drum(b, x, z, ground + 0.23, ground + 0.59, 1.4, 0.49, 0x80c5eb, 12);
      b.plane(x, ground + 0.61, z, 0.65, 0.65, 0xbef9ff, p.lamp);
    }
    for (const z of [865, 877, 889, 901, 911]) {
      const a = x + s * 2.44;
      tree(b, a, z, z + s);
      b.box(a, ground, z, 2.23, 0.69, 4.2, 0x777d7d);
      b.box(a, ground + 0.69, z, 2.28, 0.12, 4.29, 0xe7c798);
    }
    const pool = cx + 10 * s;
    b.box(pool, ground, 868, 5, 0.48, 12, ivory);
    b.plane(pool, ground + 0.5, 868, 4.6, 11.61, 0x64cec8, m.river);
    for (let j = 0; j < 7; j++) {
      const z = 863.5 + j * 1.51;
      b.bar(
        [pool, 20.05, z],
        [pool, 20.45 + hash(j + 61) * 1.19, z],
        0.13,
        0xd7ffff
      );
      b.plane(pool, 20.09, z, 0.91, 0.91, 0xb7f8ff, p.lamp);
    }
    for (let j = 0; j < 8; j++) {
      const a = cx + s * (1.5 + j * 1.54);
      b.box(a, ground, 859, 0.21, 0.77, 0.21, steel);
      b.box(a, ground + 0.67, 859, 0.23, 0.08, 0.23, white, p.lamp);
    }
  }
  for (let i = 0; i < 45; i++) {
    const side = i % 2 ? 1 : -1;
    const x =
      cx + side * (i % 3 ? hash(i + 77) * 6.35 : 11.6 + hash(i + 24) * 2.1);
    pedestrian(b, x, 861 + hash(i + 239) * (i % 3 ? 17 : 44), i + 51, false);
  }
  pavilion(b);
}
