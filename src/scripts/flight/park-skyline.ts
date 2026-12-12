import { hash, type V } from "./airship";
import { material as m } from "./atlas";
import type { Blocks } from "./blocks";
import { drum } from "./downtown";
import { panel } from "./district";

const ivory = 0xffebca,
  slate = 0x445668,
  bronze = 0x856247,
  verdigris = 0x518883;

// Facing Fifth Avenue. The copper roof has a steep lower slope, a
// shallower cap and dormers facing towards the approaching camera.
function pierre(b: Blocks, x: number, z: number) {
  for (const [y, w, d, h] of [
    [19, 42, 74, 45],
    [64, 39, 64, 19],
    [83, 33, 44, 61],
    [144, 34, 45, 14],
  ]) {
    b.box(x, y, z, w, h, d, ivory, m.limestone, m.roof);
    b.box(x, y + h - 1, z, w + 1.3, 1.8, d + 1.3, 0xc4aa84);
  }
  for (const s of [-1, 1]) {
    b.box(x - 17, 79, z + s * 19, 2.7, 66, 4.7, ivory);
    b.box(x + s * 13, 80, z - 22, 3.7, 65, 2.5, ivory);
  }
  const course = (y: number, w: number, d: number): V[] => [
    [x - w, y, z - d],
    [x + w, y, z - d],
    [x + w, y, z + d],
    [x - w, y, z + d],
  ];
  const eaves = [
    course(159, 17.5, 23),
    course(176, 10, 16),
    course(181, 6, 10),
  ];
  for (const [j, ring] of eaves.slice(0, 2).entries()) {
    for (let i = 0; i < 4; i++) {
      const k = (i + 1) % 4;
      const next = eaves[j + 1];
      b.quad(
        ring[i],
        ring[k],
        next[k],
        next[i],
        i === 0 ? 0x254555 : verdigris
      );
      b.bar(ring[i], next[i], 0.82, 0xc9a75f);
    }
  }
  for (let i = -1; i <= 1; i++) {
    b.box(x - 14, 159, z + i * 11, 4, 7, 4, ivory);
    b.wall(x - 16.1, 160, z + i * 11 - 1.07, 0, 2.14, 4.3, slate);
    b.box(x + i * 9, 159, z - 20, 4, 7, 4, ivory);
    b.wall(x + i * 9 - 1.07, 160, z - 22.1, 2.14, 0, 4.3, slate);
  }
  b.box(x, 180, z, 13, 1.9, 21, bronze);
  b.bar([x, 180, z], [x, 197, z], 0.59, ivory);
}

// Central Park West. The San Remo has two circular, colonnaded temples.
// The Eldorado's stepped crowns end in slender Art Deco finials.
function westTowers(b: Blocks, x: number, z: number, classic: boolean) {
  const stone = classic ? ivory : 0xcdad88;
  b.box(x, 19, z, 41, 57, 78, stone, m.limestone, m.roof);
  b.box(x, 76, z, 43, 2, 79, bronze);
  b.box(x, 78, z, 36, 10, 75, ivory, m.deco, m.roof);
  for (const sign of [-1, 1]) {
    const a = z + sign * 24;
    b.box(x + 4, 85, a, 26, 46, 24, stone, m.limestone, m.roof);
    for (const s of [-1, 1]) {
      b.box(x + 17, 88, a + s * 10, 1.6, 45, 2.2, ivory);
      b.box(x + 4 + s * 11, 88, a - 12, 2.2, 45, 1.6, ivory);
    }
    b.box(x + 4, 131, a, 28, 2, 26, bronze);
    b.box(x + 4, 133, a, 22, 9, 21, ivory, m.deco, m.roof);
    if (classic) {
      drum(b, x + 4, a, 142, 146, 10, 10, stone, 12);
      drum(b, x + 4, a, 146, 158, 5.7, 5.7, bronze, 10);
      for (let i = 0; i < 10; i++) {
        const angle = (i * Math.PI) / 5;
        b.box(
          x + 4 + Math.sin(angle) * 8,
          146,
          a + Math.cos(angle) * 8,
          1.24,
          12,
          1.24,
          ivory
        );
      }
      drum(b, x + 4, a, 158, 160, 9.5, 9.5, ivory, 12);
      drum(b, x + 4, a, 160, 166, 8.3, 2.7, verdigris, 12);
      drum(b, x + 4, a, 166, 171, 2.8, 1, bronze, 8);
    } else {
      for (let i = 0; i < 4; i++) {
        const w = 18 - i * 3.5;
        b.box(x + 4, 142 + i * 6, a, w, 6, w, stone, m.deco);
      }
      for (const u of [-1, 1])
        for (const v of [-1, 1]) {
          b.box(x + 4 + u * 6, 133, a + v * 6, 2, 25, 2, bronze);
          drum(b, x + 4 + u * 6, a + v * 6, 158, 164, 1.6, 0, ivory, 4);
        }
      drum(b, x + 4, a, 166, 179, 4, 0, 0xe2a45d, 4);
      b.bar([x + 4, 177, a], [x + 4, 190, a], 0.78, bronze);
    }
  }
}

// Each landmark replaces two adjacent 42 m lots.
export function parkLandmark(
  b: Blocks,
  side: number,
  lot: number,
  x: number,
  z: number
) {
  const first = 6;
  if (lot === first) {
    if (side > 0) pierre(b, x, z + 21);
    else westTowers(b, x, z + 21, true);
  }
  if (side < 0 && lot === 13) westTowers(b, x, z + 21, false);
  return (
    lot === first ||
    lot === first + 1 ||
    (side < 0 && (lot === 13 || lot === 14))
  );
}

// Blue glass slab with projecting balcony stacks facing the park on 110th.
function parkNorth(b: Blocks) {
  const x = 110,
    z = 1718;
  b.box(x, 19, z, 67, 81, 34, 0xc3ddfc, m.mirror, m.roof);
  b.box(x - 10, 100, z, 37, 6, 24, slate, m.vents);
  for (const dx of [-31, -19, 15, 31]) {
    b.box(x + dx, 19, z - 17, 1.17, 82, 1.3, ivory);
    for (let i = 0; i < 18; i++) {
      const y = 22 + i * 4.29;
      b.box(x + dx * 0.828, y, z - 18, 9, 0.52, 3.7, 0xd6dce2);
    }
  }
}

// Landmark on the rise beyond the northwest corner. Deep paired openings
// under the carillon and a pinnacle at each corner distinguish the campanile.
function riverside(b: Blocks) {
  const x = -46,
    z = 1850;
  b.box(x, 20, z, 33, 167, 34, ivory, m.limestone, m.roof);
  b.box(x, 186, z, 33, 31, 34, 0xb4a08b);
  for (const side of [-1, 1]) {
    for (const u of [-6.5, 6.5]) {
      b.wall(x + u - 4, 189, z + 17.05 * side, 8, 0, 21, 0x273241, m.vents);
      b.wall(x + 16.55 * side, 189, z + u - 4, 0, 8, 21, 0x273241, m.vents);
    }
    for (const sign of [-1, 1]) {
      const a = x + side * 15,
        d = z + sign * 15;
      b.box(a, 79, d, 5, 145, 5, 0xe0c8a7);
      drum(b, a, d, 224, 236, 3.2, 0, ivory, 4);
    }
  }
  for (const h of [165, 184, 215]) b.box(x, h, z, 36, 2, 37, ivory);
}

// The fronts of the lots face the lake. Successive blocks are staggered
// laterally as well as in depth so the silhouette changes during the climb.
export function northSkyline(b: Blocks) {
  b.box(102, 1, 1885, 1510, 18, 388, slate);
  const materials = [
    m.deco,
    m.brick,
    m.steel,
    m.curtain,
    m.limestone,
    m.brownstone,
    m.mirror,
  ];
  for (let row = 0; row < 4; row++) {
    const pitch = 42 + row * 7;
    for (let i = -12; i <= 12; i++) {
      const seed = 821 + row * 754 + 23 * i;
      const x =
        110 + i * pitch + row * 13 + (row === 0 ? Math.sign(i) * 16 : 0);
      const z = 1718 + row * 82 + hash(seed) * 9;
      if ((row === 0 && i === 0) || (row === 2 && Math.abs(x + 46) < 39))
        continue;
      const w = pitch * (0.67 + 0.28 * hash(seed + 1)),
        d = 32 + 18 * hash(seed + 2);
      const style = materials[Math.floor(hash(seed + 3) * materials.length)];
      const top =
        [46, 61, 93, 101][row] +
        hash(seed + 4) ** 1.57 * [64, 93, 92, 102][row];
      if (row === 1 && i === 2) {
        b.box(x, 19, z, w, 76, d, ivory, m.limestone, m.roof);
        b.box(x, 95, z, 33, 96, 31, 0xb5c4d5, m.steel, m.roof);
        for (let k = -2; k <= 2; k++)
          b.box(x + k * 7, 92, z - 16, 1.3, 109 - 3 * Math.abs(k), 2, 0xc2a27d);
        b.box(x, 191, z, 24, 14, 22, slate, m.vents);
        b.box(x + 2, 205, z, 13, 5, 18, slate);
        b.bar([x, 205, z], [x, 229, z], 1.3, bronze);
        continue;
      }
      const shaft = hash(seed + 5) > 0.58;
      const base = shaft ? top * 0.77 : top;
      b.box(x, 19, z, w, base - 19, d, ivory, style, m.roof);
      b.box(x, base, z, w + 1.25, 1.6, d + 1.5, slate);
      if (shaft) {
        b.box(
          x,
          base + 1,
          z,
          w * 0.77,
          top - base,
          d * 0.79,
          ivory,
          style,
          m.roof
        );
        b.box(x, top, z, w * 0.79, 1.74, d * 0.82, bronze);
        b.box(x - w * 0.09, top + 1, z, w * 0.48, 6, d * 0.52, slate, m.vents);
      }
      if (i % 3 === 0) {
        b.box(x, top + 1, z, w * 0.4, 7, 15, slate, m.vents);
        const h = top + 10 + hash(seed + 8) * 24;
        b.bar([x, top + 6, z], [x, h, z], 0.96, slate);
        b.box(x, h, z, 1.66, 1.7, 1.66, 0xff5c20, panel.lamp);
      } else if (row < 3) {
        const a = x + w * 0.23;
        b.box(
          x - w * 0.17,
          top + 1,
          z,
          w * 0.26,
          5 + hash(seed + 12) * 6,
          13,
          slate,
          m.vents
        );
        b.box(a, top + 1, z, 7, 4, 7, slate);
        drum(b, a, z, top + 5, top + 13, 4.6, 4.6, bronze, 8);
        drum(b, a, z, top + 13, top + 16, 5.1, 0, slate, 8);
      }
      if (row === 0) {
        for (const sign of [-1, 1]) {
          b.box(
            x + sign * w * 0.39,
            19,
            z - d / 2,
            5,
            base - 18,
            4,
            0xe2cba7,
            m.limestone
          );
        }
        for (let y = 30; y < base; y += 17)
          b.box(x, y, z - d / 2, w + 1, 1, 2, ivory);
      }
    }
  }
  // Narrower towers on the ridge behind the main avenue. Their shoulders
  // and sloping crowns break the flat line of the apartment blocks.
  for (const [x, h, w] of [
    [-12, 186, 29],
    [59, 209, 32],
    [164, 177, 41],
    [265, 160, 29],
    [323, 196, 37],
    [411, 167, 33],
  ]) {
    const z = 2040 + Math.sin(x) * 21;
    b.box(x, 19, z, w, h - 19, 35, ivory, m.deco, m.roof);
    b.box(x, h, z, w * 0.81, 9, 28, slate, m.steel);
    if (w > 33) b.box(x + 3, h + 9, z, w * 0.43, 13, 22, ivory, m.limestone);
    else if (x > 0) {
      drum(b, x, z, h + 9, h + 26, w * 0.49, 2, verdigris, 4);
      b.bar([x, h + 26, z], [x, h + 39, z], 1, bronze);
    }
  }
  parkNorth(b);
  riverside(b);
}
