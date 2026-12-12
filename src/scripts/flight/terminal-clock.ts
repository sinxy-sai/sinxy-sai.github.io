import { add, cross, scale, unit, type V } from "./airship";
import { material as m } from "./atlas";
import { type Blocks, tint } from "./blocks";
import { panel as p } from "./district";

const marble = 0xffe1b3,
  shadow = 0xb18962,
  crest = 0xddbb8e,
  gilt = 0xf6b954;
const mid = 85,
  center = 59.51;

// Carve a section between two points. The stone figures are modelled
// in relief but have backs and tops for the flight over the architrave.
export function carve(
  b: Blocks,
  a: V,
  c: V,
  r: number,
  s: number,
  color = marble,
  flat = 1
) {
  const dir = unit(add(c, scale(a, -1)));
  const u = unit(cross(dir, Math.abs(dir[2]) > 0.94 ? [0, 1, 0] : [0, 0, 1])),
    v = cross(u, dir);
  const section = (i: number) => {
    const angle = (i * Math.PI) / 4;
    return add(scale(u, Math.cos(angle)), scale(v, flat * Math.sin(angle)));
  };
  for (let i = 0; i < 8; i++) {
    const left = section(i),
      right = section(i + 1);
    const tone = 0.83 + 0.16 * left[0] + 0.09 * left[1];
    b.quad(
      add(a, scale(left, r)),
      add(a, scale(right, r)),
      add(c, scale(right, s)),
      add(c, scale(left, s)),
      tint(color, Math.min(1, tone))
    );
  }
}

function head(
  b: Blocks,
  x: number,
  y: number,
  z: number,
  turn: number,
  helmet: boolean
) {
  const pt = (u: number, h: number, d: number): V => [
    x + u * turn,
    y + h,
    z + d,
  ];
  const profile = [
    [0, 0.28, 0.12],
    [0.33, 0.33, 0.03],
    [0.42, 0.29, -0.19],
    [0.79, 0.54, -0.04],
    [1.25, 0.55, 0],
    [1.48, 0.38, 0.04],
    [1.58, 0, 0.09],
  ];
  for (let i = 1; i < profile.length; i++) {
    const [lo, r, a] = profile[i - 1],
      [hi, t, c] = profile[i];
    carve(b, pt(0, lo, a), pt(0.024, hi, c), r, t, marble, 1.12);
  }
  carve(b, pt(0.13, 0.71, -0.69), pt(0.05, 1.06, -0.54), 0.106, 0.07);
  for (const s of [-1, 1]) {
    carve(b, pt(0.04, 1.01, -0.55), pt(s * 0.39, 1.07, -0.43), 0.096, 0.057);
    carve(
      b,
      pt(s * 0.49, 0.72, -0.06),
      pt(s * 0.54, 1.22, -0.21),
      0.112,
      0.18,
      crest
    );
    for (let j = 0; j < 3; j++)
      carve(
        b,
        pt(s * (0.36 - 0.12 * j), 1.11, -0.39),
        pt(s * (0.54 - 0.19 * j), 1.49, -0.22),
        0.12,
        0.19,
        crest
      );
  }
  if (helmet) {
    carve(b, pt(0, 1.16, 0), pt(0, 1.34, 0), 0.72, 0.65, crest);
    carve(b, pt(0, 1.34, 0), pt(0, 1.76, 0), 0.65, 0, marble);
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++)
        carve(
          b,
          pt(s * 0.46, 1.27, -0.1),
          pt(s * (1.08 + i * 0.073), 2.17 - i * 0.27, 0.13),
          0.199,
          0,
          marble,
          0.45
        );
  }
}

function limb(b: Blocks, a: V, elbow: V, wrist: V, tip: V, r: number) {
  const line = (p: V, q: V, t: number) => add(scale(p, 1 - t), scale(q, t));
  const joints = [
    a,
    line(a, elbow, 0.29),
    elbow,
    line(elbow, wrist, 0.25),
    wrist,
    line(wrist, tip, 0.5),
    tip,
  ];
  const profile = [0.92, 1, 0.71, 0.84, 0.44, 0.56, 0.07];
  for (let i = 1; i < joints.length; i++)
    carve(b, joints[i - 1], joints[i], r * profile[i - 1], r * profile[i]);
}

function mercury(b: Blocks) {
  const pt = (u: number, y: number, d = 0): V => [mid + u, y, 624 + d];
  for (const s of [-1, 1]) {
    limb(
      b,
      pt(s * 0.51, 66.1),
      pt(s * 0.78, s > 0 ? 64.65 : 64.1, -0.63),
      pt(s * 1.26, 62.82, -0.62),
      pt(s * 1.83, 62.51, -0.96),
      0.58
    );
    // Two fans of swept overlapping stone feathers, tapering to the sky.
    for (let j = 0; j < 10; j++) {
      const a = pt(s * 0.65, 66.73 + j * 0.146, 0.39),
        c = pt(s * (3.32 + j * 0.254), 66.05 + j * 0.39, 0.54),
        end = pt(s * (4.65 + j * 0.289), 65.63 + j * 0.62, 0.74);
      carve(b, a, c, 0.47, 0.387, j % 2 ? crest : marble, 0.62);
      carve(b, c, end, 0.387, 0, marble, 0.62);
      b.bar(add(c, [0, 0, -0.23]), end, 0.077, marble);
    }
    for (let j = 0; j < 6; j++)
      carve(
        b,
        pt(s * 0.65, 67.39 + j * 0.14, -0.02),
        pt(s * (2.52 + j * 0.22), 66.4 + j * 0.66, 0.12),
        0.43,
        0.028,
        marble,
        0.56
      );
  }
  carve(b, pt(0, 65.41), pt(0.09, 66.62), 1.19, 0.89, crest, 0.66);
  carve(b, pt(0.09, 66.59), pt(-0.14, 68.29), 0.89, 1.41, marble, 0.59);
  carve(b, pt(-0.14, 68.29), pt(-0.23, 68.74), 1.41, 0.46, marble, 0.6);
  head(b, mid - 0.18, 68.52, 623.9, -1, true);
  limb(
    b,
    pt(-1.09, 68.17),
    pt(-2.22, 66.99, -0.44),
    pt(-2.96, 65.35, -0.84),
    pt(-3.26, 64.66, -0.92),
    0.414
  );
  limb(
    b,
    pt(1, 68.14),
    pt(2.52, 67.59, -0.42),
    pt(3.88, 68.22, -0.93),
    pt(4.48, 68.26, -1.21),
    0.414
  );
  for (let i = 0; i < 8; i++) {
    carve(
      b,
      pt(-1.09 + i * 0.232, 66.11, -0.41),
      pt(-1.51 + i * 0.434, 64.17 + 0.56 * Math.sin(i * 0.84), -0.82),
      0.168,
      0.26,
      i % 2 ? marble : crest,
      0.7
    );
    carve(
      b,
      pt(-1.51 + i * 0.434, 64.17 + 0.56 * Math.sin(i * 0.84), -0.82),
      pt(-1.66 + i * 0.46, 63.87 + 0.56 * Math.sin(i * 0.84), -0.76),
      0.26,
      0.01,
      marble
    );
  }
  for (let i = 0; i < 3; i++)
    carve(
      b,
      pt(-1.31, 68.4 - 0.24 * i, -0.52),
      pt(1.14, 66.54 - 0.26 * i, -0.69),
      0.24,
      0.14,
      crest
    );
  // Slim intertwined relief on the staff in Mercury's raised hand.
  const cord = (t: number, s: number): V =>
    pt(
      3.51 + 0.12 * (t - 64) + s * 0.29 * Math.sin(t * 3.2),
      t,
      -1.13 + s * 0.16 * Math.cos(t * 3.2)
    );
  b.bar(cord(64, 0), cord(70.03, 0), 0.166, crest, true);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 24; j++)
      b.bar(
        cord(65 + j * 0.19, s),
        cord(65 + (j + 1) * 0.19, s),
        0.121,
        marble
      );
    carve(
      b,
      cord(69.68, 0),
      pt(4.27 + s * 0.82, 70.34, -1.24),
      0.21,
      0.019,
      marble
    );
  }
}

function seated(b: Blocks, s: number) {
  const pt = (u: number, y: number, d = 0): V => [mid + s * u, y, 623.63 + d];
  const helmet = s > 0;
  carve(b, pt(7.3, 57.04), pt(7.05, 58.64), 1.54, 1.16, crest);
  carve(b, pt(7.05, 58.64), pt(6.53, 60.88), 1.16, 1.42, marble, 0.77);
  carve(b, pt(6.53, 60.88), pt(6.35, 61.39), 1.42, 0.49, marble, 0.73);
  head(b, mid + 6.29 * s, 61.12, 623.44, -s, helmet);
  for (const d of [-1, 1]) {
    carve(
      b,
      pt(6.45 + d * 0.37, 60.53, -0.45),
      pt(6.61 + d * 0.76, 60.03, -0.76),
      0.51,
      0.38,
      marble
    );
    carve(
      b,
      pt(6.61 + d * 0.76, 60.03, -0.76),
      pt(6.67 + d * 0.55, 59.83, -0.42),
      0.38,
      0.18,
      crest
    );
  }
  for (let i = 0; i < 5; i++)
    carve(
      b,
      pt(5.96, 58.02 + i * 0.18, -0.85),
      pt(7.94, 57.74 + 0.29 * i, -0.89),
      0.19,
      0.13,
      i % 2 ? marble : crest
    );
  limb(
    b,
    pt(5.57, 60.78),
    pt(4.83, 59.08, -0.95),
    pt(4.63, 60.79, -1.42),
    pt(5, 61.33, -1.39),
    0.46
  );
  limb(
    b,
    pt(7.69, 60.63),
    pt(8.92, 59.41, -0.58),
    pt(9.1, 58.06, -1.39),
    pt(8.72, 57.49, -1.42),
    0.44
  );
  limb(
    b,
    pt(7.23, 58, -0.54),
    pt(9.31, 58.21, -1.37),
    pt(12.14, 56.8, -1.24),
    pt(13.42, 56.58, -1.21),
    0.77
  );
  limb(
    b,
    pt(6.83, 57.91),
    pt(5.75, 58.18, -1.54),
    pt(7.18, 56.51, -1.92),
    pt(8.34, 56.31, -1.96),
    0.68
  );
  for (let i = 0; i < 9; i++) {
    const a = pt(6.2 + 0.31 * i, 58.44, -0.73);
    const c = pt(8.81 + 0.46 * i, 56.57 + 0.12 * Math.sin(i), -1.91 + i * 0.17);
    carve(b, a, c, 0.43, 0.21, i % 2 ? crest : marble);
    carve(b, c, pt(9.33 + 0.49 * i, 56.17, -1.72 + i * 0.17), 0.21, 0, marble);
  }
  if (helmet) {
    for (let j = 0; j < 4; j++)
      carve(
        b,
        pt(7.76, 61.11 - j * 0.21, -0.48),
        pt(5.79, 58.58 - j * 0.21, -0.98),
        0.18,
        0.14,
        crest
      );
    for (const j of [-1, 1])
      b.bar(
        pt(8.91, 57.73, -1.81),
        pt(8.92 + j * 0.97, 58.21, -1.83),
        0.215,
        marble,
        true
      );
  } else {
    for (let i = -2; i <= 2; i++)
      carve(
        b,
        pt(6.26 + i * 0.15, 61.94, -0.59),
        pt(6.02 + i * 0.19, 61.14 + 0.073 * Math.abs(i), -0.83),
        0.162,
        0,
        crest
      );
  }
}

export function clockGroup(b: Blocks) {
  b.box(mid, 55.78, 625.09, 28.81, 0.51, 5.46, crest, p.freestone);
  b.box(mid, 56.27, 624.66, 19.92, 0.52, 3.86, marble, p.freestone);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 6; j++) {
      const a = mid + s * (4.05 + j * 1.66);
      b.box(a, 56.09, 624.37, 1.69, 4.22 - 0.79 * j, 3.54, shadow, p.freestone);
    }
    for (let i = 0; i < 5; i++) {
      const gap = i * 0.23;
      b.bar(
        [mid + s * 4, 61.22 - gap, 624.27],
        [mid + s * 14.9, 56.3 - gap, 624.27],
        0.61,
        crest,
        true
      );
    }
    seated(b, s);
    for (let i = 0; i < 16; i++) {
      const x = mid + s * (15.47 + i * 1.24);
      b.box(x, 55.87, 625.75, 0.37, 1.44, 0.59, crest, p.freestone);
      b.box(x, 56.33, 625.75, 0.6, 0.51, 0.73, marble, p.freestone);
    }
    b.box(
      mid + s * 24.53,
      57.21,
      625.75,
      19.67,
      0.33,
      0.99,
      marble,
      p.freestone
    );
    for (const a of [15, 24.82, 33.88]) {
      const u = mid + s * a;
      b.box(u, 55.87, 625.75, 1.57, 2.01, 1.74, crest, p.freestone);
      b.box(u, 57.88, 625.75, 1.79, 0.27, 1.91, marble, p.freestone);
    }
  }
  mercury(b);
  const pt = (i: number, r: number, z: number): V => [
    mid + r * Math.sin((i * Math.PI) / 36),
    center + r * Math.cos((i * Math.PI) / 36),
    z,
  ];
  const rings = [
    [4.55, 625.71],
    [4.55, 622.85],
    [4.33, 622.53],
    [4.07, 622.52],
    [3.96, 622.21],
    [3.65, 622.18],
    [3.58, 622.36],
  ];
  for (let j = 0; j < 72; j++) {
    for (let i = 1; i < rings.length; i++) {
      const [a, z] = rings[i - 1],
        [r, t] = rings[i];
      b.quad(
        pt(j, a, z),
        pt(j + 1, a, z),
        pt(j + 1, r, t),
        pt(j, r, t),
        [0, shadow, marble, crest, gilt, 0xffd77d, shadow][i],
        i < 4 ? p.freestone : p.bronze
      );
    }
    if (j % 3 === 0)
      b.bar(pt(j, 4.03, 622.18), pt(j, 4.4, 622.42), 0.127, marble, true);
    if (j % 6 === 0)
      b.bar(pt(j, 3.63, 622.14), pt(j, 3.91, 622.14), 0.163, gilt, true);
    b.quad(
      pt(j, 4.5, 625.69),
      pt(j + 1, 4.5, 625.69),
      [mid, center, 625.69],
      [mid, center, 625.69],
      shadow
    );
  }
  b.wall(mid - 3.78, center - 3.78, 622.33, 7.56, 0, 7.56, 0xfff6ed, m.clock);
}
