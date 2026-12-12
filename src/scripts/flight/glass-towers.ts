import { type V, hash } from "./airship";
import { material as m } from "./atlas";
import { type Blocks, tint } from "./blocks";
import { panel as p } from "./district";
import { drum } from "./downtown";
import { elevation } from "./elevation";

const dusk = 0x20384a,
  silver = 0x9eafb1,
  porcelain = 0xd8d6c9;
const mix = (a: V, c: V, u: number): V => [
  a[0] + u * (c[0] - a[0]),
  a[1] + u * (c[1] - a[1]),
  a[2] + u * (c[2] - a[2]),
];

// One Bryant Park. The northeast corner is sliced obliquely across
// the office floors. Individual glazing bays end at the two creases.
export function bryantPark(b: Blocks, x: number, z: number) {
  const section = (y: number): V[] => {
    const cut = Math.max(0, (y - 43) / 107);
    const taper = Math.max(0, (y - 91) / 59);
    const r = 13.6 - 3.7 * taper,
      d = 19.1 - 3.1 * taper;
    return [
      [x - r, y, z - d],
      [x + r, y, z - d],
      [x + r, y, z + d - 2.8 - 22 * cut],
      [x + r - 2.1 - 17 * cut, y, z + d],
      [x - r, y, z + d],
    ];
  };
  const crown = section(150);
  const roof = crown.map(([a, , c], i): V => [
    a,
    [155, 152, 164, 178, 169][i],
    c,
  ]);
  const colors = [0x2b526b, 0x23546d, 0x528a9b, 0x316075, 0x3f758f];
  for (let i = 0; i < 5; i++) {
    const j = (i + 1) % 5;
    const edge = (y: number, u: number) => {
      const ring = section(y);
      return mix(ring[i], ring[j], u);
    };
    for (let k = 0; k < 44; k++) {
      const y = 19 + (k * 131) / 44;
      const upper = 19 + ((k + 1) * 131) / 44;
      const band = upper - (k % 11 === 10 ? 0.89 : 0.38);
      const start = edge(y, 0),
        end = edge(y, 1);
      const a = edge(band, 0),
        c = edge(band, 1);
      b.quad(
        a,
        c,
        end,
        start,
        tint(colors[i], 0.96 + 0.04 * Math.cos(k * 0.44)),
        p.towerGlass
      );
      b.quad(
        edge(upper, 0),
        edge(upper, 1),
        c,
        a,
        k % 11 === 10 ? silver : dusk,
        p.bronze
      );
      if (k > 1 && k < 42) {
        // Recessed shades and lit office bays break up the deep blue glass.
        const count = Math.floor(Math.hypot(c[0] - a[0], c[2] - a[2]) / 2.26);
        const shift = (pt: V): V => [
          x + (pt[0] - x) * 1.009,
          pt[1],
          z + (pt[2] - z) * 1.009,
        ];
        for (let bay = 0; bay < count; bay++) {
          const seed = hash(710 * i + 19 * k + bay);
          if (seed < 0.81) continue;
          const u = bay / count,
            v = (bay + 0.91) / count;
          const top = band - 0.19 - (seed < 0.95 ? 0.48 : 0);
          b.quad(
            shift(edge(top, u)),
            shift(edge(top, v)),
            shift(edge(y + 0.22, v)),
            shift(edge(y + 0.22, u)),
            seed > 0.967 ? 0xffba62 : seed > 0.91 ? 0x416677 : 0x233e55,
            p.transom
          );
        }
      }
    }
    b.quad(roof[i], roof[j], crown[j], crown[i], 0x548195, p.skylight);
    b.quad(roof[i], roof[j], [x, 159, z], [x, 159, z], dusk, m.roof);
    const bays = [9, 11, 9, 8, 13][i];
    for (let u = 0; u < bays; u++) {
      const t = u / bays;
      const width = u === 0 ? 0.65 : 0.19;
      for (const [a, c] of [
        [19, 43],
        [43, 91],
        [91, 150],
      ])
        b.bar(
          edge(a, t),
          edge(c, t),
          width,
          u === 0 ? porcelain : silver,
          true
        );
      b.bar(edge(150, t), mix(roof[i], roof[j], t), width + 0.11, silver, true);
    }
    b.bar(roof[i], roof[j], 0.78, porcelain, true);
  }
  const [a, , c] = roof[3];
  drum(b, a, c, 176, 206, 1.02, 0.29, porcelain, 8);
  b.box(a, 206, c, 0.56, 0.55, 0.56, 0xff5032, p.lamp);
  for (const i of [2, 4]) b.bar(roof[i], [a, 188, c], 0.35, silver);
}

// 56 Leonard Street. Slabs project on different axes, with the longest
// cantilevers and alternating double-height penthouses at the top.
export function leonard(b: Blocks, x: number, z: number) {
  const concrete = 0xffe9c9;
  b.box(x, 19, z, 42, 14, 38, 0x3c6873, m.steel, m.roof);
  for (let i = -3; i <= 3; i++)
    b.box(x + 5.98 * i, 19, z - 19.24, 0.77, 14.2, 0.92, concrete, p.freestone);
  let y = 33;
  for (let i = 0; i < 36; i++) {
    const high = i >= 29;
    const h = high ? 6.1 : 3.44;
    const dx = (hash(i + 65) - 0.5) * (high ? 15.6 : 5.72);
    const dz = (hash(i + 17) - 0.5) * (high ? 10 : 3.8);
    const w = high ? 26 + hash(i) * 6 : 32;
    const d = high ? 23 + hash(i * 8) * 5 : 26;
    const a = x + dx,
      c = z + dz;
    const cantilever = (i % 2 ? 1 : -1) * (high ? 5.45 : 2.7);
    b.box(
      a + cantilever,
      y,
      c,
      w + 2 * Math.abs(cantilever) + 1.34,
      high ? 0.95 : 0.73,
      d + 2.31,
      concrete,
      p.whiteSteel,
      m.roof,
      true
    );
    b.box(
      a,
      y + 0.72,
      c,
      w,
      h - 0.72,
      d,
      i % 3 ? 0x28445e : 0x527886,
      p.towerGlass,
      m.roof
    );
    for (const side of ["south", "north", "east", "west"] as const) {
      const face = elevation(b, a, c, w, d, side);
      for (let j = -2; j <= 2; j++) {
        const u = (j * face.width) / 5;
        face.panelAt(u, y + 0.74, 0.26, h - 0.78, 0.17, silver, p.whiteSteel);
        if (hash(i * 47 + j + face.width) > 0.73)
          face.panelAt(
            u + 1.17,
            y + 0.97,
            1.78,
            h - 1.19,
            0.09,
            0xffbe72,
            p.transom
          );
      }
      if (side === "south" || side === "north") {
        const cap = w / 2 + Math.abs(cantilever) + 0.42;
        b.bar(
          face.point(cantilever - cap, y + 1.66, 0.98),
          face.point(cantilever + cap, y + 1.66, 0.98),
          0.14,
          porcelain
        );
      }
    }
    const end =
      a + Math.sign(cantilever) * (w * 0.5 + 2 * Math.abs(cantilever) + 0.41);
    b.box(end, y + 1.57, c, 0.18, 0.19, d + 1.96, porcelain);
    for (const s of [-1, 1])
      b.box(end, y + 0.54, c + s * (d * 0.5 + 0.96), 0.16, 1.11, 0.16, silver);
    y += h;
  }
  b.box(x, y, z, 16, 3.32, 13, dusk, m.vents, m.roof);
}

// The New York Times Building. A ceramic sun screen floats in front of
// the glazing, separating at the corners to expose the structural braces.
export function timesBuilding(b: Blocks, x: number, z: number) {
  b.box(x, 19, z, 49.7, 38, 75.8, 0x516374, m.steel, m.roof);
  b.box(x, 57, z, 44, 98, 61, 0x83a5b6, m.steel, m.roof);
  for (const side of ["south", "north", "west", "east"] as const) {
    const f = elevation(b, x, z, 44, 61, side);
    const r = f.width * 0.5;
    const half = r - 6.6;
    const color = side === "north" || side === "east" ? 0xefeceb : 0xd1d2cc;
    // Under the roof the ceramic rods are grouped into bands. Above it,
    // gaps open so that sky is visible between the steel ribs.
    for (let row = 0; row < 32; row++) {
      const y = 57 + row * 3.14;
      for (const v of [0, 0.59, 1.17])
        f.panelAt(0, y + v, half * 2, 0.35, 1.71, color, p.whiteSteel);
    }
    for (let i = 0; i < 8; i++)
      f.block(
        0,
        158 + i * 0.94,
        half * 2,
        0.32,
        1.71,
        0.28,
        color,
        p.whiteSteel
      );
    const n = Math.ceil(half / 2.45);
    for (let i = -n; i <= n; i++) {
      const u = (half * i) / n;
      f.block(u, 57, 0.38, 108.6, 1.46, 0.41, porcelain);
      for (const y of [65, 90, 115, 140, 154])
        f.block(u, y, 0.32, 0.29, 1.3, 1.4, silver);
    }
    for (const s of [-1, 1]) {
      f.block(
        s * (r - 0.35),
        57,
        0.96,
        98,
        1.27,
        1.53,
        porcelain,
        p.whiteSteel
      );
      f.panelAt(s * (r - 0.35), 57, 0.32, 97, 1.41, 0xffc584, p.lamp);
      const outer = s * (r - 0.53),
        inner = s * (half + 0.36);
      for (let k = 0; k < 7; k++) {
        const y = 57 + k * 14;
        b.bar(
          f.point(outer, y, 1.52),
          f.point(inner, y + 14, 1.52),
          0.64,
          porcelain,
          true
        );
        b.bar(
          f.point(inner, y, 1.08),
          f.point(outer, y + 14, 1.08),
          0.64,
          porcelain,
          true
        );
        f.block(
          (outer + inner) / 2,
          y,
          Math.abs(outer - inner),
          0.79,
          1.24,
          1.36,
          porcelain
        );
      }
    }
  }
  b.box(x, 155, z, 34, 6.81, 43, dusk, m.vents, m.roof);
  drum(b, x, z, 161, 192, 1.47, 0.43, silver, 8);
  drum(b, x, z, 192, 204, 0.44, 0.17, porcelain, 8);
  for (let u = -3; u <= 3; u++) {
    const a = x + u * 6.94;
    b.box(a, 19, z + 38.1, 1.27, 37.91, 1.04, porcelain, p.whiteSteel);
    b.box(a, 19, z - 38.1, 1.27, 37.91, 1.04, porcelain, p.whiteSteel);
  }
  for (const y of [26.5, 36.6, 46.7, 56.3])
    b.box(x, y, z, 50.66, 0.64, 77.41, 0x9d9c8d, p.bronze);
}
