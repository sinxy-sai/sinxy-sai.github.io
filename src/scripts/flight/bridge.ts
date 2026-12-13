import { hash, type V } from "./airship";
import { material as m } from "./atlas";
import { tint, type Blocks } from "./blocks";
import { panel as p } from "./district";

export const riverLevel = -6;

const steel = 0x35434b,
  iron = 0x1d2932,
  sand = 0xfff5e6;

// The two halves meet at a point. A series of stepped, bevelled stones
// turns the corner into the soffit. The opening stays clear on both sides.
function portal(b: Blocks, x: number, z: number) {
  for (const side of [-1, 1]) {
    const edge = (t: number, inset: number, depth: number): V => {
      const a = t * Math.PI * 0.5;
      return [
        x + side * (10 - inset) * Math.cos(a),
        52 + 9.2 * Math.sin(a) + (10.8 - 1.28 * inset) * t,
        z + depth,
      ];
    };
    const count = 17;
    for (let i = 0; i < count; i++) {
      const a = i / count,
        c = (i + 1) / count;
      const tone = 0.83 + 0.17 * hash(i + x + side * 7);
      for (const front of [-1, 1]) {
        const lip = (offset: number, depth: number) =>
          [
            edge(a, offset, front * depth),
            edge(c, offset, front * depth),
          ] as const;
        const [u, v] = lip(0, 5.5);
        b.quad([u[0], 72, u[2]], [v[0], 72, v[2]], v, u, sand, m.ashlar);
        const band = (
          outer: readonly [V, V],
          inner: readonly [V, V],
          color: number
        ) =>
          b.quad(
            outer[0],
            outer[1],
            inner[1],
            inner[0],
            tint(color, tone),
            m.arch
          );
        const bevel = lip(-0.19, 6.02),
          arris = lip(0.78, 6.02),
          throat = lip(1.05, 5.65);
        band(lip(-0.46, 5.49), bevel, 0xffe8bf);
        band(bevel, arris, 0xffefd6);
        band(arris, throat, 0x988879);
        band(throat, lip(1.05, 5.22), 0xffc383);
      }
      b.quad(
        edge(a, 1.05, -5.22),
        edge(c, 1.05, -5.22),
        edge(c, 1.05, 5.22),
        edge(a, 1.05, 5.22),
        tint(0x655f5b, tone),
        m.arch,
        1,
        7
      );
    }
    const jamb = x + side * 9.5;
    b.box(jamb, 32, z, 1.06, 20, 11.96, 0xf9e5ca, m.ashlar);
    b.box(jamb, 51.21, z, 1.45, 0.79, 12.35, 0xcab191);
    b.box(jamb, 51.89, z, 1.51, 0.18, 12.53, 0xffdb9c);
  }
}

export function eastRiver(b: Blocks) {
  b.plane(0, riverLevel, 50, 1700, 470, 0xffffff, m.river, 30, 18);
  b.box(0, 15, 109, 57, 4, 340, 0x454e57, 0, p.asphalt, true);
  for (const x of [-13, 13])
    b.plane(x, 19.04, 109, 24, 340, 0x414e59, p.avenue);
  for (const x of [-27, 0, 27]) {
    b.box(x, 19, 109, 1.1, 1, 340, steel);
    for (let i = 0; i < 3; i++)
      b.box(x, 20 + i * 0.64, 109, 0.3, 0.22, 340, iron);
    for (let z = -5; z < 278; z += 5) {
      b.wall(x - 0.1, 19, z, 0.2, 0, 2.5, steel);
      if (z % 20 === 0) {
        b.bar([x, 19, z], [x, 25, z], 0.25, iron);
        b.box(x, 25, z, 0.58, 0.73, 0.58, 0xffc376, p.lamp);
        b.box(x, 25.73, z, 0.71, 0.13, 0.71, steel);
      }
    }
    for (let i = -1; i < 25; i++) {
      const z = i * 12;
      b.bar([x, 11, z], [x, 17, z + 6], 0.62, iron);
      b.bar([x, 11, z + 12], [x, 17, z + 6], 0.62, iron);
    }
    b.box(x, 10, 109, 1, 1.2, 340, iron);
  }
  for (const z of [108, 235]) {
    b.bar([0, 84, z], [0, 98.4, z], 0.28, 0xb89a74, true);
    b.box(0, 98.4, z, 0.47, 0.52, 0.47, 0xfec16a);
    // Share UVs at the seams so the cloth can billow from its fixed hoist.
    for (let i = 0; i < 24; i++)
      b.wall(
        (i * 10.5) / 24,
        92.3,
        z,
        10.5 / 24,
        0,
        5.65,
        0xfff6e5,
        m.flag,
        1 / 24,
        1,
        i / 24
      );
    // The two pointed portals are open all the way through the masonry.
    b.box(0, -6, z, 65, 13, 17, sand, m.ashlar);
    b.box(0, 6, z, 63, 3, 15, 0x655549);
    for (const x of [-27, 0, 27]) {
      b.box(x, 8, z, 7, 69, 11, sand, m.ashlar);
      b.box(x, 9, z, 8, 22, 12, sand, m.ashlar);
      b.box(x, 31, z, 8.3, 1.3, 12.4, 0xada18d);
      b.box(x, 32.18, z, 8.62, 0.25, 12.75, 0xf6c88e);
      b.box(x, 75.69, z, 8.2, 0.48, 12.3, 0x796653);
      b.box(x, 76, z, 8, 6, 12, sand, m.ashlar);
      b.box(x, 82, z, 8.7, 1.1, 13, 0xa4846b);
      b.box(x, 82.87, z, 8.92, 0.28, 13.2, 0xffd59b);
      b.box(x, 82.9, z, 6, 1, 9, 0x574738);
      b.box(x, 83.8, z, 2, 1.25, 5, iron);
      for (const side of [-1, 1]) {
        b.box(x + side * 2.8, 32, z, 1.2, 44, 12, 0xe1cbb4, m.ashlar);
        b.wall(x + side * 2.28 - 0.06, 32.4, z - 6.02, 0.12, 0, 43.2, 0xffbd79);
        b.box(x + side * 4, 29, z, 1.35, 2, 13, 0x745f4d, 0, 0, true);
      }
      b.box(x, 80.77, z - 6, 1.44, 1.02, 0.46, iron);
      b.wall(x - 0.46, 81.04, z - 6.25, 0.92, 0, 0.56, 0xff913b, p.lamp);
    }
    b.box(0, 71.6, z, 60, 7, 10.6, sand, m.ashlar);
    b.box(0, 78, z, 62, 1.6, 11.7, 0xaf9377);
    b.box(0, 79.53, z, 62.31, 0.23, 11.94, 0xffd39b);
    b.box(0, 76, z, 61, 0.9, 11.4, 0x433a33);
    b.box(0, 76.8, z, 61.22, 0.32, 11.63, 0xc5ab8e);
    for (const x of [-13.5, 13.5]) portal(b, x, z);
  }
  // Suspension cables, vertical hangers and fans of diagonal stays.
  const cableHeight = (z: number) => {
    if (z < 108) return 20 + 64 * (z / 108) ** 2;
    if (z > 235) return 21.8 + 62.2 * ((276 - z) / 41) ** 1.16;
    return 34 + 50 * ((2 * (z - 108)) / 127 - 1) ** 2;
  };
  const metal = [
    0x768692,
    0xddb17e,
    0x97a1a1,
    0x485961,
    iron,
    iron,
    iron,
    steel,
  ];
  for (const x of [-27, 0, 27]) {
    // Adjacent segments share a section perpendicular to the tangent.
    // The upper facets reflect the sunset as the camera crosses the span.
    const section = (z: number) => {
      const y = cableHeight(z);
      const lo = Math.max(0, z - 1),
        hi = Math.min(276, z + 1);
      const slope = (cableHeight(hi) - cableHeight(lo)) / (hi - lo);
      const radius = 0.42;
      const vertical = radius / Math.hypot(1, slope);
      return metal.map((_, i): V => {
        const a = (i * Math.PI * 2) / metal.length;
        const dy = vertical * Math.sin(a);
        return [x + radius * Math.cos(a), y + dy, z - dy * slope];
      });
    };
    let ring = section(0);
    for (let z = 0; z < 276; z += 3) {
      const y = cableHeight(z),
        next = section(z + 3);
      for (let i = 0; i < ring.length; i++) {
        const j = (i + 1) % ring.length;
        b.quad(ring[i], next[i], next[j], ring[j], metal[i], p.bronze);
      }
      ring = next;
      // Cable bands carry the hangers. A lamp marks every fourth joint.
      b.box(x, y - 0.45, z, 0.95, 0.94, 0.31, 0x627381);
      if (z % 12 === 0 && y < 76) {
        b.box(x, y + 0.44, z, 0.33, 0.39, 0.33, 0xffcb85, p.lamp);
        b.box(x, y + 0.83, z, 0.49, 0.12, 0.49, steel);
      }
      b.bar([x, y, z], [x, 19, z], 0.105, steel);
    }
    for (const z of [108, 235])
      for (const side of [-1, 1])
        for (let i = 1; i <= 9; i++) {
          if (z === 235 && side === 1 && i > 6) continue;
          b.bar([x, 82, z], [x, 20, z + side * (i * 5 + 10)], 0.14, iron);
        }
  }
}
