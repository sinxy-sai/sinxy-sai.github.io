import { hash, type V } from "./airship";
import { material as m } from "./atlas";
import type { Blocks } from "./blocks";
import { sedan } from "./cars";
import { panel as p } from "./district";
import { junction, pedestrian, tree } from "./sidewalks";
import { bench, lantern, shelter, trough } from "./street-furniture";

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

function forecourt(b: Blocks) {
  sedan(b, 82.65, 621, -1.9, 0);
  sedan(b, 82.65, 598, -1.8, 4);
  sedan(b, 87.35, 590, 1.14, 3);
  sedan(b, 91.05, 566, 1.81, 1);
  for (const s of [-1, 1]) {
    const sidewalk = 85 + s * 25,
      island = 85 + s * 12.16,
      rank = 85 + s * 16.27;
    b.box(sidewalk, 19.1, 598.13, 12.44, 0.46, 47.78, 0xc6b8a4, 0, p.paving);
    b.box(island, 19.07, 597, 2.84, 0.49, 34, 0xbbab95, 0, p.paving);
    for (const offset of [10.79, 13.58, 18.72]) {
      const x = 85 + s * offset;
      b.box(x, 19.11, 595, 0.19, 0.54, 30, offset === 13.58 ? 0xffbc29 : stone);
    }
    for (let i = 0; i < 4; i++) {
      const z = 583.5 + i * 6.93;
      sedan(b, rank, z, 0, i % 2);
      b.plane(rank, 19.085, z + 3.12, 4.04, 0.14, white);
      b.box(island, 19.56, z, 0.21, 1.03, 0.24, iron);
      b.box(island, 20.36, z, 0.235, 0.132, 0.27, 0xffb037, p.lamp);
      pedestrian(b, island + 0.66, z + 0.77, 500 + i, false);
    }
    for (const z of [582, 599]) {
      lantern(b, 85 + s * 20.16, z);
      lantern(b, island, z);
    }
    shelter(b, sidewalk, 590, p.taxiStand);
    for (const z of [578, 601, 611]) {
      tree(b, sidewalk - s * 3, z, z + (s + 1) * 7);
      trough(b, sidewalk + s * 1.27, z);
      bench(b, sidewalk + s * 1.23, z - 1.73);
    }
    // Queue beside the luggage, separated from the live traffic lane.
    for (let i = 0; i < 30; i++) {
      const x = sidewalk + s * (hash(359 + i * 3 + s) * 4.27 - 4.46);
      const z = 582 + hash(157 + i * 5 + s) * 22;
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
    junction(b, 85, 577.94, s, m.east42);
    for (let i = 0; i < 6; i++)
      b.plane(85 + s * (11.89 + i * 1.42), 19.123, 576.69, 0.85, 3.6, white);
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
