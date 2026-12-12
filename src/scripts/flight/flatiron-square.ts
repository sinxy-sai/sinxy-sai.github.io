import { hash, type V } from "./airship";
import { material as m } from "./atlas";
import type { Blocks } from "./blocks";
import { bench, lantern } from "./street-furniture";
import { panel as p } from "./district";
import { pedestrian, tree } from "./sidewalks";
import { foodCart } from "./corner";
import { arrow, drain } from "./cross-street";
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
  b.plane(x - 0.51, 19.63, z - 0.92, 5.52, 5.58, 0x474131, p.contact);
  for (const s of [-1, 1]) {
    b.box(x + s * 0.94, paving, z, 0.12, 0.52, 0.42, iron);
    b.box(x + s * 0.94, 20.09, z, 0.62, 0.09, 0.62, tone);
    b.box(x + s * 1.22, 20.16, z, 0.08, 0.53, 0.62, tone);
  }
  b.box(x, 20.36, z, 1.41, 0.11, 1.12, ivory);
  for (const s of [-1, 1]) {
    b.box(
      x + 0.44 * s,
      20.47,
      z + 0.19 * s,
      0.14,
      0.21,
      0.14,
      s < 0 ? 0xf6dfa7 : 0xad381d
    );
    b.box(x + 0.44 * s, 20.68, z + 0.19 * s, 0.16, 0.034, 0.16, ivory);
  }
  b.bar([x, paving, z], [x, 23.54, z], 0.096, iron, true);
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

// Carry the building sidewalk all the way to the street corners. The
// triangular inlay lies east of the diagonal facade, inside both curbs.
function terrace(b: Blocks) {
  const curb: V[] = [
    [23.6, paving, 455.9],
    [25.9, paving, 453.8],
    [71.6, paving, 453.8],
    [74.2, paving, 456.4],
    [74.2, paving, 521.5],
    [23.6, paving, 521.5],
  ];
  for (let i = 0; i < curb.length; i++) {
    const a = curb[i],
      c = curb[(i + 1) % curb.length];
    const center: V = [49, paving, 484];
    b.quad(a, c, center, center, 0xc4ae93, p.paving);
    b.quad(a, c, [c[0], 19, c[2]], [a[0], 19, a[2]], 0x938e80);
    b.bar(a, c, 0.21, ivory, true);
  }
  const tip: V = [71.35, 19.59, 513.7],
    inner: V = [37, 19.59, 456.65],
    outer: V = [71.35, 19.59, 456.65];
  b.quad(inner, outer, tip, tip, 0xdfb989, p.paving);
  for (const [a, c] of [
    [inner, outer],
    [outer, tip],
    [tip, inner],
  ])
    b.bar(a, c, 0.23, ivory, true);
  for (let j = 0; j < 16; j++) {
    const x = 29 + j * 2.75;
    if (j === 2 || j === 9 || j === 10) continue;
    b.box(x, paving, 454.46, 0.19, 0.95, 0.19, iron);
    b.box(x, 20.31, 454.46, 0.22, 0.085, 0.22, trim, p.lamp);
  }
  for (const [i, [x, z]] of [
    [42.3, 461.7],
    [47.4, 462.35],
    [57.4, 461.35],
    [63.5, 461.35],
    [48.4, 470.6],
    [53.7, 471.5],
    [64.6, 469.45],
    [54.6, 480],
    [60, 480.75],
    [65.6, 479.5],
    [64.8, 490],
  ].entries())
    cafe(b, x, z, i);
  streetClock(b, 25.42, 455.12);
  for (const [i, x] of [38.6, 43.1, 47.6, 57.4, 61.9, 66.4].entries())
    planter(b, x, 457.19, i);
  for (const [i, z] of [460, 474, 488, 502].entries()) {
    tree(b, 71, z, i + 12);
    if (i < 3) {
      planter(b, 69.5, z + 4.2, i + 17);
      bench(b, 69.5, z + 3.04);
      lantern(b, 71.25, z + 8.55);
    }
  }
  for (const x of [31.6, 50.2, 66.5]) lantern(b, x, 455.3);
  // Keep the walking groups on the paths between the cafe tables.
  for (let i = 0; i < 33; i++) {
    const lane = i % 3;
    const start = 40 + lane * 6;
    pedestrian(
      b,
      start + hash(i + 515) * (67 - start),
      [465, 475, 484][lane] + hash(i + 44) * 1.72,
      300 + i,
      false,
      19.6
    );
  }
  for (let i = 0; i < 15; i++)
    pedestrian(b, 29 + i * 2.46, 455.45 + hash(i + 31) * 0.7, 355 + i, false);
}

export function flatironSquare(b: Blocks) {
  terrace(b);
  // The cross street separates this corner from the station forecourt.
  b.box(-22.5, 19, 405.4, 47, 0.56, 14.5, 0xb9ab99, 0, p.paving);
  // Both eastbound lanes stop at the same line, outside the PATH crossing.
  b.plane(-22.5, 19.058, 416.82, 47, 8.33, 0x495361, p.asphalt);
  for (const z of [412.91, 420.74])
    b.plane(-24.8, 19.091, z, 42.4, 0.13, ivory, p.freestone);
  for (let i = 0; i < 6; i++)
    b.plane(-6.15 - i * 7.16, 19.093, 416.09, 3.73, 0.17, ivory);
  for (const z of [414.42, 418.5]) arrow(b, -12.76, z, 1);
  b.plane(-3.78, 19.103, 416.81, 0.41, 7.89, white);
  for (let i = 0; i < 6; i++)
    b.plane(-1.05, 19.116, 413.42 + 1.35 * i, 3.7, 0.74, white, p.freestone);
  for (const s of [-1, 1]) {
    const z = s > 0 ? 421 : 412.65;
    b.box(-22.5, 19.1, z, 47, 0.52, 0.19, 0xd6c5ad, p.freestone);
    b.plane(-1.06, 19.595, z + s * 0.61, 3.24, 0.83, 0xfbb130, p.freestone);
    for (let i = 0; i < 11; i++)
      b.plane(-2.51 + i * 0.29, 19.61, z + s * 0.61, 0.067, 0.74, 0xba7221);
    drain(b, -5.38, z - s * 0.46);
    for (const x of [-3.31, 0.72]) {
      b.box(x, paving, z + 0.61 * s, 0.26, 0.92, 0.26, iron, p.bronze);
      b.box(x, 20.29, z + 0.61 * s, 0.27, 0.095, 0.27, 0xffac35, p.lamp);
    }
  }
  b.box(0.94, 19.07, 405.08, 0.23, 0.54, 14.83, 0xd3c5b0, p.freestone);
  foodCart(b, -2.63, 407.37);
  lantern(b, 0.29, 403.61);
  bench(b, -4.38, 401.28);
  // Cast-iron hydrant and contrasting bonnet at the kerb.
  b.box(0.11, 19.56, 409.64, 0.51, 0.16, 0.53, 0x1d2630);
  b.bar([0.11, 19.68, 409.64], [0.11, 20.73, 409.64], 0.49, 0xb92218, true);
  b.bar([-0.34, 20.19, 409.64], [0.56, 20.19, 409.64], 0.34, 0xee3925, true);
  b.box(0.11, 20.61, 409.64, 0.49, 0.098, 0.47, 0xffc566, p.bronze);
  b.box(0.11, 20.73, 409.64, 0.27, 0.155, 0.27, 0xe5371d);
  for (const [i, [x, z]] of [
    [-2, 410.86],
    [-0.9, 411.28],
    [-0.14, 410.68],
    [-4.29, 404.33],
    [-0.63, 402.04],
    [-1.34, 402.56],
    [-1.97, 422.6],
    [-0.95, 423.81],
  ].entries())
    pedestrian(b, x, z, 100 + i, false);
  for (let i = 0; i < 4; i++) {
    const x = -10 - i * 10;
    tree(b, x, 409, i + 15);
    pedestrian(b, x + 2.5, 407, 371 + i, false);
  }
}
