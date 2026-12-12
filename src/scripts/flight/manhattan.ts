import { hash, type V } from "./airship";
import { material as m } from "./atlas";
import { Blocks } from "./blocks";
import { eastRiver } from "./bridge";
import { waterfront } from "./waterfront";
import { panel as p } from "./district";
import { downtown } from "./downtown";
import { americanExpress, eightSpruce, winterGarden } from "./brookfield";
import { chase, macys, plaza, thirtyHudsonYards } from "./river-towers";
import { flatiron, grandCentral } from "./avenue";
import { midtown } from "./midtown";
import { sidewalks } from "./sidewalks";
import { dior, vuitton } from "./flagships";
import { hearst, newYorkLife, radiator } from "./madison-towers";
import { tiffany } from "./tiffany";
import { bryantPark, leonard } from "./glass-towers";
import { manufacturersTrust } from "./manufacturers-trust";
import {
  crownBuilding,
  electricBuilding,
  fortyWall,
  helmsley,
  metLife,
  newYorker,
  oneWall,
  pineStreet,
  sherryNetherland,
  standardOil,
  waldorfAstoria,
  walkerTower,
} from "./skyline";
import { dressFront } from "./facades";
import { sedan } from "./cars";
import { timesSquare } from "./times-square";
import { flatironSquare } from "./flatiron-square";
import { crosstown } from "./crosstown";
import { crossStreet } from "./cross-street";
import { avenueCorners } from "./avenue-corners";
import { eastFront, sideStreets } from "./east-end";
import { centralPark } from "./central-park";

const iron = 0x263440,
  steel = 0x55616b,
  cream = 0xffefcf;

function traffic(b: Blocks) {
  waterfront(b);
  // The first avenue starts on the exact end edge of the bridge. The
  // markings and tracks are part of the asphalt, not competing decals.
  for (const x of [13, 85, -59, 154]) {
    const start = x === 85 ? 399 : 279,
      end = x === 85 ? 624 : 914;
    const east = x === 154;
    b.plane(
      x,
      19.04,
      (start + end) / 2,
      east ? 16 : 24,
      end - start,
      0x414e59,
      p.avenue
    );
    const crossings =
      x === 85
        ? [] // E 42nd has its own four crossings and taxi lanes.
        : x === 13
          ? [384, 475, 523, 575, 634]
          : [309, 384, 475, 523, 575, 634];
    for (const z of crossings)
      for (let i = east ? -3 : -5; i <= (east ? 3 : 5); i++) {
        b.plane(x + i * 2, 19.09, z, 1.2, 4.75, 0xe1dbca);
      }
    if (x === -59 || east) {
      for (const side of [-1, 1]) {
        for (let j = 0; j < 9; j++) {
          const z = 316 + j * 8.3 + hash(x + j) * 2.6;
          sedan(b, x + side * 2.43, z, side * 1.62, j);
        }
        for (let z = 290; z < 405; z += 19) {
          const a = x + side * (east ? 9.1 : 6.15);
          b.box(a, 19.06, z, 0.19, 6.7, 0.21, steel);
          b.box(a, 25.76, z, 1.14, 0.31, 0.51, 0xffcd75, p.lamp, p.lamp);
        }
      }
    }
  }
  for (const x of [-13, 13, 85]) {
    for (const d of [-1, 1]) {
      for (let i = 0; i < 26; i++) {
        const z = 12 + i * 29 + hash(i * 97 + d) * 16;
        if (
          (x < 0 && z > 223) ||
          (x === 85 && (z < (d > 0 ? 400 : 526) || z > (d > 0 ? 506 : 635)))
        )
          continue;
        const cx = x + d * (hash(i + d * 273) > 0.56 ? 6 : 2.35);
        sedan(b, cx, z, d * 6, i);
      }
    }
  }
  b.velocity = 0;
  for (const x of [13, 85])
    for (let z = 289; z < 674; z += 23)
      for (const side of [-1, 1]) {
        if (
          (z > 390 && z < 465) ||
          z === 335 ||
          (x === 85 && (z < 465 || z > 571 || z === 519))
        )
          continue;
        // Place the light beyond the subway entrance, clear of its shop signs.
        const entrance = x === 13 && side === 1 && z === 381;
        const edge = x + side * 11.2;
        const station = entrance ? 395 : z;
        const height = entrance ? 28.5 : 26.5;
        b.bar([edge, 19, station], [edge, height, station], 0.2, steel, true);
        b.bar(
          [edge, height, station],
          [edge - 2 * side, height + 0.75, station],
          0.27,
          iron,
          true
        );
        b.box(
          edge - 2 * side,
          height + 0.5,
          station,
          1.2,
          0.24,
          0.56,
          0xffcc6a,
          p.lamp,
          p.lamp,
          true
        );
      }
  // Keep the elevated train over 34th Street, between the glass bank
  // and the flagship. The two trusses land on the cross-street sidewalks.
  const tracks = 339.18;
  const deck = 39.85;
  b.box(10, deck, tracks, 160, 1.8, 9, 0x364955, 0, 0, true);
  for (const z of [tracks - 5, tracks + 5]) {
    b.box(10, deck - 0.65, z, 155, 0.68, 0.8, 0x222e38, 0, 0, true);
    for (let i = -12; i <= 12; i++) {
      const x = i * 6 + 13;
      b.bar([x, deck - 0.1, z], [x + 3, deck + 3.4, z], 0.36, iron);
      b.bar([x + 6, deck - 0.1, z], [x + 3, deck + 3.4, z], 0.36, iron);
    }
    b.box(13, deck + 3.3, z, 148, 0.35, 0.6, 0x36404a);
    for (const x of [-4, 31.5]) {
      b.box(x, 19, z, 1.02, deck - 19, 1.16, 0x405361);
      b.box(x, 19.55, z, 1.33, 1.16, 1.37, iron);
      b.box(x, deck - 1, z, 2.67, 0.48, 1.45, iron);
      for (const side of [-1, 1])
        b.bar(
          [x, deck - 5, z],
          [x + side * 5, deck - 0.65, z],
          0.54,
          iron,
          true
        );
    }
  }
  b.wall(7.35, deck - 0.8, tracks - 5.52, 11.3, 0, 3.76, 0xffffff, m.exit);
  b.velocity = 22;
  b.across = true;
  for (let i = 0; i < 12; i++) {
    const x = -64 - i * 18.4;
    b.box(x, deck + 1.8, tracks, 18, 4.1, 4, 0xb1b8bc);
    b.wall(x - 9, deck + 2.1, tracks - 2.08, 18, 0, 3.7, 0xffffff, m.train, 3);
  }
  b.across = false;
  b.velocity = 0;
}

function waterTower(b: Blocks, x: number, y: number, z: number) {
  const point = (n: number, h: number, r: number): V => [
    x + Math.sin((n * Math.PI) / 6) * r,
    y + h,
    z + Math.cos((n * Math.PI) / 6) * r,
  ];
  for (let i = 0; i < 12; i++) {
    b.quad(
      point(i, 8, 2.55),
      point(i + 1, 8, 2.55),
      point(i + 1, 3, 2.55),
      point(i, 3, 2.55),
      i > 5 ? 0x764933 : 0x473632
    );
    for (const h of [3.5, 7.4])
      b.bar(point(i, h, 2.6), point(i + 1, h, 2.6), 0.18, iron);
    b.quad(
      point(i, 8, 2.74),
      point(i + 1, 8, 2.74),
      [x, y + 9.65, z],
      [x, y + 9.65, z],
      0x424e53
    );
    if (i % 3 === 0) b.bar(point(i, 0, 2), point(i, 3, 2), 0.34, iron);
  }
}

function storefrontBase(b: Blocks, x: number, z: number, w: number, d: number) {
  b.box(x, 19.12, z, w + 4, 0.38, d + 3, 0xb9ab99, 0, p.paving);
  b.box(x, 19.52, z, w + 0.4, 6.09, d + 0.36, 0xd8b599, m.curtain);
  b.box(x, 25.52, z, w + 2.2, 0.68, d + 1.92, iron, 0, 0, true);
}

export function manhattan(opening = false) {
  const b = new Blocks();
  let seed = 48;
  const rand = () => hash(++seed);
  eastRiver(b);
  traffic(b);
  sidewalks(b);
  avenueCorners(b);
  const tower = (
    x: number,
    z: number,
    w: number,
    d: number,
    h: number,
    style: number,
    detail = 1
  ) => {
    const hue = style === m.curtain || style === m.mirror ? 0xf7f8ff : 0xfff5e4;
    const stepping = style === m.deco || style === m.limestone;
    const lower = stepping ? h * 0.68 : h;
    // Consume the same roof variations for custom lots so the surrounding
    // skyline stays fixed when an office block changes.
    const plant = detail ? 2 + rand() * 6 : 0;
    const mast = detail ? 4 + rand() ** 2 * 26 : 0;
    const tank = detail === 2 && !stepping && rand() < 0.57;
    if (z === 305) {
      if (x === -167) return winterGarden(b, x, z);
      if (x === 193) return chase(b, x, z);
      if (x === 265) return macys(b, x + 6, z);
      if (x === 337) return plaza(b, x, z);
      // The tower and its retail podium span the last two river lots.
      if (x === 409) return thirtyHudsonYards(b, x + 36, z);
      if (x === 481) return;
      if (x === 553) return leonard(b, x, z);
    }
    if (x === -311 && z === 429) return standardOil(b, x + 15, z + 5);
    if (x === -239 && z === 367) return eightSpruce(b, x + 20, z);
    if (x === -167 && z === 429) return americanExpress(b, x, z);
    if (x === -95 && z === 549) return pineStreet(b, x + 10, z);
    if (x === 121 && z === 372) return fortyWall(b, x, z);
    if (x === -23 && z === 607) return metLife(b, x + 8, z);
    if (x === -23 && z === 665) return oneWall(b, x, z);
    if (x === 337 && z === 491) return walkerTower(b, x, z);
    if (x === 409 && z === 491) return helmsley(b, x + 18, z - 12);
    if (x === -239 && z === 925) return newYorker(b, x + 24, z - 14);
    if (x === -63 && z === 893) return bryantPark(b, x, z);
    if (x === 49 && z === 372) return manufacturersTrust(b, x, z, w, d);
    if (x === 193 && z === 677) return electricBuilding(b, x, z);
    if (x === -95 && z === 739) return crownBuilding(b, x, z);
    if (x === 265 && z === 801) return waldorfAstoria(b, x, z);
    if (x === 49 && z === 308) {
      vuitton(b, x, z, w, d);
      return;
    }
    if (x === 121 && z === 549) {
      dior(b, x, z, w, d);
      hearst(b, x + 1, z + 6, w - 14, d - 14);
      return;
    }
    if (z === 429 && (x === 193 || x === 265)) {
      eastFront(b, x, z, w, d);
      if (x === 193) tiffany(b, x, z, w, d);
      else sherryNetherland(b, x, z, w, d);
      return;
    }
    if (x === 193 && z === 491) {
      eastFront(b, x, z, w, d);
      radiator(b, x, z, w, d);
      return;
    }
    if (x === 121 && z === 490) {
      storefrontBase(b, x, z, w, d);
      newYorkLife(b, x, z, w, d);
      return;
    }
    // The western carriageway runs under the first block.
    const portal = x === -23 && z === 308;
    const lift = portal ? 8.2 : 0;
    b.box(x, 19.2 + lift, z, w, lower - lift, d, hue, style, m.roof, portal);
    if ((x === 193 || x === 265) && z >= 367 && z <= 491)
      eastFront(b, x, z, w, d);
    if (detail === 0) return;
    const cap = 19.2 + h;
    b.box(x, lower + 18.8, z, w + 1.2, 1.3, d + 1, steel);
    if (stepping) {
      b.box(
        x,
        lower + 20,
        z,
        w * 0.81,
        h * 0.22,
        d * 0.81,
        cream,
        m.deco,
        m.roof
      );
      b.box(
        x,
        h * 0.9 + 19,
        z,
        w * 0.63,
        h * 0.1,
        d * 0.64,
        cream,
        m.deco,
        m.roof
      );
    }
    b.box(x, cap + 0.38, z, w * 0.31, plant, d * 0.34, steel, m.vents);
    b.bar([x, cap, z], [x, cap + mast, z], 0.47, iron);
    b.box(x, cap + mast, z, 0.7, 0.83, 0.74, 0xff5226);
    if (detail < 2) return;
    dressFront(b, x, z, w, d, lower, style);
    if (tank) waterTower(b, x + w * 0.36, cap + 1, z - d * 0.3);
    for (let i = 0; i < 5; i++)
      b.box(
        x - w * 0.25,
        cap + 0.62,
        z - d * 0.28 + i * d * 0.14,
        4,
        2.1,
        2.54,
        0x958c80,
        m.vents
      );
    storefrontBase(b, portal ? -34.25 : x, z, portal ? 18.5 : w, d);
    for (const side of [-1, 1]) {
      b.box(
        x + side * (w * 0.5 - 0.46),
        26.2,
        z,
        w * 0.019,
        lower - 7,
        d + 0.27,
        style % 2 ? steel : 0xcfbca4
      );
      b.box(
        x + side * (w * 0.5 - 0.15),
        29,
        z - d * 0.5,
        0.17,
        lower * 0.7,
        0.21,
        0xff8029
      );
      if (stepping)
        for (let j = 1; j < 5; j++)
          b.box(
            x + side * (w * 0.5 - 0.7),
            26,
            z - d * 0.5 + j * d * 0.2,
            2.2,
            lower - 7,
            0.77,
            0xc0a88c
          );
    }
  };
  // Silhouettes of the far shore. Leave open sky between the spires.
  for (let i = -12; i <= 12; i++)
    for (let j = 0; j < 13; j++) {
      const x = 13 + i * 72 + 36,
        z = 305 + 62 * j;
      if (i >= -2 && i <= 1 && j < 7) continue;
      if (i >= -1 && i <= 1 && j >= 7) continue;
      if (i >= -3 && i <= 6 && j >= 10) continue;
      if (i === 2 && j >= 7) continue;
      const h = z > 800 ? 52 + rand() ** 2 * 108 : 46 + rand() ** 2 * 88;
      tower(
        x,
        z,
        36 + rand() * 20,
        32 + rand() * 21,
        h,
        1 + Math.floor(rand() * 7),
        Math.abs(i) < 6 && j < 8 ? 1 : 0
      );
    }
  downtown(b);
  flatiron(b);
  flatironSquare(b);
  crossStreet(b);
  crosstown(b);
  sideStreets(b);
  grandCentral(b);
  midtown(b);
  timesSquare(b);
  if (!opening) centralPark(b);
  for (const [x, z, w, d, h, skin] of [
    [-118, 891, 32, 46, 72, m.brownstone],
    [-63, 893, 27, 39, 126, m.steel],
    [192, 889, 42, 47, 162, m.limestone],
    [237, 892, 39, 42, 72, m.brick],
    [286, 890, 47, 45, 86, m.limestone],
    [340, 893, 33, 38, 74, m.deco],
  ])
    tower(x, z, w, d, h, skin, 1);
  // Broad cross street at z=432 lets the path pass diagonally between blocks.
  const rows = [
    [308, 49, 0, 38, 49, 0],
    [372, 52, 92, 62, 75, 113],
    [490, 45, 82, 0, 0, 76],
    [549, 44, 116, 84, 106, 138],
    [607, 40, 92, 116, 65, 54],
    [665, 42, 63, 54, 0, 0],
  ];
  for (let j = 0; j < rows.length; j++) {
    const [z, d, ...heights] = rows[j];
    for (let i = 0; i < 4; i++) {
      const x = -95 + i * 72,
        style = [1, 4, 7, 2, 5, 6, 3][(i + 3 * j) % 7];
      if (!heights[i]) continue;
      // The last block opens into the broad plaza at the terminal.
      const plaza = j === 4 && i >= 2;
      tower(
        plaza ? x + (i === 2 ? -10 : 10) : x,
        z,
        plaza ? 27 : 41,
        d,
        heights[i],
        style,
        2
      );
    }
  }
  return b.faces;
}
