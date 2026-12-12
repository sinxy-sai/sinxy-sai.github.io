import { hash, type V } from "./airship";
import { material as m } from "./atlas";
import type { Blocks } from "./blocks";
import { sedan } from "./cars";
import { panel as p } from "./district";
import { junction, pedestrian, tree } from "./sidewalks";
import { bench, lantern, shelter, trough } from "./street-furniture";

const steel = 0x274257,
  ivory = 0xfff1cf,
  yellow = 0xffb026,
  blue = 0x1564a2;

// Low-floor city bus with a destination board, paired doors and a
// separate roof plant. The lane nearest the stop is a pull-in bay.
function bus(b: Blocks, x: number, z: number) {
  b.plane(x - 0.4, 19.12, z - 0.4, 17.83, 4.45, 0x182434, p.contact);
  b.box(x, 19.33, z, 14.57, 3.04, 2.96, ivory);
  b.box(x, 19.68, z, 14.65, 0.64, 3.06, blue);
  b.box(x, 22.37, z, 14.31, 0.26, 2.83, ivory);
  b.box(x - 0.85, 22.63, z, 8.01, 0.33, 2.42, 0x999993, 0, m.vents);
  for (const s of [-1, 1]) {
    const edge = z + s * 1.54;
    for (let i = 0; i < 9; i++) {
      const a = x - 7.14 + i * 1.58;
      const door = (i === 0 || i === 5) && s > 0;
      const bottom = door ? 19.41 : 20.51;
      b.wall(a, bottom, edge, 1.52, 0, 22.1 - bottom, steel);
      for (const d of [0, 0.72])
        b.wall(
          a + 0.061 + d,
          bottom + 0.07,
          edge + s * 0.026,
          0.67,
          0,
          21.95 - bottom,
          i % 3 ? 0x335365 : 0x9e7651,
          p.transom
        );
    }
    for (const a of [x - 4.75, x + 4.65]) {
      for (const [r, depth, col] of [
        [0.61, 0.05, 0x0f1921],
        [0.31, 0.09, 0x829191],
      ]) {
        const pt = (i: number): V => [
          a + r * Math.cos((i * Math.PI) / 6),
          19.69 + r * Math.sin((i * Math.PI) / 6),
          edge + depth * s,
        ];
        const mid: V = [a, 19.69, edge + depth * s];
        for (let i = 0; i < 12; i++) b.quad(pt(i), pt(i + 1), mid, mid, col);
      }
    }
    b.box(x - 7.39, 20, z + s * 0.97, 0.096, 0.27, 0.65, 0xffe99f, p.lamp);
    b.box(x + 7.34, 20, z + s * 1.16, 0.09, 0.41, 0.37, 0xff3212, p.lamp);
  }
  b.wall(x - 7.36, 20.52, z - 1.31, 0, 2.62, 1.31, 0x283f57, p.transom);
  b.wall(x - 7.39, 21.76, z - 1.29, 0, 2.58, 0.74, ivory, p.bus);
  b.wall(x - 3.15, 19.7, z - 1.594, 5.5, 0, 0.62, ivory, p.bus);
}

function newsstand(b: Blocks, x: number, z: number) {
  b.box(x, 19.56, z, 5.3, 3.66, 3.2, 0x0c4948);
  b.box(x, 23.17, z, 5.96, 0.38, 4.12, steel, 0, p.bronze, true);
  b.wall(x - 2.3, 20.39, z - 1.64, 4.6, 0, 2.48, 0xb88754, p.transom);
  b.box(x, 22.66, z - 1.92, 4.99, 0.12, 0.25, 0xffba51, p.lamp, p.lamp);
  b.box(x, 20.48, z - 1.83, 4.99, 0.19, 0.72, 0xba9560);
  for (let i = -5; i <= 5; i++) {
    b.wall(
      x + i * 0.42 - 0.19,
      20.57,
      z - 1.99,
      0.37,
      0,
      0.53,
      ivory,
      i % 3 ? m.poster : m.tower
    );
  }
  b.wall(x - 2.02, 23.33, z - 1.82, 4.04, 0, 1.37, ivory, m.books);
  b.wall(x - 2.71, 20, z - 1.34, 0, 2.68, 2.74, ivory, m.poster);
}

export function crosstown(b: Blocks) {
  // The flag-fronted shops face south. Recesses and projecting striped
  // awnings turn the corner before the view lines up with Park Avenue.
  b.box(121, 19.06, 460.5, 47, 0.5, 13.4, 0xb4a994, 0, p.paving);
  b.box(121, 19.11, 453.8, 47, 0.51, 0.35, ivory);
  for (let i = -2; i <= 2; i++) {
    const x = 121 + i * 8;
    b.bar([x, 27, 467.5], [x, 31.3, 460.9], 0.17, ivory, true);
    b.wall(x, 28.58, 460.9, 4.38, 0, 2.68, ivory, m.flag);
    b.box(x, 19.55, 467, 7.91, 5.63, 1.47, steel);
    for (let k = -2; k <= 2; k++) {
      const a = x + k * 1.53;
      b.wall(
        a - 0.68,
        19.84,
        466.2,
        1.36,
        0,
        2.68,
        k === 0 ? 0x465059 : 0xd99a55,
        p.transom
      );
      b.box(a, 22.33, 466.09, 1.18, 0.085, 0.16, 0xffc677, p.lamp, p.lamp);
      b.box(a, 20.43, 466.11, 1.36, 0.096, 0.16, steel);
    }
    b.wall(
      x - 3.9,
      23.2,
      466.14,
      7.8,
      0,
      2.22,
      ivory,
      [m.books, m.cafe, m.pizza, m.deli, m.pharmacy][i + 2]
    );
    for (let k = 0; k < 14; k++) {
      const a = x - 3.85 + k * 0.55;
      const color = k % 2 ? ivory : i < 0 ? 0x165c4c : 0xbd3119;
      b.quad(
        [a, 23.22, 466.07],
        [a + 0.55, 23.22, 466.07],
        [a + 0.55, 22.64, 464.3],
        [a, 22.64, 464.3],
        color
      );
      b.wall(a, 22.37, 464.3, 0.55, 0, 0.28, color);
    }
  }
  shelter(b, 111.4, 456.35, p.bus);
  bus(b, 110.8, 451);
  newsstand(b, 136, 458.6);
  for (const x of [102, 129, 142]) tree(b, x, 457.8, x);
  lantern(b, 104, 454.7);
  lantern(b, 132, 454.7);
  trough(b, 120, 458);
  trough(b, 128, 455);
  for (let i = 0; i < 34; i++)
    pedestrian(
      b,
      99 + hash(i + 31) * 43,
      460.61 + hash(i + 271) * 3.14,
      543 + i,
      false
    );
  for (let j = 0; j < 9; j++)
    pedestrian(
      b,
      107.6 + hash(j) * 7.3,
      454.49 + hash(91 + j) * 1.31,
      196 + j,
      false
    );

  // A second pedestrian island on the near side of the bus lane.
  b.box(122, 19.03, 434.5, 45, 0.53, 11, 0xafa08a, 0, p.paving);
  b.box(122, 19.1, 440, 45, 0.54, 0.29, ivory);
  for (let i = 0; i < 5; i++) {
    const x = 104 + 8.73 * i;
    tree(b, x, 432, 18 + i);
    bench(b, x, 437.4);
    if (i % 2 === 0) lantern(b, x + 2.8, 437);
    else trough(b, x + 3.27, 438);
    for (let j = 0; j < 3; j++)
      pedestrian(
        b,
        x + j * 1.6,
        434.3 + hash(i + j) * 1.88,
        117 + i * 7 + j,
        false
      );
  }
  junction(b, 85, 454, 1, m.west23);
  junction(b, 85, 430, 1, m.broadway);
  b.plane(121, 19.08, 446, 48, 0.21, yellow);
  for (let i = 0; i < 6; i++) {
    b.plane(101, 19.13, 441.6 + i * 2, 4.48, 1.11, ivory);
    b.plane(121 + i * 4.2, 19.09, 428, 2.12, 0.16, ivory);
  }
  for (let j = 0; j < 4; j++) sedan(b, 109 + j * 9.5, 443.8, 0, j, true);
  for (const [i, x] of [101, 110, 121, 132].entries())
    sedan(b, x, 447.8, -0.98, [0, 3, 5, 2][i], true);
  for (let j = 0; j < 5; j++) sedan(b, 107 + j * 8.7, 424, 0, j + 1, true);
  b.plane(122, 19.06, 420, 48, 0.28, yellow);
  for (let j = 0; j < 11; j++)
    b.plane(98, 19.11, 406.5 + 2 * j, 4.1, 1.13, ivory);
}
