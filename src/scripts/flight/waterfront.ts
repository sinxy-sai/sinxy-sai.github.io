import { hash, type V } from "./airship";
import { material as m } from "./atlas";
import type { Blocks } from "./blocks";
import { sedan } from "./cars";
import { bus } from "./crosstown";
import { panel as p } from "./district";
import { elevation } from "./elevation";
import {
  byPlanter,
  esplanade,
  quayOpening,
  terraceX,
  wavertree,
} from "./seaport";
import { junction, pedestrian } from "./sidewalks";
import { bench, lantern, shelter } from "./street-furniture";
import { crown, deciduous, oak, lime, maple } from "./trees";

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
      i < 8 ? 0x14689c : 0x18334c
    );
    b.quad(a, c, [x, -2.6, z], [x, -2.6, z], cream);
    b.bar(a, c, 0.43, 0x189fbd, true);
    b.bar(hull(i, -4.89, 0.895), hull(i + 1, -4.89, 0.895), 0.46, cream);
    b.bar(a, hull(i, -1.21, 1), 0.12, cream);
    b.bar(hull(i, -1.21, 1), hull(i + 1, -1.21, 1), 0.16, cream);
  }
  for (const k of [0, 1]) {
    const h = -2.6 + 3.26 * k;
    const w = 22 - 7 * k;
    b.box(x, h, z, w, 3.1, 8 - 2 * k, cream);
    b.box(x, h + 3.06, z, w + 1.8, 0.36, 9 - 2 * k, k ? 0x218aae : cream);
    b.wall(
      x + w / 2 + 0.06,
      h + 0.75,
      z - 3.86 + k,
      0,
      7.72 - 2 * k,
      1.86,
      0x2e5570,
      p.windshield
    );
    for (let i = 0; i < w - 1; i += 2) {
      b.wall(
        x - w / 2 + i + 0.36,
        h + 0.75,
        z - 4.08 + k,
        1.62,
        0,
        1.86,
        i % 8 ? 0x234956 : 0xf1ad58,
        p.transom
      );
    }
    b.box(x, h + 0.4, z - 4.12 + k, w, 0.29, 0.14, 0x197ca4);
  }
  b.box(x - 4, 3.9, z, 2, 2.23, 2.8, steel);
  b.bar([x + 2, 3.9, z], [x + 2, 8, z], 0.24, cream, true);
  b.box(x + 2, 8, z, 0.52, 0.48, 0.53, 0xf15123, p.lamp);
  b.bar([x + 2, 6.3, z - 2], [x + 2, 6.3, z + 2], 0.32, cream, true);
  for (const s of [-1, 1]) {
    b.box(x - 4, 5.89, z + s * 0.94, 2.51, 0.55, 0.65, cream);
    b.box(x + 7.7, 2.31, z + s * 2.89, 0.84, 0.24, 0.24, 0xffd189, p.lamp);
  }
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
    // Ribbed canopy with a translucent clerestory above the boarding line.
    const roof = (u: number, z: number): V => [
      x + side * u * 12.6,
      11.22 - u * 3.8,
      z,
    ];
    for (let j = 0; j < 6; j++) {
      const a = 214 + j * 4;
      for (let k = 0; k < 4; k++) {
        const u = k / 4;
        b.quad(
          roof(u, a),
          roof(u, a + 4),
          roof(u + 0.25, a + 4),
          roof(u + 0.25, a),
          k === 0 ? 0x86bfcb : side === 1 ? 0x588b91 : 0x2c555c,
          k === 0 ? p.skylight : p.bronze
        );
        b.bar(roof(u, a), roof(u, a + 4), 0.13, 0x9fbfbb);
      }
      b.bar(roof(0, a), roof(1, a), 0.33, cream, true);
    }
    b.box(x + side * 12.58, 7.05, 226, 0.53, 0.45, 24, cream);
    b.box(x + side * 12.58, 6.84, 226, 0.33, 0.26, 24, 0xffc373, p.lamp);
    for (let i = 0; i < 6; i++)
      pedestrian(
        b,
        x + side * (7 + hash(i) * 2),
        216 + i * 3.8,
        535 + i,
        false,
        1.08
      );
  }
  b.box(x, 6.6, 215.7, 22.4, 0.42, 0.48, brass);
  b.wall(x - 6.5, 5.5, 214.71, 13, 0, 3.9, cream, p.pier);
  for (let j = -3; j <= 3; j++) {
    b.box(x + j * 3, 5.9, 226, 0.37, 0.33, 18, 0xffc477, p.lamp);
    pedestrian(b, x + j * 3, 240 + hash(j) * 4, 800 + j, false, 0.67);
  }
  if (x < 0) ferry(b, x + 2, 202);
}

// The street behind the parapet serves both the Woolworth entrance and
// the shopping podium. Leave the intersection with Broadway open at x=-59.
function riverStreets(b: Blocks) {
  for (const [left, right, end] of [
    [-137, -67, -59],
    [371, 522, 531],
  ]) {
    const width = right - left;
    const mid = (left + right) / 2;
    b.plane(
      (left + end) / 2,
      19.07,
      286.36,
      end - left,
      8,
      0x424d57,
      p.asphalt
    );
    b.box(mid, 19, 294.19, width, 0.56, 7.66, 0xb8a794, 0, p.paving);
    b.box(mid, 19.09, 290.41, width, 0.51, 0.27, cream);
    for (let a = left + 8; a < right - 7; a += 6)
      b.plane(a, 19.12, 286.36, 3.45, 0.2, cream);
    for (const x of [left + 3, right - 3])
      for (let k = 0; k < 7; k++)
        b.plane(x, 19.14, 283.07 + k * 1.09, 4.72, 0.63, cream);
    for (let j = 0; j * 16 < width - 11; j++) {
      const a = left + 8 + j * 16;
      lantern(b, a, 291.13);
      for (let k = 0; k < 4; k++)
        pedestrian(
          b,
          a + hash(j + k * 23) * 9,
          291.74 + hash(j * 14 + k) * 1.52,
          480 + j * 4 + k,
          false
        );
    }
  }
  bus(b, -111, 288.45, 19.07);
  shelter(b, -111, 292.62, p.bus);
  bench(b, -81.4, 292.06);
  junction(b, -59, 292.34, -1, m.broadway);
  for (const [i, x] of [
    -126, -100, -90, -83, 386, 400, 416, 438, 454, 494, 502,
  ].entries())
    sedan(b, x, i % 3 ? 284.4 : 288.6, 0, i % 5, true, 19.07);
}

// Widen two spans of the esplanade into a timber deck over the river.
function overlook(b: Blocks) {
  const x = terraceX;
  b.box(x, -1.26, 235, 36, 1.76, 22, 0x865034, 0, p.paving, true);
  for (let k = -3; k <= 3; k++) {
    const a = x + k * 6;
    b.box(a, -6.4, 224, 1.27, 8.47, 1.21, 0x554238);
    b.box(a, 2, 224, 1.36, 0.33, 1.34, brass);
    if (k % 2 === 0) lantern(b, a, 226, 0.5);
    pedestrian(b, x + k * 5.17, 227 + hash(k) * 3, 760 + k, false, 0.5);
  }
  for (const h of [1.05, 1.86]) b.box(x, h, 224, 36, 0.19, 0.22, steel);
  for (const s of [-1, 1]) {
    const side = x + s * 18;
    b.box(side, 1.86, 235, 0.23, 0.22, 22, steel);
    for (const z of [230, 236, 242, 246])
      b.box(side, -6.4, z, 0.92, 8.41, 0.93, 0x554238);
    // Each sail is tensioned between a mast and four lower posts.
    const a = x + s * 8.35;
    const peak: V = [a + s * 2, 11.8, 238.6];
    b.bar([peak[0], 0.5, peak[2]], peak, 0.53, steel, true);
    const corners: V[] = [
      [a - 7.9, 5.1, 230],
      [a + 7.9, 5.1, 230],
      [a + 7.9, 6.4, 244],
      [a - 7.9, 6.4, 244],
    ];
    for (const [i, point] of corners.entries()) {
      const next = corners[(i + 1) % 4];
      b.quad(peak, peak, next, point, i % 2 ? 0xafcaca : cream, p.whiteSteel);
      b.bar([point[0], 0.5, point[2]], point, 0.29, steel, true);
      b.bar(point, next, 0.51, steel);
    }
    b.box(a, 4.63, 230, 15.77, 0.28, 0.31, 0xffc66f, p.lamp);
    b.box(a, 0.5, 236, 10.8, 1.12, 2.4, 0x9b4d2e);
    b.box(a, 1.62, 236, 11.3, 0.21, 2.8, brass);
  }
}

// Slatted café fronts alternate with planting beds along the promenade.
function pavilion(b: Blocks, x: number, awning: number) {
  b.box(x, 0.51, 254.7, 17, 5.32, 7.86, 0x754329, m.brick);
  b.box(x, 5.82, 254.7, 19.34, 0.67, 9.61, steel, 0, p.bronze, true);
  for (let i = -3; i <= 3; i++) {
    const a = x + 2.21 * i;
    b.wall(
      a - 1.01,
      0.94,
      250.68,
      2.02,
      0,
      4.52,
      i % 3 ? 0xffb85f : 0x79a6b3,
      p.transom
    );
    b.box(a - 1.1, 0.51, 250.64, 0.21, 5.36, 0.28, steel);
    b.quad(
      [a - 1.11, 5.64, 250.62],
      [a + 1.11, 5.64, 250.62],
      [a + 1.11, 4.41, 247.55],
      [a - 1.11, 4.41, 247.55],
      i % 2 ? awning : cream
    );
    b.box(a, 4.06, 247.58, 2.21, 0.36, 0.17, i % 2 ? awning : cream);
    b.box(a, 3.96, 247.76, 1.94, 0.14, 0.19, 0xffce80, p.lamp);
  }
  for (const s of [-1, 1]) {
    b.box(x + 7.43 * s, 0.51, 247.64, 0.22, 3.77, 0.26, steel);
    b.box(x + 7.6 * s, 6.51, 255.1, 1.28, 0.44, 6.74, 0x73864b);
    b.wall(x + 8.54 * s, 1.24, 251.57, 0, 6.21, 4.05, 0xcd904c, p.transom);
    for (let i = 0; i < 7; i++)
      b.box(x + 8.72 * s, 0.53, 251.43 + i, 0.28, 5.3, 0.27, 0xb27344);
  }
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
  riverStreets(b);
  // Carry the quay and the viaduct past the farthest visible street lights.
  const span = 1380;
  b.box(0, -6.15, 262.5, span, 6.65, 33, 0xac9480, m.granite, p.paving);
  esplanade(b);
  wavertree(b);
  overlook(b);
  // Keep cyclists between the tree beds and the viaduct columns.
  b.plane(0, 0.54, 260.82, span, 3.1, 0x3a8175);
  for (const z of [259.27, 262.36]) b.plane(0, 0.57, z, span, 0.14, cream);
  b.box(0, 5.38, 270, span, 1.72, 15, steel, 0, p.asphalt, true);
  b.box(0, 5.55, 262.43, span, 0.42, 0.35, 0xab6048);
  b.box(0, 7.1, 270, span, 0.79, 0.38, 0xbfb09b);
  for (const z of [262.66, 277.22]) {
    b.box(0, 7.12, z, span, 0.7, 0.49, 0x9c927b);
    b.box(0, 8.2, z, span, 0.22, 0.24, steel);
  }
  for (const s of [-1, 1]) {
    const shops =
      s < 0 ? [-182, -112, -352, -468] : [55, 114, 234, 332, 466, 542];
    // The upper promenade stops at either abutment.
    const length = span / 2 - 28.5;
    const x = s * (28.5 + length / 2);
    b.box(x, 18.78, 280.68, length, 1.16, 3.3, 0xb9a187);
    b.box(x, 20.76, 279.32, length, 0.19, 0.21, steel);
    for (let i = 0; i < 36; i++) {
      const a = s * (37 + i * 18);
      b.box(a, 0.5, 269, 1.75, 5, 11, 0xaba28f);
      b.box(a, 4.5, 268, 4.3, 0.93, 12, 0x707476);
      b.box(a, 7.72, 263, 0.26, 0.63, 0.26, steel);
      if ((a > -145 && a < -45) || (a > 315 && a < 540 && i % 5 !== 0)) {
        const wall = elevation(b, a, 279.85, 18, 2, "south");
        for (const u of [-4.3, 4.3]) {
          const light = hash(a + u);
          wall.arch(
            u,
            8.34,
            13.7,
            3.43,
            0.58,
            0.95,
            0xdfb183,
            light < 0.2 ? 0x3a5869 : light < 0.52 ? 0xb6763b : 0xffbd72,
            8
          );
          if (light > 0.4)
            wall.panelAt(u, 13.56, 6.82, 0.41, 0.92, 0xffbf72, p.lamp);
        }
      } else if (Math.abs(a) < 445 && i % 4 !== 0) {
        for (let j = -2; j <= 2; j++) {
          const u = a + j * 3.22;
          b.wall(
            u - 1.48,
            8.55,
            278.62,
            2.96,
            0,
            8.46,
            hash(u) > 0.47 ? 0xc3824a : 0x38546a,
            p.transom
          );
          b.box(u - 1.61, 8.47, 278.55, 0.33, 8.94, 0.38, steel);
        }
        b.box(a, 13.78, 278.52, 16.2, 0.47, 0.52, steel);
        b.box(a, 17.03, 278.17, 16.6, 0.69, 1.39, 0x985531);
        b.box(a, 16.71, 277.42, 15.87, 0.25, 0.16, 0xffc980, p.lamp);
      } else {
        b.wall(a - 6, 10.1, 278.75, 12, 0, 5.84, 0x887666, m.vents);
        b.box(a, 15.94, 277.9, 13, 0.41, 1.92, steel);
        b.box(a, 16.35, 277.65, 5, 0.24, 0.32, 0xffbb72, p.lamp);
      }
      b.box(a, 7.91, 278.3, 1.1, 11, 1.32, 0x998777);
      b.box(a, 19.85, 279.38, 0.32, 1.02, 0.33, steel);
      b.box(a, -6.1, 246, 1.23, 7.71, 1.66, 0x473833);
      b.box(a, 0.88, 246, 1.34, 0.46, 1.8, brass);
      b.plane(a, 0.58, 260.82, 5.61, 0.14, 0xffce76);
      for (let k = 0; k < 3; k++) {
        for (const z of [266.45, 273.55])
          b.plane(a + k * 6, 7.16, z, 3.64, 0.16, cream);
        const u = a + k * 6;
        if (quayOpening(u)) continue;
        b.box(u, 0.51, 246.4, 0.18, 1.41, 0.19, steel);
        b.box(u, 1.9, 246.4, 6, 0.16, 0.17, brass);
        b.box(u, -0.13, 245.83, 5.8, 0.24, 0.39, 0xe59348, p.lamp);
      }
      if (!byPlanter(a) && !shops.some(center => Math.abs(a - center) < 8.7)) {
        b.box(a, 0.5, 249, 0.29, 6.11, 0.3, steel);
        b.box(a, 6.61, 249, 0.78, 0.93, 0.8, 0xffc67d, p.lamp);
        b.box(a, 7.54, 249, 1.06, 0.19, 1.09, steel);
      }
      if (!shops.some(center => Math.abs(center - a - 4) < 12.5)) {
        b.box(a + 4, 0.5, 256, 7.9, 0.65, 4.21, 0xbc9a78);
        b.box(a + 4, 0.93, 253.77, 8.37, 0.29, 0.81, 0xb67240);
        if (i < 21)
          for (const dx of [1, 2.5, 5.5, 7])
            crown(
              b,
              [a + dx, 1.48, 255.45],
              1.15,
              0.84,
              dx > 4 ? lime : oak,
              a + dx,
              5
            );
        deciduous(
          b,
          a + 4,
          1.15,
          256,
          8 + hash(i + 49) * 4,
          i % 5 ? oak : maple,
          i + s * 41,
          3.75,
          i < 9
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
        3.45,
        i < 8
      );
      for (let k = 0; k < (i <= 16 ? 3 : 1); k++) {
        const u = a + 1 + k * 2.2;
        const besideShop = shops.some(center => Math.abs(u - center) < 9.2);
        const path = besideShop ? 246.91 : byPlanter(u) ? 252.03 : 249.26;
        pedestrian(
          b,
          u,
          path + hash(i + 12 * k) * (besideShop ? 0.61 : 1.23),
          300 + 3 * i + k,
          false,
          0.51
        );
      }
      b.box(a, 7.13, 263.2, 0.23, 6.87, 0.24, steel);
      b.bar([a, 14, 263.2], [a, 14.7, 266.4], 0.22, steel, true);
      b.box(a, 14.52, 266.4, 0.82, 0.23, 1.4, 0xffce78, p.lamp);
    }
    for (let i = -15; i < 52; i++)
      sedan(
        b,
        s * (-338 + i * 18 + hash(i) * 6),
        270 + s * (i % 3 ? 2.14 : 5.43),
        s * 21.4,
        i + 18,
        true,
        7.1
      );
    landing(b, s * (s < 0 ? 83 : 96));
    for (const [j, a] of shops.entries())
      pavilion(b, a, j % 2 ? 0xb83723 : 0x206764);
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
