import { hash, type V } from "./airship";
import { type Blocks, tint } from "./blocks";
import { panel as p } from "./district";
import { sign } from "./retail";
import { pedestrian } from "./sidewalks";

const mid = 260,
  front = 1174;
const stone = 0xefd3ac,
  ivory = 0xffefd0,
  warm = 0xd5b48e,
  slate = 0x455863,
  zinc = 0x86a9b0;

// Leave the galleries and the approach to the steps open, including the
// crown radius of trees along the Great Lawn path.
export function museumTreeHeight(x: number, z: number, height: number) {
  if (Math.abs(x - mid) < 64 && z > front - 23 && z < front + 82) return 0;
  const distance = Math.hypot((x - mid + 25) / 32, (z - front + 26) / 39);
  return height * Math.min(1, 0.28 + 0.72 * distance * distance);
}

function arch(b: Blocks, x: number) {
  const point = (i: number, r: number, z: number): V => [
    x + r * Math.cos((i * Math.PI) / 18),
    35 + r * Math.sin((i * Math.PI) / 18),
    front - z,
  ];
  const soffit = 0xab8a69;
  b.wall(x - 4.95, 23, front - 0.12, 9.9, 0, 12, 0x253646, p.skylight);
  for (let i = 0; i < 18; i++) {
    const r = i === 8 || i === 9 ? 6.34 : 5.98;
    b.quad(
      point(i, 4.96, 0.12),
      point(i + 1, 4.96, 0.12),
      [x, 35, front - 0.12],
      [x, 35, front - 0.12],
      0x264253,
      p.skylight
    );
    b.quad(
      point(i, r, 0.87),
      point(i + 1, r, 0.87),
      point(i + 1, 4.93, 0.87),
      point(i, 4.93, 0.87),
      i % 2 ? ivory : stone,
      p.freestone
    );
    b.quad(
      point(i, 4.93, 0.87),
      point(i + 1, 4.93, 0.87),
      point(i + 1, 4.93, 0.12),
      point(i, 4.93, 0.12),
      soffit
    );
    if (i % 3 === 0)
      b.bar([x, 35, front - 0.21], point(i, 4.93, 0.21), 0.15, warm);
  }
  for (let i = -2; i <= 2; i++) {
    const u = x + i * 1.96;
    b.box(
      u,
      23,
      front - 0.23,
      1.67,
      5.46,
      0.16,
      i % 2 ? 0xa06c3d : 0x523c2d,
      p.transom
    );
    b.box(u + 0.96, 23, front - 0.26, 0.16, 12, 0.2, warm);
  }
  for (const y of [28.6, 31.75, 34.94])
    b.box(x, y, front - 0.32, 10, 0.29, 0.26, ivory, p.freestone);
  for (const s of [-1, 1])
    b.box(x + s * 5.38, 23, front - 0.5, 0.94, 12, 0.82, stone, p.freestone);
}

function column(b: Blocks, x: number) {
  const z = front - 2.37;
  const at = (n: number, h: number, r: number): V => {
    const a = (Math.PI * n) / 8;
    return [x + Math.cos(a) * r, h, z + Math.sin(a) * r];
  };
  b.box(x, 22.5, z, 2.46, 2.42, 2.57, stone, p.freestone, p.freestone);
  for (let i = 0; i < 16; i++) {
    b.quad(
      at(i, 40.48, 0.82),
      at(i + 1, 40.48, 0.82),
      at(i + 1, 24.92, 0.98),
      at(i, 24.92, 0.98),
      i % 2 ? ivory : stone,
      p.freestone
    );
  }
  b.box(x, 40.48, z, 2.21, 1.18, 2.12, warm, p.freestone, p.freestone);
  b.box(x, 41.66, z, 2.7, 0.68, 2.84, ivory, p.freestone, p.freestone);
}

// A pair of pitched glazing planes per gallery. Alternating bays catch
// the warm sky at slightly different angles on the bank over the lawn.
function lantern(
  b: Blocks,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number
) {
  b.box(x, y, z, w + 1, 1, d + 1, slate);
  for (const s of [-1, 1]) {
    const a = (t: number): V => [x, y + 3.89, z + d * t];
    const e = (t: number): V => [x + s * w * 0.5, y + 1, z + d * t];
    b.quad(
      a(-0.5),
      a(0.5),
      e(0.5),
      e(-0.5),
      s < 0 ? zinc : 0x698a98,
      p.skylight
    );
    for (let i = -4; i <= 4; i++) b.bar(a(i / 8), e(i / 8), 0.27, 0xc6c6b4);
    for (const t of [-0.5, 0.5])
      b.quad(a(t), e(t), [x, y + 1, z + d * t], a(t), 0x9ab6bd, p.skylight);
  }
  b.box(x, y + 3.8, z, 0.58, 0.24, d + 0.38, ivory);
}

function gallery(
  b: Blocks,
  x: number,
  z: number,
  width: number,
  depth: number,
  h: number
) {
  const f = z - depth / 2;
  b.box(x, 19.4, z, width, h - 19.4, depth, stone, p.freestone, p.freestone);
  b.box(
    x,
    h - 1.6,
    z,
    width + 1.38,
    1.89,
    depth + 1.31,
    ivory,
    p.freestone,
    p.freestone
  );
  for (const y of [23.5, h - 3.41])
    b.box(x, y, f, width + 0.46, 0.53, 1.22, warm, p.freestone, p.freestone);
  for (const side of [-1, 1]) {
    const edge = x + side * width * 0.5;
    for (let i = 0; i < Math.floor(depth / 5); i++) {
      const a = f + 2.6 + i * 5;
      b.wall(
        edge + 0.15 * side,
        25,
        a - 1.26,
        0,
        2.52,
        h - 31,
        slate,
        p.skylight
      );
      b.box(edge, 24, a + 2.16, 0.92, h - 27, 0.74, ivory, p.freestone);
    }
  }
  for (let i = -2; i <= 2; i++) {
    const u = x + i * width * 0.188;
    b.wall(u - 1.27, 25, f - 0.12, 2.54, 0, h - 29.6, slate, p.skylight);
    b.box(
      u,
      h - 4.42,
      f - 0.35,
      3.45,
      0.57,
      0.74,
      ivory,
      p.freestone,
      p.freestone
    );
    b.box(
      u,
      24.25,
      f - 0.34,
      3.15,
      0.47,
      0.75,
      ivory,
      p.freestone,
      p.freestone
    );
  }
  lantern(b, x, h + 0.3, z, width * 0.65, depth * 0.81);
}

// The flight compresses the blocks along Fifth Avenue. Turn the Great
// Hall toward the approach while keeping the museum east of the lawn.
export function metMuseum(b: Blocks) {
  b.box(mid, 19.3, 1203, 117, 0.28, 95, 0xc7b296, 0, p.paving);
  b.plane(251, 19.59, 1204, 128, 91, 0x253139, p.contact);
  for (const s of [-1, 1]) {
    gallery(b, mid + s * 41.5, 1205, 29, 47, 39.25);
    gallery(b, mid + s * 40, 1238, 29, 18, 34.6);
    gallery(b, mid + s * 13.5, 1226, 25.95, 42, 38.52);
    b.box(
      mid + s * 41.5,
      19.59,
      1177.66,
      29,
      2.4,
      7.62,
      warm,
      p.freestone,
      p.freestone
    );
    const court = mid + s * 41.5;
    b.box(court, 19.58, 1167, 20, 0.62, 7.4, ivory, p.freestone, p.freestone);
    b.plane(court, 20.23, 1167, 18.86, 6.2, 0x598d9a, p.skylight);
    for (let j = -3; j <= 3; j++) {
      const x = court + j * 2.39;
      b.bar(
        [x, 20.22, 1167],
        [x, 22.15 + 0.78 * Math.cos(j), 1167],
        0.19,
        0xd1e9f6
      );
    }
  }
  b.box(mid, 19.57, 1191, 54, 25.52, 34, stone, p.freestone, p.freestone);
  for (let j = -1; j <= 1; j++) {
    arch(b, mid + j * 15);
    lantern(b, mid + j * 15, 45.09, 1192, 12.5, 23);
  }
  // Broad steps with solid stone cheek walls and a recessed landing.
  for (let i = 0; i < 12; i++) {
    const z = 1158.65 + i * 0.91;
    b.box(
      mid,
      19.57,
      z,
      49,
      0.294 * (i + 1),
      0.92,
      i % 2 ? ivory : stone,
      p.freestone,
      p.freestone
    );
    for (const s of [-1, 1])
      b.box(
        mid + 25 * s,
        19.57,
        z,
        1.24,
        1.17 + 0.294 * (i + 1),
        0.92,
        warm,
        p.freestone,
        p.freestone
      );
  }
  b.box(mid, 19.55, 1171.6, 52, 3.53, 4.9, warm, p.freestone, p.freestone);
  b.box(mid, 42.34, 1172.42, 54, 3.47, 5.17, stone, p.freestone, p.freestone);
  b.box(mid, 45.81, 1172.11, 55, 0.95, 6.14, ivory, p.freestone, p.freestone);
  for (const i of [-1.5, -0.5, 0.5, 1.5]) {
    const x = mid + 15 * i;
    for (const s of [-1, 1]) column(b, x + 1.35 * s);
    b.box(x, 46.76, 1172.18, 5.95, 3.31, 5.76, warm, p.freestone, p.freestone);
    b.box(x, 50.07, 1172.18, 4.57, 1.54, 4.71, stone, p.freestone, p.freestone);
    if (Math.abs(i) > 1) {
      b.box(x, 41.79, 1169.28, 6.71, 0.35, 0.39, 0x56473d);
      b.wall(x - 3.02, 28.62, 1169.13, 6.04, 0, 13.22, 0xffffff, sign.met);
    }
  }
  for (let i = 0; i < 41; i++) {
    const step = Math.floor(hash(i + 481) * 12);
    pedestrian(
      b,
      mid + 42 * (hash(i + 903) - 0.5),
      1158.65 + 0.91 * step,
      i + 850,
      false,
      19.57 + 0.294 * (step + 1)
    );
  }
  // Cleopatra's Needle stands between the lawn and the west galleries.
  const x = 199,
    z = 1177;
  b.box(x, 19.5, z, 6, 2.25, 6, warm, p.freestone, p.freestone);
  b.box(x, 21.75, z, 4.2, 1.74, 4.2, slate);
  for (let i = 0; i < 4; i++) {
    const at = (j: number, h: number, r: number): V => [
      x + Math.cos((j * Math.PI) / 2) * r,
      h,
      z + Math.sin((j * Math.PI) / 2) * r,
    ];
    b.quad(
      at(i, 41, 1),
      at(i + 1, 41, 1),
      at(i + 1, 23.49, 1.65),
      at(i, 23.49, 1.65),
      tint(stone, 0.65 + i * 0.1),
      p.freestone
    );
    b.quad(
      at(i, 43.26, 0),
      at(i, 43.26, 0),
      at(i + 1, 41, 1),
      at(i, 41, 1),
      ivory,
      p.freestone
    );
  }
}
