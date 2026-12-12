import { hash } from "./airship";
import { material as m } from "./atlas";
import type { Blocks } from "./blocks";
import { sedan } from "./cars";
import { arrow, curb, drain } from "./cross-street";
import { panel as p } from "./district";
import { sign } from "./retail";
import { junction, pedestrian, tree } from "./sidewalks";
import { bench, lantern } from "./street-furniture";

const stripe = 0xffefcf,
  iron = 0x263343,
  gold = 0xffb138;

export function crosswalk(b: Blocks, x: number, z: number, direction: number) {
  for (let i = -5; i <= 5; i++)
    b.plane(x + 1.94 * i, 19.122, z, 1.03, 3.38, stripe, p.freestone);
  b.plane(
    x + direction * 5,
    19.107,
    z - direction * 2.49,
    9.55,
    0.32,
    stripe,
    p.freestone
  );
}

// Wrap the ground-floor shops into the return under the cornice. The
// outer edge of each canopy and its lights follow the actual setback.
function shops(b: Blocks, x: number, z: number, brands: number[]) {
  for (const [j, brand] of brands.entries()) {
    const a = x + j * 8.16;
    const canvas = [0x183e38, 0x962d22, 0x132837, 0x584832][j % 4];
    b.box(a, 19.55, z, 8.14, 5.55, 0.28, iron);
    for (let i = -2; i <= 2; i++) {
      const u = a + i * 1.54;
      b.wall(
        u - 0.68,
        19.73,
        z - 0.16,
        1.37,
        0,
        3.23,
        i === 0 ? 0x3f4744 : 0xcf9251,
        p.transom
      );
      b.wall(u - 0.68, 22.39, z - 0.2, 1.37, 0, 0.092, stripe, p.lamp);
      b.wall(u - 0.68, 20.44, z - 0.24, 1.37, 0, 0.09, iron);
    }
    b.wall(a - 3.97, 23.66, z - 0.21, 7.94, 0, 1.93, 0xfff4e1, brand);
    for (let i = 0; i < 14; i++) {
      const u = a - 4.02 + 0.574 * i;
      const shade = i % 2 && j % 2 ? 0xe8ce9d : canvas;
      b.quad(
        [u, 23.68, z - 0.26],
        [u + 0.574, 23.68, z - 0.26],
        [u + 0.574, 23.08, z - 1.33],
        [u, 23.08, z - 1.33],
        shade
      );
      b.wall(u, 22.82, z - 1.33, 0.574, 0, 0.26, shade);
    }
    b.box(a, 22.91, z - 0.84, 7.94, 0.08, 0.12, 0xffc374, p.lamp, p.lamp);
  }
}

// Park's west branch narrows to a single lane past the Flatiron terrace.
// Stop the queues short of the crosswalk even at the end of the flythrough.
export function branch(
  b: Blocks,
  x: number,
  side: number,
  z: number,
  width: number,
  apron = 0
) {
  // At the terminal each branch begins beyond the boarding lane.
  const center = x + side * (36 + apron / 2),
    mouth = x + side * apron,
    run = 48 - apron,
    narrow = width < 5;
  b.plane(center, 19.054, z, run + 4, width, 0x46515a, p.asphalt);
  for (const s of [-1, 1]) {
    b.plane(
      center,
      19.101,
      z + s * (width / 2 - 0.34),
      run,
      0.136,
      stripe,
      p.freestone
    );
    if (!narrow)
      b.plane(center, 19.096, z + s * 0.135, run, 0.113, gold, p.freestone);
    drain(b, mouth + side * 16, z + s * (width / 2 - 0.42));
  }
  const n = narrow ? 3 : 6;
  for (let j = 0; j < n; j++)
    b.plane(
      mouth + side * 12.64,
      19.117,
      z + ((j + 0.5) / n - 0.5) * width,
      3.52,
      (width / n) * 0.53,
      stripe,
      p.freestone
    );
  const lane = narrow ? 0 : side * width * 0.246;
  b.plane(
    mouth + side * 15.12,
    19.115,
    z + lane,
    0.32,
    narrow ? width - 0.21 : width * 0.46,
    stripe
  );
  arrow(b, mouth + side * 26, z + lane, -side);
  for (let j = 0; j < 4; j++) {
    sedan(
      b,
      mouth + side * (20.6 + 9.17 * j),
      z + lane,
      -0.104 * side,
      (x + j * 3 + (side + 1) * 2) % 5,
      true
    );
    if (!narrow)
      sedan(
        b,
        mouth + side * (22 + (11 - apron / 3) * j),
        z - lane,
        0.48 * side,
        j + 2,
        true
      );
  }
}

export function avenueCorners(b: Blocks) {
  for (const [x, z, name] of [
    [13, 339.18, sign.east34],
    [85, 519.8, sign.east40],
  ]) {
    const park = x === 85;
    b.plane(x, 19.068, z, 21.4, park ? 13.17 : 11.16, 0x424f59, p.asphalt);
    crosswalk(b, x, z - (park ? 6.82 : 5.75), 1);
    crosswalk(b, x, z + (park ? 6.64 : 5.79), -1);
    branch(b, x, 1, z, park ? 9.61 : 8.16);
    if (park) branch(b, x, -1, 523.43, 3.81);
    else branch(b, x, -1, z, 8.16);
    junction(b, x, z + (park ? 6.97 : 5.74), park ? -1 : 1, name);
    for (const s of [-1, 1]) {
      const far = park ? 525.36 : 343.32,
        wall = park ? 526.74 : 345.73;
      const left = s === 1 ? x + 10.8 : x - 60.5,
        right = s === 1 ? x + 60.5 : x - 10.8;
      curb(b, left, right, far, wall + 0.23, 0.61);
      if (!park || s === 1) {
        const near = park ? 514.93 : 335.04;
        // Leave the bridge underpass clear on the west side.
        curb(b, s === -1 ? x - 15.79 : left, right, near - 2.53, near, 0.62);
        if (s === 1) {
          lantern(b, x + 12.03, near - 1.12);
          tree(b, x + 22, near - 1.17, 153 + x);
          bench(b, x + 29, near - 1.02);
          for (let j = 0; j < 7; j++)
            pedestrian(
              b,
              x + 14 + j * 0.89,
              near - 0.61 - hash(184 + j) * 1.08,
              191 + j,
              false
            );
        }
      }
      if (!park || s < 0)
        shops(b, s < 0 ? x - 52 : x + 19.92, wall, [
          sign.starbucks,
          m.pizza,
          sign.muji,
          sign.dunkin,
          m.books,
        ]);
      const a = x + s * 15.58;
      b.box(a, 19.56, far + 1.16, 0.27, 5.51, 0.26, iron);
      b.wall(
        a - 1.94,
        23.66,
        far + 0.99,
        3.88,
        0,
        0.98,
        0xffffff,
        park ? m.park : sign.fifth
      );
      b.wall(a - 1.53, 22.78, far + 0.99, 3.06, 0, 0.78, stripe, m.oneWay);
      b.box(a, 21, far + 1.14, 0.92, 1.33, 0.81, gold);
      b.wall(a - 0.36, 21.13, far + 0.72, 0.72, 0, 1.06, iron);
      b.wall(a - 0.17, 21.39, far + 0.68, 0.34, 0, 0.5, 0xff440b, p.lamp);
      for (let j = 0; j < 4; j++) {
        const u = x + s * (11.4 + j * 0.97);
        b.box(u, 19.55, far + 0.45, 0.2, 0.91, 0.2, iron);
        b.box(u, 20.24, far + 0.45, 0.21, 0.088, 0.21, gold, p.lamp);
        pedestrian(b, u, far + 1.35 + hash(j + x) * 0.54, x + j + 13, false);
      }
      for (const k of [20, 35, 51]) {
        const u = x + s * k;
        lantern(b, u, far + 0.52);
        for (let i = 0; i < 4; i++)
          pedestrian(
            b,
            u + s * (1.65 + 1.78 * i),
            far + 0.46 + hash(k + i) * 0.5,
            k + x + i,
            false
          );
      }
    }
  }
}
