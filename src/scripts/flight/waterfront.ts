import { hash, type V } from "./airship";
import { material as m } from "./atlas";
import type { Blocks } from "./blocks";
import { sedan } from "./cars";
import { panel as p } from "./district";
import { pedestrian } from "./sidewalks";
import { deciduous, oak, lime, maple } from "./trees";

const steel = 0x36535a,
  cream = 0xfbe9c5,
  brass = 0xd8a565;
export const ferryTrip = { x: 140, z: 217, speed: 3.6 };

function ferry(b: Blocks, x: number, z: number) {
  // A tapered bow and transom, two glazed decks and an open upper rail.
  const hull = (i: number, h: number, s: number): V => {
    const a = ((i % 16) * Math.PI) / 8;
    return [
      x + Math.cos(a) * s * 17,
      h,
      z + Math.sin(a) * s * (6.7 - 1.82 * Math.cos(a)),
    ];
  };
  for (let i = 0; i < 16; i++) {
    const a = hull(i, -2.6, 1),
      c = hull(i + 1, -2.6, 1);
    b.quad(
      a,
      c,
      hull(i + 1, -6.2, 0.83),
      hull(i, -6.2, 0.83),
      i < 8 ? 0x317683 : 0x264451
    );
    b.quad(a, c, [x, -2.6, z], [x, -2.6, z], cream);
    b.bar(a, c, 0.48, 0xff732b, true);
    b.bar(a, hull(i, -1.21, 1), 0.12, cream);
    b.bar(hull(i, -1.21, 1), hull(i + 1, -1.21, 1), 0.16, cream);
  }
  for (const k of [0, 1]) {
    const h = -2.6 + 3.26 * k;
    const w = 22 - 7 * k;
    b.box(x, h, z, w, 3.1, 8 - 2 * k, cream);
    b.box(x, h + 3.06, z, w + 1.8, 0.36, 9 - 2 * k, k ? 0xff7b2e : cream);
    for (let i = 0; i < w - 1; i += 2) {
      b.wall(
        x - w / 2 + i + 0.36,
        h + 0.75,
        z - 4.08 + k,
        1.62,
        0,
        1.86,
        i % 6 ? 0x294557 : 0xe59a55,
        p.transom
      );
    }
    b.box(x, h + 0.4, z - 4.12 + k, w, 0.29, 0.14, 0xe95b24);
  }
  b.box(x - 4, 3.9, z, 2, 2.23, 2.8, steel);
  b.bar([x + 2, 3.9, z], [x + 2, 8, z], 0.24, cream, true);
  b.box(x + 2, 8, z, 0.52, 0.48, 0.53, 0xf15123, p.lamp);
  b.bar([x + 2, 6.3, z - 2], [x + 2, 6.3, z + 2], 0.32, cream, true);
}

function landing(b: Blocks, x: number) {
  b.box(x, -2, 231, 31, 2.66, 39, 0x78543c, 0, p.paving, true);
  b.box(x, 0.69, 226, 24, 0.38, 21, steel);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const z = 212 + i * 5;
      b.box(x + side * 15, -6.4, z, 1.37, 8.25, 1.23, 0x4c3930);
      b.box(x + side * 15, 0.53, z, 1.43, 0.41, 1.37, brass);
    }
    for (let i = 0; i < 5; i++) {
      const z = 216 + i * 5;
      b.box(x + side * 11, 1, z, 0.55, 6.5, 0.57, steel);
      b.bar([x + side * 11, 7.3, z], [x, 11, z], 0.65, cream, true);
      b.bar([x + side * 11, 5.3, z], [x + side * 8, 8.3, z], 0.38, steel, true);
    }
    b.quad(
      [x, 11, 214],
      [x, 11, 238],
      [x + side * 12.6, 7.19, 238],
      [x + side * 12.6, 7.19, 214],
      side === 1 ? 0x68918d : 0x375b61
    );
  }
  b.box(x, 6.6, 215.7, 22.4, 0.42, 0.48, brass);
  b.wall(x - 6.5, 4.5, 215.17, 13, 0, 4.9, cream, p.pier);
  for (let j = -3; j <= 3; j++) {
    b.box(x + j * 3, 5.9, 226, 0.37, 0.33, 18, 0xffc477, p.lamp);
    pedestrian(b, x + j * 3, 240 + hash(j) * 4, 800 + j, false, 0.67);
  }
  if (x < 0) ferry(b, x + 2, 202);
}

export function waterfront(b: Blocks) {
  b.velocity = ferryTrip.speed;
  b.across = true;
  ferry(b, ferryTrip.x, ferryTrip.z);
  b.across = false;
  b.velocity = 0;
  // The bridge ends at z=279, y=19. The transverse carriageway passes
  // UNDER its lowest truss (y=10). Nothing crosses the driving surface.
  b.box(0, -6, 774, 1560, 25, 990, 0x515c63, 0, p.asphalt);
  b.wall(-780, -6, 278.85, 1560, 0, 25, 0xe1ceb9, m.granite, 92, 2);
  b.box(0, -6.15, 262.5, 1050, 6.65, 33, 0xac9480, m.granite, p.paving);
  b.box(0, 5.38, 270, 1030, 1.72, 15, steel, 0, p.asphalt, true);
  b.box(0, 7.1, 270, 1030, 0.79, 0.38, 0xbfb09b);
  for (const z of [262.66, 277.22]) {
    b.box(0, 7.12, z, 1030, 0.7, 0.49, 0x9c927b);
    b.box(0, 8.2, z, 1030, 0.22, 0.24, steel);
  }
  for (const s of [-1, 1]) {
    const sheds = [51, 139, 171, 223].map(x => x * s);
    // The upper promenade stops at either abutment.
    const x = s * 263;
    b.box(x, 18.78, 280.68, 469, 1.16, 3.3, 0xb9a187);
    b.box(x, 20.76, 279.32, 469, 0.19, 0.21, steel);
    for (let i = 0; i < 24; i++) {
      const a = s * (37 + i * 18);
      b.box(a, 0.5, 269, 1.75, 5, 11, 0xaba28f);
      b.box(a, 4.5, 268, 4.3, 0.93, 12, 0x707476);
      b.box(a, 7.72, 263, 0.26, 0.63, 0.26, steel);
      b.wall(a - 6, 10.1, 278.75, 12, 0, 5.84, 0x887666, m.vents);
      b.box(a, 15.94, 277.9, 13, 0.41, 1.92, steel);
      b.box(a, 16.35, 277.65, 5, 0.24, 0.32, 0xffbb72, p.lamp);
      b.box(a, 7.91, 278.3, 1.1, 11, 1.32, 0x998777);
      b.box(a, 19.85, 279.38, 0.32, 1.02, 0.33, steel);
      b.box(a, -6.1, 246, 1.23, 7.71, 1.66, 0x473833);
      b.box(a, 0.88, 246, 1.34, 0.46, 1.8, brass);
      if (i > 16) continue;
      for (let k = 0; k < 3; k++) {
        b.plane(a + k * 6, 7.16, 270 + s * 3.55, 3.64, 0.16, cream);
        b.box(a + k * 6, 0.51, 246.4, 0.18, 1.41, 0.19, steel);
      }
      b.box(a + 6, 1.9, 246.4, 18, 0.12, 0.15, steel);
      b.box(a, 0.5, 249, 0.29, 6.11, 0.3, steel);
      b.box(a, 6.61, 249, 0.78, 0.93, 0.8, 0xffc67d, p.lamp);
      b.box(a, 7.54, 249, 1.06, 0.19, 1.09, steel);
      if (!sheds.some(center => Math.abs(center - a - 4) < 12.5)) {
        b.box(a + 4, 0.5, 256, 7.9, 0.65, 4.21, 0xbc9a78);
        deciduous(
          b,
          a + 4,
          1.15,
          256,
          8 + hash(i + 49) * 4,
          i % 5 ? oak : maple,
          i + s * 41,
          3.75
        );
      }
      deciduous(
        b,
        a,
        19.94,
        280.54,
        7.5 + hash(i) * 5,
        i % 3 ? lime : oak,
        i + s * 73,
        3.45
      );
      for (let k = 0; k < 3; k++)
        pedestrian(
          b,
          a + k * 2.2,
          251 + hash(i + 12 * k) * 2,
          300 + 3 * i + k,
          false,
          0.51
        );
      b.box(a, 7.13, 263.2, 0.23, 6.87, 0.24, steel);
      b.bar([a, 14, 263.2], [a, 14.7, 266.4], 0.22, steel, true);
      b.box(a, 14.52, 266.4, 0.82, 0.23, 1.4, 0xffce78, p.lamp);
    }
    for (let i = 0; i < 32; i++)
      sedan(
        b,
        s * (-338 + i * 18 + hash(i) * 6),
        270 + s * (i % 3 ? 2.14 : 5.43),
        s * 21.4,
        i,
        true,
        7.1
      );
    landing(b, s * (s < 0 ? 83 : 96));
    for (const x of sheds) {
      b.box(x, 0.51, 256, 17, 4.7, 8, 0xb48360, m.brick);
      b.box(x, 5.21, 256, 18, 0.63, 9.37, steel);
      b.wall(x - 6, 2.08, 251.92, 12, 0, 2.54, 0xd99548, p.transom);
      for (let k = -2; k <= 2; k++)
        b.box(x + k * 2.6, 1.73, 251.8, 0.23, 3.52, 0.28, steel);
    }
  }
  b.plane(-13, 19.04, 312.5, 24, 67, 0x414e59, p.avenue);
  b.box(-13, 26.72, 306, 23.5, 0.65, 54, steel, 0, 0, true);
  b.box(-13, 26.57, 281.06, 23.86, 1.65, 4.41, 0x697d7d, p.bronze);
  for (const x of [-23.5, -13, -3.3]) {
    for (let j = 0; j < 6; j++) {
      b.box(x, 19.08, 280 + j * 10, 1.13, 7.88, 2.15, 0xb7ad9c, p.limestone);
      b.box(x, 24.76, 280 + j * 10, 1.65, 1.12, 2.44, steel);
      b.box(x, 19.29, 278.88 + j * 10, 1.04, 0.45, 0.19, 0xffb448);
    }
    b.box(x, 26.43, 278.78, 1.15, 0.32, 0.18, 0xffb653, p.lamp);
  }
  for (const x of [-23.6, -3.27])
    b.box(x, 19.05, 306, 0.71, 7.71, 51, 0x877a61, m.granite);
  for (const x of [-19, -15.35, -10.65, -7]) {
    for (let z = 281; z < 331; z += 6)
      b.box(x, 26.2, z, 0.41, 0.23, 3.76, 0xffd586, p.lamp);
    b.box(x, 25, 278.97, 1.68, 1.3, 0.34, steel);
    for (const s of [-1, 1])
      b.bar(
        [x, 25.29, 278.72],
        [x + s * 0.51, 25.91, 278.72],
        0.19,
        0x51ffa5,
        true
      );
  }
  for (const [i, x] of [-19, -15.35, -10.65, -7].entries())
    sedan(b, x, [314, 287, 261, 251][i], i < 2 ? -3.26 : 2.7, i + 1);
  // Cable anchor blocks and hazard stripes at the foot.
  for (const x of [-27, 0, 27]) {
    b.box(x, 19.12, 275, 2.26, 2.71, 7.76, 0xc0a57d, p.limestone);
    for (let j = 0; j < 4; j++) {
      b.box(
        x,
        19.34 + j * 0.53,
        271.05,
        2.16,
        0.24,
        0.17,
        j % 2 ? 0xffb138 : steel
      );
    }
    b.box(x, 21.83, 273, 0.69, 0.65, 0.65, 0xff8032, p.lamp);
  }
}
