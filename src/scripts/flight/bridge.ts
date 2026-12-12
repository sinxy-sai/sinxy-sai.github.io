import { type V } from "./airship";
import { material as m } from "./atlas";
import type { Blocks } from "./blocks";
import { panel as p } from "./district";

export const riverLevel = -6;

const steel = 0x35434b,
  iron = 0x1d2932,
  sand = 0xffedcd;
export function eastRiver(b: Blocks) {
  b.plane(0, riverLevel, 50, 1700, 470, 0xffffff, m.river, 30, 18);
  b.box(0, 15, 109, 57, 4, 340, 0x454e57, 0, p.asphalt, true);
  for (const x of [-13, 13])
    b.plane(x, 19.04, 109, 24, 340, 0x414e59, p.avenue);
  for (const x of [-27, 0, 27]) {
    b.box(x, 19, 109, 1.1, 1, 340, steel);
    for (let i = 0; i < 3; i++)
      b.box(x, 20 + i * 0.64, 109, 0.3, 0.22, 340, iron);
    for (let z = -5; z < 278; z += 5) {
      b.wall(x - 0.1, 19, z, 0.2, 0, 2.5, steel);
      if (z % 20 === 0) {
        b.bar([x, 19, z], [x, 25, z], 0.25, iron);
        b.box(x, 25, z, 0.58, 0.73, 0.58, 0xffc376, p.lamp);
        b.box(x, 25.73, z, 0.71, 0.13, 0.71, steel);
      }
    }
    for (let i = -1; i < 25; i++) {
      const z = i * 12;
      b.bar([x, 11, z], [x, 17, z + 6], 0.62, iron);
      b.bar([x, 11, z + 12], [x, 17, z + 6], 0.62, iron);
    }
    b.box(x, 10, 109, 1, 1.2, 340, iron);
  }
  for (const z of [108, 235]) {
    b.bar([0, 84, z], [0, 98.4, z], 0.28, 0xb89a74, true);
    b.box(0, 98.4, z, 0.47, 0.52, 0.47, 0xfec16a);
    b.wall(0, 92.3, z, 10.5, 0, 5.65, 0xfff6e5, m.flag);
    // The two pointed portals are open all the way through the masonry.
    b.box(0, -6, z, 65, 13, 17, sand, m.granite);
    b.box(0, 6, z, 63, 3, 15, 0x655549);
    for (const x of [-27, 0, 27]) {
      b.box(x, 8, z, 7, 69, 11, sand, m.granite);
      b.box(x, 9, z, 8, 22, 12, sand, m.granite);
      b.box(x, 31, z, 8.3, 1.3, 12.4, 0xada18d);
      b.box(x, 76, z, 8, 6, 12, sand, m.granite);
      b.box(x, 82, z, 8.7, 1.1, 13, 0xa4846b);
      b.box(x, 82.9, z, 6, 1, 9, 0x574738);
      b.box(x, 83.8, z, 2, 1.25, 5, iron);
      for (const side of [-1, 1]) {
        b.box(x + side * 2.8, 32, z, 1.2, 44, 12, 0xe1c6a3, m.granite);
        b.wall(x + side * 2.8 - 0.09, 21, z - 6.12, 0.18, 0, 51, 0xff9f47);
        b.box(x + side * 4, 29, z, 1.35, 2, 13, 0x745f4d, 0, 0, true);
      }
      b.wall(x - 0.4, 81.6, z - 6.1, 0.8, 0, 0.56, 0xff5813);
    }
    b.box(0, 71.6, z, 60, 7, 10.6, sand, m.granite);
    b.box(0, 78, z, 62, 1.6, 11.7, 0xaf9377);
    b.box(0, 76, z, 61, 0.9, 11.4, 0x433a33);
    for (const x of [-13.5, 13.5]) {
      for (const side of [-1, 1]) {
        const boundary = (n: number): V => [
          x + side * 10 * Math.cos(n * 1.57) ** 1.03,
          52 + 20 * (0.46 * Math.sin(n * 1.57) + 0.54 * n),
          z - 5.5,
        ];
        for (let i = 0; i < 12; i++) {
          const a = boundary(i / 12),
            c = boundary((i + 1) / 12);
          b.quad(
            [a[0], 72, z - 5.35],
            [c[0], 72, z - 5.35],
            c,
            a,
            sand,
            m.granite,
            0.095,
            0.7
          );
          b.quad(a, c, [c[0], c[1], z + 5.5], [a[0], a[1], z + 5.5], 0x302c2e);
          b.bar(a, c, 1.75, 0xbea384, true);
          b.bar(
            [a[0], a[1] - 0.56, z - 5.77],
            [c[0], c[1] - 0.56, z - 5.77],
            0.14,
            0xffb65c
          );
        }
      }
    }
  }
  // Suspension cables, vertical hangers and fans of diagonal stays.
  for (const x of [-27, 0, 27]) {
    const high = (z: number) => {
      const q = (z - 108) / 127;
      return 34 + 50 * (2 * q - 1) ** 2;
    };
    const cable = (z: number): V => [
      x,
      z < 108
        ? 20 + 64 * (z / 108) ** 2
        : z > 235
          ? 21.8 + 62.2 * ((276 - z) / 41) ** 1.16
          : high(z),
      z,
    ];
    for (let z = 0; z < 276; z += 3) {
      const a = cable(z),
        c = cable(z + 3);
      b.bar(a, c, 0.8, iron, true);
      b.bar(
        [a[0] + 0.22, a[1] + 0.28, a[2]],
        [c[0] + 0.22, c[1] + 0.28, c[2]],
        0.14,
        0xc07f53
      );
      b.bar(a, [x, 19, z], 0.105, steel);
    }
    for (const z of [108, 235])
      for (const side of [-1, 1])
        for (let i = 1; i <= 9; i++) {
          if (z === 235 && side === 1 && i > 6) continue;
          b.bar([x, 82, z], [x, 20, z + side * (i * 5 + 10)], 0.14, iron);
        }
  }
}
