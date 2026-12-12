import { hash, type V } from "./airship";
import { material as m } from "./atlas";
import { type Blocks, tint } from "./blocks";
import { panel as p } from "./district";
import { cornice, elevation } from "./elevation";
import { carve } from "./terminal-clock";

const sides = ["west", "south", "east", "north"] as const;
const stone = 0xe5dbc6,
  gilt = 0xdab071,
  onyx = 0x162633,
  blue = 0x73e1d7;
type Front = ReturnType<typeof elevation>;

function atlasClock(b: Blocks, f: Front) {
  const patina = 0x56847b;
  const at = (u: number, h: number, out = 2.21) => f.point(u, 26.58 + h, out);
  f.block(0, 26.19, 4.27, 0.4, 2.99, 2.07, gilt, p.bronze);
  const hip = at(-0.37, 1.38),
    shoulders = at(0.15, 2.73);
  carve(b, hip, shoulders, 0.41, 0.72, patina);
  carve(b, at(0.33, 2.79, 2.61), at(0.51, 3.48, 2.71), 0.36, 0.32, patina);
  for (const s of [-1, 1]) {
    const knee = at(s * 0.82, 1, 2.26 + s * 0.32);
    carve(b, hip, knee, 0.39, 0.23, patina);
    carve(b, knee, at(s * 1.13, 0.08), 0.23, 0.17, patina);
    const elbow = at(1.36 * s, 2.89);
    carve(b, shoulders, elbow, 0.33, 0.21, patina);
    carve(b, elbow, at(s * 1.35, 4.34), 0.23, 0.14, patina);
  }
  const rim = (i: number, out: number): V =>
    at(
      1.94 * Math.sin((i * Math.PI) / 14),
      5 + 1.94 * Math.cos((i * Math.PI) / 14),
      out
    );
  for (let i = 0; i < 28; i++) {
    b.quad(
      rim(i, 2.86),
      rim(i + 1, 2.86),
      rim(i + 1, 1.79),
      rim(i, 1.79),
      patina,
      p.bronze
    );
    b.bar(rim(i, 2.86), rim(i + 1, 2.86), 0.18, gilt);
  }
  f.panelAt(0, 29.64, 3.88, 3.88, 2.87, 0xffffff, m.clock);
}

function displayWindows(b: Blocks, f: Front) {
  const pitch = (f.width - 2.08) / 5;
  f.block(0, 19.56, f.width, 14.81, 0.96, 1.09, stone, p.freestone);
  for (let i = -2; i <= 2; i++) {
    const u = i * pitch,
      w = pitch - 0.89;
    f.block(u, 19.56, w, 14.46, 1.08, 0.18, onyx, p.bronze);
    f.panelAt(u, 19.75, w - 0.49, 14, 1.13, i ? 0x387479 : 0xa5804e, p.transom);
    for (const y of [20.04, 24.82, 26.03, 32.89])
      f.block(u, y, w, 0.14, 1.36, 0.27, gilt, p.bronze);
    for (const s of [-1, 1]) {
      f.block(
        u + s * (w / 2 - 0.13),
        19.6,
        0.19,
        14.41,
        1.41,
        0.42,
        gilt,
        p.bronze
      );
      f.block(u + (s * w) / 6, 19.6, 0.12, 14.3, 1.24, 0.21, onyx);
    }
    if (i === 0) continue;
    f.block(u, 20.42, w - 0.64, 4.19, 1.34, 0.22, 0xffdc9a, p.transom);
    f.block(u, 20.51, w - 0.72, 0.9, 1.68, 0.41, onyx, p.bronze);
    f.block(u, 24.44, w - 0.57, 0.14, 1.59, 0.25, 0xffebb9, p.lamp);
    // A ribbon wraps each blue box, including the projecting lid.
    for (const j of [-1, 1]) {
      const a = u + 0.81 * j,
        h = j === 1 ? 1.44 : 0.89;
      f.block(a, 21.41, 1.21, h, 1.68, 0.38, blue);
      f.block(a, 21.41 + h, 1.32, 0.23, 1.73, 0.42, blue);
      f.block(a, 21.41, 0.19, h + 0.24, 1.76, 0.08, 0xfff7ed);
      f.block(a, 21.41 + h * 0.6, 1.24, 0.16, 1.76, 0.08, 0xfff7ed);
    }
  }
  atlasClock(b, f);
  for (const s of [-1, 1]) {
    const u = s * pitch * 1.71 - 1.86;
    b.bar(f.point(u, 29.1, 1.36), f.point(u, 33.44, 5.27), 0.17, gilt, true);
    const pt = (t: number, drop: number) =>
      f.point(
        u + 0.42 * Math.sin(t * 5 + drop * 0.23) + 3.82 * t,
        33.35 - drop - 0.35 * t,
        5.18 - 0.38 * t
      );
    for (let i = 0; i < 8; i++) {
      const a = i / 8,
        c = (i + 1) / 8;
      b.quad(
        pt(a, 0),
        pt(c, 0),
        pt(c, 4.46),
        pt(a, 4.46),
        tint(blue, 0.79 + 0.21 * Math.cos(a * 6.28)),
        p.skylight
      );
    }
  }
}

// A three-storey volume of slumped glass above the stone flagship. Each
// scallop faces a slightly different bearing as the camera rounds 23rd St.
function glassAddition(b: Blocks, x: number, z: number, w: number, d: number) {
  b.box(x, 58, z, w - 1.4, 3.18, d - 1.4, 0x366471, m.curtain, m.roof);
  for (const side of sides) {
    const f = elevation(b, x, z, w, d, side);
    const count = Math.round(f.width / 2.47),
      pitch = f.width / count;
    for (let i = 0; i < count; i++) {
      const pt = (a: number, y: number) =>
        f.point(
          -f.width / 2 + (i + a) * pitch,
          y,
          0.39 * Math.sin(a * Math.PI)
        );
      const glass = [0x459fa6, 0x6cbbbf, 0x8cdad2, 0x4f919f];
      for (let j = 0; j < 4; j++) {
        const a = j / 4,
          c = a + 0.25;
        for (let level = 0; level < 3; level++) {
          const y = 61 + level * (10 / 3),
            high = y + 10 / 3;
          const light = hash(Math.floor(i / 2) + level * 32);
          b.quad(
            pt(a, high),
            pt(c, high),
            pt(c, y + 0.28),
            pt(a, y + 0.28),
            light > 0.87
              ? tint(0xffd996, 0.67 + j * 0.08)
              : tint(glass[j], 0.58 + light * 0.47),
            p.skylight
          );
          b.quad(
            pt(a, y + 0.28),
            pt(c, y + 0.28),
            pt(c, y),
            pt(a, y),
            onyx,
            p.bronze
          );
        }
        b.bar(pt(a, 71), pt(c, 71), 0.29, 0xbce3e0);
      }
      b.bar(pt(0, 61), pt(0, 71), 0.24, onyx, true);
    }
  }
  b.plane(x, 71, z, w, d, 0x546d76, m.roof);
  b.plane(x, 61, z, w, d, onyx);
  b.box(x, 71, z, w * 0.5, 1.61, d * 0.65, 0x516471, m.vents, m.roof);
}

export function tiffany(b: Blocks, x: number, z: number, w: number, d: number) {
  b.box(x, 25.62, z, w, 32.64, d, stone, p.freestone, m.roof);
  for (const side of sides) {
    const front = side === "west",
      f = elevation(b, x, z, w, d, side);
    if (front) {
      displayWindows(b, f);
      f.panelAt(0, 24.96, 5.41, 0.92, 1.45, 0xffffff, "tiffany");
    }
    const n = front || side === "east" ? 5 : 9,
      pitch = (f.width - 2.08) / n;
    const foot = front ? 40 : 26.44;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5 - n / 2) * pitch;
      const width = pitch - 1.62;
      f.block(u, foot, width, 56.7 - foot, 0.17, 0.27, onyx, p.bronze);
      f.panelAt(
        u,
        foot + 0.21,
        width - 0.53,
        56.18 - foot,
        0.23,
        0xb2d0ce,
        m.steel,
        3 / 16,
        front ? 0.5 : 1
      );
      for (const s of [-1, 1]) {
        f.block(
          u + (s * width) / 2,
          foot,
          0.23,
          56.72 - foot,
          0.48,
          0.5,
          0xc9b797,
          p.freestone
        );
        f.block(
          u + (s * (width - 0.51)) / 6,
          foot,
          0.09,
          56.52 - foot,
          0.31,
          0.09,
          gilt,
          p.bronze
        );
      }
      for (let j = 1; j < (front ? 4 : 8); j++)
        f.block(
          u,
          foot + (j * (56.45 - foot)) / (front ? 4 : 8),
          width - 0.35,
          0.42,
          0.38,
          0.18,
          onyx,
          p.bronze
        );
    }
    f.block(0, 57.31, f.width, 0.23, 0.73, 0.49, 0x75e2d9, p.lamp);
  }
  cornice(b, x, z, w, d, 58.13, stone, 0.92);
  glassAddition(b, x, z, w - 2.24, d - 2.24);
}
