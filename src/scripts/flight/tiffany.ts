import { hash, type V } from "./airship";
import { material as m } from "./atlas";
import type { Blocks } from "./blocks";
import { finish, panel as p } from "./district";
import { cornice, elevation } from "./elevation";
import { carve } from "./terminal-clock";

const sides = ["west", "south", "east", "north"] as const;
const stone = 0xe5dbc6,
  gilt = 0xdab071,
  onyx = 0x162633,
  blue = 0x73e1d7;
type Front = ReturnType<typeof elevation>;

function atlasClock(b: Blocks, f: Front) {
  const patina = 0x68998c;
  const at = (u: number, h: number, out = 2.21) => f.point(u, 26.58 + h, out);
  f.block(0, 26.19, 4.27, 0.4, 2.99, 2.07, gilt, finish.gilding);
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
  const rim = (i: number, out: number, r = 2.14): V =>
    at(
      r * Math.sin((i * Math.PI) / 14),
      5 + r * Math.cos((i * Math.PI) / 14),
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
    b.quad(
      rim(i, 2.86, 2.32),
      rim(i + 1, 2.86, 2.32),
      rim(i + 1, 3.02, 2.07),
      rim(i, 3.02, 2.07),
      gilt,
      finish.gilding
    );
  }
  f.panelAt(0, 29.44, 4.28, 4.28, 2.89, 0xffffff, m.clock);
}

function displayWindows(b: Blocks, f: Front) {
  const pitch = (f.width - 2.08) / 5;
  f.block(0, 19.56, f.width, 14.81, 0.96, 1.09, stone, finish.marble);
  for (let i = -2; i <= 2; i++) {
    const u = i * pitch,
      w = pitch - 0.89;
    f.block(u, 19.56, w, 14.46, 1.08, 0.18, onyx, p.bronze);
    f.panelAt(
      u,
      19.75,
      w - 0.49,
      14,
      1.13,
      i ? 0x106b6d : 0x4c3927,
      finish.gallery
    );
    // A pair of double-height brass reveals with silk and a hanging
    // cascade of warm lights behind the second-storey glazing.
    if (i) {
      for (let j = -2; j <= 2; j++) {
        const drop = 1.91 + hash(33 * i + j) * 2.49;
        const a = u + j * w * 0.128;
        f.panelAt(a, 32.78 - drop, 0.066, drop, 1.26, 0xffcf85, finish.gilding);
        f.panelAt(a, 32.13 - drop, 0.32, 0.86, 1.28, 0xffe5b2, p.lamp);
      }
      f.panelAt(u, 26.16, w - 0.39, 6.72, 1.32, 0xe9fffc, p.glass);
    }
    for (const y of [20.04, 24.82, 26.03, 32.89])
      f.block(u, y, w, 0.14, 1.39, 0.27, gilt, finish.gilding);
    for (const s of [-1, 1]) {
      f.block(
        u + s * (w / 2 - 0.13),
        19.6,
        0.19,
        14.41,
        1.41,
        0.42,
        gilt,
        finish.gilding
      );
      f.block(u + (s * w) / 6, 19.6, 0.12, 14.3, 1.38, 0.21, onyx);
    }
    if (i === 0) {
      // Deep, glazed entrance under the plinth carrying Atlas.
      for (const s of [-1, 1]) {
        f.panelAt(
          s * w * 0.206,
          19.64,
          w * 0.4,
          5.09,
          1.49,
          0x684d34,
          p.transom
        );
        f.block(s * 0.24, 20.41, 0.12, 2.37, 1.68, 0.2, gilt, finish.gilding);
        f.block(
          s * w * 0.419,
          19.63,
          0.24,
          5.14,
          1.73,
          0.43,
          gilt,
          finish.gilding
        );
        b.bar(
          f.point(s * w * 0.46, 24.99, 4.11),
          f.point(s * w * 0.46, 28.28, 1.45),
          0.1,
          gilt,
          true
        );
      }
      f.block(0, 24.85, w + 0.18, 0.4, 4.23, 3.21, onyx, p.bronze);
      f.block(0, 25.18, w + 0.35, 0.13, 4.32, 3.5, gilt, finish.gilding);
      f.panelAt(0, 24.89, w - 0.04, 0.13, 4.25, 0xffdc9d, p.lamp);
      continue;
    }
    f.panelAt(u, 20.42, w - 0.64, 4.19, 1.41, 0xf4ddae, finish.gallery);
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
      for (const s of [-1, 1])
        b.bar(
          f.point(a, h + 21.64, 1.77),
          f.point(a + 0.29 * s, h + 21.87, 1.71),
          0.093,
          0xffffeb
        );
    }
    f.panelAt(u, 20.49, w - 0.51, 4.06, 1.87, 0xf7fffd, p.glass);
    const lip = (v: number, edge: boolean) =>
      f.point(u + v * w * 0.51, edge ? 24.85 : 25.96, edge ? 3.67 : 1.37);
    b.quad(
      lip(-1, false),
      lip(1, false),
      lip(1, true),
      lip(-1, true),
      blue,
      p.skylight
    );
    f.block(u, 24.44, w * 1.02, 0.42, 3.67, 0.14, 0x329c98, p.skylight);
    f.panelAt(u, 24.43, w * 1.02, 0.075, 3.7, 0xfff4cb, p.lamp);
  }
  atlasClock(b, f);
  // Keep the inscription on the transom above the clock and below the
  // first office storey, where the street trees cannot hide the lettering.
  f.block(0, 34.25, f.width, 5.42, 1.04, 1.24, stone, finish.marble);
  f.panelAt(0, 34.49, f.width, 4.96, 1.08, 0xfff6e8, finish.marble);
  f.panelAt(
    0,
    35.43,
    Math.min(20.8, f.width * 0.61),
    3.07,
    1.15,
    0xfff8ea,
    "tiffany"
  );
  for (const y of [34.22, 39.49]) {
    f.block(0, y, f.width + 0.08, 0.24, 1.43, 1.52, onyx, p.bronze);
    f.block(
      0,
      y + 0.23,
      f.width + 0.11,
      0.11,
      1.49,
      0.29,
      gilt,
      finish.gilding
    );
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
      for (let j = 0; j < 4; j++) {
        const a = j / 4,
          c = a + 0.25;
        b.quad(
          pt(a, 71),
          pt(c, 71),
          pt(c, 61),
          pt(a, 61),
          j < 2 ? 0x61adb2 : 0x8cdad2,
          finish.flutedGlass,
          0.25,
          3,
          i + a
        );
        b.bar(pt(a, 71), pt(c, 71), 0.29, 0xbce3e0);
      }
      b.bar(pt(0, 61), pt(0, 71), 0.12, onyx, true);
      if (i % 2 === 0)
        f.panelAt(
          (i + 0.5) * pitch - f.width / 2,
          59.41,
          0.14,
          1.56,
          0,
          gilt,
          finish.gilding
        );
    }
  }
  b.plane(x, 71, z, w, d, 0x546d76, m.roof);
  b.plane(x, 61, z, w, d, onyx);
  b.box(x, 71, z, w * 0.5, 1.61, d * 0.65, 0x516471, m.vents, m.roof);
}

export function tiffany(b: Blocks, x: number, z: number, w: number, d: number) {
  b.box(x, 25.62, z, w, 32.64, d, stone, finish.marble, m.roof);
  for (const side of sides) {
    const front = side === "west",
      f = elevation(b, x, z, w, d, side);
    if (front) displayWindows(b, f);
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
        0x90caca,
        finish.window,
        3,
        front ? 4 : 8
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
          finish.marble
        );
        f.block(
          u + (s * (width - 0.51)) / 6,
          foot,
          0.09,
          56.52 - foot,
          0.31,
          0.09,
          gilt,
          finish.gilding
        );
        if (front) {
          const pilaster = u + s * (width / 2 + 0.36);
          f.block(
            pilaster,
            39.89,
            0.51,
            17.09,
            0.57,
            0.64,
            stone,
            finish.marble
          );
          f.panelAt(
            pilaster,
            40.27,
            0.093,
            16.37,
            0.58,
            0xffd79c,
            finish.gilding
          );
        }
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
