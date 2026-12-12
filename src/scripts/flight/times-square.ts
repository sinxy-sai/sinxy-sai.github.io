import { hash, type V } from "./airship";
import type { Blocks } from "./blocks";
import { material as m } from "./atlas";
import { panel as p } from "./district";
import { pedestrian } from "./sidewalks";
import { sedan } from "./cars";
import { fifthAvenue } from "./fifth-avenue";
import { bleachers, broadway } from "./broadway";
import { paramount, telephoneBuilding } from "./broadway-towers";
import { citicorp, knickerbocker, rockefeller } from "./skyline";
import { timesBuilding } from "./glass-towers";
import { sign as art } from "./retail";
import { lantern } from "./street-furniture";
import { foodCart } from "./corner";

const steel = 0x1d2634,
  trim = 0x6c7680,
  white = 0xfff5dd,
  red = 0xf62415;
type XZ = [number, number];

// Continuous UV distance around a bent marquee, including the ticker.
function sign(
  b: Blocks,
  points: XZ[],
  y: number,
  h: number,
  id: number,
  repeats = 1
) {
  let run = 0;
  const lengths = points
    .slice(1)
    .map(([x, z], i) => Math.hypot(x - points[i][0], z - points[i][1]));
  const total = lengths.reduce((a, c) => a + c, 0);
  for (const [i, d] of lengths.entries()) {
    const [x, z] = points[i],
      [x2, z2] = points[i + 1];
    b.wall(
      x,
      y,
      z,
      x2 - x,
      z2 - z,
      h,
      white,
      id,
      (d / total) * repeats,
      1,
      (run / total) * repeats
    );
    const nx = ((z2 - z) / d) * 0.29,
      nz = ((x - x2) / d) * 0.29;
    // Individual metal modules and the lattice catwalk under the LEDs.
    // Offset along each segment's own normal, including the curved wall.
    const point = (t: number, high: number, front: number): V => [
      x + (x2 - x) * t + nx * front,
      high,
      z + (z2 - z) * t + nz * front,
    ];
    b.quad(
      point(0, y + h, -1.6),
      point(1, y + h, -1.6),
      point(1, y, -1.6),
      point(0, y, -1.6),
      steel,
      p.bronze
    );
    b.quad(
      point(0, y + h, 0),
      point(1, y + h, 0),
      point(1, y + h, -1.6),
      point(0, y + h, -1.6),
      trim,
      p.bronze
    );
    if (h >= 9 && d > 5) {
      const n = Math.ceil(d / 2.26);
      for (let j = 0; j < n; j++) {
        const a = j / n,
          c = (j + 1) / n;
        b.bar(point(a, y - 0.58, 0.74), point(c, y + 0.18, 0.74), 0.125, trim);
        b.bar(point(a, y + 0.18, 0.74), point(c, y - 0.58, 0.74), 0.14, steel);
        if (j % 3 === 0) {
          b.bar(
            point(a, y + h, -1.8),
            point(a, y + h + 0.68, 2),
            0.14,
            trim,
            true
          );
          b.bar(
            point(a, y + h + 0.68, 2),
            point(c, y + h + 0.68, 2),
            0.42,
            steel,
            true
          );
          b.bar(point(a, y - 0.66, 1.43), point(a, y + 0.16, 1.43), 0.12, trim);
        }
      }
      b.bar(
        point(0, y - 0.58, 0.74),
        point(1, y - 0.58, 0.74),
        0.23,
        steel,
        true
      );
      b.bar(point(0, y - 0.44, 0.95), point(1, y - 0.44, 0.95), 0.071, white);
    }
    for (const level of [y, y + h]) {
      b.bar([x, level, z], [x2, level, z2], 0.52, steel, true);
      b.bar(
        [x + nx, level + 0.08, z + nz],
        [x2 + nx, level + 0.08, z2 + nz],
        0.081,
        0xffd489
      );
    }
    run += d;
  }
  for (const [x, z] of [points[0], points.at(-1)!])
    b.bar([x, y, z], [x, y + h, z], 0.54, steel, true);
}

function ball(b: Blocks, x: number, z: number) {
  // A faceted light sphere on the mast above the narrow end of Broadway.
  b.bar([x, 98, z], [x, 124, z], 0.46, trim, true);
  for (const s of [-1, 1]) {
    b.bar([x + 5.12 * s, 104, z], [x + s * 0.26, 112, z], 0.43, steel, true);
    b.bar([x + 7.48 * s, 104, z], [x + s * 0.21, 109, z], 0.24, trim, true);
  }
  for (const y of [106, 108.47, 122.1])
    b.box(x, y, z, y > 110 ? 0.76 : 4.1, 0.34, 0.72, 0xff5624, p.lamp, p.lamp);
  const point = (i: number, j: number): V => {
    const lat = (j / 8 - 0.5) * Math.PI,
      a = ((i + j * 0.5) * Math.PI) / 8;
    return [
      x + 4.4 * Math.sin(a) * Math.cos(lat),
      116 + 4.4 * Math.sin(lat),
      z + 4.4 * Math.cos(a) * Math.cos(lat),
    ];
  };
  for (let j = 0; j < 8; j++)
    for (let i = 0; i < 16; i++) {
      const a = point(i, j),
        c = point(i + 1, j),
        d = point(i + 1, j + 1),
        e = point(i, j + 1);
      const colors = [0xffefa1, 0x4cc6ec, 0x246cbd, 0xffdb86, 0xd5f7ff];
      b.quad(a, c, e, e, colors[(i + 2 * j) % 5], p.lamp);
      b.quad(e, c, d, d, colors[(i * 3 + j) % 5], p.lamp);
      b.bar(c, e, 0.112, 0x807488);
      if (j > 0) b.bar(a, c, 0.095, trim);
      if ((i + 2 * j) % 4 === 0)
        b.box(a[0], a[1], a[2], 0.32, 0.32, 0.32, white, p.lamp, p.lamp);
    }
}
// On the return flight the rear of One Times Square fills the gap
// between the hotel and the Times Building. The sign sits in front of
// a glazed lobby, flanked by a lift and a braced service stair.
function skywalk(b: Blocks, x: number, z: number) {
  const nickel = 0x9aa9ad,
    light = 0xffb45b;
  b.box(x, 19, z + 0.43, 18.96, 80.95, 1.1, 0x213c4d, p.bronze, m.roof);
  for (let j = 0; j < 14; j++) {
    const y = 19.5 + j * 5.74;
    if (y > 50 && y < 76) continue;
    b.box(x, y, z + 1.14, 19.11, 0.49, 0.57, nickel, p.bronze);
    for (let i = -3; i <= 3; i++) {
      const a = x + i * 2.33;
      b.wall(
        a + 1.08,
        y + 0.56,
        z + 1.1,
        -2.16,
        0,
        4.98,
        hash(i + j * 11) > 0.64 ? 0xf4a467 : 0x53859a,
        p.transom
      );
      b.box(a + 1.12, y, z + 1.2, 0.14, 5.7, 0.31, steel);
    }
    if (j % 3 === 1)
      b.box(x, y + 0.54, z + 1.41, 15.8, 0.17, 0.24, light, p.lamp);
  }
  // A continuous wrap around the bevels keeps the display readable
  // from the park as well as from Broadway.
  b.box(x, 50.55, z + 1.66, 17.67, 26.28, 2.22, steel, p.bronze);
  sign(
    b,
    [
      [10.45 + x, z + 1.21],
      [x + 8.86, z + 3.1],
      [x - 8.86, z + 3.1],
      [x - 10.45, z + 1.21],
    ],
    51,
    25.46,
    p.ny
  );
  sign(
    b,
    [
      [x + 9.47, z + 1.93],
      [x - 9.47, z + 1.93],
    ],
    46.21,
    3.31,
    p.ticker
  );
  b.box(x, 27, z + 2.55, 19, 1, 4.36, steel, p.bronze, m.roof, true);
  b.box(x, 27.04, z + 4.76, 18.7, 0.26, 0.14, light, p.lamp);
  for (const s of [-1, 1]) {
    const a = x + s * 10.59;
    b.box(a, 19, z - 1.2, 3.41, 61.12, 5.27, 0x1f4763, p.towerGlass, m.roof);
    for (const dx of [-1.73, 1.73]) {
      b.box(a + dx, 19, z + 1.61, 0.38, 61, 0.54, nickel, p.whiteSteel);
      b.box(
        a + dx,
        20,
        z + 1.92,
        0.15,
        59,
        0.18,
        s === 1 ? 0x4fb2d2 : light,
        p.lamp
      );
    }
    for (let j = 0; j < 10; j++) {
      const y = 19.49 + j * 6;
      b.box(a, y, z + 1.64, 3.52, 0.36, 0.48, trim);
      if (s < 0)
        b.bar(
          [a - 1.59, y, z + 1.61],
          [a + 1.59, y + 5.91, z + 1.61],
          0.35,
          nickel,
          true
        );
    }
    if (s > 0) {
      b.box(a, 62, z + 1.89, 2.94, 4.56, 0.48, 0xffb95f, p.transom);
      for (const y of [61.66, 66.53])
        b.box(a, y, z + 1.96, 3.31, 0.44, 0.61, nickel, p.whiteSteel);
    }
    for (const offset of [-7, -16, -25]) {
      b.box(x + s * 10.6, 78.7, z + offset, 0.83, 2.12, 9.1, steel, p.bronze);
      b.bar(
        [x + s * 10, 74.42, z + offset],
        [x + s * 13, 81, z + offset],
        0.65,
        nickel,
        true
      );
    }
    b.box(
      x + 11.56 * s,
      80.75,
      z - 15.48,
      3.52,
      0.78,
      35.8,
      steel,
      p.bronze,
      m.roof,
      true
    );
    b.box(
      x + 13.25 * s,
      81.57,
      z - 15.48,
      0.16,
      2.21,
      35.8,
      0x577b86,
      p.skylight
    );
    b.box(x + 13.25 * s, 83.8, z - 15.48, 0.17, 0.21, 35.8, nickel);
    b.bar(
      [x + 10 * s, 75.42, z + 2.06],
      [x + 12.38 * s, 80.8, z + 6.18],
      0.74,
      nickel,
      true
    );
  }
  // The cantilever is lit underneath. Its parapet has transparent infill.
  b.box(x, 80.75, z + 4.43, 26.63, 0.78, 6.07, steel, p.bronze, m.roof, true);
  b.box(x, 80.88, z + 7.54, 26.36, 0.38, 0.16, light, p.lamp);
  b.wall(x + 13.3, 81.53, z + 7.42, -26.6, 0, 2.38, white, p.glass);
  b.box(x, 83.93, z + 7.42, 26.83, 0.19, 0.24, nickel, p.whiteSteel);
  for (let i = -5; i <= 5; i++) {
    const a = x + i * 2.63;
    b.box(a, 81.53, z + 7.43, 0.16, 2.4, 0.16, nickel);
    b.bar([a, 77.48, z + 1.13], [a, 80.75, z + 7.31], 0.31, trim, true);
    if (i % 3 !== 0)
      pedestrian(b, a + 0.38, z + 5.4 + hash(i), 919 + i, false, 81.53);
  }
  b.box(x, 99.64, z - 2.88, 20.5, 1.12, 8.31, nickel, p.bronze, m.roof, true);
}

function oneTimesSquare(b: Blocks) {
  const x = 69,
    z = 868;
  b.box(x, 19, z + 19, 19, 81, 37, 0x657386, m.steel, m.roof);
  for (const s of [-1, 1]) {
    const a = x + s * 9.62;
    b.box(a, 19, z + 15, 1, 80, 30, 0x355268, p.towerGlass);
    for (let k = 0; k < 10; k++) {
      const y = 19.5 + k * 8;
      b.box(a + s * 0.49, y, z + 15, 0.46, 0.83, 30.26, trim, p.bronze);
      for (const dz of [10, 22]) {
        b.bar(
          [a + s * 0.63, y, z + dz - 5.85],
          [a + s * 0.63, y + 7.95, z + dz + 5.85],
          0.42,
          trim,
          true
        );
        b.bar(
          [a + s * 0.95, y + 7.95, z + dz - 5.85],
          [a + s * 0.95, y, z + dz + 5.85],
          0.42,
          steel,
          true
        );
      }
    }
    for (let i = 0; i < 13; i++) {
      const h = 20 + i * 6;
      b.bar([a, h, z], [a, h + 6, z + 5], 0.36, steel, true);
      b.bar([a, h + 6, z], [a, h, z + 5], 0.36, steel, true);
    }
    b.box(a, 100, z + 3, 0.55, 4.5, 0.55, trim);
  }
  for (const [y, w, h, id] of [
    [20, 21, 7, p.subway],
    [27.6, 24, 3, p.ticker],
    [31, 23, 19, p.ny],
    [51, 22, 23, p.square],
    [74.6, 21, 4, p.ticker],
    [79, 19, 17, art.skyline],
    [96.6, 19, 5, p.steps],
  ]) {
    sign(
      b,
      [
        [x - w / 2, z - 0.55],
        [x + w / 2, z - 0.55],
      ],
      y,
      h,
      id
    );
  }
  const east: XZ[] = [
    [79.65, 871],
    [79.65, 900],
  ];
  sign(b, east, 26, 22, p.theater);
  sign(b, east, 48.5, 3.2, p.ticker);
  sign(b, east, 52.2, 23, p.spectrum);
  skywalk(b, x, z + 37.5);
  for (let i = -3; i <= 3; i++)
    b.box(x + i * 2.5, 101, z + 2, 0.32, 5, 0.32, steel);
  b.box(x, 105, z + 2, 17, 1, 5, steel);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 9; j++) {
      const y = 30 + j * 8;
      const end = x + s * (j >= 6 ? 10.8 : 12.16);
      b.bar([end, y, z + 2], [end, y + 8, z + 2], 0.52, trim, true);
      b.bar([end, y, z + 2], [end + s * 1.71, y + 4, z + 2], 0.36, steel, true);
      b.bar(
        [end + s * 1.71, y + 4, z + 2],
        [end, y + 8, z + 2],
        0.36,
        trim,
        true
      );
      b.box(
        end,
        y + 0.27,
        z + 1.38,
        0.31,
        6.94,
        0.41,
        j % 2 ? 0xff802c : 0x60d9ff,
        p.lamp
      );
    }
    for (let j = 0; j < 7; j++) {
      const u = x + s * (1.23 + j * 1.39);
      const h = 5.85 - j * 0.69;
      b.box(u, 101.64, z + 0.2, 1.01, h, 0.89, steel, p.bronze);
      b.wall(u - 0.22, 101.82, z - 0.29, 0.44, 0, h - 0.32, 0xffaf38, p.lamp);
    }
  }
  ball(b, x, z + 2);
}

function redSteps(b: Blocks) {
  const x = 79,
    z = 778;
  b.box(x, 19.14, z + 8, 17, 0.53, 31, 0xc9b49f, 0, m.roof);
  for (let i = 0; i < 24; i++) {
    const y = 19.69 + 0.246 * i,
      f = z + i * 0.678;
    b.box(x, y, f, 12.6, 0.251, 0.69, red);
    b.plane(x, y + 0.256, f, 12.6, 0.668, i % 3 ? 0xe3131e : 0xff301a, p.lamp);
    for (const a of [-6.34, 0, 6.34])
      if (i % 3 === 0) b.bar([x + a, y, f], [x + a, y + 1.23, f], 0.061, trim);
  }
  for (const a of [-6.35, 0, 6.35])
    b.bar([x + a, 20.91, z], [x + a, 26.8, z + 16.15], 0.076, white);
  b.box(x, 19.65, z + 17.47, 12.6, 5.74, 3.19, steel, m.curtain);
  bleachers(b, x, z);
  for (const s of [-1, 1]) {
    b.bar([x + s * 7, 19.6, z + 17], [x + s * 7, 29, z + 17], 0.18, trim);
    b.wall(x + s * 7 - 2, 26, z + 17, 4, 0, 2.7, white, p.steps);
  }
  for (let i = 0; i < 104; i++) {
    const side = i % 2 ? 1 : -1;
    const f = (i % 3 ? 741 : 800) + hash(473 + i) * (i % 3 ? 34 : 23);
    const a = x + side * (0.7 + hash(90 + i) * (f > 799 ? 5.48 : 6.31));
    pedestrian(b, a, f, i + 237, false);
  }
}

function plaza(b: Blocks) {
  // The pedestrian island stops at the two crosswalks. Keep a taxi
  // lane on either side and moving traffic beside the park.
  b.box(79, 19.17, 768, 16.8, 0.38, 62, 0x969191, 0, m.granite);
  b.box(79, 19.17, 817, 13, 0.38, 35, 0x969191, 0, m.granite);
  for (const x of [71.14, 86.86]) {
    for (let j = 0; j < 21; j++) {
      const z = 738 + j * 2;
      b.box(x, 19.55, z, 0.27, 0.91, 0.27, trim);
      b.box(x, 20.3, z, 0.29, 0.09, 0.29, white, p.lamp);
    }
    for (const z of [744, 764, 773, 809, 821]) {
      const a = x + (x < 79 ? 1 : -1) * (z > 799 ? 2.28 : 1);
      b.box(a, 19.55, z, 0.92, 0.58, 4, 0x534a46);
      b.box(a, 20.13, z, 1.03, 0.12, 4.12, 0xb78467);
    }
    for (const z of [740, 755, 769, 803, 828]) {
      const a = x + (x < 79 ? 1 : -1) * (z > 798 ? 2.53 : 1.14);
      lantern(b, a, z);
      b.box(a, 20.17, z, 1.04, 1.42, 0.52, steel);
      b.wall(
        a - 0.45,
        20.23,
        z - 0.28,
        0.89,
        0,
        1.31,
        white,
        z > 799 ? p.subway : art.skyline
      );
    }
  }
  // The theatre forecourt extends to the base of the illuminated facade.
  b.box(61.12, 19.17, 778.34, 15.22, 0.39, 20.48, 0xa9998d, 0, p.paving);
  foodCart(b, 64, 774.2);
  lantern(b, 65.73, 782.6);
  for (let j = 0; j < 15; j++)
    pedestrian(
      b,
      56.3 + hash(227 + j) * 9.18,
      779 + hash(382 + j) * 7.71,
      158 + j,
      false
    );
  for (const [x, z] of [
    [75, 747],
    [82, 761],
    [75, 763],
    [83, 812],
    [78, 824],
  ]) {
    b.bar([x, 19.53, z], [x, 22.68, z], 0.09, trim);
    b.box(x, 20.36, z, 1.31, 0.12, 1.31, red);
    const edge = (n: number): V => [
      x + 1.98 * Math.cos((n * Math.PI) / 4),
      22.15,
      z + 1.98 * Math.sin((n * Math.PI) / 4),
    ];
    const top: V = [x, 22.81, z];
    for (let i = 0; i < 8; i++)
      b.quad(edge(i), edge(i + 1), top, top, i % 2 ? red : 0xc52224);
    for (const d of [-1, 1]) {
      const a = x + d * 1.08;
      b.box(a, 20.02, z, 0.64, 0.09, 0.73, red, p.enamel);
      b.box(a + d * 0.29, 20.1, z, 0.07, 0.63, 0.73, red, p.enamel);
      for (const s of [-1, 1])
        b.bar([a, 19.55, z + s * 0.34], [a, 20.04, z + s * 0.32], 0.081, trim);
    }
  }
  for (let j = 0; j < 7; j++) {
    sedan(b, 63.7, 714 + j * 8, -0.18, j % 3, false, 19.16);
    sedan(b, 95.6, 704 + j * 6.52, 0.47, j % 4, false, 19.16);
  }
  for (let j = 0; j < 5; j++) {
    sedan(b, 88.93, 805 + j * 8.45, -0.34, j % 3, false, 19.16);
    sedan(b, 70.71, 806 + j * 7.5, -0.12, j % 2, false, 19.16);
  }
  for (let j = 0; j < 13; j++) sedan(b, -384 + j * 11, 925, 21, j % 5, true);
  for (const [x, z, w] of [
    [56.1, 735, 66],
    [91.9, 774, 26],
    [106.6, 719, 43],
    [129.6, 872, 74],
  ]) {
    const s = x < 70 ? -1 : 1;
    b.box(x + s * 1.1, 19.2, z, 2.1, 8.7, w, steel, m.steel);
    b.box(x, 25.9, z, 1.32, 0.49, w, trim);
    b.box(x, 25.83, z, 1.38, 0.1, w + 0.08, 0xffbc64, p.lamp);
    const n = Math.floor(w / 4.2);
    for (let i = 0; i < n; i++) {
      const a = z + ((i + 0.5 - n * 0.5) * w) / n;
      b.wall(
        x - 0.045 * s,
        19.4,
        a - 1.92,
        0,
        3.84,
        5.9,
        0xa07049,
        m.curtain,
        0.19,
        0.25
      );
      b.box(x, 19.28, a - 2, 0.57, 6.6, 0.28, trim);
      if (i % 4 === 0) pedestrian(b, x - 1.3 * s, a, 317 + i, false);
    }
  }
}

export function timesSquare(b: Blocks) {
  b.plane(82, 19.16, 811, 111, 236, 0x414655, p.asphalt);
  paramount(b);
  telephoneBuilding(b);
  citicorp(b, 185, 772);
  rockefeller(b, -32, 827);
  knickerbocker(b, 12, 890);
  timesBuilding(b, 155, 872);
  const east: XZ[] = [
    [92, 816],
    [92, 791],
  ];
  const west: XZ[] = [
    [67.4, 793],
    [67.4, 820],
  ];
  sign(b, east, 20, 7, p.subway);
  sign(b, east, 27.6, 20, p.citrus);
  sign(b, east, 48.3, 22, p.record);
  sign(b, west, 21, 24, p.orbit);
  sign(b, west, 45.65, 2.8, p.ticker);
  sign(
    b,
    [
      [61.8, 796],
      [61.8, 840],
    ],
    50,
    17,
    p.theater
  );
  const corner: XZ[] = [
    [91.5, 788],
    [91.5, 770],
  ];
  for (let i = 1; i <= 12; i++) {
    const a = (i * Math.PI) / 24;
    corner.push([102.5 - 11 * Math.cos(a), 770 - 11 * Math.sin(a)]);
  }
  corner.push([135, 759]);
  // Centre the artwork over the bend. Put both seams on the straight
  // sections so the bottle and the lettering survive the approach.
  sign(b, corner.slice(0, 2), 28, 27, p.ribbon);
  sign(b, [...corner.slice(1, -1), [119.6, 759]], 28, 27, art.cola);
  sign(
    b,
    [
      [119.6, 759],
      [135, 759],
    ],
    28,
    27,
    art.stereo
  );
  sign(b, corner, 55.4, 3.3, p.ticker, 2);
  sign(b, corner, 59, 15, p.spectrum);
  sign(
    b,
    [
      [56.55, 709],
      [56.55, 739],
    ],
    31,
    24,
    p.record
  );
  sign(
    b,
    [
      [56.55, 739],
      [56.55, 768],
    ],
    31,
    24,
    art.stereo
  );
  sign(
    b,
    [
      [56.55, 709],
      [56.55, 768],
    ],
    56,
    3,
    p.ticker,
    2
  );
  sign(
    b,
    [
      [56.55, 713],
      [56.55, 768],
    ],
    60,
    31,
    p.theater
  );
  sign(
    b,
    [
      [50, 789],
      [66, 789],
    ],
    24,
    24,
    art.skyline
  );
  sign(
    b,
    [
      [25, 789],
      [49, 789],
    ],
    24,
    24,
    p.spectrum
  );
  sign(
    b,
    [
      [39, 789],
      [64, 789],
    ],
    50,
    20,
    p.citrus
  );
  sign(
    b,
    [
      [65.9, 796],
      [65.9, 789],
    ],
    28,
    45,
    p.broadway
  );
  sign(
    b,
    [
      [67.4, 821],
      [67.4, 846],
    ],
    23,
    24,
    p.steps
  );
  sign(
    b,
    [
      [106.2, 742],
      [106.2, 698],
    ],
    27,
    33,
    p.orbit
  );
  sign(
    b,
    [
      [106.2, 742],
      [106.2, 698],
    ],
    61,
    4,
    p.ticker
  );
  sign(
    b,
    [
      [106.2, 738],
      [106.2, 700],
    ],
    66,
    25,
    p.ribbon
  );
  sign(
    b,
    [
      [129, 866],
      [129, 835],
    ],
    27,
    26,
    p.spectrum
  );
  sign(
    b,
    [
      [129, 902],
      [129, 867],
    ],
    27,
    26,
    p.theater
  );
  sign(
    b,
    [
      [129, 907],
      [129, 835],
    ],
    54,
    4,
    p.ticker,
    3
  );
  sign(
    b,
    [
      [43, 860],
      [43, 919],
    ],
    28,
    29,
    p.record
  );
  sign(
    b,
    [
      [43, 860],
      [43, 919],
    ],
    58,
    4,
    p.ticker,
    2
  );
  for (const x of [69, 90]) {
    for (let z = 702; z < 834; z += 6) {
      b.plane(x, 19.23, z, 0.19, 3.5, white);
      if (z % 24 === 6 && z < 799)
        b.box(x + (x === 69 ? 1 : -1), 19.24, z, 0.31, 1.02, 0.31, trim);
    }
    for (let i = 0; i < 4; i++) {
      const z = 714 + 25 * i,
        side = x === 69 ? -1 : 1;
      b.bar([x, 19, z], [x, 28, z], 0.16, trim);
      b.bar([x, 28, z], [x + side * 4, 28, z], 0.17, trim);
      b.wall(x + side * 4 - 0.6, 26, z - 0.12, 1.17, 0, 2, 0xffb534);
      b.wall(x + side * 4 - 0.45, 26.13, z - 0.18, 0.89, 0, 1.79, steel);
      b.wall(
        x + side * 4 - 0.25,
        26.31,
        z - 0.23,
        0.5,
        0,
        0.44,
        i % 3 ? 0x16ff86 : 0xff2515,
        p.lamp
      );
    }
  }
  for (const z of [706, 733, 918]) {
    for (let i = -9; i <= 9; i++)
      b.plane(82 + i * 2.42, 19.24, z, 1.29, 5, 0xe7d9bf);
  }
  plaza(b);
  broadway(b);
  redSteps(b);
  oneTimesSquare(b);
  fifthAvenue(b);
}
