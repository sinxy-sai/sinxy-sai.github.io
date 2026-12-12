import { hash, type V } from "./airship";
import type { Blocks } from "./blocks";
import { crown, oak, lime } from "./trees";
import { panel as p } from "./district";
import { material as m } from "./atlas";
import { pedestrian, tree } from "./sidewalks";
import { lantern } from "./street-furniture";
import { sedan } from "./cars";
import { bikeDock, foodCart } from "./corner";

const white = 0xefe9d2,
  yellow = 0xffb535,
  iron = 0x293b40;
const paint = 19.09;

// A chamfered curb and its inset gutter follow the same eight-sided plan.
export function curb(
  b: Blocks,
  left: number,
  right: number,
  from: number,
  to: number,
  bevel = 1.34
) {
  const outline: V[] = [
    [left, 19.56, from + bevel],
    [left + bevel, 19.56, from],
    [right - bevel, 19.56, from],
    [right, 19.56, from + bevel],
    [right, 19.56, to - bevel],
    [right - bevel, 19.56, to],
    [left + bevel, 19.56, to],
    [left, 19.56, to - bevel],
  ];
  const center: V = [(left + right) / 2, 19.56, (from + to) / 2];
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      c = outline[(i + 1) % outline.length];
    b.quad(a, c, center, center, 0xbdb3a3, p.paving);
    b.quad(a, c, [c[0], 19, c[2]], [a[0], 19, a[2]], 0x948b80);
    b.bar(a, c, 0.16, white, true);
  }
}

export function arrow(
  b: Blocks,
  x: number,
  z: number,
  d: number,
  level = paint
) {
  b.plane(x - d * 0.62, level, z, 2.4, 0.28, white, p.freestone);
  const tip: V = [x + d * 1.8, level, z];
  b.quad(
    [x + d * 0.58, level, z - 0.86],
    tip,
    tip,
    [x + d * 0.58, level, z + 0.86],
    white,
    p.freestone
  );
}

export function drain(b: Blocks, x: number, z: number) {
  b.plane(x, 19.075, z, 1.44, 0.64, iron);
  for (let i = -4; i <= 4; i++)
    b.plane(x + i * 0.145, 19.098, z, 0.045, 0.56, 0x94968d, p.bronze);
}

// The two carriageways connect Fifth to Park. Leave the junctions clear
// of both longitudinal paint and through traffic waiting at the light.
function lanes(b: Blocks) {
  for (const [left, right] of [
    [28.6, 70.8],
    [99.8, 145],
  ]) {
    const x = (left + right) / 2,
      w = right - left;
    b.plane(x, 19.036, 418, w, 20, 0x4a535a, p.asphalt);
    for (const offset of [-0.18, 0.18])
      b.plane(x, paint, 420.1 + offset, w, 0.13, yellow, p.freestone);
    for (let i = 0; i < 6; i++) {
      const a = left + 3.35 + 7 * i;
      for (const z of [415.9, 424.35])
        b.plane(a, paint, z, 3.64, 0.154, white, p.freestone);
    }
    for (const end of [left, right])
      b.plane(end, paint, 420.02, 0.32, 15.8, white, p.freestone);
    for (const d of [-1, 1]) arrow(b, x - d * 12.5, 420.08 - d * 2.15, d);
    // Protected cycle track and its painted buffer.
    b.plane(x, 19.049, 409.24, w, 3.13, 0x29947c, p.asphalt);
    for (const z of [407.88, 410.66, 411.92])
      b.plane(x, paint, z, w, 0.14, white, p.freestone);
    for (let i = 0; i < 16; i++) {
      const a = left + 1 + i * 2.53;
      b.quad(
        [a, paint, 410.74],
        [a + 0.28, paint, 410.74],
        [a + 1.27, paint, 411.84],
        [a + 0.99, paint, 411.84],
        white,
        p.freestone
      );
      if (i % 3 === 0) {
        b.box(a + 0.59, 19.05, 411.3, 0.39, 0.1, 0.27, iron);
        b.box(a + 0.59, 19.15, 411.3, 0.135, 0.87, 0.135, white, p.whiteSteel);
        b.box(a + 0.59, 19.84, 411.3, 0.142, 0.1, 0.142, 0xffad21);
      }
    }
    for (const u of [left + 4.5, x + 7]) {
      drain(b, u, 407.56);
      arrow(b, u, 409.26, 1);
    }
    for (const a of [left + 1.6, right - 1.6]) {
      b.box(a, 19.57, 406.5, 0.86, 0.24, 0.29, iron);
      b.box(a, 19.81, 406.5, 0.17, 0.98, 0.17, iron);
    }
  }
  for (const x of [25.98, 73.29, 97.55]) {
    for (let i = 0; i < 11; i++)
      b.plane(x, 19.123, 406.88 + i * 2.01, 4.05, 1.11, white, p.freestone);
    if (x < 97)
      for (let i = 0; i < 6; i++)
        b.plane(x, 19.123, 441.65 + i * 2.03, 4.06, 1.12, white, p.freestone);
  }
  // A second lane runs past the Flatiron frontage to the M23 stop.
  for (let j = 0; j < 6; j++)
    b.plane(31.6 + j * 7, paint, 446, 3.2, 0.147, white, p.freestone);
  for (const z of [440.55, 452.2])
    b.plane(49.75, paint, z, 42.28, 0.18, white, p.freestone);
  for (const x of [28.55, 70.8])
    b.plane(x, paint, 446.5, 0.33, 11.73, white, p.freestone);
  arrow(b, 41.1, 449.2, -1);
  arrow(b, 61.85, 443.06, 1);
}

function median(b: Blocks) {
  curb(b, 29.8, 69.39, 428.7, 439.6, 2.7);
  for (const x of [33.39, 65.83]) {
    b.box(x, 19.55, 434.15, 0.18, 2.71, 0.17, iron);
    b.box(x, 21.12, 434.15, 0.12, 0.94, 1.54, yellow);
    for (const s of [-1, 1]) {
      const a = x + s * 0.075;
      for (const d of [-1, 1])
        b.bar([a, 21.59, 434.6], [a, 21.59 + 0.34 * d, 433.77], 0.18, iron);
    }
  }
  // A low planted strip leaves the view of the plaza and the clock open.
  b.box(49.6, 19.56, 434.13, 27.52, 0.35, 6.94, 0xa39784, 0, p.freestone);
  b.plane(49.6, 19.94, 434.13, 26.91, 6.38, 0x3c562e);
  // Clustered, textured shrubs with a low border and small drifts of flowers.
  for (let i = 0; i < 96; i++) {
    const x = 36.9 + (i % 24) * 1.087 + hash(i) * 0.45;
    const z = 431.7 + Math.floor(i / 24) * 1.46 + hash(i + 40) * 0.43;
    const r = 0.61 + 0.47 * hash(i + 144);
    const h = (i >= 24 && i < 72 ? 0.61 : 0.31) + 0.24 * hash(i + 53);
    const seed = 552 + i;
    const hue = Math.sin(x * 0.81 + z * 0.62) > 0.35 ? lime : oak;
    crown(b, [x, 20.04 + 0.14 * r, z], r, h, hue, seed, 8);
    if (hash(seed) < 0.39)
      for (let j = 0; j < 5; j++) {
        const a = j * 2.4 + i;
        const bloom: V = [
          x + 0.4 * Math.cos(a),
          20.13 + h + 0.12 * hash(i + j),
          z + 0.38 * Math.sin(a),
        ];
        crown(b, bloom, 0.148, 0.105, i % 4 ? 0xffbc34 : 0xf47949, seed + j, 4);
      }
  }
  for (const x of [35.25, 63.92]) lantern(b, x, 434.25);
}

export function crossStreet(b: Blocks) {
  curb(b, 23.61, 74.15, 399.51, 407.08, 1.67);
  curb(b, 95.85, 145.5, 399.51, 407.08);
  bikeDock(b);
  foodCart(b, 39.3, 402.76);
  for (const x of [46, 59, 70, 102, 123, 139]) {
    tree(b, x, 405.16, x + 9);
    for (let j = 0; j < 5; j++)
      pedestrian(
        b,
        x - 3.24 + j * 1.46,
        401.14 + hash(x + j) * 1.71,
        x * 7 + j,
        false
      );
    lantern(b, x - 2.53, 405.15);
  }
  for (const x of [41, 54, 65, 111, 132])
    b.box(x, 19.56, 405.32, 0.78, 1.26, 0.72, iron, 0, m.vents);
  median(b);
  lanes(b);
  // Leave a break in eastbound traffic at Fifth, then a slower queue
  // beyond Park so the lead car stays short of the taxi rank.
  for (let i = 0; i < 4; i++)
    sedan(b, -143.5 + i * 11, 417.93, 15, [3, 0, 4, 1][i], true);
  for (let i = 0; i < 3; i++)
    sedan(b, 94 + i * 10.7, 417.93, 1.03, [2, 0, 3][i], true);
  for (let i = 0; i < 4; i++) {
    sedan(b, 36 + i * 10.4, 426.4, -0.32, i + 1, true);
    sedan(b, 49 + i * 10.4, 422.13, -1.46, [4, 1, 3, 5][i], true);
    if (i !== 1) sedan(b, 9.3 * i + 2.75, 413.92, 3.24, [3, 0, 5, 2][i], true);
  }
  for (let i = 0; i < 3; i++) {
    sedan(b, 70 - i * 11.8, 449.36, -0.83, 2 * i, true);
    sedan(b, 23 + i * 10.92, 443.26, 1.31, 2 * i + 1, true);
  }
}
