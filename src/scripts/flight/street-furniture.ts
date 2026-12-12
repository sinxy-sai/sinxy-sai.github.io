import type { Blocks } from "./blocks";
import { panel as p } from "./district";
import { crown, lime, oak } from "./trees";

const iron = 0x244143,
  gold = 0xd6a765,
  lamp = 0xffce82;

// Paired lanterns and fluted bases occur at the transit stops and on
// the two parapets of the Park Avenue viaduct.
export function lantern(b: Blocks, x: number, z: number, base = 19.56) {
  b.box(x, base, z, 0.67, 0.42, 0.67, iron);
  b.box(x, base + 0.42, z, 0.42, 1.05, 0.41, iron);
  b.bar([x, base + 1, z], [x, base + 5.33, z], 0.21, iron, true);
  for (const h of [1.39, 4.25, 5.28])
    b.box(x, base + h, z, 0.39, 0.13, 0.39, gold);
  for (const s of [-1, 1]) {
    const a = x + s * 0.9;
    b.bar([x, base + 4.27, z], [a, base + 4.98, z], 0.113, iron, true);
    b.bar([x, base + 4.98, z], [a, base + 4.98, z], 0.16, iron, true);
    b.box(a, base + 4.98, z, 0.55, 0.15, 0.55, iron);
    b.box(a, base + 5.13, z, 0.52, 0.71, 0.52, lamp, p.lamp, p.lamp);
    b.box(a, base + 5.84, z, 0.68, 0.14, 0.67, iron);
    b.box(a, base + 5.98, z, 0.3, 0.19, 0.3, gold);
  }
}

export function bench(b: Blocks, x: number, z: number) {
  for (const side of [-1, 1]) {
    b.box(x + 1.05 * side, 19.55, z, 0.1, 0.76, 0.59, iron);
    b.bar(
      [x + 1.05 * side, 19.98, z + 0.2],
      [x + 1.05 * side, 20.57, z + 0.39],
      0.09,
      iron
    );
  }
  for (let j = 0; j < 3; j++) {
    b.box(x, 20.01, z - 0.21 + 0.196 * j, 2.51, 0.092, 0.17, 0xc4844d);
    b.box(
      x,
      20.22 + j * 0.146,
      z + 0.265 + 0.044 * j,
      2.51,
      0.12,
      0.11,
      0xa56938
    );
  }
}

export function trough(b: Blocks, x: number, z: number) {
  b.box(x, 19.56, z, 4.4, 0.67, 1.86, iron);
  b.box(x, 20.21, z, 4.58, 0.17, 1.97, gold, p.bronze);
  for (let k = -2; k <= 2; k++) {
    crown(
      b,
      [x + k * 0.81, 20.71, z],
      0.82,
      0.67,
      k % 2 ? lime : oak,
      x + z + k
    );
    for (let i = -1; i <= 1; i++)
      b.box(
        x + k * 0.81 + i * 0.24,
        21.08,
        z - 0.41,
        0.16,
        0.17,
        0.18,
        i ? 0xf1ad38 : 0xe44c2a
      );
  }
}

export function shelter(b: Blocks, x: number, z: number, sign: number) {
  b.box(x, 22.93, z, 8.6, 0.29, 3.47, iron, 0, p.bronze, true);
  b.box(x, 22.76, z - 1.64, 8.37, 0.14, 0.17, lamp, p.lamp, p.lamp);
  for (const i of [-1, 0, 1]) {
    const a = x + 3.97 * i;
    b.box(a, 19.55, z + 1.26, 0.16, 3.39, 0.19, iron);
    b.bar([a, 22.39, z + 1.26], [a, 22.99, z - 1.38], 0.16, iron, true);
    if (i < 1) b.wall(a, 19.76, z + 1.33, 3.96, 0, 3.05, 0xdfe9ff, p.glass);
    if (i !== 0) bench(b, x + 1.92 * i, z + 0.49);
  }
  b.box(x + 3.88, 19.56, z, 0.22, 3.31, 2.45, iron);
  b.wall(x + 3.73, 20, z - 1, 0, 2.02, 2.43, 0xffffff, sign);
  b.box(x - 3.93, 19.56, z - 1.33, 0.17, 4.86, 0.22, iron);
  b.wall(x - 4.86, 23.49, z - 1.51, 1.87, 0, 1.77, 0xffffff, sign);
}
