import { hash } from "./airship";
import type { Blocks } from "./blocks";
import { panel as p } from "./district";
import { sign } from "./retail";
import { material as m } from "./atlas";
import { pedestrian, tree } from "./sidewalks";
import { lantern, bench, trough } from "./street-furniture";
import { curb } from "./cross-street";
import { sedan } from "./cars";

const frame = 0x263847,
  stone = 0xdfc49c,
  ivory = 0xffedcd;

// Finish the two receding streets as well as the west face of the block.
// Use the generated lot dimensions so the reveals always meet the tower.
export function eastFront(
  b: Blocks,
  x: number,
  z: number,
  w: number,
  d: number
) {
  const left = x - w / 2,
    south = z - d / 2,
    north = z + d / 2;
  const close = x === 193;
  const main = close && z === 429;
  const west = close ? 161.95 : left - 3.6;
  curb(b, west, x + w / 2 + 3.6, south - 3.65, north + 3.65);
  b.box(x, 19.55, z, w + 0.56, 5.56, d + 0.63, frame, 0, p.bronze);
  b.box(
    x,
    25.11,
    z,
    w + 1.83,
    0.55,
    d + 1.94,
    0x917856,
    p.bronze,
    p.bronze,
    true
  );
  const columns = Math.floor(w / 3.6);
  for (const s of [-1, 1]) {
    const face = z + s * (d / 2 + 0.35);
    const stride = w / columns;
    for (let i = 0; i < columns; i++) {
      const u = left + (i + 0.5) * stride;
      b.wall(
        u - stride * 0.43,
        19.85,
        face,
        stride * 0.86,
        0,
        4.78,
        (i + z) % 5 === 0 ? 0xe7a557 : 0x504235,
        p.transom
      );
      b.box(u, 23.72, face, stride * 0.88, 0.11, 0.29, stone);
      b.box(
        u,
        22.82,
        face + s * 0.13,
        stride * 0.71,
        0.09,
        0.17,
        0xffae54,
        p.lamp
      );
    }
    const edge = face + 1.61 * s;
    for (let j = -1; j <= 1; j++) {
      const a = x + j * 13.5;
      b.box(
        a,
        22.95,
        face + s * 0.86,
        12.65,
        0.29,
        1.65,
        0x30464c,
        0,
        p.bronze,
        true
      );
      b.wall(
        a - 6.3,
        22.46,
        edge + s * 0.09,
        12.6,
        0,
        0.52,
        z === 429 ? 0x865036 : 0x285345
      );
      if (!main && j === -1)
        b.wall(
          a - 4.55,
          23.28,
          face + s * 0.14,
          9.1,
          0,
          1.72,
          ivory,
          z === 429 ? sign.muji : m.books
        );
    }
    for (let i = 0; i < 4; i++)
      tree(b, left + 3.54 + (i * (w - 6.6)) / 3, face + 2.37 * s, i + x + z);
    if (close) {
      lantern(b, left + 9, face + 2.53 * s);
      lantern(b, left + w - 9, face + 2.53 * s);
      for (let i = 0; i < 13; i++)
        pedestrian(
          b,
          left + hash(i + z) * w,
          face + s * (0.82 + hash(i + x)),
          x + z + i,
          false
        );
    }
  }
  // The flagship has its own double-height windows on the west face.
  const n = main ? 0 : Math.floor(d / 2.46);
  for (let i = 0; i < n; i++) {
    const a = south + ((i + 0.5) * d) / n;
    b.wall(
      left - 0.34,
      19.72,
      a - 1.09,
      0,
      2.18,
      4.99,
      i % 3 ? 0xcb8b4f : 0x476575,
      p.transom
    );
    b.box(left - 0.43, 19.57, a - 1.16, 0.43, 5.48, 0.19, stone, p.freestone);
    b.box(left - 0.42, 22.93, a, 0.31, 0.14, 2.28, frame);
    b.box(left - 0.56, 22.61, a, 0.27, 0.126, 1.97, 0xffbd60, p.lamp, p.lamp);
  }
  if (!main) return;
  for (let i = 0; i < 3; i++) {
    const a = z + ((i - 1) * d) / 3;
    lantern(b, 162.81, a - 3.14);
    tree(b, 163.43, a + 2.62, 107 + i);
    for (let j = 0; j < 5; j++)
      pedestrian(
        b,
        164.1 + 0.81 * hash(i + j),
        a - 4 + j * 1.49,
        i * 5 + j + 814,
        false
      );
  }
  // Taxi rank at the curb with a backlit header.
  b.box(162.24, 19.56, 433, 0.24, 4.45, 0.22, frame);
  b.wall(162.06, 22.01, 434.59, 0, -3.18, 2.2, ivory, p.taxiStand);
  bench(b, 164, 446.95);
  trough(b, 166.61, 447.95);
  for (let i = 0; i < 4; i++)
    sedan(b, 160.01, 416.75 + 7.58 * i, 0, [1, 0, 4, 1][i]);
  for (const a of [410, 448]) {
    b.box(162.77, 19.5, a, 0.24, 7.02, 0.24, frame);
    b.bar([162.77, 26.25, a], [155.72, 26.25, a], 0.26, frame, true);
    b.bar([162.77, 24.77, a], [159, 26.25, a], 0.18, frame, true);
    b.wall(162.6, 24.75, a + 2.16, 0, -4.32, 1.23, 0xffffff, m.west23);
    b.box(156.13, 24, a, 0.7, 2.46, 1.15, 0xff9c1a);
    b.wall(155.76, 24.09, a + 0.42, 0, -0.84, 2.24, frame);
    b.wall(155.73, 25.57, a + 0.29, 0, -0.58, 0.55, 0xff3018, p.lamp);
    for (let i = 0; i < 8; i++)
      b.plane(146.89 + i * 1.92, 19.13, a, 1.12, 3.72, ivory, p.freestone);
  }
}

export function sideStreets(b: Blocks) {
  for (const z of [403, 455]) {
    b.plane(255, 19.035, z, 186, 11.62, 0x3c4b55, p.asphalt);
    for (const s of [-1, 1]) {
      b.plane(255, 19.091, z + s * 0.17, 186, 0.119, 0xffbd58, p.freestone);
      b.plane(255, 19.071, z + s * 5.32, 186, 0.18, ivory, p.freestone);
      for (let i = 0; i < 10; i++) {
        const x = 178 + 13 * i - 9 * s;
        sedan(b, x, z - s * 2.32, s * 1.07, (i + z + (s + 1)) % 6, true);
      }
    }
    for (let i = 0; i < 6; i++)
      b.plane(
        165.1,
        19.12,
        z - 4.74 + i * 1.87,
        4.16,
        1.05,
        ivory,
        p.freestone
      );
  }
  for (let j = 0; j < 3; j++) {
    sedan(b, 152.2, 470 + j * 11, -3.27, j + 3);
    sedan(b, 156.6, 426 + j * 14, 2.28, j);
  }
  for (let i = 0; i < 4; i++)
    sedan(b, 140 - 8.19 * i, 422.36, -0.88, [1, 4, 3, 2][i], true);
}
