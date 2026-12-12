import { hash, type V } from "./airship";
import { material as m } from "./atlas";
import { panel } from "./district";
import type { Blocks } from "./blocks";

const iron = 0x243038,
  stone = 0xc2b9a7,
  ochre = 0xffa51c,
  white = 0xfdf8ea;

function junction(
  b: Blocks,
  x: number,
  z: number,
  side: number,
  street: number
) {
  const edge = x + side * 10.6;
  const end = edge - 5.9 * side;
  b.bar([edge, 19, z], [edge, 28, z], 0.24, 0x809192, true);
  b.bar([edge, 27.6, z], [end, 27.6, z], 0.23, 0x7d8986);
  b.bar([edge, 26.2, z], [end, 27.6, z], 0.13, 0x626c70);
  b.box(end, 25.38, z, 1.04, 2.25, 0.71, ochre);
  b.wall(end - 0.4, 25.52, z - 0.39, 0.8, 0, 1.96, iron);
  for (let j = 0; j < 3; j++) {
    b.wall(
      end - 0.21,
      25.65 + j * 0.64,
      z - 0.44,
      0.42,
      0,
      0.44,
      j === 0 ? 0x3dffb2 : 0x463932
    );
    b.box(end, 26.1 + j * 0.64, z - 0.54, 0.74, 0.074, 0.39, ochre);
  }
  b.wall(edge - 2.24, 24.58, z - 0.18, 4.48, 0, 1.1, white, street);
  b.wall(edge - 1.69, 23.5, z - 0.18, 3.38, 0, 0.98, white, m.oneWay);
  b.box(edge, 21, z, 0.92, 1.41, 0.87, ochre);
  b.wall(edge - 0.38, 21.08, z - 0.46, 0.76, 0, 1, iron);
  b.wall(edge - 0.16, 21.37, z - 0.5, 0.3, 0, 0.46, 0xff511d);
}

function escape(b: Blocks, x: number, z: number, s: number) {
  const front = x + s * 1.85;
  for (let j = 0; j < 5; j++) {
    const y = 27.8 + 4.4 * j;
    b.box(x + s, y, z, 2.1, 0.19, 9.61, iron, 0, 0, true);
    b.bar([front, y + 1.44, z - 4.85], [front, y + 1.44, z + 4.85], 0.13, iron);
    for (let i = -8; i <= 8; i++)
      b.bar(
        [front, y, z + i * 0.6],
        [front, y + 1.44, z + i * 0.6],
        0.069,
        iron
      );
    for (const d of [-1, 1]) {
      b.bar([x, y - 1.6, z + d * 4], [front, y, z + d * 4], 0.14, iron);
      b.bar(
        [x, y + 1.45, z + d * 4.8],
        [front, y + 1.45, z + d * 4.8],
        0.113,
        iron
      );
    }
    if (j === 4) continue;
    const dir = j % 2 === 0 ? 1 : -1;
    for (const x1 of [x + s * 0.27, x + s * 1.47])
      b.bar([x1, y, z - 2.53 * dir], [x1, y + 4.4, z + 2.53 * dir], 0.22, iron);
    for (let k = 1; k < 11; k++) {
      b.plane(
        x + s * 0.88,
        y + k * 0.4,
        z + (k - 5.5) * 0.46 * dir,
        1.3,
        0.43,
        0x383c3f
      );
    }
  }
}
function tree(b: Blocks, x: number, z: number, n: number) {
  const h = 6.3 + hash(n) * 2.3;
  const hue = n % 7 === 0 ? panel.maple : n % 2 ? panel.oak : panel.lime;
  b.box(x, 19.56, z, 1.48, 0.12, 1.96, 0x22312f, 0, m.vents);
  b.box(x, 19.57, z, 0.27, 3.4, 0.26, 0x695343);
  for (const a of [0, 1.047, 2.094]) {
    const u = Math.cos(a) * h * 0.36,
      v = Math.sin(a) * h * 0.36;
    b.wall(x - u, 19.68, z - v, 2 * u, 2 * v, h, 0xfbf8c9, hue);
  }
}

export function pedestrian(
  b: Blocks,
  x: number,
  z: number,
  seed: number,
  walking = true
) {
  const coat = [0x304956, 0x9f632f, 0x59343c, 0x243240, 0x7d816c, 0x242531][
    seed % 6
  ];
  const h = 1.56 + 0.39 * hash(seed);
  const ground = 19.57;
  const sign = seed % 2 === 0 ? 1 : -1;
  b.velocity = walking && seed % 3 === 0 ? 0.71 * sign : 0;
  b.plane(x - 0.14, ground + 0.012, z - 0.26, 0.57, 1.12, 0x403c38);
  const shoulders: V = [x, ground + h - 0.38, z];
  for (const side of [-1, 1]) {
    b.bar(
      [x + 0.072 * side, ground + h * 0.46, z],
      [x + 0.11 * side, ground, z + 0.16 * side],
      0.15,
      iron
    );
    b.bar(
      [x + 0.18 * side, shoulders[1], z],
      [x + 0.23 * side, shoulders[1] - 0.58, z - 0.18 * side],
      0.14,
      coat
    );
  }
  b.bar([x, ground + h * 0.42, z], shoulders, 0.49, coat, true);
  b.bar(
    [x, ground + h - 0.26, z],
    [x, ground + h, z],
    0.26,
    seed % 3 === 0 ? 0x67402c : 0xc38c64,
    true
  );
  b.bar([x, ground + h - 0.092, z], [x, ground + h + 0.053, z], 0.31, iron);
  b.velocity = 0;
}

export function sidewalks(b: Blocks) {
  for (const [x, z] of [
    [13, 308],
    [13, 372],
    [85, 490],
    [85, 549],
  ]) {
    for (const s of [-1, 1]) {
      if (x === 85 && z === 490 && s < 0) continue;
      const face = x + 15.19 * s;
      b.box(x + 13 * s, 19.1, z, 4.9, 0.46, 48, 0x897c70, 0, m.roof);
      b.box(x + 10.65 * s, 19.1, z, 0.24, 0.46, 48, stone);
      for (let i = -2; i <= 2; i++) {
        const a = z + i * 9.2;
        const kind = [m.pizza, 0, m.deli, m.books, 0, m.pharmacy, m.cafe, 0][
          (i + 3 + s + z) % 8
        ];
        b.wall(face, 19.52, a + s * 4.4, 0, -s * 8.8, 3.52, 0x233039);
        for (let k = -2; k <= 2; k++) {
          const pane = a + 1.69 * k;
          b.wall(
            face - s * 0.08,
            19.86,
            pane - 0.76,
            0,
            1.52,
            2.76,
            k === 0 ? 0x46443a : 0xb08056
          );
          b.wall(
            face - s * 0.1,
            20.39,
            pane - 0.68,
            0,
            1.35,
            1.72,
            k % 2 ? 0x49443e : 0x796b55
          );
          const glass = face - 0.144 * s;
          b.wall(glass, 20, pane - 0.038, 0, 0.076, 2.52, iron);
          b.wall(glass, 22.1, pane - 0.76, 0, 1.52, 0.056, iron);
          b.wall(
            glass,
            22.36,
            pane - 0.53,
            0,
            1.06,
            0.085,
            0xffad52,
            panel.lamp
          );
          if (!k) b.wall(glass, 20.53, pane + 0.35, 0, 0.063, 0.64, stone);
          else
            for (let j = 0; j < 3; j++) {
              const h = 0.32 + 0.61 * hash(i * 43 + j * 26 + k + z);
              b.wall(
                glass,
                20.2,
                pane - 0.64 + j * 0.47,
                0,
                0.37,
                h,
                [0x283540, 0x5b3825, 0xc07e48][j]
              );
            }
        }
        b.box(face - 0.46 * s, 22.88, a, 1.44, 0.32, 8.87, iron);
        if (!kind) {
          b.wall(
            face - 0.31 * s,
            23.2,
            a + s * 4.42,
            0,
            -s * 8.84,
            2.28,
            0x6b6562,
            m.vents,
            1,
            0.48
          );
          b.wall(
            face - 1.21 * s,
            22.92,
            a + s * 4.11,
            0,
            -s * 8.22,
            0.14,
            0xffcc71
          );
          continue;
        }
        b.wall(
          face - 1.22 * s,
          22.87,
          a + s * 4.4,
          0,
          -s * 8.8,
          2.22,
          white,
          kind
        );
      }
      for (let j = 0; j < 10; j++) {
        const n = z + s + 31 * j;
        pedestrian(
          b,
          x + s * (11.17 + hash(n) * 2),
          z - 14 + hash(n + 25) * 28,
          n
        );
      }
      for (const d of [-1, 1]) {
        if (z === 372 && d > 0 && s === 1) continue;
        tree(b, x + 12.1 * s, z + 15.4 * d, z + d);
        b.box(x + 11.45 * s, 19.53, z + 12.6 * d, 0.7, 1.3, 0.73, 0x40534d);
      }
    }
  }
  escape(b, -2.45, 382, 1);
  escape(b, 28.43, 322, -1);
  escape(b, 100.4, 479, -1);
  escape(b, 69.59, 541, 1);
  junction(b, 13, 308, 1, m.broadway);
  junction(b, 13, 384, -1, m.west23);
  junction(b, 13, 446, 1, m.broadway);
  junction(b, 85, 475, 1, m.park);
  junction(b, 85, 526, -1, m.east42);
  junction(b, 85, 572, 1, m.park);
  // Recessed subway stair, globe lamps and green railings against the curb.
  b.plane(25.82, 19.64, 390, 2.84, 8, 0x121719);
  for (const edge of [24.5, 27.2]) {
    b.bar([edge, 20.95, 386], [edge, 20.95, 394], 0.16, 0x154637);
    for (let i = 0; i <= 24; i++)
      b.bar(
        [edge, 19.5, 386 + i / 3],
        [edge, 21, 386 + i / 3],
        0.075,
        0x1d4a3e
      );
    b.box(edge, 19.6, 386, 0.2, 4.18, 0.22, iron);
    b.box(edge, 23.8, 386, 0.64, 0.45, 0.65, 0xf3ffe4);
    b.box(edge, 24.25, 386, 0.58, 0.23, 0.58, 0x15ec94);
  }
  b.wall(24.09, 21.45, 385.81, 3.42, 0, 1.84, white, m.subway);
  b.wall(24.34, 20.58, 392.83, 0, -6.78, 2.72, white, m.subway);
  for (let i = -2; i <= 2; i++) {
    const a = 121 + i * 8;
    b.bar([a, 27, 467.5], [a, 31.3, 460.9], 0.17, stone);
    b.wall(a, 28.58, 460.9, 4.38, 0, 2.68, white, m.flag);
    b.wall(
      a - 3.9,
      22.7,
      466.38,
      7.8,
      0,
      2.66,
      white,
      [m.books, m.cafe, m.pizza, m.deli, m.pharmacy][i + 2]
    );
  }
  for (const x of [38, 82])
    for (let i = 0; i < 13; i++)
      b.plane(x, 19.12, 415 + i * 2.7, 5, 1.42, stone);
  for (let z = 403; z < 459; z += 7) b.plane(61, 19.13, z, 34, 0.23, 0xedbb6a);
}
