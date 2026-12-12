import { type V } from "./airship";
import { material as m } from "./atlas";
import { type Blocks, tint } from "./blocks";
import { panel as p } from "./district";
import { drum } from "./downtown";
import { cornice, elevation } from "./elevation";
import { standardOil, tier } from "./skyline";
import { eightSpruce } from "./brookfield";
import { ansonia, jeffersonMarket } from "./riverside-masonry";
import { iac, via57, whitney, guggenheim, starrett } from "./riverside-modern";

const sides = ["south", "east", "north", "west"] as const;
const ivory = 0xf6dfbd,
  stone = 0xc19872,
  iron = 0x223745,
  copper = 0x399586;

// Four tapering prisms rise to different levels. The joint remains
// visible from the East River as the camera rolls past the glass crown.
function vanderbilt(b: Blocks, x: number, z: number) {
  b.box(x, 19, z - 12, 55, 19, 74, 0x527581, p.towerGlass, m.roof);
  for (const [dx, dz, height, color] of [
    [-1, -1, 137, 0x35516e],
    [1, -1, 151, 0x386e89],
    [1, 1, 163, 0x457f98],
    [-1, 1, 173, 0x3c6684],
  ]) {
    const ring = (y: number): V[] => {
      const t = (y - 38) / 135;
      const extent = 23 - 11 * t,
        offset = 1.38 * (dx === dz ? 1 : -1);
      const a = x + dx * (extent + offset),
        c = z + dz * (extent - offset);
      return [
        [x, y, z],
        [a, y, z],
        [a, y, c],
        [x, y, c],
      ];
    };
    const slices = Math.round((height - 38) / 3.82);
    const corner = ring(height);
    for (let k = 0; k < slices; k++) {
      const y = 38 + ((height - 38) * k) / slices;
      const top = 38 + ((height - 38) * (k + 1)) / slices;
      const a = ring(y),
        c = ring(top - 0.61),
        d = ring(top);
      for (let j = 0; j < 4; j++) {
        const next = (j + 1) % 4;
        b.quad(
          c[j],
          c[next],
          a[next],
          a[j],
          j > 1 ? tint(color, 0.8) : color,
          p.towerGlass
        );
        const lit = k >= slices - 4;
        b.quad(
          d[j],
          d[next],
          c[next],
          c[j],
          lit ? 0xffd599 : 0xc6cbcd,
          lit ? p.lamp : p.freestone
        );
      }
    }
    for (let i = 1; i <= 3; i++) {
      b.bar(ring(38)[i], corner[i], 0.71, 0xe7dfd2, true);
    }
    const high = corner.map(([u, y, v], i): V => [
      u,
      y + [9.2, 5.14, 1.13, 5.14][i],
      v,
    ]);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      b.quad(high[i], high[j], corner[j], corner[i], 0x76b2c5, p.skylight);
      b.bar(high[i], high[j], 0.68, ivory, true);
      b.bar(high[i], corner[j], 0.38, 0xb6c3c5);
    }
    b.quad(high[0], high[1], high[2], high[3], iron);
  }
  drum(b, x - 1, z + 1, 178, 190, 1.3, 0.52, ivory, 8);
  drum(b, x - 1, z + 1, 190, 202, 0.52, 0.19, 0xadc2ce, 8);
  b.box(x - 1, 202, z + 1, 0.61, 0.73, 0.61, 0xf95735, p.lamp);
}

// The Lipstick Building telescopes in three elliptical drums. Narrow
// steel lips alternate with bands of deep red granite and recessed glass.
function lipstick(b: Blocks, x: number, z: number) {
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    b.box(
      x + 19 * Math.cos(a),
      19,
      z + 13 * Math.sin(a),
      1.62,
      9,
      1.62,
      0xbd6c50,
      p.freestone
    );
  }
  b.box(x, 19, z, 22, 9, 16, iron, p.towerGlass);
  const n = 24;
  for (const [start, count, w, d] of [
    [28, 14, 26, 20],
    [70, 8, 21.3, 16.5],
    [94, 9, 16.2, 12.1],
  ]) {
    for (let i = 0; i < n; i++) {
      const edge = (j: number, y: number, r = 0): V => [
        x + (w + r) * Math.cos((j * 2 * Math.PI) / n),
        y,
        z + (d + r) * Math.sin((j * 2 * Math.PI) / n),
      ];
      for (let k = 0; k < count; k++) {
        const y = start + k * 3;
        const tone = tint(
          0xf38663,
          0.72 + 0.27 * Math.cos((2 * Math.PI * (i + 2)) / n)
        );
        b.quad(
          edge(i, y + 1.05, 0.1),
          edge(i + 1, y + 1.05, 0.1),
          edge(i + 1, y),
          edge(i, y),
          tone,
          p.freestone
        );
        b.quad(
          edge(i, y + 3),
          edge(i + 1, y + 3),
          edge(i + 1, y + 1.05, 0.1),
          edge(i, y + 1.05, 0.1),
          0x372d3b,
          p.skylight
        );
      }
      const top = start + 3 * count;
      b.bar(edge(i, start, 0.21), edge(i, top, 0.21), 0.21, 0xeebda3);
      b.quad(edge(i, top), edge(i + 1, top), [x, top, z], [x, top, z], iron);
      b.bar(edge(i, top), edge(i + 1, top), 0.54, ivory);
    }
  }
}

// Lever House and the Seagram Building share a curtain wall construction,
// with different plans, mullion spacing and spandrel metals.
function curtainWall(
  b: Blocks,
  x: number,
  z: number,
  w: number,
  d: number,
  base: number,
  count: number,
  bronze: boolean
) {
  const h = count * 3.78,
    frame = bronze ? 0xa87852 : 0xb8d4d5;
  b.box(
    x,
    base,
    z,
    w,
    h,
    d,
    bronze ? 0x392d2b : 0x366873,
    p.towerGlass,
    m.roof,
    true
  );
  for (const side of sides) {
    const face = elevation(b, x, z, w, d, side);
    const n = Math.round(face.width / (bronze ? 1.74 : 2.46));
    for (let i = 0; i <= n; i++)
      face.block(
        (i / n - 0.5) * face.width,
        base,
        0.23,
        h,
        0.43,
        0.45,
        frame,
        p.bronze
      );
    for (let j = 0; j < count; j++)
      face.panelAt(
        0,
        base + 3.78 * j,
        face.width,
        bronze ? 0.86 : 1.46,
        0.14,
        bronze ? 0x74442d : 0x43898b,
        p.bronze
      );
  }
  b.box(x, base + h, z, w + 0.2, 1, d + 0.2, frame, p.bronze, m.roof);
}

function leverHouse(b: Blocks, x: number, z: number) {
  for (const s of [-1, 1])
    for (let j = -3; j <= 3; j++)
      b.box(x + j * 7.7, 19, z + 16 * s, 0.96, 6.52, 0.96, ivory);
  curtainWall(b, x, z, 53, 38, 25.5, 2, false);
  curtainWall(b, x - 6, z + 1, 17, 42, 34.06, 13, false);
  b.box(x - 6, 84.2, z + 1, 15, 3.42, 40, 0x478184, m.vents, m.roof);
}

function seagram(b: Blocks, x: number, z: number) {
  b.plane(x, 19.13, z - 7, 65, 76, ivory, p.paving);
  for (const s of [-1, 1]) {
    b.box(x + s * 19, 19.18, z - 32, 17, 0.44, 19, iron, p.pond);
    for (let j = -3; j <= 3; j++)
      b.box(x + j * 7, 19, z + s * 12, 1.51, 9.25, 1.51, iron, p.bronze);
  }
  curtainWall(b, x, z, 48, 29, 28.25, 24, true);
  b.box(x, 119.97, z, 47, 6, 28, 0x98674a, m.vents, m.roof);
  b.box(x, 19, z + 25, 32, 53, 20, 0x84694c, m.steel, m.roof);
}

// 15 Park Row. Paired circular pavilions with open colonnades, ribbed
// copper cupolas and smaller lanterns stand above the projecting cornice.
function parkRow(b: Blocks, x: number, z: number) {
  b.box(x, 19, z - 19, 45, 30, 73, 0xc48b69, m.brick, m.roof);
  tier(b, x, z, 43, 34, 49, 99, 0xfbd6b5, m.brownstone, stone);
  tier(b, x, z, 43, 34, 99, 106, ivory, m.limestone, ivory);
  for (const side of sides) {
    const f = elevation(b, x, z, 43, 34, side);
    for (let i = -3; i <= 3; i++)
      f.arch((i * f.width) / 8, 99.47, 103.1, 1.4, 0.43, 1.04, ivory, iron, 5);
    for (const s of [-1, 1]) {
      const u = s * f.width * 0.33;
      f.block(u, 53, 4.82, 45, 1.48, 1.53, ivory, m.limestone);
      for (let j = 0; j < 6; j++)
        f.block(u, 55 + j * 8, 6.16, 0.39, 2.31, 1.03, stone);
    }
  }
  for (const s of [-1, 1]) {
    const a = x + s * 14,
      c = z - 9;
    drum(b, a, c, 106, 111, 7.6, 7.33, stone, 12);
    drum(b, a, c, 111, 120, 5.69, 5.69, iron, 12);
    drum(b, a, c, 119.8, 121.22, 7.61, 7.79, ivory);
    drum(b, a, c, 121.22, 125.75, 7.59, 5.96, copper);
    drum(b, a, c, 125.75, 128, 5.96, 2.45, 0x508e82);
    for (let i = 0; i < 12; i++) {
      const angle = (i * Math.PI) / 6;
      const pt = (y: number, r: number): V => [
        a + Math.sin(angle) * r,
        y,
        c + Math.cos(angle) * r,
      ];
      b.bar(pt(111, 6.63), pt(120, 6.63), 1.08, ivory, true);
      b.bar(pt(121.22, 7.75), pt(125.75, 6.13), 0.38, 0x8bb9a7);
      b.bar(pt(125.75, 6.13), pt(128, 2.6), 0.33, 0x8bb9a7);
    }
    drum(b, a, c, 128, 132, 2.45, 2.45, stone, 8);
    drum(b, a, c, 132, 135, 2.97, 0.39, copper, 8);
    b.bar([a, 135, c], [a, 138, c], 0.28, ivory);
  }
}

// 4 Irving Place. A four-sided clock below a bell-shaped roof and a
// smaller illuminated glass lantern.
function conEd(b: Blocks, x: number, z: number) {
  tier(b, x - 11, z - 44, 47, 36, 19, 58, 0xe1a16f, m.brick, stone);
  tier(b, x - 13, z + 45, 44, 38, 19, 64, 0xe2bb92, m.limestone, stone);
  tier(b, x, z, 52, 51, 19, 66, ivory, m.limestone, stone);
  tier(b, x, z, 33, 35, 66, 79, ivory, m.deco, stone);
  tier(b, x, z, 22, 22, 79, 123, ivory, m.limestone, ivory);
  b.box(x, 123, z, 22, 16, 22, 0xb9986d, p.freestone, m.roof);
  for (const side of sides) {
    const f = elevation(b, x, z, 22, 22, side);
    f.panelAt(0, 124.7, 11.84, 11.84, 0.49, 0xffecd2, m.clock);
    for (const s of [-1, 1])
      f.block(s * 8.64, 122.8, 2.55, 17.17, 1.15, 1.39, ivory, p.freestone);
  }
  cornice(b, x, z, 22, 22, 139, ivory, 1.44);
  for (const [y, c, r, end] of [
    [139.3, 143, 11.37, 7.6],
    [143, 149, 7.6, 6.1],
    [149, 151, 6.1, 4.21],
  ])
    drum(b, x, z, y, c, r, end, 0x638981, 12);
  b.box(x, 151, z, 6, 6.48, 6, 0xffcf75, p.lamp);
  for (const u of [-3, 3])
    for (const v of [-3, 3])
      b.box(x + u, 151, z + v, 0.76, 6.68, 0.76, iron, p.bronze);
  drum(b, x, z, 157.48, 162, 5.3, 0.62, 0xe8b46d, 8);
}

// Two World Financial Center has a hemispherical roof in contrast to
// the copper pyramid above the neighbouring American Express offices.
function twoFinancial(b: Blocks, x: number, z: number) {
  for (const [start, size, count] of [
    [19, 49, 12],
    [67, 42, 6],
    [91, 35, 5],
  ]) {
    b.box(x, start, z, size, count * 4, size, 0x445864, p.towerGlass, m.roof);
    for (let j = 0; j < count; j++)
      b.box(
        x,
        start + 4 * j,
        z,
        size + 0.44,
        1.46,
        size + 0.44,
        0xbc947b,
        p.freestone
      );
    for (const u of [-1, 1])
      for (const v of [-1, 1])
        b.box(
          x + (u * size) / 2,
          start,
          z + (v * size) / 2,
          2.47,
          count * 4,
          2.47,
          0xd3b79a,
          p.freestone
        );
  }
  for (let i = 0; i < 7; i++) {
    const a = (i * Math.PI) / 14,
      c = ((i + 1) * Math.PI) / 14;
    drum(
      b,
      x,
      z,
      111 + 15 * Math.sin(a),
      111 + 15 * Math.sin(c),
      15 * Math.cos(a),
      15 * Math.cos(c),
      copper,
      20
    );
  }
}

function barclayVesey(b: Blocks, x: number, z: number) {
  for (const [y, h, w, d] of [
    [19, 59, 60, 41],
    [59, 69, 53, 36],
    [69, 78, 42, 33],
    [78, 93, 33, 28],
  ])
    tier(b, x, z, w, d, y, h, 0xfaca9d, m.brick, 0xba794d);
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      b.box(
        x + 13 * s,
        75,
        z + 11 * t,
        6.2,
        21,
        6.5,
        0xe5a571,
        m.brick,
        m.roof
      );
      b.box(x + 13 * s, 95, z + 11 * t, 4.77, 2.7, 5.18, 0xb67e59, p.freestone);
    }
  b.box(x, 93, z, 21, 4.67, 18, 0x2e5955, m.vents);
}

function parkPlace(b: Blocks, x: number, z: number) {
  b.box(x, 19, z - 28, 97, 15, 14, ivory, m.limestone, m.roof);
  cornice(b, x, z - 28, 97, 14, 33.62, stone);
  for (const [bottom, top, w, d] of [
    [19, 56, 51, 43],
    [56, 96, 35, 34],
    [96, 111, 26, 31],
    [111, 123, 19, 23],
    [123, 130, 13, 17],
  ])
    tier(b, x, z, w, d, bottom, top, ivory, m.limestone, 0xe2c899);
  for (const s of [-1, 1]) {
    b.box(x + 7 * s, 120, z, 3.29, 14, 13, ivory, p.freestone, m.roof);
    b.box(x + 7 * s, 133.9, z, 3.14, 1.38, 12.76, 0xf1bd75, p.lamp);
  }
}

// The seven offset galleries of the Bowery's New Museum.
function newMuseum(b: Blocks, x: number, z: number) {
  const shift = [0, 4, -0.5, 2.2, -3, -2, 1];
  b.box(x, 19, z, 38, 6.22, 34, 0x4a767a, p.towerGlass, m.roof);
  for (let i = 0; i < shift.length; i++) {
    const a = x + shift[i],
      c = z + shift[(i + 2) % 7],
      y = 25.22 + 6.41 * i;
    b.box(a, y, c, 36 - i, 6.41, 33 - i, 0xb5c1c5, p.whiteSteel, m.roof, true);
    const face = elevation(b, a, c, 36 - i, 33 - i, "south");
    if (i % 2)
      face.panelAt(0, y + 1.24, 25 - i, 1.84, 0.13, 0x47717d, p.transom);
    for (let j = -5; j <= 5; j++)
      face.panelAt(j * 2.6, y, 0.12, 6.41, 0.1, 0x739199, p.bronze);
  }
}

// Hotel Chelsea's brick gables rise above stacked iron balconies.
function chelsea(b: Blocks, x: number, z: number) {
  b.box(x, 19, z, 47, 46, 38, 0xffbd8b, m.brick, m.roof);
  const f = elevation(b, x, z, 47, 38, "south");
  for (const u of [-17, 0, 17]) {
    f.block(u, 59, 10, 8.2, 0.56, 4.29, 0xcf754b, m.brick);
    const top = f.point(u, 73, 0.58);
    b.quad(
      top,
      top,
      f.point(u + 5.32, 67, 0.58),
      f.point(u - 5.32, 67, 0.58),
      0xad563e,
      p.freestone
    );
    for (const s of [-1, 1])
      b.bar(top, f.point(u + s * 5.65, 66.87, 0.66), 0.65, ivory, true);
    f.panelAt(u, 65.52, 2.28, 3.43, 0.71, iron, p.transom);
  }
  for (let j = 0; j < 9; j++) {
    const y = 25 + j * 4.18;
    for (const s of [-1, 1]) {
      f.block(10 * s, y, 15, 0.46, 1.67, 1.84, iron, p.bronze);
      f.panelAt(10 * s, y + 1.37, 15, 0.24, 1.64, iron, p.bronze);
      for (let k = 3; k < 18; k++)
        f.panelAt(k * s, y + 0.34, 0.19, 1.1, 1.59, iron, p.bronze);
    }
  }
}

// The Secretariat's two marble ends frame the glazed faces. The low
// conference wing leads to the shallow dome of the General Assembly.
function unitedNations(b: Blocks, x: number, z: number) {
  b.box(x, 19, z + 17, 51, 84, 16, 0x397983, p.towerGlass, m.roof);
  for (const s of [-1, 1])
    b.box(x + s * 25.5, 19, z + 17, 1.6, 84.45, 17.6, 0xf0ecde, p.freestone);
  for (let j = 0; j < 3; j++)
    b.box(x, 38.66 + j * 21.43, z + 17, 50, 1.74, 16.5, iron, m.vents);
  b.box(x, 19, z - 4, 39, 14, 25, ivory, m.limestone, m.roof);
  b.box(x - 59, 19, z + 33, 49, 18, 36, 0xa6ae9f, m.limestone, m.roof);
  b.box(x - 30, 19, z + 25, 13, 10, 13, iron, p.towerGlass, m.roof);
  b.box(x, 19, z - 36, 48, 22, 42, ivory, p.freestone, m.roof);
  b.wall(x - 19, 21, z - 57.16, 38, 0, 17, 0x306676, p.towerGlass);
  drum(b, x, z - 36, 41, 45, 17, 12, 0xcdad6b, 18);
  drum(b, x, z - 36, 45, 46, 12, 3, ivory, 18);
}

// 53 West 53rd. Alternating diagonals follow the narrowing triangular
// envelope, changing direction at the two sloped shoulders.
function tourDeVerre(b: Blocks, x: number, z: number) {
  b.box(x - 28, 19, z, 114, 23, 85, 0x969ea0, m.limestone, m.roof);
  const profile = [
    [42, -25, 26, 20],
    [74, -24, 26, 19],
    [103, -18, 21, 17],
    [125, -13, 11, 12],
    [141, -12, 3, 8],
    [159, -9, -6, 2],
  ];
  const at = (k: number, i: number): V => {
    const [y, l, r, d] = profile[k];
    return [x + (i === 1 || i === 2 ? r : l), y, z + (i > 1 ? d : -d)];
  };
  for (let k = 1; k < profile.length; k++)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4,
        a = at(k, i),
        c = at(k, j),
        d = at(k - 1, j),
        e = at(k - 1, i);
      b.quad(a, c, d, e, i === 1 ? 0x456980 : 0x253b4d, p.towerGlass);
      b.bar(a, e, 0.91, iron, true);
      const mid: V = [(e[0] + d[0]) / 2, e[1], (e[2] + d[2]) / 2];
      b.bar(a, mid, 0.83, 0xcaa682, true);
      b.bar(mid, c, 0.83, 0xcaa682, true);
    }
  const top = profile.length - 1;
  b.quad(at(top, 0), at(top, 1), at(top, 2), at(top, 3), ivory);
}

function chanin(b: Blocks, x: number, z: number) {
  tier(b, x, z, 48, 43, 19, 68, ivory, m.brick, stone);
  tier(b, x, z, 32, 30, 68, 124, 0xf7cc9b, m.brick, stone);
  b.box(x, 124, z, 29, 10.3, 27, iron, m.vents, m.roof);
  for (const side of sides) {
    const f = elevation(b, x, z, 29, 27, side);
    for (let j = -3; j <= 3; j++) {
      const u = (j * f.width) / 7;
      const h = 13.7 - Math.abs(j) * 0.89;
      f.block(u, 123.36, 1.17, h, 1.81, 2, stone, p.freestone);
      f.panelAt(u + 1, 124, 0.58, h - 2, 0.23, 0xffbb64, p.lamp);
    }
  }
}

function deutscheBankCenter(b: Blocks, x: number, z: number) {
  b.box(x, 19, z, 113, 32, 44, 0x39536b, p.towerGlass, m.roof);
  b.wall(x - 18, 20, z - 22.33, 36, 0, 30, 0x8fb3c2, p.skylight);
  for (const s of [-1, 1]) {
    const a = x + s * 34;
    b.box(a, 51, z, 31, 64, 32, 0x395569, p.towerGlass, m.roof);
    b.box(a - s * 9, 51, z - 2, 21, 77, 31, 0x4e7187, p.towerGlass, m.roof);
    for (const dx of [-18, -11, -2, 15])
      b.box(
        a + s * dx,
        51,
        z - 17.81,
        0.54,
        dx > 0 ? 64 : 77,
        0.59,
        0xa7bccc,
        p.bronze
      );
    for (let i = 0; i < 4; i++)
      b.box(
        a - s * 9,
        119 + 2.8 * i,
        z - 2,
        21.43,
        0.74,
        31.35,
        ivory,
        p.bronze
      );
  }
}

// 432 Park Avenue. The concrete lattice carries through the open
// mechanical storeys, with the narrower core visible behind them.
function parkAvenue432(b: Blocks, x: number, z: number) {
  b.box(x, 19, z, 9, 148, 9, 0x344554, p.freestone, m.roof);
  for (let j = 0; j < 6; j++) {
    const y = 19 + j * 25;
    b.box(x, y, z, 17, 22, 17, 0x36516a, p.towerGlass, m.roof, true);
    for (let k = 0; k < (j === 5 ? 8 : 9); k++)
      b.box(x, y + k * 2.75, z, 17.8, 0.61, 17.8, 0xe1ded3, p.freestone);
  }
  for (const side of sides) {
    const f = elevation(b, x, z, 17, 17, side);
    for (let j = -3; j <= 3; j++)
      f.block(j * 2.83, 19, 0.71, 148, 0.66, 0.77, 0xe3e0d7, p.whiteSteel);
  }
  b.box(x, 166.96, z, 17.92, 1.61, 17.92, ivory, p.freestone, m.roof);
}

// Quay to skyline, east to west within each row. A null entry belongs
// to the adjacent multi-lot building. Unlisted lots keep their seeded
// background buildings and the same random sequence as the rest of town.
type Lot = (b: Blocks, x: number, z: number) => void;
const plan: Record<number, Partial<Record<number, Lot | null>>> = {
  305: {
    [-239]: jeffersonMarket,
    [-311]: ansonia,
    [-383]: iac,
    [-455]: via57,
    [-527]: whitney,
    [-599]: guggenheim,
    [-671]: (b, x, z) => starrett(b, x - 36, z),
    [-743]: null,
  },
  367: {
    [-239]: (b, x, z) => eightSpruce(b, x + 20, z),
    [-311]: (b, x, z) => leverHouse(b, x - 3, z - 1),
    [-383]: null,
    [-455]: (b, x, z) => barclayVesey(b, x, z - 1),
    [-527]: null,
    [-599]: (b, x, z) => seagram(b, x - 5, z + 20),
    [-671]: (b, x, z) => parkPlace(b, x - 39, z + 17),
    [-743]: null,
  },
  429: {
    [-239]: newMuseum,
    [-311]: (b, x, z) => standardOil(b, x + 15, z + 5),
    [-383]: parkRow,
    [-455]: twoFinancial,
    [-527]: vanderbilt,
    [-599]: null,
    [-671]: null,
  },
  491: {
    [-239]: chelsea,
    [-383]: (b, x, z) => lipstick(b, x + 18, z + 20),
    [-455]: null,
    [-599]: (b, x, z) => deutscheBankCenter(b, x - 36, z),
    [-671]: null,
  },
  553: {
    [-239]: (b, x, z) => unitedNations(b, x - 8, z + 24),
    [-383]: null,
    [-455]: (b, x, z) => conEd(b, x + 16, z),
  },
  615: { [-239]: null, [-311]: null, [-455]: null },
  677: {
    [-383]: (b, x, z) => tourDeVerre(b, x, z + 31),
    [-455]: null,
    [-527]: chanin,
  },
  739: { [-383]: null, [-455]: null },
  863: { [-239]: parkAvenue432 },
};

export function westLot(b: Blocks, x: number, z: number) {
  const build = plan[z]?.[x];
  if (build === undefined) return false;
  build?.(b, x, z);
  return true;
}
