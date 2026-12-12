import type { V } from "./airship";
import { material as m } from "./atlas";
import { type Blocks, tint } from "./blocks";
import { panel as p } from "./district";
import { drum } from "./downtown";
import { cornice, elevation } from "./elevation";

const ivory = 0xfce6c6,
  bronze = 0xc28652,
  iron = 0x202832;

// 270 Park Avenue. Fan columns carry the first trading floor. Each pair
// of setbacks leaves a narrower run of bronze-framed diamonds above it.
export function chase(b: Blocks, x: number, z: number) {
  b.box(x, 19, z, 57, 0.55, 46, 0xb4b2a7, 0, p.paving);
  b.box(x, 19.55, z, 40, 15, 28, 0xcab08d, m.curtain);
  for (const [width, depth, bottom, top, count] of [
    [53, 40, 34, 94, 4],
    [40, 35, 94, 128, 3],
    [27, 28, 128, 158, 2],
  ]) {
    b.box(
      x,
      bottom,
      z,
      width,
      top - bottom,
      depth,
      0xab8f79,
      m.steel,
      m.roof,
      true
    );
    b.box(
      x,
      top - 1.58,
      z,
      width + 0.9,
      1.67,
      depth + 0.9,
      bronze,
      p.bronze,
      m.roof
    );
    for (const side of ["south", "west", "east", "north"] as const) {
      const f = elevation(b, x, z, width, depth, side);
      const bays =
        side === "south" || side === "north" ? count : Math.round(depth / 13);
      const pitch = f.width / bays;
      for (let j = 0; j <= bays * 3; j++) {
        const major = j % 3 === 0;
        f.block(
          (j / 3 - bays / 2) * pitch,
          bottom,
          major ? 0.81 : 0.28,
          top - bottom,
          major ? 0.73 : 0.34,
          0.86,
          major ? bronze : 0x846142,
          p.bronze
        );
      }
      const beam = (a: V, c: V) => {
        b.bar(a, c, 0.97, 0x85553b, true);
        b.bar(
          [a[0], a[1] + 0.44, a[2]],
          [c[0], c[1] + 0.44, c[2]],
          0.24,
          0xffbd75
        );
      };
      for (let j = 0; j < bays; j++) {
        const u = (j + 0.5 - bays / 2) * pitch;
        for (const s of [-1, 1]) {
          if (bottom === 34)
            b.bar(
              f.point(u, 19.53, -2.53),
              f.point(u + (s * pitch) / 2, 34, 0.41),
              1.96,
              bronze,
              true
            );
          const levels = bottom === 34 ? 2 : 1;
          const rise = (top - bottom) / levels;
          for (let k = 0; k < levels; k++) {
            const y = bottom + k * rise;
            const elbow = f.point(u + (s * pitch) / 2, y + rise / 2, 0.87);
            beam(f.point(u, y, 0.87), elbow);
            beam(elbow, f.point(u, y + rise, 0.87));
          }
        }
      }
      f.block(0, top - 0.64, f.width, 0.44, 0.81, 0.65, 0xffc681, p.lamp);
    }
  }
  b.box(x, 158, z, 22, 2.86, 23, iron, m.vents, m.roof);
}

// Macy's Herald Square has a broad corner facing the crossing. Cut the
// corner through the entire department store, including the red-star sign.
export function macys(b: Blocks, x: number, z: number) {
  const plan = [
    [-29, 23],
    [-29, 1],
    [-3, -21],
    [29, -21],
    [29, 23],
  ];
  const roof: V = [x, 72, z];
  for (let i = 0; i < plan.length; i++) {
    const [a, c] = plan[i],
      [e, g] = plan[(i + 1) % plan.length];
    const w = Math.hypot(e - a, g - c),
      dx = (e - a) / w,
      dz = (g - c) / w;
    const point = (u: number, y: number, out = 0): V => [
      x + a + dx * u + dz * out,
      y,
      z + c + dz * u - dx * out,
    ];
    b.quad(point(0, 72), point(w, 72), roof, roof, iron, m.roof);
    b.wall(
      x + a,
      19,
      z + c,
      e - a,
      g - c,
      53,
      ivory,
      m.flatiron,
      Math.round(w / 19),
      2
    );
    for (const y of [29, 32, 60, 70, 72]) {
      b.bar(point(0, y), point(w, y), y === 70 ? 2.35 : 1.29, ivory, true);
      b.bar(point(0, y - 0.82, 0.72), point(w, y - 0.82, 0.72), 0.36, bronze);
    }
    const n = Math.round(w / 5);
    for (let j = 0; j < n; j++) {
      const u = (j * w) / n;
      b.bar(point(u, 19, 0.25), point(u, 70, 0.25), 1.02, ivory, true);
      b.wall(
        ...point(u + 0.53, 19.4, 0.11),
        dx * (w / n - 1.06),
        dz * (w / n - 1.06),
        7.3,
        j % 3 ? 0xffbb66 : 0xac5834,
        p.transom
      );
    }
    b.bar(point(0, 27, 0.94), point(w, 27, 0.94), 2.89, iron, true);
    b.bar(point(0, 26.77, 2.88), point(w, 26.77, 2.88), 0.53, 0xeb182b);
    if (i === 1)
      b.wall(
        ...point((w - 13.5) / 2, 28.68, 1.12),
        dx * 13.5,
        dz * 13.5,
        2.91,
        0xffffff,
        "macys"
      );
  }
  b.box(x + 5, 72, z + 5, 35, 4.23, 21, 0x926c5c, m.vents, m.roof);
}

// Copper mansard, dormers and corner turrets of the Plaza Hotel.
export function plaza(b: Blocks, x: number, z: number) {
  const w = 52,
    d = 41,
    patina = 0x388880;
  b.box(x, 19, z, w, 78, d, ivory, m.limestone, m.roof);
  for (const y of [34, 38, 84, 96]) cornice(b, x, z, w, d, y, ivory, 1.14);
  for (const side of ["south", "west", "east", "north"] as const) {
    const f = elevation(b, x, z, w, d, side),
      half = f.width / 2;
    b.quad(
      f.point(5 - half, 114, -5),
      f.point(half - 5, 114, -5),
      f.point(half, 96.6),
      f.point(-half, 96.6),
      patina,
      p.bronze
    );
    const n = side === "south" || side === "north" ? 9 : 7;
    const pitch = (f.width - 5) / n;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5 - n / 2) * pitch;
      f.block(u, 20, 3.47, 12, 0.35, 0.51, 0xffc06e, p.transom);
      if (i % 2 === 0) f.block(u, 38, 1.07, 45, 0.71, 0.83, ivory, p.freestone);
      for (let j = 0; j < 2; j++) {
        if (j && (i === 0 || i === n - 1)) continue;
        const y = 97 + j * 7.63,
          out = 0.21 - 2.17 * j;
        f.block(u, y, 2.67, 4.59, out, 1.87, ivory, p.freestone);
        f.panelAt(
          u,
          y + 0.26,
          1.81,
          3.8,
          out + 0.09,
          i % 3 ? 0x344351 : 0xe19542,
          p.transom
        );
        for (const s of [-1, 1])
          b.bar(
            f.point(u + 1.71 * s, y + 4.56, out),
            f.point(u, y + 6.06, out),
            0.52,
            ivory
          );
      }
    }
    b.bar(
      f.point(5 - half, 114, -5),
      f.point(half - 5, 114, -5),
      0.87,
      bronze,
      true
    );
  }
  b.plane(x, 114, z, w - 10, d - 10, patina);
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      const a = x + s * (w / 2 - 3.8),
        c = z + t * (d / 2 - 3.8);
      b.box(a, 32, c, 9.2, 67, 9.2, ivory, m.deco);
      cornice(b, a, c, 9.2, 9.2, 98, ivory);
      drum(b, a, c, 98, 114, 6.74, 3.26, patina, 8);
      drum(b, a, c, 114, 120, 3.26, 0.75, patina, 8);
      drum(b, a, c, 120, 123, 0.87, 0.24, 0xffc257, 6);
    }
}

// 30 Hudson Yards. The main shaft tapers into a glazed wedge above Edge.
export function thirtyHudsonYards(b: Blocks, x: number, z: number) {
  const silver = 0xc6dce2;
  const podium = elevation(b, x, z + 7, 122, 34, "south");
  b.box(x, 19, z + 7, 122, 22, 34, 0x99b9c6, m.mirror, m.roof);
  for (const y of [30, 40]) {
    podium.block(0, y, 123, 1.18, 1.25, 1.55, silver, p.whiteSteel);
    podium.panelAt(0, y - 0.53, 122, 0.44, 0.52, 0xffc482, p.lamp);
  }
  for (let i = -10; i <= 10; i++) {
    const u = i * 5.8;
    podium.panelAt(
      u,
      19.55,
      5.26,
      9.8,
      0.21,
      i % 4 ? 0xe7a65c : 0x416677,
      p.transom
    );
    podium.block(u - 2.85, 19.5, 0.47, 20.5, 0.93, 1.11, silver, p.whiteSteel);
  }
  podium.block(-36, 26.22, 32, 0.82, 5.8, 6.1, iron, p.bronze);
  podium.panelAt(-36, 26.44, 32, 0.4, 5.88, 0xffd694, p.lamp);

  const base: V[] = [
    [x - 34, 41, z - 10],
    [x + 33, 41, z - 10],
    [x + 33, 41, z + 24],
    [x - 34, 41, z + 24],
  ];
  const deck: V[] = [
    [x - 23, 184, z - 15],
    [x + 27, 184, z - 15],
    [x + 27, 184, z + 16],
    [x - 23, 184, z + 16],
  ];
  const top: V[] = [
    [x - 23, 217, z - 15],
    [x + 27, 189.5, z - 15],
    [x + 27, 189.5, z + 16],
    [x - 23, 217, z + 16],
  ];
  const mix = (a: V, c: V, t: number): V => [
    a[0] + t * (c[0] - a[0]),
    a[1] + t * (c[1] - a[1]),
    a[2] + t * (c[2] - a[2]),
  ];
  const edge = (n: number, floor: number) => mix(base[n], deck[n], floor / 52);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const glass = [0x235377, 0x6895aa, 0x39627e, 0x6399b0][i];
    for (let k = 0; k < 52; k++) {
      const a = edge(i, k + 0.86),
        c = edge(j, k + 0.86);
      b.quad(
        a,
        c,
        edge(j, k),
        edge(i, k),
        tint(glass, 0.92 + 0.08 * Math.cos(k * 0.43)),
        p.towerGlass
      );
      b.quad(
        edge(i, k + 1),
        edge(j, k + 1),
        c,
        a,
        k % 13 === 12 ? silver : tint(glass, 0.49)
      );
    }
    b.quad(top[i], top[j], deck[j], deck[i], tint(glass, 0.86), p.towerGlass);
    // Clip horizontal floor bands to the incline instead of stretching
    // the top storeys to follow the roof.
    for (let y = 186.75; y < Math.max(top[i][1], top[j][1]); y += 2.75) {
      const end = (a: V, c: V): V =>
        y <= a[1] ? [a[0], y, a[2]] : mix(a, c, (y - a[1]) / (c[1] - a[1]));
      b.bar(end(top[i], top[j]), end(top[j], top[i]), 0.68, iron);
    }
    const bays = i % 2 ? 8 : 12;
    for (let k = 0; k < bays; k++) {
      const u = k / bays,
        a = mix(deck[i], deck[j], u);
      b.bar(
        mix(base[i], base[j], u),
        a,
        k ? 0.28 : 1.14,
        k ? 0x83adbe : silver
      );
      b.bar(a, mix(top[i], top[j], u), k ? 0.45 : 1.14, silver);
    }
    b.bar(deck[i], deck[j], 1.35, silver, true);
    b.bar(top[i], top[j], 1.34, 0xffdfad, true);
  }
  b.quad(top[0], top[1], top[2], top[3], 0x829baa, m.roof);

  // Edge wraps the south-east corner. Its tapered underside and outward-
  // leaning glass parapet are visible from the bridge and in the river.
  const tip: V = [x + 39, 184, z - 30];
  const foot = edge(1, 49);
  const lift = (v: V): V => [v[0] + 0.72, 186.42, v[2] - 0.72];
  for (const a of [mix(deck[0], deck[1], 0.26), deck[2]]) {
    b.quad(a, tip, deck[1], deck[1], ivory);
    b.quad(a, tip, foot, foot, 0x3d5967, p.whiteSteel);
    b.quad(lift(a), lift(tip), tip, a, 0x8ecad8, p.skylight);
    b.bar(a, tip, 1.06, 0xffe0a9, true);
    b.bar(lift(a), lift(tip), 0.43, silver);
  }
  b.bar(foot, tip, 0.8, silver);
}
