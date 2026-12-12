import { hash, type V } from "./airship";
import { material as m } from "./atlas";
import type { Blocks } from "./blocks";
import { sedan } from "./cars";
import { panel as p } from "./district";
import { junction, pedestrian, tree } from "./sidewalks";
import { bench, lantern, shelter, trough } from "./street-furniture";
import { branch, crosswalk } from "./avenue-corners";
import { curb, drain } from "./cross-street";

const iron = 0x244044,
  copper = 0x477770,
  edge = 0x92b9a0,
  gold = 0xe1b475,
  stone = 0xd9bc94,
  white = 0xffedc7;
const deck = 26.56;

// Cast-iron spandrels and recessed vaults. The central span covers the
// whole moving avenue. Its piers sit on the two boarding islands.
function overpass(b: Blocks) {
  b.box(85, 25.36, 615, 65.4, 1.2, 13, iron, 0, p.asphalt, true);
  for (const x of [53, 72, 98, 117]) {
    b.box(x, 19.15, 614.7, 1.86, 5.1, 11.73, stone, p.limestone);
    b.box(x, 19.26, 614.7, 2.29, 1.07, 12.09, 0x9b8566);
    b.box(x, 23.46, 614.7, 2.58, 0.62, 12.48, copper, p.bronze);
    b.box(x, 24.06, 614.7, 3.04, 0.46, 12.73, edge);
    b.wall(x - 0.44, 21.22, 608.67, 0.88, 0, 1.59, 0xffb855, p.lamp);
    for (let k = -1; k <= 1; k++)
      b.box(x + k * 0.41, 21.16, 608.59, 0.056, 1.74, 0.11, iron);
  }
  for (const [left, right] of [
    [53, 72],
    [72, 98],
    [98, 117],
  ]) {
    const pt = (j: number, z: number): V => {
      const u = j / 18;
      return [
        left + (right - left) * u,
        22.58 + 2.44 * Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2)),
        z,
      ];
    };
    for (let j = 0; j < 18; j++) {
      const a = pt(j, 608.23),
        c = pt(j + 1, 608.23);
      b.quad(a, c, pt(j + 1, 621.4), pt(j, 621.4), 0x2d4040, p.bronze);
      b.quad([a[0], 25.89, a[2]], [c[0], 25.89, c[2]], c, a, copper, p.bronze);
      b.bar(a, c, 0.28, gold, true);
      if (j === 0) continue;
      b.box(a[0], a[1], 608.12, 0.112, 25.86 - a[1], 0.24, edge);
      b.box(a[0], 25.53, 607.93, 0.13, 0.14, 0.14, 0xccac75);
    }
    for (const k of [0.24, 0.5, 0.76]) {
      const x = left + k * (right - left);
      b.box(x, 24.34, 611, 0.43, 0.17, 3.48, 0xffc675, p.lamp, p.lamp);
      b.box(x, 24.29, 617, 0.43, 0.17, 2.83, 0xffc675, p.lamp, p.lamp);
    }
  }
  for (const z of [608.04, 621.43]) {
    b.box(85, 25.83, z, 65.64, 0.71, 0.82, copper, p.bronze);
    for (const h of [25.77, 26.47, 27.93])
      b.box(85, h, z, 65.88, 0.17, 0.9, edge, p.bronze);
    for (let i = -10; i <= 10; i++) {
      const x = 85 + i * 3.2;
      b.box(x, deck, z, 0.34, 1.46, 0.4, iron);
      b.box(x, 28.01, z, 0.48, 0.21, 0.53, gold);
      if (i === 10) continue;
      for (const s of [-1, 1])
        b.bar(
          [x + 0.19, 27.26 + s * 0.56, z],
          [x + 3.01, 27.26 - s * 0.56, z],
          0.127,
          edge,
          true
        );
      b.box(x + 1.6, 27.1, z, 0.29, 0.32, 0.43, gold);
    }
  }
  for (let i = -5; i <= 5; i++)
    b.plane(85 + i * 5.5, deck + 0.045, 615, 2.83, 0.17, white);
  for (const x of [56.2, 65.8, 75.4, 94.6, 104.2, 113.8])
    lantern(b, x, 608.12, 28.14);
  for (const s of [-1, 1]) {
    const x = 85 + s * 31.66;
    b.box(x, 26.43, 614.95, 0.67, 5.16, 12.07, 0x132634);
    b.box(x, 31.59, 614.95, 1, 0.55, 12.4, stone);
    for (const z of [609.38, 614.95, 620.52])
      b.box(x, 26.47, z, 1, 5.25, 0.55, stone);
  }
  for (const [i, x] of [61, 70, 81, 96, 106].entries())
    sedan(b, x, 618, 0, i, true, deck);
  for (const [i, x] of [90, 100, 112].entries())
    sedan(b, x, 612, -1.1, 3 + i, true, deck);
}

// A two-way cross street between the last pair of shops and the taxi
// forecourt. The far crossing spans both ranks as well as Park Avenue.
function east42nd(b: Blocks) {
  b.plane(85, 19.065, 579, 37.68, 12, 0x424f59, p.asphalt);
  crosswalk(b, 85, 572.04, 1);
  for (let i = -9; i <= 9; i++)
    b.plane(85 + i * 1.98, 19.125, 585.91, 1.08, 3.31, white, p.freestone);
  b.plane(79.81, 19.117, 588.44, 10.25, 0.38, white);
  b.plane(85, 19.094, 616.21, 19.66, 0.31, white);
  for (let j = -5; j <= 5; j++)
    b.plane(85 + j * 1.8, 19.11, 619.2, 0.91, 3.76, white, p.freestone);
  for (const side of [-1, 1]) {
    branch(b, 85, side, 579, 10.22, 8.17);
    const near = 85 + side * 10.75,
      far = 85 + side * 18.78;
    const end = 85 + side * 60.55;
    // Low returns stop the paving at the kerb instead of walling
    // off the passage between the two buildings.
    curb(b, Math.min(near, end), Math.max(near, end), 573.05, 573.86, 0.36);
    const split = 85 + side * 31.32;
    curb(b, Math.min(split, end), Math.max(split, end), 584.22, 586.98, 0.95);
    junction(b, 85, 571.4, side, m.east42, m.park);
    for (const [a, z] of [
      [near + side * 1.37, 573.27],
      [far + side * 1.63, 584.82],
    ]) {
      b.plane(a, 19.596, z, 2.38, 0.81, 0xffb842, p.freestone);
      for (const s of [-1, 1]) {
        b.box(a + s * 1.51, 19.57, z, 0.19, 0.86, 0.19, iron);
        b.box(a + s * 1.51, 20.29, z, 0.23, 0.105, 0.23, gold, p.lamp);
      }
    }
    for (let i = 0; i < 4; i++) {
      const u = 85 + side * (34.19 + i * 7.51);
      if (i % 2 === 0) lantern(b, u, 585.25);
      for (let j = 0; j < 3; j++)
        pedestrian(
          b,
          u + side * (1.7 + j),
          584.89 + hash(i * 16 + j) * 1.1,
          90 + i * 3 + j,
          false
        );
    }
    for (let j = 0; j < 9; j++)
      pedestrian(
        b,
        85 + side * (14.7 + j * 1.41),
        572.12 + hash(318 + j),
        383 + j,
        false
      );
    for (const [i, offset] of [1.27, 4.05].entries())
      pedestrian(b, far + side * offset, 586.14, 75 + i, false);
    drain(b, 85 + side * 17.49, 584.45);
    // A raised boarding island protects passengers on the station side.
    const island = 85 + side * 12.16,
      rank = 85 + side * 16.27;
    b.plane(rank, 19.054, 603.95, 5.04, 35.51, 0x3c4851, p.asphalt);
    curb(b, island - 1.42, island + 1.42, 588.31, 613.61, 1.04);
    b.plane(island, 19.596, 589.64, 2.03, 0.64, 0xffba42, p.freestone);
    b.box(island, 19.55, 590.49, 0.21, 5.16, 0.21, iron);
    b.box(island + side * 1.97, 24.41, 590.49, 4.4, 0.22, 0.21, iron);
    b.box(rank, 23.42, 590.49, 5.06, 1.49, 0.36, iron);
    b.wall(rank - 2.36, 23.54, 590.27, 4.72, 0, 1.26, white, "taxi");
    for (const s of [-1, 1]) {
      b.plane(
        rank + 2.19 * s,
        19.099,
        604.63,
        0.15,
        33.51,
        0xffbe32,
        p.freestone
      );
      for (let j = 0; j < 5; j++)
        b.box(
          rank + s * 2.26,
          19.1,
          591.8 + j * 5.44,
          0.11,
          0.05,
          0.53,
          gold,
          p.lamp,
          p.lamp
        );
    }
    for (const offset of [2.1, 6.3]) {
      const x = 85 + side * offset,
        dir = side,
        z = side > 0 ? 568.21 : 590.7;
      b.plane(x, 19.113, z - dir * 1.62, 0.34, 2.51, white);
      const tip: V = [x, 19.113, z + dir * 1.13];
      b.quad(
        [x - 0.85, 19.113, z - dir * 0.59],
        tip,
        tip,
        [x + 0.85, 19.113, z - dir * 0.59],
        white
      );
    }
  }
}

function forecourt(b: Blocks) {
  east42nd(b);
  sedan(b, 82.65, 621, -1.9, 0);
  sedan(b, 82.65, 598, -1.8, 4);
  sedan(b, 87.35, 590, 1.14, 3);
  sedan(b, 91.05, 566, 1.81, 1);
  for (const s of [-1, 1]) {
    const sidewalk = 85 + s * 25,
      island = 85 + s * 12.16,
      rank = 85 + s * 16.27;
    curb(b, sidewalk - 6.22, sidewalk + 6.22, 584.22, 621.66, 1.23);
    for (const offset of [10.79, 13.58, 18.72]) {
      const x = 85 + s * offset;
      b.box(x, 19.11, 601, 0.19, 0.54, 23, offset === 13.58 ? 0xffbc29 : stone);
    }
    for (let i = 0; i < 4; i++) {
      const z = 592.12 + i * 6.46;
      sedan(b, rank, z, s * 0.037, i % 2);
      b.plane(rank, 19.103, z + 3.18, 4.04, 0.14, white);
      b.box(island, 19.56, z, 0.21, 1.03, 0.24, iron);
      b.box(island, 20.36, z, 0.235, 0.132, 0.27, 0xffb037, p.lamp);
      pedestrian(b, island + 0.66, z + 0.77, 500 + i, false);
    }
    for (const z of [594, 606]) {
      lantern(b, 85 + s * 20.16, z);
      lantern(b, island, z);
    }
    shelter(b, sidewalk, 590, p.taxiStand);
    for (const z of [600, 611]) {
      tree(b, sidewalk - s * 3, z, z + (s + 1) * 7);
      trough(b, sidewalk + s * 1.27, z);
      bench(b, sidewalk + s * 1.23, z - 1.73);
    }
    // Queue beside the luggage, separated from the live traffic lane.
    for (let i = 0; i < 30; i++) {
      const x = sidewalk + s * (hash(359 + i * 3 + s) * 4.27 - 4.46);
      const z = 586 + hash(157 + i * 5 + s) * 20;
      if (Math.abs(z - 590) < 1.7 || Math.abs(z - 601) < 1.44) continue;
      pedestrian(b, x, z, 734 + i * 11, false);
      if (i % 3 === 0) {
        b.box(
          x + 0.47,
          19.57,
          z,
          0.38,
          0.67,
          0.51,
          i % 2 ? 0x923819 : 0x1d4257
        );
        b.box(x + 0.47, 20.22, z, 0.08, 0.34, 0.31, gold);
      }
    }
  }
  b.box(85, 19.08, 624.85, 62, 0.48, 6.24, stone, 0, p.paving);
  for (let i = 0; i < 41; i++)
    pedestrian(
      b,
      56 + hash(38 + i) * 58,
      622.42 + hash(572 + i) * 2.09,
      i + 883,
      false
    );
}

export function terminalApproach(b: Blocks) {
  for (const x of [65, 85, 105]) {
    b.box(
      x,
      25.04,
      625.27,
      16.79,
      0.72,
      5.49,
      copper,
      p.bronze,
      p.bronze,
      true
    );
    b.box(x, 24.91, 622.46, 16.97, 0.21, 0.18, 0xffba6e, p.lamp, p.lamp);
    for (let j = -3; j <= 3; j++) {
      const a = x + j * 2.01;
      b.wall(a - 0.8, 19.69, 627.92, 1.6, 0, 4.96, 0xf6b84e, p.transom);
      b.box(a, 19.65, 627.8, 0.13, 5, 0.16, iron);
      b.box(a, 22.77, 627.78, 1.71, 0.19, 0.19, iron);
      b.box(a, 24.48, 625, 0.51, 0.42, 0.51, 0xffcc79, p.lamp, p.lamp);
      b.box(a, 25.75, 625.2, 0.13, 0.22, 5.88, gold);
      b.wall(a - 0.8, 27.94, 628.33, 1.6, 0, 1.01, 0xe9ad5f, p.transom);
    }
    for (const s of [-1, 1]) {
      const a = x + s * 7.48;
      b.bar([a, 25.69, 622.68], [a, 29.21, 626.34], 0.18, gold, true);
      b.box(a, 19.56, 623.02, 0.44, 5.49, 0.46, iron, p.bronze);
      b.box(a, 24.25, 623.02, 0.79, 0.83, 0.83, gold);
    }
  }
  forecourt(b);
  overpass(b);
}
