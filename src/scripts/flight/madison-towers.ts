import { add, cross, hash, scale, unit, type V } from "./airship";
import { material as m } from "./atlas";
import { type Blocks, tint } from "./blocks";
import { panel as p } from "./district";
import { drum } from "./downtown";
import { cornice, elevation } from "./elevation";

const ivory = 0xf4dbb3,
  stone = 0xdfc7a4,
  dark = 0x1c242b,
  gilt = 0xfbb345;
const sides = ["south", "east", "north", "west"] as const;

// The corners of the Hearst diagrid fold inward on alternate nodes.
// Both the glazing and the steel follow that changing section. There
// is no rectangular office block underneath the cut-away corners.
export function hearst(b: Blocks, x: number, z: number, w: number, d: number) {
  const base = 59,
    rise = 13.55,
    courses = 6;
  const steel = 0xcbd6d3;
  b.box(x, 53, z, w - 3, 6.3, d - 3, 0x2b4754, m.steel);
  cornice(b, x, z, w, d, 58.6, steel, 0.51);
  b.box(x, base + courses * rise, z, w, 4.12, d, 0x213949, p.bronze, m.roof);
  b.box(x, base + courses * rise + 4.15, z, w - 3, 0.44, d - 2, steel);
  const elevations = sides.map(s => elevation(b, x, z, w, d, s));
  for (const [k, f] of elevations.entries()) {
    const next = elevations[(k + 1) % 4];
    const half = f.width / 2;
    for (let j = 0; j < courses; j++) {
      const y = base + j * rise;
      const margin = (t: number) => half * 0.5 * (j % 2 ? 1 - t : t);
      const edge = (t: number, s: number, out = 0) =>
        f.point((half - margin(t)) * s, y + rise * t, out);
      const steelBeam = (a: V, c: V) => {
        const out = add(f.point(0, 0, 1), scale(f.point(0, 0), -1));
        const ridge = scale(out, 0.47);
        const edge = unit(cross(out, add(c, scale(a, -1))));
        b.bar(a, c, 1.38, 0x283947, true);
        for (const s of [-1, 1]) {
          const rim = add(scale(edge, s * 0.6), scale(out, 0.19));
          b.quad(
            add(a, rim),
            add(c, rim),
            add(c, ridge),
            add(a, ridge),
            s > 0 ? steel : 0x586d78,
            p.whiteSteel
          );
        }
      };
      // Reverse the order on descending diagonals at each shared node.
      for (let floor = 0; floor < 4; floor++) {
        const a = floor / 4,
          c = a + 0.25;
        b.quad(
          edge(c, -1),
          edge(c, 1),
          edge(a, 1),
          edge(a, -1),
          j % 2 ? 0x2a5266 : 0x326277,
          p.towerGlass
        );
        b.bar(edge(a, -1, 0.08), edge(a, 1, 0.08), 0.32, 0x192e3f, true);
        const start = f.width / 14;
        for (let i = -6; i <= 6; i++) {
          const u = start * i;
          if (Math.abs(u) > half - Math.max(margin(a), margin(c))) continue;
          const high = hash(i + floor * 113 + j * 47 + k * 31);
          if (high > 0.83)
            f.panelAt(
              u,
              y + rise * a + 0.39,
              start * 0.86,
              high > 0.91 ? 2.4 : 1.7,
              0.095,
              high > 0.96 ? 0xdba069 : 0x80604b,
              p.transom
            );
        }
      }
      const mid = f.point(0, j % 2 ? y + rise : y, 0.28);
      for (const s of [-1, 1]) {
        const elbow = edge(j % 2 ? 0 : 1, s, 0.28);
        const end = edge(j % 2 ? 1 : 0, s, 0.28);
        steelBeam(elbow, end);
        steelBeam(mid, elbow);
      }
      const e = edge(j % 2 ? 0 : 1, 1);
      const c = next.point(-next.width * 0.25, e[1]);
      const a = edge(j % 2 ? 1 : 0, 1);
      b.quad(e, c, a, a, 0x38647b, p.skylight);
      b.bar(e, c, 0.66, steel, true);
      const slice = (t: number, q: V): V => [
        a[0] + (q[0] - a[0]) * t,
        a[1] + (q[1] - a[1]) * t,
        a[2] + (q[2] - a[2]) * t,
      ];
      for (let i = 1; i < 4; i++)
        b.bar(slice(i / 4, e), slice(i / 4, c), 0.27, 0x1b3543);
    }
    if (k === 0)
      f.plaque(
        "hearst",
        base + courses * rise + 0.33,
        18.47,
        3.38,
        0.67,
        steel
      );
  }
}

// The six-storey lantern of the New York Life Building has eight hips.
// Each course tapers towards the finial, with raised seams between gores.
function goldRoof(b: Blocks, x: number, z: number) {
  const foot = 91.1,
    height = 21.6;
  const ring = (i: number, t: number, over = 0): V => {
    const a = ((i + 0.5) * Math.PI) / 4;
    const r = 12.81 * (1 - 0.967 * t) + over;
    return [x + r * Math.sin(a), foot + height * t, z - r * Math.cos(a)];
  };
  const colors = [
    0xffbe43, 0xe39422, 0xc87c1e, 0xe29621, 0xefa634, 0xffc44e, 0xf5951c,
    0xffdd75,
  ];
  for (let i = 0; i < 8; i++) {
    const along = (u: number, t: number): V => {
      const a = ring(i, t),
        c = ring(i + 1, t);
      return [a[0] * (1 - u) + c[0] * u, a[1], a[2] * (1 - u) + c[2] * u];
    };
    for (let j = 0; j < 17; j++) {
      const a = j / 17,
        c = (j + 1) / 17;
      const n = j > 11 ? 4 : 8;
      for (let k = 0; k < n; k++) {
        const u = k / n,
          v = (k + 1) / n;
        b.quad(
          along(u, c),
          along(v, c),
          along(v, a),
          along(u, a),
          tint(colors[i], 0.8 + 0.2 * hash(i * 34 + j * 91 + k)),
          p.bronze
        );
      }
      b.bar(ring(i, a, 0.043), ring(i + 1, a, 0.043), 0.084, 0x99521e);
    }
    b.bar(ring(i, 0, 0.08), ring(i, 1, 0.06), 0.26, 0xffe686, true);
    b.bar(ring(i, 0), ring(i + 1, 0), 0.66, gilt, true);
  }
  drum(b, x, z, 112.56, 113.38, 0.56, 0.96, gilt, 8);
  drum(b, x, z, 113.38, 116.31, 0.86, 0.085, ivory, 8);
}

export function newYorkLife(
  b: Blocks,
  x: number,
  z: number,
  w: number,
  d: number
) {
  for (const [bottom, top, width, depth, bays] of [
    [25.62, 55.6, w, d, 11],
    [55.6, 65.15, w - 5.2, d - 6.12, 9],
    [65.15, 83.4, 24.6, 25.6, 7],
  ]) {
    b.box(x, bottom, z, width, top - bottom, depth, stone, p.freestone, m.roof);
    for (const side of sides) {
      const f = elevation(b, x, z, width, depth, side);
      const pitch = (f.width - 1.85) / bays;
      const near = bottom < 30;
      for (let i = 0; i < bays; i++) {
        const u = (i + 0.5 - bays / 2) * pitch;
        const y = bottom + (near ? 2.69 : 0.73),
          h = top - y - 1.45;
        // Vertical pairs of windows sit behind the limestone ribs.
        f.block(u, y, pitch - 0.6, h, 0.15, 0.33, 0x453c36, p.bronze);
        f.panelAt(
          u,
          y + 0.22,
          pitch - 1,
          h - 0.53,
          0.21,
          0xc3beb0,
          m.curtain,
          2 / 16,
          Math.round(h / 3.42) / 8
        );
        f.block(u, y, 0.15, h, 0.27, 0.21, 0x9a825e, p.bronze);
        if (near) {
          f.block(u, 26.16, pitch - 0.51, 1.72, 0.43, 0.48, 0x366161, p.bronze);
          for (const s of [-1, 1])
            b.bar(
              f.point(u + s * 0.81, 26.58, 0.47),
              f.point(u, 27.61, 0.47),
              0.18,
              ivory
            );
        }
      }
      for (let i = 0; i <= bays; i++) {
        const u = (i - bays / 2) * pitch;
        const thick = i === 0 || i === bays || i % 3 === 1;
        f.block(
          u,
          bottom,
          thick ? 0.92 : 0.49,
          top - bottom + 0.92,
          thick ? 0.97 : 0.56,
          1.15,
          ivory,
          p.limestone
        );
        f.block(
          u,
          top - 2.4,
          thick ? 1.59 : 1.05,
          1.83,
          1.09,
          1.19,
          stone,
          p.freestone
        );
        if (thick) {
          f.block(u, top - 0.45, 1.32, 2.16, 1.18, 1.45, ivory, p.freestone);
          const [a, , c] = f.point(u, top, 0.49);
          drum(b, a, c, top + 1.7, top + 3.16, 0.85, 0.04, gilt, 4);
        }
      }
      if (near && side === "west")
        f.plaque("life", 44.2, 21.75, 3.79, 1.36, gilt);
    }
    cornice(b, x, z, width, depth, top - 0.47, stone, 0.89);
  }
  b.box(x, 83.26, z, 22.84, 7.94, 23.84, 0xc8b390, p.freestone, m.roof);
  for (const side of sides) {
    const f = elevation(b, x, z, 22.84, 23.84, side);
    for (let i = -2; i <= 2; i++)
      f.arch(
        i * 3.52,
        83.7,
        87.5,
        1.38,
        0.28,
        0.77,
        ivory,
        i % 2 ? 0xbd7935 : 0x343e40,
        8
      );
    for (let j = -6; j < 7; j++)
      f.block(j * 1.48, 90.19, 0.27, 1.39, 0.82, 0.31, stone);
    f.block(0, 91.58, 18.53, 0.19, 0.88, 0.4, ivory);
  }
  cornice(b, x, z, 22.84, 23.84, 90.09, ivory, 0.88);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const a = x + sx * 11.38,
        c = z + sz * 11.82;
      b.box(a, 64.18, c, 3.64, 24.51, 3.72, stone, p.limestone);
      for (const y of [81.8, 87.14, 89.2, 92.55])
        drum(b, a, c, y, y + 0.79, 2.52, 2.38, ivory, 8);
      drum(b, a, c, 87.5, 93.74, 1.87, 1.82, 0xb8966c, 8);
      for (let j = 0; j < 8; j++) {
        const k = (Math.PI * j) / 4;
        b.box(
          a + 1.91 * Math.sin(k),
          88.21,
          c + 1.91 * Math.cos(k),
          0.44,
          5.37,
          0.44,
          ivory,
          p.freestone
        );
      }
      drum(b, a, c, 93.32, 98.8, 2.19, 0.17, gilt, 8);
      drum(b, a, c, 98.8, 100.21, 0.31, 0.04, ivory, 6);
    }
  goldRoof(b, x, z);
}

// Black brick piers, bronze spandrels and a series of gilt, stepped
// parapets give the American Radiator Building its distinct silhouette.
export function radiator(
  b: Blocks,
  x: number,
  z: number,
  w: number,
  d: number
) {
  const brick = 0x272634,
    edge = 0x38323a;
  for (const [base, top, width, depth, count] of [
    [25.45, 50.2, w, d, 13],
    [50.2, 59.5, 41.55, 39.7, 11],
    [59.5, 88.4, 31.3, 30.7, 9],
    [88.4, 97.3, 23.48, 22.48, 7],
    [97.3, 104.42, 16, 15, 5],
    [104.42, 109.58, 10.81, 10.44, 3],
  ]) {
    if (base === 59.5) {
      x += 3.5;
      z -= 3.1;
    }
    b.box(x, base, z, width, top - base, depth, brick, p.limestone, m.roof);
    for (const side of sides) {
      const f = elevation(b, x, z, width, depth, side),
        pitch = (f.width - 1.61) / count;
      for (let i = 0; i < count; i++) {
        const u = (i + 0.5 - count / 2) * pitch;
        const h = top - base - 2.91;
        f.panelAt(
          u,
          base + 0.21,
          pitch - 0.58,
          h,
          0.17,
          0xb99889,
          m.steel,
          2 / 16,
          Math.ceil(h / 3.66) / 8
        );
        f.block(u, base, 0.14, h, 0.23, 0.18, dark);
        f.block(
          u,
          top - 2.54,
          pitch - 0.71,
          1.75,
          0.33,
          0.46,
          i % 2 ? 0xb46c2b : gilt,
          p.bronze
        );
        for (const s of [-1, 1])
          b.bar(
            f.point(u + s * 0.92, top - 1.14, 0.43),
            f.point(u, top - 2.15, 0.43),
            0.21,
            0xffdf8d
          );
      }
      for (let i = 0; i <= count; i++) {
        const u = (i - count / 2) * pitch;
        const corner = i === 0 || i === count;
        const h = corner ? 3.94 : i % 2 ? 2.39 : 1.12;
        f.block(
          u,
          base,
          corner ? 1.62 : 0.69,
          top - base,
          0.83,
          0.99,
          edge,
          p.limestone
        );
        f.block(
          u,
          top - 4.25,
          corner ? 1.32 : 0.48,
          4.17,
          0.97,
          0.34,
          gilt,
          p.bronze
        );
        f.block(u, top - 0.34, 1.22, h, 0.98, 1.48, 0x845127, p.bronze);
        f.block(u, top - 0.22, 0.29, h, 1.06, 0.16, 0xffbd48);
        f.block(u, top + h - 0.41, 0.83, 0.66, 0.85, 1.2, 0xffcd61);
        const [a, , c] = f.point(u, top, 0.33);
        drum(b, a, c, top + h + 0.22, top + h + 1.15, 0.56, 0.08, gilt, 4);
      }
      // Mount the sign on the parapet, above the neighbouring cornice
      // in the sightline from the Flatiron crossing.
      if (top === 88.4 && side === "west")
        f.plaque("radiator", top - 0.35, 24.91, 3.46, 1.36, gilt);
    }
    cornice(b, x, z, width, depth, top - 0.56, gilt, 0.84);
  }
  b.box(x, 109.2, z, 7.85, 4.9, 7.85, edge, p.bronze);
  b.box(x, 113.89, z, 6.37, 2.16, 6.37, gilt, p.bronze);
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      const a = x + s * 4.15,
        c = z + t * 4.15;
      b.box(a, 108, c, 1.87, 5.86, 1.87, brick, p.limestone);
      b.box(a, 113.63, c, 1.42, 3.33, 1.42, gilt, p.bronze);
    }
}
