import { hash, type V } from "./airship";
import { material as m } from "./atlas";
import { type Blocks, tint } from "./blocks";
import { panel as p } from "./district";
import { drum } from "./downtown";
import { cornice, elevation } from "./elevation";

const cream = 0xf9dfb6,
  iron = 0x263542,
  copper = 0x49938a,
  gold = 0xf8bb63;
const sides = ["south", "east", "north", "west"] as const;

// A horizontal section through one of the Ansonia's round corner bays.
function rotunda(b: Blocks, x: number, z: number) {
  const polar = (i: number, y: number, r: number): V => [
    x + r * Math.sin((i * Math.PI) / 8),
    y,
    z - r * Math.cos((i * Math.PI) / 8),
  ];
  for (let i = 0; i < 16; i++) {
    const face = (
      base: number,
      top: number,
      r: number,
      color: number,
      skin: number
    ) => {
      b.quad(
        polar(i, top, r),
        polar(i + 1, top, r),
        polar(i + 1, base, r),
        polar(i, base, r),
        color,
        skin,
        1 / 16,
        (top - base) / 32,
        i / 16
      );
    };
    face(19, 31, 6.05, cream, m.granite);
    face(31, 79, 6, 0xfff0d5, m.limestone);
    if (i % 2 === 0)
      b.bar(polar(i, 31, 6.1), polar(i, 78.8, 6.1), 0.55, cream, true);
    // Projecting balcony rings with a dark skirt, balusters and handrail.
    for (const y of [30, 46, 66, 78]) {
      face(y, y + 0.74, 6.86, cream, p.freestone);
      b.quad(
        polar(i, y + 0.74, 6.86),
        polar(i + 1, y + 0.74, 6.86),
        polar(i + 1, y + 0.74, 5.97),
        polar(i, y + 0.74, 5.97),
        iron
      );
      face(y + 1.63, y + 1.91, 6.72, iron, p.bronze);
      b.bar(polar(i, y + 0.74, 6.72), polar(i, y + 1.7, 6.72), 0.21, iron);
    }
    if (i % 2 === 0) {
      b.bar(polar(i, 79, 6.75), polar(i, 86, 6.23), 0.32, cream);
      b.bar(polar(i, 86, 6.23), polar(i, 91.8, 3.77), 0.32, cream);
      b.bar(polar(i, 91.8, 3.77), polar(i, 93.3, 1.89), 0.27, cream);
      const a = polar(i - 0.34, 81, 6.67),
        c = polar(i + 0.34, 81, 6.67);
      b.wall(
        a[0],
        81,
        a[2],
        c[0] - a[0],
        c[2] - a[2],
        3.11,
        0x1d3440,
        p.transom
      );
      for (const t of [i - 0.34, i + 0.34]) {
        b.bar(polar(t, 81, 6.7), polar(t, 84.16, 6.7), 0.29, cream);
        b.bar(polar(t, 84.16, 6.7), polar(i, 85.21, 6.59), 0.38, cream);
      }
    }
  }
  drum(b, x, z, 78.8, 79.64, 6.95, 6.95, cream);
  drum(b, x, z, 79.64, 86, 6.57, 6.14, copper);
  drum(b, x, z, 86, 89.71, 6.14, 5.18, 0x488582);
  drum(b, x, z, 89.71, 91.8, 5.18, 3.7, 0x5f9893);
  drum(b, x, z, 91.8, 93.31, 3.7, 1.89, copper);
  drum(b, x, z, 93.31, 94.2, 2.12, 2.12, iron, 10);
  drum(b, x, z, 94.2, 97.45, 1.16, 0.16, gold, 8);
}

// The Ansonia. A bowed mansard links the two domed towers on Broadway.
export function ansonia(b: Blocks, x: number, z: number) {
  b.box(x, 19, z, 51, 12, 36, 0xd7b794, m.granite, m.roof);
  b.box(x, 31, z, 51, 48, 36, 0xffe7cd, m.limestone, m.roof);
  const roof = [
    [79, 26.2, 18.8],
    [85.2, 25.3, 17.9],
    [89.2, 23.68, 16.28],
    [91, 21.8, 14.4],
  ];
  for (const side of sides) {
    const f = elevation(b, x, z, 51, 36, side);
    const end = f.width / 2;
    for (let i = 1; i < 8; i++) {
      const u = (i / 8 - 0.5) * f.width;
      f.block(u, 31, 0.7, 47.3, 0.66, 0.73, 0xe0c39e, p.freestone);
      for (const y of [31, 45.2, 65.1, 76.97])
        f.block(u, y, 1.68, 1.38, 1.02, 1.12, cream, p.freestone);
    }
    for (let j = -3; j <= 3; j++) {
      const u = (j * (f.width - 5)) / 8;
      f.arch(
        u,
        19.26,
        26.33,
        f.width / 22,
        0.49,
        0.88,
        cream,
        j % 3 ? 0x644335 : 0xd9914f,
        6
      );
    }
    for (const y of [31, 47, 67, 78]) {
      f.block(0, y, end * 2, 0.34, 1.5, 1.63, iron, p.bronze);
      f.block(0, y + 1.07, end * 2, 0.24, 1.49, 0.34, iron);
      for (let j = -Math.floor(end); j <= Math.floor(end); j++)
        f.panelAt(j, y + 0.25, 0.18, 0.97, 1.51, iron, p.bronze);
    }
    const along = side === "south" || side === "north";
    const roofPoint = (i: number, sign: number) => {
      const [y, w, d] = roof[i];
      return f.point(
        sign * (along ? w : d),
        y,
        (along ? d : w) - (along ? 18 : 25.5)
      );
    };
    for (let i = 1; i < roof.length; i++)
      b.quad(
        roofPoint(i, -1),
        roofPoint(i, 1),
        roofPoint(i - 1, 1),
        roofPoint(i - 1, -1),
        tint(copper, 0.58 + i * 0.13),
        p.skylight
      );
    for (let j = -3; j <= 3; j++) {
      const u = (f.width / 8) * j;
      f.block(u, 79.32, 3.31, 4.64, 1, 2.1, cream, p.freestone);
      f.panelAt(u, 79.74, 2.37, 3.68, 1.08, j % 3 ? iron : 0xc77e49, p.transom);
      for (const s of [-1, 1])
        b.bar(
          f.point(u + s * 1.96, 83.91, 1.22),
          f.point(u, 85.45, 0.84),
          0.53,
          cream,
          true
        );
      f.block(u, 86, 1.9, 2.42, -0.32, 1.86, 0xb99069);
      f.panelAt(u, 86.16, 1.29, 1.89, -0.21, iron, p.transom);
    }
  }
  b.plane(x, 91, z, 43.6, 28.8, iron, m.roof);
  for (const y of [30.66, 46.66, 66.66, 78.56])
    cornice(b, x, z, 51, 36, y, cream, 1.76);
  for (const s of [-1, 1]) {
    rotunda(b, x + s * 22.7, z - 16.19);
    b.box(x + s * 16, 86, z + 9, 2.17, 8.32, 2.65, 0xbe8a6a, p.freestone);
  }
  b.box(x, 25.12, z - 20.54, 13, 0.83, 5.52, iron, p.bronze, 0, true);
  b.box(x, 25.18, z - 23.36, 12.83, 0.25, 0.24, 0xffcc85, p.lamp);
  for (const s of [-1, 1])
    b.box(x + s * 5.83, 19, z - 22.7, 0.42, 6.15, 0.42, iron);
}

// The four Roman dials sit proud of the cylindrical brickwork.
function marketClock(b: Blocks, x: number, z: number) {
  const red = 0xbf5032;
  drum(b, x, z, 19, 58, 6.14, 6.14, red, 20);
  for (const y of [23, 32, 35, 43, 46, 55, 57.6])
    drum(b, x, z, y, y + 0.63, 6.49, 6.49, cream, 20);
  for (const side of sides) {
    const f = elevation(b, x, z, 12.28, 12.28, side);
    f.panelAt(0, 46.57, 8.06, 8.06, 0.34, 0xffebc6, m.clock);
    f.arch(0, 35.4, 40.38, 1.57, 0.42, 0.43, cream, iron, 6);
    for (const s of [-1, 1])
      f.block(s * 3.6, 27, 1.13, 19, -0.74, 1.76, 0x8e3928, p.freestone);
  }
  drum(b, x, z, 58, 64, 5.59, 5.59, iron);
  drum(b, x, z, 57.48, 58.48, 6.41, 7.31, cream, 20);
  for (let i = 0; i < 12; i++) {
    const pt = (y: number, r: number): V => [
      x + r * Math.cos((i * Math.PI) / 6),
      y,
      z + r * Math.sin((i * Math.PI) / 6),
    ];
    b.bar(pt(58.4, 6.12), pt(64.11, 6.12), 0.77, cream, true);
    b.bar(pt(65.2, 7.11), pt(79, 0.41), 0.18, 0x8fb0ab);
  }
  drum(b, x, z, 64, 65.2, 6.26, 7.36, red);
  drum(b, x, z, 65.2, 79.54, 7.28, 0.31, 0x304858);
  drum(b, x, z, 79.5, 82.7, 0.53, 0.08, copper, 8);
  b.box(x + 0.89, 81.12, z, 2.36, 0.38, 0.31, gold);
}

export function jeffersonMarket(b: Blocks, x: number, z: number) {
  const brick = 0xcb5b3a;
  const slate = 0x314851;
  b.box(x, 19, z, 49, 20, 36, brick, p.freestone, m.roof);
  for (const y of [21, 27.5, 36.9, 38.4])
    cornice(b, x, z, 49, 36, y, cream, 0.49);
  for (const side of sides) {
    const f = elevation(b, x, z, 49, 36, side);
    const count = side === "south" || side === "north" ? 9 : 7;
    for (let j = 0; j < count; j++) {
      const u = ((j + 0.5) / count - 0.5) * f.width;
      f.arch(
        u,
        28.4,
        34,
        1.62,
        0.38,
        0.53,
        cream,
        hash(j + 8) > 0.55 ? 0xe3964a : iron,
        6
      );
      f.panelAt(u, 22, 2.74, 4.46, 0.13, 0x334654, p.transom);
      f.block(u, 21.74, 3.31, 0.4, 0.57, 0.64, cream);
    }
    const gable = side === "east" || side === "west";
    const a = f.point(-f.width / 2, 39),
      c = f.point(f.width / 2, 39);
    const u = gable ? 0 : f.width / 2,
      inset = gable ? 0 : 18;
    const h = f.point(-u, 51, -inset),
      k = f.point(u, 51, -inset);
    b.quad(h, k, c, a, gable ? brick : slate, gable ? p.freestone : p.bronze);
    if (gable) {
      for (const tip of [a, c]) b.bar(tip, h, 0.82, cream, true);
      for (const j of [-1, 0, 1])
        f.arch(
          j * 3.4,
          39.2,
          41.8 + (j ? 0 : 2.3),
          1.09,
          0.36,
          0.5,
          cream,
          iron,
          6
        );
    } else {
      for (let j = -3; j <= 3; j++) {
        const u = j * 6.54;
        f.block(u, 39, 3.39, 3.43, -0.7, 4.54, brick, p.freestone);
        f.panelAt(u, 39.34, 1.81, 2.47, -0.58, iron, p.transom);
        for (const sign of [-1, 1])
          b.bar(
            f.point(u + sign * 2, 42.28, -0.45),
            f.point(u, 44.21, -1.38),
            0.46,
            cream,
            true
          );
      }
    }
  }
  // The library's tall clock and the much lower reading-room tourelle.
  marketClock(b, x - 16, z - 14.4);
  drum(b, x + 21, z - 15.52, 19, 39.5, 5, 5, brick, 10);
  for (const y of [27.5, 36.82, 39.36])
    drum(b, x + 21, z - 15.52, y, y + 0.62, 5.26, 5.26, cream, 10);
  drum(b, x + 21, z - 15.52, 40, 51, 5.63, 0.29, slate, 10);
  for (let i = 0; i < 10; i++) {
    const a = ((i + 0.5) * Math.PI) / 5;
    const [u, v] = [
      x + 21 + 4.83 * Math.cos(a),
      z - 15.52 + 4.83 * Math.sin(a),
    ];
    b.wall(
      u + Math.sin(a),
      29,
      v - Math.cos(a),
      -2 * Math.sin(a),
      2 * Math.cos(a),
      6,
      iron,
      p.transom
    );
  }
}
