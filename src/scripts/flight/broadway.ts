import { hash, type V } from "./airship";
import { material as m } from "./atlas";
import type { Blocks } from "./blocks";
import { panel as p } from "./district";
import { sign } from "./retail";
import { pedestrian } from "./sidewalks";

const steel = 0x253340,
  trim = 0xb38a58,
  cream = 0xffedc4,
  white = 0xffffff;

// Tie the freestanding, curved LED wall back to a real corner building.
// Keep the narrow west sidewalk open beneath the canopy.
export function broadway(b: Blocks) {
  b.box(118.6, 19.17, 790, 47, 55, 52, steel, m.curtain, m.roof);
  b.box(119.8, 19.17, 763.6, 39, 53, 7.87, steel, m.steel, m.roof);
  b.box(94.57, 19.17, 794, 4.53, 51, 44.36, steel, m.steel, m.roof);
  b.box(97.32, 19.17, 781.14, 4.21, 52, 36.3, steel, m.steel);
  b.box(92.98, 19.16, 788, 5.65, 0.4, 55.7, 0x93898a, 0, p.paving);
  // Curved sill, street-facing lobby and bronze canopy, all on the same arc.
  const point = (n: number, y: number, r: number): V => {
    const a = (n * Math.PI) / 32;
    return [102.5 - r * Math.cos(a), y, 770 - r * Math.sin(a)];
  };
  for (let i = 0; i < 16; i++) {
    const strip = (
      y: number,
      t: number,
      r: number,
      color: number,
      tile: number
    ) =>
      b.quad(
        point(i + 1, t, r),
        point(i, t, r),
        point(i, y, r),
        point(i + 1, y, r),
        color,
        tile
      );
    strip(19.18, 26.44, 10.63, 0xdd955a, p.transom);
    strip(26.45, 28.15, 11.22, steel, p.bronze);
    strip(25.32, 25.68, 12.42, 0xffb340, p.lamp);
    strip(25.68, 26.79, 12.42, trim, p.bronze);
    b.quad(
      point(i, 26.8, 10.4),
      point(i + 1, 26.8, 10.4),
      point(i + 1, 26.8, 12.42),
      point(i, 26.8, 12.42),
      steel,
      p.bronze
    );
    b.bar(point(i, 19.2, 10.72), point(i, 25.38, 10.72), 0.187, steel, true);
    b.bar(point(i, 22.4, 10.72), point(i + 1, 22.4, 10.72), 0.19, steel);
    for (const y of [28, 55.23, 58.68, 74])
      b.bar(point(i, y, 11.4), point(i + 1, y, 11.4), 0.165, cream);
  }
  // Box office windows, framed posters and marquee return at the Palace.
  b.box(119.34, 19.16, 757.6, 37.48, 0.4, 4.43, 0xa48a7b, 0, p.paving);
  for (let j = 0; j < 8; j++) {
    const a = 104.81 + j * 4.37;
    b.box(a, 19.56, 759.4, 4.25, 8, 1.17, steel, p.bronze);
    for (const s of [-1, 1]) {
      b.wall(
        a + s * 1.02 - 0.9,
        19.69,
        758.79,
        1.81,
        0,
        4.43,
        0xd28a44,
        p.transom
      );
      b.box(a + 0.21 * s, 20.62, 758.7, 0.08, 1.15, 0.15, trim);
    }
    if (j % 3 !== 1)
      b.wall(
        a - 1.61,
        20.24,
        758.66,
        3.22,
        0,
        3.89,
        white,
        j % 2 ? sign.skyline : p.record
      );
    b.wall(a - 2.08, 24.33, 758.76, 4.16, 0, 0.24, 0xffc357, p.lamp);
  }
  b.box(117.81, 24.89, 757, 31.53, 2.84, 4.62, steel, p.bronze, 0, true);
  for (let j = 0; j < 2; j++)
    b.wall(102.21 + j * 15.6, 25, 754.64, 15.58, 0, 2.66, white, sign.marquee);
  for (let i = 0; i < 32; i++) {
    b.box(102.5 + i * 0.98, 24.71, 754.91, 0.31, 0.26, 0.42, 0xffc04a, p.lamp);
    pedestrian(
      b,
      101 + hash(151 + i) * 32,
      756.11 + hash(339 + i) * 2.32,
      816 + i,
      false
    );
  }

  // Cantilevered signs face the approaching camera. Each has a real
  // return, rear surface, braced brackets and twin rows of chase lights.
  for (const [edge, z, s, w, h, id, color] of [
    [56.65, 756, 1, 5.42, 30, sign.tickets, 0x69dfff],
    [92.77, 778, -1, 5.94, 26, sign.palace, 0xff9f29],
    [67.36, 820, 1, 3.63, 17, sign.tickets, 0x52e8ff],
  ]) {
    const x = edge + s * (w / 2 + 1.31);
    for (const y of [31, 26 + h]) {
      b.bar([edge - s * 1, y, z], [x, y, z], 0.57, steel, true);
      b.bar([edge - s * 1, y + 2, z], [x, y, z], 0.32, trim, true);
    }
    b.box(x, 28.93, z, w + 0.48, h + 0.42, 1.42, steel, p.bronze, 0, true);
    for (const d of [-1, 1]) {
      b.wall(x + (d * w) / 2, 29.14, z + d * 0.76, -d * w, 0, h, white, id);
      const a = x + d * (w / 2 + 0.27);
      b.box(a, 29, z, 0.19, h + 0.24, 1.6, color, p.lamp);
      for (let j = 0; j < h / 0.68; j++)
        b.box(a, 29.17 + j * 0.68, z - 0.91, 0.23, 0.24, 0.3, cream, p.lamp);
    }
  }
  // Low ticket lobbies, with a clear width between the buildings and cabs.
  for (const [x, z, s, len] of [
    [56.14, 705, -1, 60],
    [106.54, 699, 1, 43],
    [129.54, 837, 1, 70],
  ]) {
    const face = x - s * 0.87;
    b.box(
      x - s * 1.45,
      19.17,
      z + len / 2,
      5.14,
      0.39,
      len,
      0xb4a397,
      0,
      p.paving
    );
    const count = Math.floor(len / 14);
    for (let j = 0; j < count; j++) {
      const a = z + (len * (j + 0.5)) / count;
      b.box(
        x - s * 1.4,
        24.01,
        a,
        3.8,
        2.64,
        len / count - 0.23,
        steel,
        p.bronze,
        0,
        true
      );
      b.wall(
        x - s * 3.32,
        24.13,
        a + (s * (len / count - 0.34)) / 2,
        0,
        -s * (len / count - 0.34),
        2.41,
        white,
        [sign.marquee, sign.shack, sign.uniqlo, sign.starbucks][(j + count) % 4]
      );
      b.box(
        x - s * 2.89,
        23.86,
        a,
        0.36,
        0.18,
        len / count - 0.51,
        0xffad51,
        p.lamp,
        p.lamp
      );
      for (const d of [-1, 1]) {
        const u = a + (d * len) / (4 * count);
        b.wall(
          face,
          20.02,
          u + 1.33 * s,
          0,
          -s * 2.66,
          3.46,
          white,
          d === 1 ? p.record : sign.skyline
        );
      }
      for (let i = 0; i < 9; i++)
        pedestrian(
          b,
          face - s * (0.54 + hash(43 * j + i) * 1.92),
          a + hash(i + 233 * j) * 12 - 6,
          102 + i + j,
          false
        );
    }
  }
}

// The staircase is visible both from overhead and as the camera sweeps
// behind the TKTS booth. Close the sawtooth and seat people on the treads.
export function bleachers(b: Blocks, x: number, z: number) {
  for (const s of [-1, 1]) {
    const a = x + s * 6.32;
    b.quad(
      [a, 19.72, z],
      [a, 25.61, z + 16.18],
      [a, 19.67, z + 16.18],
      [a, 19.67, z],
      0xab131c
    );
    for (let j = 0; j < 8; j++) {
      const f = z + j * 2.034,
        y = 19.88 + j * 0.738;
      b.quad(
        [a, y + 1.13, f],
        [a, y + 1.868, f + 2.034],
        [a, y + 0.738, f + 2.034],
        [a, y, f],
        0xd3ebff,
        p.glass
      );
      b.bar([a, y, f], [a, 19.66, f], 0.117, steel);
    }
    b.wall(a - 0.82, 20.36, z + 19.17, 1.35, 0, 4.39, white, sign.tickets);
  }
  for (let i = 0; i < 24; i++) {
    const level = 19.69 + 0.246 * i,
      f = z + 0.678 * i;
    b.wall(x - 6.3, level, f - 0.354, 12.6, 0, 0.214, 0xe80d21, p.lamp);
    b.wall(x - 6.3, level + 0.213, f - 0.361, 12.6, 0, 0.038, 0xffaa6d, p.lamp);
    if (i < 2) continue;
    for (let j = -4; j <= 4; j++) {
      const seed = Math.floor(i / 3) * 109 + j;
      if (!j || i % 3 !== Math.floor(hash(seed) * 2) || hash(432 + seed) < 0.29)
        continue;
      const u = x + j * 1.22 + (hash(seed + 116) - 0.5) * 0.56,
        y = level + 0.256;
      const cloth = [0x131a2d, 0x226275, 0xf5cd8b, 0x932d3c, 0x372331][
        (i + j + 5) % 5
      ];
      b.box(u, y, f, 0.45, 0.63, 0.33, cloth);
      b.box(u, y + 0.63, f - 0.055, 0.28, 0.32, 0.26, 0xba8052);
      b.box(u, y + 0.85, f - 0.065, 0.32, 0.151, 0.33, steel);
      for (const d of [-1, 1]) {
        b.bar(
          [u + 0.12 * d, y + 0.12, f],
          [u + 0.16 * d, y + 0.14, f - 0.44],
          0.18,
          steel
        );
        b.bar(
          [u + 0.16 * d, y + 0.14, f - 0.44],
          [u + 0.17 * d, y - 0.23, f - 0.47],
          0.19,
          steel
        );
        b.bar(
          [u + 0.17 * d, y + 0.51, f],
          [u + 0.28 * d, y + 0.18, f - 0.38],
          0.15,
          cloth
        );
      }
    }
  }
  for (let i = -2; i <= 2; i++) {
    b.box(x + i * 2.33, 19.62, z + 19.22, 2.23, 3.4, 0.54, steel, p.bronze);
    b.wall(
      x + i * 2.33 - 0.91,
      20.47,
      z + 19.51,
      1.82,
      0,
      1.68,
      0xfca657,
      p.transom
    );
    b.box(x + i * 2.33, 20.58, z + 19.56, 2.12, 0.11, 0.46, trim);
  }
  b.box(x, 22.93, z + 19.35, 12.36, 2.39, 0.87, 0x960e1b);
  b.wall(x + 5.95, 23.04, z + 19.82, -11.9, 0, 2.12, white, p.steps);
}
