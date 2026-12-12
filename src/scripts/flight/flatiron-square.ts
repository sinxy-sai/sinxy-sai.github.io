import { hash, type V } from "./airship";
import { material as m } from "./atlas";
import type { Blocks } from "./blocks";
import { sedan } from "./cars";
import { panel as p } from "./district";
import { pedestrian, tree } from "./sidewalks";

import { crown, lime, maple } from "./trees";

const iron = 0x1a3335,
  trim = 0xd2a75a,
  ivory = 0xe9dac3,
  white = 0xfff1c8;
const paving = 19.56;

// A slim cast-iron clock, facing the approach from Fifth Avenue.
function streetClock(b: Blocks, x: number, z: number) {
  b.box(x, paving, z, 1.27, 0.62, 1.27, iron);
  b.box(x, 20.18, z, 0.74, 1.2, 0.74, iron);
  b.bar([x, 21, z], [x, 25.88, z], 0.42, iron, true);
  for (const y of [20.33, 21.18, 24.59, 24.97, 25.28])
    b.box(x, y, z, 0.73, 0.1, 0.73, trim);
  for (const side of [-1, 1]) {
    b.bar([x, 24.83, z], [x + side * 0.86, 25.82, z], 0.1, iron, true);
    const face = z + side * 0.28;
    b.wall(
      x - side * 1.29,
      25.11,
      face - side * 0.045,
      side * 2.58,
      0,
      2.58,
      white,
      m.clock
    );
    const pt = (n: number): V => [
      x + Math.cos((n * Math.PI) / 18) * 1.29,
      26.4 + Math.sin((n * Math.PI) / 18) * 1.29,
      face,
    ];
    for (let j = 0; j < 36; j++) {
      const a = pt(j),
        c = pt(j + 1);
      b.bar(a, c, 0.112, trim);
      if (side === 1)
        b.quad(a, c, [c[0], c[1], z - 0.28], [a[0], a[1], z - 0.28], iron);
    }
  }
  b.box(x, 27.72, z, 0.24, 0.39, 0.24, trim);
}

function cafe(b: Blocks, x: number, z: number, index: number) {
  const tone = index % 3 === 0 ? 0x17b3a6 : 0xff5c17;
  for (const s of [-1, 1]) {
    b.box(x + s * 0.94, paving, z, 0.12, 0.52, 0.42, iron);
    b.box(x + s * 0.94, 20.09, z, 0.62, 0.09, 0.62, tone);
    b.box(x + s * 1.22, 20.16, z, 0.08, 0.53, 0.62, tone);
  }
  b.box(x, 20.36, z, 1.41, 0.11, 1.12, ivory);
  b.bar([x, paving, z], [x, 22.95, z], 0.096, iron, true);
  const rim = (n: number): V => [
    x + 2.05 * Math.cos((n * Math.PI) / 5),
    22.63,
    z + 2.05 * Math.sin((n * Math.PI) / 5),
  ];
  const top: V = [x, 23.46, z];
  for (let i = 0; i < 10; i++) {
    const a = rim(i),
      c = rim(i + 1);
    b.quad(
      a,
      c,
      top,
      top,
      i % 2 ? tone : index % 3 === 0 ? 0x148178 : 0xdc380d
    );
    b.quad(a, c, [c[0], 22.43, c[2]], [a[0], 22.43, a[2]], tone);
    b.bar([x, 22.1, z], a, 0.043, iron);
  }
}

function planter(b: Blocks, x: number, z: number, i: number) {
  b.box(x, paving, z, 2.78, 0.74, 1.66, 0x414a52);
  b.box(x, 20.3, z, 2.89, 0.13, 1.74, 0xd1a577);
  for (let j = -1; j <= 1; j++) {
    const px = x + j * 0.84;
    crown(
      b,
      [px, 20.94, z + j * 0.17],
      0.79,
      0.61 + hash(i + j) * 0.42,
      (i + j) % 4 ? lime : maple,
      i + j
    );
  }
}

// The diagonal curb leaves the intersection, traffic and the flight lane
// open. Furnish the wider end, closest to the curved prow.
export function flatironSquare(b: Blocks) {
  const corners: V[] = [
    [24, paving, 429],
    [56, paving, 429],
    [70, paving, 451],
    [24, paving, 453],
  ];
  b.quad(
    corners[0],
    corners[1],
    corners[2],
    corners[3],
    0xe1c6a1,
    m.granite,
    4,
    2
  );
  for (let i = 0; i < 4; i++) {
    const a = corners[i],
      c = corners[(i + 1) % 4];
    b.quad(a, c, [c[0], 19, c[2]], [a[0], 19, a[2]], ivory);
    b.bar(
      [a[0], paving + 0.08, a[2]],
      [c[0], paving + 0.08, c[2]],
      0.16,
      white,
      true
    );
  }
  for (let j = 0; j <= 12; j++) {
    const x = 25 + j * 2.5;
    b.box(x, paving, 429.6, 0.22, 1.04, 0.22, iron);
    b.box(x, 20.36, 429.6, 0.235, 0.1, 0.235, trim, p.lamp);
  }
  for (let j = 0; j < 8; j++) planter(b, 27 + j * 4, 432, j);
  for (const [i, [x, z]] of [
    [31, 438],
    [36, 438],
    [48, 436],
    [54, 437],
    [38, 446],
    [48, 445],
    [56, 445],
    [62, 447],
  ].entries())
    cafe(b, x, z, i);
  streetClock(b, 26, 442);
  for (const x of [32, 44, 60]) {
    planter(b, x, 450, x);
    tree(b, x, 450, x + 11);
    b.box(x, 20, 448, 3.43, 0.21, 0.64, 0xb36f32);
    for (const s of [-1, 1])
      b.box(x + s * 1.42, paving, 448, 0.21, 0.44, 0.5, iron);
  }
  for (let i = 0; i < 37; i++) {
    const lane = i % 3;
    pedestrian(
      b,
      27 + hash(i + 515) * 30,
      [434.5, 441.9, 448.9][lane] + hash(i + 11) * 1.36,
      300 + i,
      false
    );
  }
  // North-west corner and the taxi lane across 23rd Street.
  b.box(-10, 19, 430, 22, 0.56, 53, 0xb9ab99, 0, m.granite);
  for (let i = 0; i < 5; i++) {
    const z = 408 + i * 10;
    tree(b, -1, z, i + 15);
    pedestrian(b, -2, z + 3.2, 371 + i, false);
    b.box(-5, paving, z, 2.7, 3.16, 4.45, iron, m.steel);
    b.wall(
      -3.59,
      20.11,
      z + 1.89,
      0,
      -3.78,
      2.05,
      white,
      i % 2 ? m.books : m.poster
    );
    b.box(-5, 22.74, z, 3.35, 0.35, 5.03, 0x41706b);
  }
  // Leave a gap between the two groups as avenue traffic crosses 23rd.
  for (let i = 0; i < 14; i++) {
    const x = -238 + i * 11 - (i < 11 ? 44 : 0);
    sedan(b, x, 416.2, 21.5, i % 5, true);
  }
  for (let i = 0; i < 5; i++) sedan(b, 31 + i * 9, 424, 0, i % 4, true);
  for (let i = 0; i < 10; i++)
    b.plane(26, 19.21, 406.6 + i * 2.11, 4.24, 1.18, white);
  b.plane(51, 19.19, 420, 47, 0.33, 0xf8b039);
}
