import { hash, type V } from "./airship";
import { material as m } from "./atlas";
import { type Blocks, tint } from "./blocks";
import { panel as p } from "./district";
import { drum } from "./downtown";
import { elevation } from "./elevation";

const porcelain = 0xe6e2da,
  steel = 0x99b1bd,
  ink = 0x243d4c;
const sides = ["south", "east", "north", "west"] as const;

// IAC. The fritted bands follow five swelling sails and a recessed trio
// above. Adjacent floors share a section even where the glazing twists.
export function iac(b: Blocks, x: number, z: number) {
  const pitch = 4.95;
  for (const tier of [0, 1]) {
    const width = tier ? 48 : 57,
      depth = tier ? 20 : 29;
    const y = 19 + tier * 5 * pitch;
    const center = z + tier * 2.5;
    for (const side of sides) {
      const f = elevation(b, x, center, width, depth, side);
      const sails = side === "south" || side === "north" ? (tier ? 3 : 5) : 2;
      const bays = sails * 6;
      const section = (i: number, floor: number): V => {
        const u = i / bays,
          t = floor / 5;
        const seam = Math.sin(Math.PI * u);
        const twist = seam * (tier ? -1 : 1) * (t - 0.5) * 10.2;
        const bulge = Math.sin((Math.PI * (i % 6)) / 6);
        const wave =
          bulge * (4.87 + 1.46 * Math.cos(3 * t + Math.floor(i / 6)));
        return f.point(
          (u - 0.5) * (f.width + (tier ? 6 : -4) * t) + twist,
          y + floor * pitch,
          wave + 1.2 * seam + (tier ? 3 : -2) * t
        );
      };
      for (let i = 0; i < bays; i++) {
        for (let j = 0; j < 5; j++) {
          const pane = hash(i + 59 * j + tier * 357);
          const band = (
            lo: number,
            hi: number,
            color: number,
            tile: number
          ) => {
            b.quad(
              section(i, j + hi),
              section(i + 1, j + hi),
              section(i + 1, j + lo),
              section(i, j + lo),
              color,
              tile
            );
          };
          // A silver highlight follows the outside of each curved sail.
          const sheen = 0.5 + 0.5 * Math.cos((i % 6) * 0.79 + 0.16 * j);
          const frit = tint(0xd5e8ee, 0.61 + 0.34 * sheen + pane * 0.05);
          band(0, 0.31, frit, p.whiteSteel);
          band(
            0.31,
            0.82,
            pane > 0.936 ? 0xffbd76 : tint(0x478ca4, 0.58 + sheen * 0.4),
            p.skylight
          );
          band(0.82, 1, frit, p.whiteSteel);
          const seam = i % 6 === 0;
          b.bar(
            section(i, j),
            section(i, j + 1),
            seam ? 0.31 : 0.126,
            seam ? porcelain : steel
          );
        }
        b.quad(
          section(i, 5),
          section(i + 1, 5),
          [x, y + pitch * 5, center],
          [x, y + pitch * 5, center],
          ink,
          m.roof
        );
        b.bar(section(i, 5), section(i + 1, 5), 0.36, porcelain);
      }
    }
  }
  b.box(
    x,
    23.48,
    z - 19.2,
    15.2,
    0.44,
    6.35,
    steel,
    p.whiteSteel,
    m.roof,
    true
  );
  for (const s of [-1, 1])
    b.box(x + s * 6.8, 19, z - 21.45, 0.36, 4.48, 0.36, ink);
}

// VIA 57 West. Each side of the sloping roof ends at an open court.
// The high corner is inland, leaving the river-facing eaves low.
export function via57(b: Blocks, x: number, z: number) {
  const roof = (u: number, v: number): V => [
    x + 63 * (u - 0.5),
    32 + 76 * (1 - u) * v + 4 * u * v,
    z + 42 * (v - 0.5),
  ];
  const cell = (u: number, v: number): V => roof(u / 18, v / 12);
  const zinc = 0x8196a5;
  for (let j = 0; j < 12; j++)
    for (let i = 0; i < 18; i++) {
      if (i >= 5 && i < 13 && j >= 3 && j < 9) continue;
      const a = cell(i, j),
        c = cell(i + 1, j),
        d = cell(i + 1, j + 1),
        e = cell(i, j + 1);
      const tone = tint(zinc, 0.84 + hash(i * 39 + j) * 0.16);
      b.quad(e, d, c, a, tone, p.freestone);
      b.bar(a, e, 0.13, porcelain);
      // Sawtooth skylights have a dark upright reveal and two zinc cheeks.
      const high = cell(i + 0.17, j + 0.84),
        low = cell(i + 0.83, j + 0.14);
      const peak: V = [low[0], high[1] + 0.19, low[2]];
      const left: V = [high[0], high[1] + 0.19, low[2]];
      const foot = cell(i + 0.17, j + 0.14);
      b.quad(
        left,
        peak,
        low,
        foot,
        hash(j * 97 + i) > 0.89 ? 0xffbf76 : ink,
        p.transom
      );
      b.quad(high, high, peak, left, 0x526d7c, p.skylight);
      b.bar(left, peak, 0.23, porcelain);
      b.quad(peak, peak, high, low, steel, p.bronze);
      b.quad(high, high, left, foot, zinc);
    }
  for (const inset of [0, 1]) {
    const a = inset ? 5 : 0,
      c = inset ? 3 : 0;
    const corners = [
      [a, c],
      [18 - a, c],
      [18 - a, 12 - c],
      [a, 12 - c],
    ];
    for (let i = 0; i < 4; i++) {
      const [u, v] = corners[i],
        [s, t] = corners[(i + 1) % 4];
      const n = Math.abs(s - u) + Math.abs(t - v);
      const corner = (k: number) =>
        cell(u + ((s - u) * k) / n, v + ((t - v) * k) / n);
      const base = inset ? 25 : 19;
      for (let k = 0; k < n; k++) {
        const r = corner(k),
          l = corner(k + 1);
        const at = (pt: V, y: number): V => [pt[0], Math.min(y, pt[1]), pt[2]];
        for (let y = base; y < Math.max(r[1], l[1]); y += 3.48) {
          b.quad(
            at(r, y + 3.48),
            at(l, y + 3.48),
            at(l, y),
            at(r, y),
            hash(y + k * 2.39) > 0.94 ? 0xf5bd7e : 0x396078,
            p.towerGlass
          );
          if (y > base) b.bar(at(r, y), at(l, y), 0.35, steel);
        }
        b.bar(at(r, base), r, 0.39, porcelain, true);
        b.bar(r, l, 0.39, porcelain);
      }
    }
  }
  b.box(x, 19, z, 30, 6, 15, ink, 0, p.lawn);
}

// The Whitney's terraces step back from the High Line. Switchback stairs
// run outside the gallery walls, with a landing at each terrace.
export function whitney(b: Blocks, x: number, z: number) {
  b.box(x, 19, z, 47, 7, 36, 0x507181, p.towerGlass, m.roof);
  b.box(x - 18, 26, z, 21, 33, 39, 0x93a7b1, p.bronze, m.roof, true);
  for (let i = 0; i < 4; i++) {
    const y = 26 + i * 7.2;
    const end = x + 22 - i * 4;
    b.box(end - 15, y, z, 30, 7.2, 37.3, steel, p.freestone, m.roof, true);
    b.box(end - 14, y, z, 32, 0.56, 38, porcelain, p.whiteSteel, m.roof, true);
    b.box(end + 0.09, y + 1, z, 0.53, 4.89, 26.7, 0x285572, p.towerGlass);
    for (let j = -2; j <= 2; j++)
      b.box(end + 0.36, y + 1, z + 5 * j, 0.18, 5, 0.27, porcelain);
    const front = elevation(b, end - 15, z, 30, 37.3, "south");
    front.panelAt(0, y + 5.11, 27.8, 1.74, 0.11, ink, p.transom);
    const a = end + 3.2,
      c = z + (i % 2 ? -7 : 7);
    b.box(a, y, c, 5, 0.49, 3.15, steel, p.bronze, m.roof, true);
    for (const s of [-1, 1]) {
      b.bar(
        [a + s * 1.1, y, c],
        [a - 4 + s * 1.1, y + 7.2, 2 * z - c],
        0.55,
        ink,
        true
      );
      b.bar(
        [a + s * 1.1, y + 1.43, c],
        [a - 4 + s * 1.1, y + 8.63, 2 * z - c],
        0.21,
        porcelain
      );
    }
    for (let j = 0; j < 12; j++)
      b.box(
        a - j / 3,
        y + 0.6 * j,
        c + ((z - c) * j) / 6,
        2.3,
        0.32,
        1.22,
        steel
      );
  }
  for (const a of [-25, -21, -17, -13])
    drum(b, x + a, z + 15, 57, 63, 1.47, 1.47, porcelain, 8);
  b.box(x - 9, 25, z - 16, 37, 1, 15, porcelain, p.bronze, m.roof, true);
  for (const u of [-21, -4, 14]) b.box(x + u, 19, z - 17, 1.37, 7, 1.37, steel);
}

// The ramp rises around the rotunda continuously, including at the seam.
export function guggenheim(b: Blocks, x: number, z: number) {
  b.box(x + 1, 19, z + 13, 47, 32, 14, 0xeaddc2, p.freestone, m.roof);
  b.box(x, 19, z, 51, 5, 33, 0x304559, p.transom, m.roof);
  b.box(x, 24, z, 53, 1.1, 40, porcelain, p.whiteSteel, m.roof, true);
  drum(b, x + 18, z - 7, 25, 35, 9.1, 10.4, porcelain, 18);
  const turns = 6,
    n = 28;
  const point = (i: number, offset: number): V => {
    const t = i / n;
    const r = 12 + t * 1.17;
    return [
      x - 8 + Math.sin(t * 2 * Math.PI) * r,
      Math.min(53, 25 + t * 4.64 + offset),
      z - 3 - Math.cos(t * 2 * Math.PI) * r,
    ];
  };
  drum(b, x - 8, z - 3, 25, 53, 12, 18, ink, 28);
  for (let i = 0; i < turns * n; i++) {
    b.quad(
      point(i, 4.05),
      point(i + 1, 4.05),
      point(i + 1, 0),
      point(i, 0),
      0xfff4d9,
      p.freestone
    );
    b.quad(
      point(i + n, 0),
      point(i + 1 + n, 0),
      point(i + 1, 4.05),
      point(i, 4.05),
      ink,
      p.bronze
    );
  }
  drum(b, x - 8, z - 3, 52.9, 54, 19.44, 19.44, porcelain, n);
  drum(b, x - 8, z - 3, 54, 56, 10.4, 3.8, 0x4d8795, n);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    b.bar(
      [x - 8 + Math.sin(a) * 10.5, 54, z - 3 - Math.cos(a) * 10.5],
      [x - 8, 56.78, z - 3],
      0.34,
      porcelain
    );
  }
}

// Starrett–Lehigh occupies an entire long block. Brick spandrels and
// continuous factory windows turn the corners together.
export function starrett(b: Blocks, x: number, z: number) {
  const red = 0xc06c4b;
  for (const [base, h, count, w] of [
    [19, 4.13, 10, 127],
    [60.3, 3.86, 4, 94],
    [75.74, 3.86, 4, 48],
  ]) {
    const d = w > 100 ? 43 : 36;
    for (let i = 0; i < count; i++) {
      const y = base + h * i;
      b.box(x, y, z, w, h, d, 0x427087, p.towerGlass, m.roof);
      b.box(x, y, z, w + 0.43, 1.32, d + 0.44, red, p.freestone);
      b.box(x, y + 1.32, z, w + 0.54, 0.27, d + 0.55, porcelain);
    }
    const f = elevation(b, x, z, w, d, "south");
    for (let u = -w / 2 + 2.4; u < w / 2; u += 3.15)
      f.panelAt(u, base, 0.21, h * count, 0.12, ink, p.bronze);
  }
  for (const a of [-1, 1])
    b.box(x + 22 * a, 19, z, 6.2, 75.1, 44.21, 0xc77a59, m.brick, m.roof);
  b.box(x, 90, z, 14.8, 5, 17, ink, m.vents, m.roof);
}
