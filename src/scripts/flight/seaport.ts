import { hash, type V } from "./airship";
import { material as m } from "./atlas";
import type { Blocks } from "./blocks";
import { panel as p } from "./district";
import { pedestrian } from "./sidewalks";
import { lantern } from "./street-furniture";
import { crown, deciduous, lime, oak, maple } from "./trees";

const iron = 0x233943,
  timber = 0xa65d37,
  cream = 0xffe6ba,
  glow = 0xffb85c;
const edge = 246;
export const terraceX = 394;
const berth = 250;
const planters = [-51, 145, 209];
export const byPlanter = (x: number) =>
  planters.some(a => Math.abs(x - a) < 6.8);
const garden = -134,
  wharf = 305;

export function quayOpening(x: number) {
  return (
    Math.abs(x - garden) < 22 ||
    Math.abs(x - wharf) < 21 ||
    Math.abs(x + 83) < 15.5 ||
    Math.abs(x - 96) < 15.5 ||
    Math.abs(x - terraceX) < 18 ||
    (x > 122 && x < 222) ||
    (x > -64 && x < -37)
  );
}

function rail(b: Blocks, a: V, end: V) {
  const [x, y, z] = a;
  const dx = end[0] - x,
    dz = end[2] - z;
  const count = Math.ceil(Math.hypot(dx, dz) / 3.5);
  for (let i = 0; i <= count; i++)
    b.box(
      x + (dx * i) / count,
      y,
      z + (dz * i) / count,
      0.13,
      1.46,
      0.13,
      iron
    );
  for (const h of [0.53, 1.42])
    b.bar(
      [x, y + h, z],
      [end[0], y + h, end[2]],
      h === 1.42 ? 0.21 : 0.11,
      h === 1.42 ? 0xe2bf8c : iron
    );
}

// Raised timber platforms have a visible underside and open gaps between
// the pilings. Water and the reflection pass continue underneath.
function pier(b: Blocks, x: number, front: number, w: number) {
  const z = (front + edge) / 2,
    d = edge - front;
  b.box(x, -1.45, z, w, 1.95, d, 0x754937, 0, p.paving, true);
  b.box(x, -0.52, z, w + 0.4, 0.46, d + 0.4, timber);
  for (const s of [-1, 1]) {
    const a = x + (s * w) / 2;
    for (let c = front; c < edge; c += 5.6) {
      b.box(a, -6.6, c, 1.13, 8.14, 1.29, 0x44342d);
      b.box(a, 1.31, c, 1.32, 0.41, 1.43, 0xc69763);
      if (c + 5.6 < edge) b.bar([a, -1.53, c], [a, -5.81, c + 5.6], 0.5, iron);
    }
    if (x === wharf && s < 0) {
      rail(b, [a, 0.5, front], [a, 0.5, 183]);
      rail(b, [a, 0.5, 193], [a, 0.5, edge]);
    } else rail(b, [a, 0.5, front], [a, 0.5, edge]);
  }
  for (let i = -3; i <= 3; i++) {
    const a = x + (i * w) / 8;
    b.box(a, -6.6, front, 1.2, 8.13, 1.4, 0x44342d);
    b.box(a, 1.31, front, 1.34, 0.46, 1.5, 0xc69763);
  }
  rail(b, [x - w / 2, 0.5, front], [x + w / 2, 0.5, front]);
}

function gardenTable(b: Blocks, x: number, z: number, color: number) {
  const top: V = [x, 14.1, z];
  b.box(x, 9.89, z, 0.18, 4.26, 0.18, iron);
  b.box(x, 10.77, z, 2.15, 0.21, 1.43, cream);
  for (const s of [-1, 1]) {
    b.box(x, 9.9, z + s * 1.38, 2.41, 0.54, 0.62, timber);
    b.box(x, 10.4, z + s * 1.63, 2.41, 0.56, 0.16, timber);
  }
  const rim = (j: number): V => [
    x + 2.91 * Math.cos((j * Math.PI) / 5),
    13.09,
    z + 2.91 * Math.sin((j * Math.PI) / 5),
  ];
  for (let j = 0; j < 10; j++) {
    const a = rim(j),
      c = rim(j + 1);
    const paint = j % 2 ? cream : color;
    b.quad(a, c, top, top, paint);
    b.quad(a, c, [c[0], 12.8, c[2]], [a[0], 12.8, a[2]], paint);
  }
}

// Pier 15: two glass rooms beneath a public lawn, with an open stair
// and a deep, rust-coloured fascia wrapping the upper deck.
function recreationPier(b: Blocks) {
  const x = garden;
  pier(b, x, 188, 44);
  for (const z of [208, 231]) {
    b.box(x - 3, 0.5, z, 25, 7.42, 16, 0x4b8790, p.skylight, m.roof);
    for (let j = -4; j <= 4; j++) {
      const a = x - 3 + j * 2.75;
      b.wall(
        a - 1.23,
        0.78,
        z - 8.11,
        2.46,
        0,
        6.62,
        j % 3 ? 0xffb95c : 0x76989c,
        p.transom
      );
      b.box(a - 1.32, 0.5, z - 8.18, 0.21, 7.47, 0.34, iron);
    }
    for (const s of [-1, 1]) {
      b.box(x - 3 + 13.14 * s, 0.52, z, 0.59, 7.5, 17, iron);
      for (let j = -3; j <= 3; j++)
        b.box(x - 3 + 13.47 * s, 1, z + j * 2, 0.35, 6.42, 0.6, timber);
    }
  }
  b.box(x - 2.5, 7.93, 218.5, 34.2, 1.41, 51, 0xc8582c, 0, p.paving, true);
  b.box(x - 2.5, 7.79, 193.14, 34.41, 0.29, 0.62, glow, p.lamp);
  for (const s of [-1, 1]) {
    const a = x - 2.5 + 17 * s;
    rail(b, [a, 9.34, 193], [a, 9.34, s > 0 ? 217 : 244]);
    if (s > 0) rail(b, [a, 9.34, 221], [a, 9.34, 244]);
    for (let j = 0; j < 8; j++) {
      const z = 196 + j * 6.21;
      b.box(a, 7.77, z, 0.29, 0.3, 5.86, glow, p.lamp);
      b.bar([a - 1.6 * s, 0.5, z], [a, 7.94, z], 0.47, iron, true);
    }
    lantern(b, x + 17 * s, 191, 0.52);
  }
  rail(b, [x - 19.5, 9.34, 193], [x + 14.5, 9.34, 193]);
  rail(b, [x - 19.5, 9.34, 244], [x + 14.5, 9.34, 244]);
  for (let i = 0; i < 26; i++)
    b.box(
      x + 17.4,
      0.49,
      194.46 + i * 0.91,
      5.78,
      (i + 1) * 0.34,
      0.94,
      i % 2 ? 0xbd8d60 : 0xd4a171
    );
  b.bar([x + 20.28, 1.9, 194], [x + 20.28, 10.71, 217.64], 0.22, cream, true);
  b.box(x + 17.4, 8.93, 219.21, 5.89, 0.41, 2.87, timber);
  rail(b, [x + 20.28, 9.34, 217.7], [x + 20.28, 9.34, 220.64]);
  rail(b, [x + 20.28, 9.34, 220.64], [x + 14.5, 9.34, 220.64]);
  b.box(x - 3, 9.34, 219, 23.4, 0.55, 35, 0x729347);
  for (let i = 0; i < 6; i++) {
    const z = 204 + i * 5.7;
    if (i % 2) gardenTable(b, x + 3, z - 1, i === 3 ? 0x318377 : 0xe47c2a);
    else {
      b.box(x + 3, 9.89, z, 6.1, 0.64, 1.69, timber);
      for (let k = -2; k <= 2; k += 2)
        crown(
          b,
          [x + 3 + k, 10.84, z],
          1.38,
          0.98,
          k < 0 ? lime : oak,
          160 + i + k,
          5
        );
    }
    b.box(x + 8.9, 9.37, z, 1.04, 0.61, 5.44, timber);
    if (i % 2 === 0)
      deciduous(
        b,
        x - 12,
        9.86,
        z,
        6.8 + i * 0.53,
        i === 2 ? maple : oak,
        i + 900,
        3.12,
        false
      );
    b.box(x - 5, 9.89, z, 5.4, 0.51, 1.79, timber);
    b.box(x - 5.7, 10.4, z, 3.79, 0.19, 1.63, i % 3 ? cream : 0x4a938a);
    b.bar([x - 3, 10.4, z], [x - 1.67, 11.1, z], 0.63, timber, true);
    pedestrian(b, x + 11.2, z + hash(i) * 3, 910 + i, false, 9.35);
    pedestrian(b, x + 2 * i - 7, 195 + hash(i) * 4, 950 + i, false, 9.35);
  }
}

// South Street Seaport. A covered market and two sawtooth skylights face
// the moored ship. Leave the head of the pier open for the public.
function marketPier(b: Blocks) {
  const x = wharf;
  pier(b, x, 172, 42);
  // Cross-pier from the market hall to the stern gangway.
  const landing = x - 21;
  b.box(
    (landing + berth) / 2,
    -1.45,
    188,
    landing - berth,
    1.95,
    10,
    0x754937,
    0,
    p.paving,
    true
  );
  for (const s of [-1, 1]) {
    const z = 188 + s * 5;
    rail(b, [berth, 0.5, z], [landing, 0.5, z]);
    rail(b, [berth, 0.5, z], [berth, 0.5, 188 + s * 1.6]);
    for (let a = berth; a < landing; a += 6.6) {
      b.box(a, -6.51, z, 1.05, 7.95, 1.09, 0x553728);
      b.box(a, 1.44, z, 1.12, 0.54, 1.14, glow, p.lamp);
    }
  }
  for (let i = 0; i < 6; i++)
    pedestrian(b, berth + 5 + 4 * i, 186 + hash(i) * 4, 980 + i, false, 0.5);
  for (const s of [-1, 1]) {
    const a = x + 8.22 * s;
    b.box(a, 0.5, 216, 16.26, 10.2, 47, 0xaf744f, m.brick, m.roof);
    for (let j = -2; j <= 2; j++) {
      b.wall(
        a + j * 2.96 - 1.23,
        0.75,
        192.38,
        2.46,
        0,
        8.55,
        j % 2 ? 0xf9ad52 : 0x486c78,
        p.transom
      );
    }
    b.box(a, 6.42, 191.52, 16.3, 0.75, 2.15, iron);
    b.box(a, 6.42, 190.41, 15.55, 0.28, 0.31, glow, p.lamp);
    for (const t of [-1, 1]) {
      const seam: V = [a, 15.93, 191];
      const e: V = [a + t * 8.17, 10.64, 191];
      b.quad(
        seam,
        [a, 15.93, 241],
        [e[0], 10.64, 241],
        e,
        t === 1 ? 0x406167 : 0x253b48,
        p.bronze
      );
      b.quad(seam, e, [a, 10.64, 191], seam, 0x80a6af, p.skylight);
      b.bar(seam, e, 0.59, cream, true);
      b.box(e[0], 10.48, 216, 0.67, 0.22, 50, glow, p.lamp);
      for (let j = 1; j <= 8; j++) {
        const z = 191 + j * 6;
        b.bar([a, 16, z], [e[0], 10.74, z], 0.26, 0x86a5a4);
        b.wall(
          a + 8.21 * t,
          0.81,
          z - 5.6,
          0,
          5.32,
          8.93,
          j % 3 ? 0xda8c47 : 0x3e6871,
          p.transom
        );
        b.box(a + 8.34 * t, 0.53, z, 0.41, 10.23, 0.74, iron);
      }
    }
    for (let i = 0; i < 4; i++) {
      lantern(b, x + 18 * s, 176 + 16 * i, 0.5);
      pedestrian(
        b,
        x + s * (4 + i * 3),
        176 + hash(i) * 12,
        960 + i,
        false,
        0.5
      );
    }
    deciduous(b, x + 13 * s, 0.5, 183, 8.43, oak, 532 + s, 3.4, false);
  }
}

// Broad steps descending to the river. Recessed lighting picks out
// individual landings rather than drawing a continuous line along the bank.
function riverSteps(b: Blocks, left: number, right: number) {
  const w = right - left;
  for (let j = 0; j < 9; j++) {
    const y = 0.5 - j * 0.56,
      z = 245 - j * 1.92;
    b.box(
      (left + right) / 2,
      -6.15,
      z,
      w,
      y + 6.15,
      1.94,
      j % 3 ? 0xbc8355 : 0xd1a77a
    );
    if (j % 3 === 1)
      for (let a = left + 4; a < right - 3; a += 8)
        b.wall(a - 2.66, y - 0.39, z - 1.01, 5.32, 0, 0.21, glow, p.lamp);
  }
  for (const a of [left + 0.5, right - 0.5]) {
    b.box(a, -6.5, 237.48, 1.06, 7.36, 17.2, 0x74716a, m.granite);
    b.bar([a, 1.68, 246], [a, -2.71, 229], 0.24, cream, true);
  }
}

export function esplanade(b: Blocks) {
  recreationPier(b);
  marketPier(b);
  riverSteps(b, -63, -37);
  riverSteps(b, 122, 172);
  riverSteps(b, 191, 222);
  pier(b, 181.5, 229, 19);
  for (const x of [181.5, ...planters]) {
    const z = x === 181.5 ? 235 : 249;
    b.box(x, 0.55, z, 12.5, 0.69, 4.28, 0x9d6143);
    deciduous(
      b,
      x,
      1.08,
      z,
      10.12,
      x > 150 ? maple : oak,
      x + 480,
      3.84,
      false
    );
    for (const i of [-5, -3, 3, 5])
      crown(b, [x + i, 1.55, z], 1.45, 0.82, i > 0 ? lime : oak, x + i, 5);
  }
  for (let j = 0; j < 7; j++) {
    const step = 1 + Math.floor(hash(j + 30) * 6);
    pedestrian(
      b,
      -60 + j * 3.31,
      245 - step * 1.92,
      870 + j,
      false,
      0.5 - step * 0.56
    );
  }
  for (let i = 0; i < 31; i++) {
    const x = 124 + i * 3.09;
    if (x > 171 && x < 192) continue;
    const step = 1 + Math.floor(hash(i) * 6);
    pedestrian(b, x, 245 - step * 1.92, 984 + i, false, 0.5 - step * 0.56);
  }
}

// The three-masted Wavertree is moored broadside, beyond the ferry lane.
// A curved iron hull, yards, shrouds and furled canvas share one deck.
export function wavertree(b: Blocks) {
  const x = 208,
    z = 188;
  const wood = 0xb56a35,
    hull = 0x182d34;
  const rib = (i: number, s: number, offset: number, scale = 1): V => {
    const t = i / 22;
    const half =
      7.64 * Math.pow(Math.sin(Math.PI * t), 0.56) * (0.8 + t * 0.36);
    const sheer = 2.06 * Math.pow(Math.abs(2 * t - 1), 3);
    return [x - 36 + 72 * t, offset + sheer, z - s * half * scale];
  };
  for (const s of [-1, 1]) {
    for (let i = 0; i < 22; i++) {
      const a = rib(i, s, 0),
        c = rib(i + 1, s, 0);
      b.quad(
        a,
        c,
        rib(i + 1, s, -8.44, 0.68),
        rib(i, s, -8.44, 0.68),
        hull,
        p.bronze
      );
      b.quad(a, c, rib(i + 1, 0, 0), rib(i, 0, 0), 0x9b714b);
      b.quad(rib(i, s, 1.65), rib(i + 1, s, 1.65), c, a, cream);
      b.bar(rib(i, s, 1.68), rib(i + 1, s, 1.68), 0.31, wood, true);
      b.bar(rib(i, s, -1.16), rib(i + 1, s, -1.16), 0.45, 0xd9974a);
      if (i % 2 === 1) {
        const [a, y, c] = rib(i, s, 1.7);
        b.box(a, y, c, 0.5, 0.68, 0.5, glow, p.lamp);
      }
      if (i > 1 && i < 20)
        b.bar(rib(i + 0.23, s, 0.78), rib(i + 0.71, s, 0.78), 0.69, iron);
    }
    b.bar([x - 48, 6.9, z], rib(6, s, 1.5), 0.16, iron);
    b.bar(rib(20, s, 1.65), [berth, 1.08, z - s * 4], 0.26, iron);
  }
  b.bar(rib(0, 0, 2), [x - 48, 6.9, z], 0.89, cream, true);
  b.box(x + 27, 0, z, 9.1, 3.08, 8.48, cream);
  b.box(x + 27, 3.07, z, 9.63, 0.44, 9.03, 0x905033);
  b.box(x - 9, 0, z, 9.67, 2.15, 7.76, 0x965c3c, 0, m.roof);
  let stay: V = [x - 48, 6.9, z];
  for (const [offset, h] of [
    [-22, 43],
    [0, 51],
    [22, 38],
  ]) {
    const a = x + offset;
    const top: V = [a, h, z];
    b.bar([a, 0, z], [a, h * 0.62, z], 1.16, cream, true);
    b.bar([a, h * 0.62, z], top, 0.73, 0xe2b572, true);
    b.bar(stay, top, 0.25, iron);
    b.bar(stay, [a, h * 0.67, z], 0.21, iron);
    stay = top;
    for (const s of [-1, 1]) {
      for (const dz of [-4, -1, 2, 5])
        b.bar(
          [a, h * (dz === -1 ? 0.94 : 0.6), z],
          rib(((36 + offset + dz) * 22) / 72, s, 1.65),
          0.15,
          iron
        );
    }
    for (let j = 0; j < 5; j++) {
      const width = ((13 - j * 1.72) * h) / 51;
      const y = h * (0.38 + j * 0.135);
      const end = (s: number, dy: number): V => [
        a + 0.18 * s * width,
        y + dy,
        z - s * width,
      ];
      b.bar(end(-1, 0), end(1, 0), 0.68, wood, true);
      for (const s of [-1, 1]) {
        b.bar(end(s, 0), [a, y + 4.72, z], 0.21, iron);
        b.bar(end(s, 0.04), end(s * 0.37, -0.69), 1.25, cream, true);
        b.bar(end(s * 0.37, -0.69), end(0, -0.4), 1.1, 0xffd795);
        if (j) b.bar(end(s, 0), [a + s * 6, 1.74, z], 0.12, iron);
      }
    }
    b.box(a, h * 0.6, z, 3.19, 0.68, 3.56, wood);
    b.box(a, h, z, 0.64, 0.76, 0.74, glow, p.lamp);
  }
  b.bar(stay, [x + 35, 2.6, z], 0.17, iron);
  b.wall(x + 22, 34.5, z, 5.38, 0, 3.32, cream, m.flag);
  for (const s of [-1, 1]) {
    b.bar(
      [x + 32, 4.21, z + s * 1.29],
      [berth, 1.83, z + s * 1.29],
      0.18,
      cream
    );
    b.bar(
      [x + 32, 2.72, z + s * 1.29],
      [berth, 0.55, z + s * 1.29],
      0.33,
      iron
    );
  }
  b.quad(
    [x + 32, 2.72, z + 1.31],
    [berth, 0.55, z + 1.31],
    [berth, 0.55, z - 1.31],
    [x + 32, 2.72, z - 1.31],
    timber
  );
}
