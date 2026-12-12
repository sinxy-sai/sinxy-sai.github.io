import { type V } from "./airship";
import { material as m } from "./atlas";
import { type Blocks, tint } from "./blocks";
import { panel as p } from "./district";
import { drum } from "./downtown";
import { cornice, elevation } from "./elevation";

const ivory = 0xf2dbb8,
  stone = 0xcba982,
  iron = 0x28333b,
  gold = 0xf9ba62,
  copper = 0x35857e;
const sides = ["south", "east", "north", "west"] as const;

// The horizontal setbacks carry their own roof slabs. Vertically grouped
// piers continue up each face, leaving the terraces visible from overhead.
function tier(
  b: Blocks,
  x: number,
  z: number,
  w: number,
  d: number,
  base: number,
  top: number,
  finish: number,
  skin: number,
  trim: number
) {
  b.box(x, base, z, w, top - base, d, finish, skin, m.roof);
  cornice(b, x, z, w, d, top - 0.51, trim, 0.69);
  for (const side of sides) {
    const f = elevation(b, x, z, w, d, side);
    const n = Math.max(2, Math.round(f.width / 5.4));
    for (let i = 0; i <= n; i++) {
      const u = (i / n - 0.5) * (f.width - 1.12);
      const major = i === 0 || i === n;
      f.block(
        u,
        base,
        major ? 1.53 : 0.64,
        top - base - 0.38,
        major ? 0.83 : 0.39,
        1.16,
        trim,
        p.freestone
      );
    }
  }
}

function spire(
  b: Blocks,
  x: number,
  z: number,
  y: number,
  width: number,
  h: number,
  paint: number
) {
  for (const side of sides) {
    const f = elevation(b, x, z, width, width, side);
    const apex: V = [x, y + h, z];
    b.quad(
      apex,
      apex,
      f.point(width / 2, y),
      f.point(-width / 2, y),
      tint(paint, side === "west" ? 0.71 : 1),
      p.bronze
    );
    for (let j = -3; j < 3; j++)
      b.bar(
        f.point((width * j) / 6, y, 0.2),
        apex,
        j === -3 ? 0.69 : 0.24,
        j === -3 ? gold : 0x88b3a9
      );
  }
  drum(b, x, z, y + h - 1, y + h + 2, 1.33, 0.42, gold, 8);
}

// 70 Pine Street. Stepped buttresses lead into the luminous, fluted lantern.
export function pineStreet(b: Blocks, x: number, z: number) {
  for (const [base, top, w, d] of [
    [19, 54, 41, 43],
    [54, 71, 36, 39],
    [71, 115, 28, 31],
    [115, 128, 22, 25],
    [128, 136, 16, 19],
    [136, 141, 12, 12],
  ])
    tier(b, x, z, w, d, base, top, ivory, m.deco, 0xe1c8ab);
  for (const side of sides) {
    const f = elevation(b, x, z, 28, 31, side);
    for (const u of [-9, -6, 6, 9]) {
      const h = Math.abs(u) === 9 ? 37 : 45;
      f.block(u, 71, 2.3, h, 1.58, 2.1, stone, p.freestone);
      f.block(u, 71, 0.4, h, 1.66, 0.31, iron);
    }
  }
  drum(b, x, z, 141, 152, 5.82, 3.35, 0x7da6a7, 8);
  for (let j = 0; j < 8; j++) {
    const a = (j * Math.PI) / 4;
    const point = (h: number, r: number): V => [
      x + r * Math.cos(a),
      h,
      z + r * Math.sin(a),
    ];
    b.bar(point(141, 6), point(152, 3.57), 0.8, ivory, true);
    b.bar(point(152, 3.57), point(161, 0.81), 0.71, gold);
  }
  b.box(x, 151, z, 4, 9, 4, 0xffdb9b, p.lamp);
  drum(b, x, z, 160, 173, 0.92, 0.19, ivory, 8);
}

// The copper pyramid of 40 Wall Street sits above a double-height arcade.
export function fortyWall(b: Blocks, x: number, z: number) {
  tier(b, x, z, 41, 52, 19, 44, ivory, m.limestone, stone);
  for (const [base, top, w, d] of [
    [44, 68, 38, 46],
    [68, 85, 34, 36],
    [85, 139, 27, 29],
  ])
    tier(b, x, z, w, d, base, top, 0xddb090, m.brick, stone);
  b.box(x, 139, z, 25, 12, 25, 0xdcc1a1, p.freestone, m.roof);
  for (const side of sides) {
    const f = elevation(b, x, z, 25, 25, side);
    for (let i = -2; i <= 2; i++) {
      f.panelAt(i * 4.63, 140, 3.3, 9, 0.15, 0x253c42, p.transom);
      for (const s of [-1, 1])
        f.block(i * 4.63 + s * 1.56, 140, 0.33, 9, 0.56, 0.68, ivory);
    }
    for (let i = -1; i <= 1; i++) {
      const a = f.point(4.7 * i, 155, -1.67);
      b.bar(f.point(4.7 * i - 2, 151, 0.33), a, 0.54, ivory);
      b.bar(f.point(4.7 * i + 2, 151, 0.33), a, 0.54, ivory);
    }
  }
  cornice(b, x, z, 25, 25, 150.54, ivory, 1.42);
  spire(b, x, z, 151, 25, 24, copper);
  b.bar([x, 175, z], [x, 184, z], 0.34, ivory);
}

// Madison Square's Metropolitan Life campanile. All four dials have
// projecting bezels, with open arches between the dial and the roof.
export function metLife(b: Blocks, x: number, z: number) {
  tier(b, x, z, 41, 40, 19, 48, 0xe5cfb4, m.limestone, stone);
  tier(b, x, z, 24, 24, 48, 102, ivory, m.limestone, 0xf2e4c9);
  b.box(x, 102, z, 24, 28, 24, ivory, p.freestone, m.roof);
  for (const side of sides) {
    const f = elevation(b, x, z, 24, 24, side);
    const pt = (j: number, r: number) => {
      const a = (j * Math.PI) / 16;
      return f.point(Math.sin(a) * r, 111 + Math.cos(a) * r, 0.57);
    };
    for (let j = 0; j < 32; j++)
      b.quad(
        pt(j, 7.71),
        pt(j + 1, 7.71),
        pt(j + 1, 6.95),
        pt(j, 6.95),
        j % 4 ? iron : gold,
        p.bronze
      );
    f.panelAt(0, 103.92, 14.16, 14.16, 0.51, 0xfff3ce, m.clock);
    for (let i = -2; i <= 2; i++)
      f.arch(i * 4.17, 120, 126.1, 1.54, 0.47, 0.86, 0xffe9c7, 0x324350, 6);
    for (const s of [-1, 1])
      f.block(s * 10.91, 102, 1.83, 28, 0.91, 1.06, stone, p.freestone);
  }
  for (const y of [101.9, 119.4, 129.5, 130.7])
    cornice(b, x, z, 24, 24, y, ivory, 1.22);
  spire(b, x, z, 131, 24, 21, 0x697c70);
  drum(b, x, z, 151, 157, 2.53, 2.47, ivory, 8);
  drum(b, x, z, 157, 162, 2.59, 0.19, gold, 8);
}

// Sherry-Netherland. A narrow stone tower steps out of the apartment
// block towards Fifth Avenue, ending in an arcaded crown and copper cap.
export function sherryNetherland(
  b: Blocks,
  x: number,
  z: number,
  w: number,
  d: number
) {
  tier(b, x, z, w, d, 25.56, 60, 0xeac9a8, m.limestone, stone);
  tier(b, x, z, w - 5, d - 4, 60, 70, 0xe1b187, m.brick, ivory);
  const a = x - 4;
  tier(b, a, z, 29, 31, 70, 79, ivory, m.limestone, stone);
  tier(b, a, z, 24, 24, 79, 111, 0xe3be93, m.brick, stone);
  b.box(a, 111, z, 23, 14, 23, ivory, p.freestone, m.roof);
  for (const side of sides) {
    const face = elevation(b, a, z, 23, 23, side);
    for (let i = -2; i <= 2; i++) {
      const u = i * 4.11;
      face.arch(u, 112.15, 119.99, 1.62, 0.45, 0.82, 0xffd692, 0x233f45, 7);
      face.block(u, 123.32, 1.61, 1.74, 0.93, 0.87, stone, p.freestone);
      if (i % 2 === 0) {
        const tip = face.point(u, 130.42, -0.39);
        for (const s of [-1, 1])
          b.bar(face.point(u + s * 1.97, 124, 0.68), tip, 0.59, ivory, true);
      }
    }
  }
  for (const y of [111, 122.43, 124.25])
    cornice(b, a, z, 23, 23, y, ivory, 1.24);
  for (const dx of [-10.99, 10.99])
    for (const dz of [-10.99, 10.99]) {
      b.box(a + dx, 108, z + dz, 2.35, 20, 2.35, stone, p.freestone);
      drum(b, a + dx, z + dz, 128, 135, 2.04, 0.15, copper, 6);
    }
  drum(b, a, z, 125, 131, 13.67, 9.84, copper, 8);
  drum(b, a, z, 131, 144, 9.84, 4.15, 0x37827a, 8);
  for (let j = 0; j < 8; j++) {
    const point = (r: number, h: number): V => [
      a + r * Math.sin((Math.PI * j) / 4),
      h,
      z + r * Math.cos((Math.PI * j) / 4),
    ];
    b.bar(point(13.71, 125), point(9.95, 131), 0.49, 0x87b39c);
    b.bar(point(9.95, 131), point(4.22, 144), 0.39, 0x96cab1);
  }
  drum(b, a, z, 144, 148, 4.44, 3.5, stone, 8);
  drum(b, a, z, 148, 159, 4.33, 0.38, copper, 8);
  b.bar([a, 159, z], [a, 163, z], 0.51, gold);
}

// Walker Tower's terraced brick wings flank four folded metal finials.
export function walkerTower(b: Blocks, x: number, z: number) {
  const clay = 0xb26c46;
  tier(b, x, z, 39, 37, 19, 59, 0xd3a085, m.brick, clay);
  for (const s of [-1, 1]) {
    const a = x + 10 * s;
    tier(b, a, z, 17.5, 31, 59, 74, 0xd19a77, m.brick, clay);
    tier(b, a, z, 15.8, 24, 74, 88, 0xf7b88d, m.brick, clay);
    tier(b, a, z, 13.6, 16, 88, 101, 0xeeb98b, m.deco, clay);
    for (const t of [-1, 1]) {
      const c = z + 5.9 * t;
      const peak: V = [a + s * 4, 116, c];
      for (const u of [-1, 1]) {
        const root: V = [a + s * 6.89, 98, c + u * 2.01];
        b.quad(
          peak,
          peak,
          root,
          [a - s * 4, 101, c],
          u === s ? iron : 0x708080,
          p.bronze
        );
        b.bar(root, peak, 0.65, gold, true);
      }
      b.bar([a + s * 6.89, 74, c], [a + s * 6.89, 100, c], 1.08, clay, true);
    }
  }
  b.box(x, 59, z, 4, 36, 16, 0x4f453d, m.steel, m.roof);
}

// 570 Lexington Avenue. The brick shaft has chamfered corners. Lightning
// bolts and alternating pinnacles project above the openwork stone crown.
export function electricBuilding(b: Blocks, x: number, z: number) {
  const clay = 0xc17854;
  tier(b, x, z, 37, 38, 19, 48, ivory, m.brick, clay);
  tier(b, x, z, 33, 34, 48, 63, ivory, m.brick, clay);
  const plan = [
    [-10, -14],
    [10, -14],
    [14, -10],
    [14, 10],
    [10, 14],
    [-10, 14],
    [-14, 10],
    [-14, -10],
  ];
  for (let i = 0; i < 8; i++) {
    const [a, c] = plan[i],
      [e, g] = plan[(i + 1) % 8];
    const point = (t: number, y: number, out = 0): V => [
      x + (a + (e - a) * t) * (1 + out / 14),
      y,
      z + (c + (g - c) * t) * (1 + out / 14),
    ];
    const n = i % 2 ? 2 : 6;
    b.wall(x + a, 63, z + c, e - a, g - c, 70, 0xe8b28b, m.brick, n / 9, 3);
    b.quad(point(0, 133), point(1, 133), [x, 133, z], [x, 133, z], iron);
    for (let j = 0; j < n; j++) {
      const u = j / n;
      const height = i % 2 ? 138 : 147 - Math.abs(j - n / 2) * 2.8;
      b.bar(point(u, 63, 0.32), point(u, height, 0.32), 0.91, clay, true);
      b.bar(point(u, 121, 0.78), point(u, height, 0.78), 0.43, gold);
      const spike = point(u + 0.5 / n, height + 4.5);
      b.quad(
        spike,
        spike,
        point(u + 1 / n, 128),
        point(u, 128),
        j % 2 ? 0xb7613b : 0xd99b68,
        p.bronze
      );
      const lightning = [
        point(u, 130, 0.57),
        point(u + 0.63 / n, 136, 0.57),
        point(u + 0.29 / n, 136, 0.57),
        spike,
      ];
      for (let k = 1; k < 4; k++)
        b.bar(lightning[k - 1], lightning[k], 0.75, 0xffce78, true);
    }
  }
  drum(b, x, z, 133, 148, 7, 3, 0xa86a44, 8);
}

// 601 Lexington Avenue stands on four mid-face columns and a central core.
// Continuous aluminium spandrels wrap around the shaft below the 45° roof.
export function citicorp(b: Blocks, x: number, z: number) {
  const silver = 0xd5dce0;
  const r = 19;
  b.box(x, 19, z, 21, 19, 21, 0x3a5766, m.steel);
  for (const s of [-1, 1]) {
    b.box(x + s * 16.3, 19, z, 5.4, 19, 7.4, silver, p.whiteSteel);
    b.box(x, 19, z + s * 16.3, 7.4, 19, 5.4, silver, p.whiteSteel);
  }
  b.box(x, 38, z, 38, 86, 38, 0x7ca7bb, m.steel, m.roof, true);
  for (let j = 0; j < 26; j++)
    b.box(x, 38 + (86 * j) / 26, z, 38.29, 1.29, 38.29, silver, p.whiteSteel);
  // Face the triangular end of the roof towards the street.
  const roof: [V, V, V, V] = [
    [x - r, 124, z - r],
    [x + r, 162, z - r],
    [x + r, 162, z + r],
    [x - r, 124, z + r],
  ];
  b.quad(...roof, 0x96acb7, p.bronze);
  b.wall(x + r, 124, z - r, 0, 38, 38, 0xadbcc6, p.whiteSteel);
  for (let i = -4; i <= 4; i++) {
    const a = z + i * 4;
    b.bar([x - r, 124, a], [x + r, 162, a], 0.39, 0x658190);
  }
  for (const s of [-1, 1]) {
    const a = z + s * r;
    const tip: V = [x + r, 162, a];
    b.quad(tip, tip, [x - r, 124, a], [x + r, 124, a], 0xb4c0c9, p.whiteSteel);
    for (let i = 1; i < 19; i++) {
      const y = 124 + 2 * i;
      b.bar([x + r, y, a], [x - r + 2 * i, y, a], 0.42, 0x52687a);
      if (s === 1) b.bar([x + r, y, z - r], [x + r, y, z + r], 0.42, 0x52687a);
    }
    b.bar(tip, [x - r, 124, a], 0.84, ivory, true);
  }
}

// One Wall Street. The limestone piers fold in and out along each bay.
export function oneWall(b: Blocks, x: number, z: number) {
  tier(b, x, z, 40, 41, 19, 48, ivory, m.limestone, stone);
  for (const [base, top, w] of [
    [48, 67, 32],
    [67, 94, 25],
    [94, 101, 20],
  ]) {
    b.box(x, base, z, w, top - base, w, 0x8b7e65, m.deco, m.roof);
    for (const side of sides) {
      const f = elevation(b, x, z, w, w, side);
      const n = Math.floor(w / 2.7);
      for (let i = 0; i <= n; i++) {
        const u = w * (i / n - 0.5);
        for (const s of [-1, 1])
          b.quad(
            f.point(u, top + 0.67, 1.23),
            f.point(u + s * 0.87, top, 0.08),
            f.point(u + s * 0.87, base, 0.08),
            f.point(u, base, 1.23),
            s < 0 ? 0xbca68b : ivory,
            p.freestone
          );
      }
    }
    cornice(b, x, z, w, w, top - 0.2, ivory);
  }
  b.box(x, 101, z, 14, 4, 14, stone, m.vents, m.roof);
}

// 30 Rockefeller Plaza's long, narrow limestone slab is shouldered by
// two unequal wings. Roof terraces look across the Paramount clock.
export function rockefeller(b: Blocks, x: number, z: number) {
  tier(b, x, z, 29, 38, 19, 62, ivory, m.limestone, stone);
  for (const s of [-1, 1]) {
    const h = s === 1 ? 106 : 85;
    tier(b, x + s * 10, z, 8, 34, 62, h, ivory, m.deco, stone);
    b.box(x + s * 10, h, z, 6, 3, 26, 0x636f74, m.vents, m.roof);
  }
  tier(b, x, z, 15, 36, 62, 137, ivory, m.deco, 0xd3b891);
  tier(b, x, z, 14, 30, 137, 145, ivory, m.deco, stone);
  tier(b, x, z, 12, 23, 145, 152, ivory, m.deco, ivory);
  for (const s of [-1, 1]) {
    for (let j = -4; j <= 4; j++) {
      b.box(
        x + s * 7.76,
        108,
        z + j * 3.67,
        0.52,
        28.65,
        1.17,
        ivory,
        p.freestone
      );
    }
    for (let j = -3; j <= 3; j++)
      b.box(x + s * 5.73, 152, z + j * 3, 0.35, 1.9, 0.36, iron);
    b.box(x + s * 5.73, 153.87, z, 0.31, 0.31, 19, iron);
  }
}

// 730 Fifth Avenue. An octagonal mansard and gilt ribs rise from the
// corner pavilions, with dormers set into each panel of the roof.
export function crownBuilding(b: Blocks, x: number, z: number) {
  tier(b, x, z, 41, 39, 19, 65, ivory, m.limestone, stone);
  tier(b, x, z, 32, 31, 65, 117, ivory, m.limestone, 0xe7c497);
  tier(b, x, z, 27, 27, 117, 131, ivory, m.deco, stone);
  for (const dx of [-12, 12])
    for (const dz of [-12, 12]) {
      b.box(x + dx, 115, z + dz, 4.4, 18, 4.4, stone, p.freestone);
      drum(b, x + dx, z + dz, 133, 139, 3.21, 0.4, gold, 8);
    }
  drum(b, x, z, 131, 133, 15.9, 16.45, gold, 8);
  drum(b, x, z, 133, 145, 16.35, 11.65, 0x31575a, 8);
  drum(b, x, z, 145, 146, 11.98, 11.85, gold, 8);
  drum(b, x, z, 146, 158, 11.74, 1.97, 0x294d51, 8);
  for (let j = 0; j < 8; j++) {
    const point = (i: number, r: number, h: number): V => [
      x + Math.sin((i * Math.PI) / 4) * r,
      h,
      z - Math.cos((i * Math.PI) / 4) * r,
    ];
    b.bar(point(j, 16.64, 133), point(j, 11.97, 146), 0.88, gold, true);
    b.bar(point(j, 11.97, 146), point(j, 2.15, 158), 0.71, gold, true);
    for (const s of [-1, 1]) {
      const a = j + 0.5 + s * 0.18;
      b.bar(point(a, 15, 133), point(a, 13.7, 140), 0.58, gold);
      b.bar(point(a, 13.7, 140), point(j + 0.5, 12, 143), 0.62, gold, true);
    }
    b.quad(
      point(j + 0.32, 13.7, 140),
      point(j + 0.68, 13.7, 140),
      point(j + 0.68, 15.45, 133),
      point(j + 0.32, 15.45, 133),
      0xffc071,
      p.transom
    );
  }
  drum(b, x, z, 158, 161, 2.59, 1.33, gold, 8);
  drum(b, x, z, 161, 166, 0.61, 0.1, gold, 8);
}

// The Waldorf Astoria's two stepped hotel towers share a lower grey
// brick slab. The dark metal crowns have projecting vertical ribs.
export function waldorfAstoria(b: Blocks, x: number, z: number) {
  const grey = 0xcac6b9,
    trim = 0xded5bb;
  tier(b, x, z, 48, 40, 19, 42, grey, m.limestone, trim);
  tier(b, x, z, 44, 35, 42, 78, grey, m.limestone, trim);
  tier(b, x, z, 42, 29, 78, 103, grey, m.deco, trim);
  for (const s of [-1, 1]) {
    const a = x + s * 12;
    tier(b, a, z, 18, 27, 103, 123, grey, m.limestone, trim);
    tier(b, a, z, 16, 24, 123, 134, grey, m.deco, trim);
    for (let i = 0; i < 4; i++) {
      b.box(
        a,
        134 + 3 * i,
        z,
        15 - 2.4 * i,
        3,
        23 - 3 * i,
        i === 0 ? 0x486361 : 0x345053,
        p.bronze
      );
    }
    for (const side of sides) {
      const front = elevation(b, a, z, 15, 23, side);
      for (let j = -2; j <= 2; j++) {
        const u = (j * front.width) / 6;
        const y = 146 - Math.abs(j) * 3;
        b.bar(
          front.point(u, 134, 0.29),
          front.point(u, y, 0.29),
          0.71,
          0xc79057,
          true
        );
        b.bar(
          front.point(u, y, 0.29),
          front.point(u, y, -4.65),
          0.68,
          0xc79057,
          true
        );
      }
    }
  }
}

// Knickerbocker Hotel. Leave the east wall flush below the cornice
// for the existing Times Square screens.
export function knickerbocker(b: Blocks, x: number, z: number) {
  b.box(x, 19, z, 61, 10, 63, ivory, m.limestone);
  b.box(x, 29, z, 61, 39, 63, 0xf2b49a, m.brick, m.roof);
  for (const side of sides) {
    const f = elevation(b, x, z, 61, 63, side);
    const r = f.width / 2;
    if (side !== "east") {
      for (const i of [-1, 1]) {
        for (const j of [6, 16, 26])
          f.block(i * j, 29, 1.13, 38.5, 0.69, 1.12, stone, p.freestone);
        f.block(i * (r - 1), 29, 2.1, 38.5, 0.9, 1.1, ivory, p.freestone);
      }
      for (const y of [29, 54, 59])
        f.block(0, y, f.width, 0.97, 0.94, 1.16, ivory, p.freestone);
    }
    b.quad(
      f.point(4 - r, 80, -4),
      f.point(r - 4, 80, -4),
      f.point(r, 68),
      f.point(-r, 68),
      0x36665c,
      p.bronze
    );
    for (let j = -4; j <= 4; j++) {
      const u = j * 5.53;
      f.block(u, 69, 3.27, 4.76, -0.13, 2.12, ivory, p.freestone);
      f.panelAt(u, 69.25, 2.51, 4.05, -0.04, iron, p.transom);
      for (const s of [-1, 1])
        b.bar(
          f.point(u + 1.91 * s, 73.47),
          f.point(u, 75.55, -0.38),
          0.61,
          stone,
          true
        );
    }
    b.bar(f.point(4 - r, 80.7, -4), f.point(r - 4, 80.7, -4), 0.49, 0x718c72);
  }
  cornice(b, x, z, 61, 63, 67.28, ivory, 1.24);
  b.box(x, 79.94, z, 53, 0.65, 55, 0x3c655d, 0, m.roof);
  for (const dx of [-25.6, 25.6])
    for (const dz of [-26.6, 26.6]) {
      b.box(x + dx, 68, z + dz, 9.71, 7, 9.71, 0x497b6c, p.bronze);
      drum(b, x + dx, z + dz, 75, 83, 6.86, 3.6, 0x43776c, 4);
      drum(b, x + dx, z + dz, 83, 84, 3.73, 3.73, stone, 4);
      drum(b, x + dx, z + dz, 84, 88, 0.53, 0.12, gold, 8);
    }
}

// Marriott Marquis. Paired room wings flank a recessed atrium. A circular
// dining room projects above the stepped roof.
export function marquis(b: Blocks, x: number, z: number) {
  const concrete = 0xccb6a1;
  b.box(x, 19, z, 50, 26, 76, 0x897265, m.limestone, m.roof);
  b.box(x, 45, z, 48.3, 57, 75, 0x5c7888, m.steel, m.roof);
  for (const s of [-1, 1]) {
    const a = z + s * 21.25;
    b.box(x, 45, a, 50, 71, 33.5, 0x838f96, m.steel, m.roof);
    for (let i = 0; i < 21; i++)
      b.box(x, 45 + i * 3.4, a, 50.56, 1.09, 34.15, concrete, p.freestone);
    for (const u of [-21, -13, 13, 21])
      b.box(x + u, 45, a, 0.96, 71, 34.67, concrete, p.freestone);
    b.box(x, 116, a, 50.82, 1.69, 34.13, concrete, p.freestone, m.roof);
    b.box(x, 117.69, a, 43, 3.61, 26, concrete, m.vents, m.roof);
  }
  b.box(x, 102, z, 30, 18, 11, concrete, m.vents, m.roof);
  drum(b, x, z, 120, 123, 13.53, 17.8, concrete, 32);
  drum(b, x, z, 123, 128, 17.81, 17.81, 0x30546d, 32);
  drum(b, x, z, 128, 129.44, 18.18, 18.18, concrete, 32);
  for (let j = 0; j < 32; j++) {
    const a = (j * Math.PI) / 16;
    b.box(
      x + 17.87 * Math.sin(a),
      123,
      z + 17.87 * Math.cos(a),
      0.36,
      5.04,
      0.36,
      ivory
    );
  }
}
