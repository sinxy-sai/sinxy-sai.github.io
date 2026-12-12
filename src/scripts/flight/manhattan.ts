import { hash, type V } from "./airship";
import { material as m } from "./atlas";
import { Blocks } from "./blocks";
import { eastRiver } from "./bridge";

const iron = 0x263440,
  steel = 0x55616b,
  cream = 0xffefcf;

function traffic(b: Blocks) {
  // Quays, avenue medians and a broad crossing connecting two parallel blocks.
  b.box(0, -6, 774, 1560, 25, 990, 0x454c51, 0, m.roof);
  b.wall(-780, -6, 278, 1560, 0, 25, 0x9c999a, m.granite, 37, 1);
  b.box(0, -2, 269, 950, 3, 23, 0x706559);
  b.box(0, 15, 276, 950, 2.5, 6, 0x423b35);
  b.box(0, 18.5, 276, 950, 1.5, 6, 0xbca17f);
  for (let x = -405; x <= 405; x += 18) {
    b.box(x, -6, 275, 2.75, 21, 6, 0x58545a);
    b.wall(x + 2.2, 1, 277, 13.6, 0, 11, 0x767575, m.vents);
    b.box(x, -6, 258, 1.65, 9, 2, 0x3b4144);
    b.wall(x + 1.3, 16, 272.85, 6, 0, 0.42, 0xff9948);
  }
  b.plane(0, 19.03, 432, 960, 51, 0x39444e);
  for (const x of [13, 85, -59, 157]) {
    b.plane(x, 19.04, 630, 24, 706, 0x303e48);
    b.plane(x, 19.07, 630, 0.27, 706, 0xffbf5a);
    for (const z of [309, 384, 475, 523, 575, 634])
      for (let i = -5; i <= 5; i++) {
        b.plane(x + i * 2, 19.09, z, 1.2, 4.75, 0xe1dbca);
      }
  }
  for (const x of [-13.5, 13.5, 85]) {
    for (const d of [-1, 1]) {
      for (let z = 21; z < 720; z += 8) {
        if ((x < 0 && z > 276) || (x === 85 && z < 465)) continue;
        b.plane(x + d * 4, 19.1, z, 0.19, 4.3, 0xc6c6b6);
      }
      for (let i = 0; i < 26; i++) {
        const z = 12 + i * 29 + hash(i * 97 + d) * 16;
        if ((x < 0 && z > 210) || (x === 85 && (z < 438 || z > 560))) continue;
        const cx = x + d * (hash(i + d * 273) > 0.56 ? 6 : 2.35);
        const body = [
          0xffa900, 0xefc142, 0x798a99, 0xf4eee4, 0x19242a, 0x9a3923,
        ][i % 6];
        b.velocity = d * 6;
        b.plane(cx + 0.29, 19.14, z - 0.48, 2.65, 5.41, 0x101824);
        b.box(cx, 19.13, z, 1.85, 0.46, 3.9, 0x101520);
        b.box(cx, 19.28, z, 2.04, 1.02, 4.55, body);
        b.box(cx, 20.29, z, 1.92, 0.76, 2.82, 0x344453);
        b.plane(cx, 21.06, z, 1.94, 2.42, body);
        for (const side of [-1, 1]) {
          for (const end of [-1, 1]) {
            b.wall(
              cx + side * 1.04,
              19.12,
              z + 1.47 * end - 0.42,
              0,
              0.84,
              0.74,
              0x121825
            );
            b.wall(
              cx + side * 1.052,
              19.23,
              z + 1.47 * end - 0.23,
              0,
              0.46,
              0.47,
              0x60696c
            );
          }
          b.wall(cx + side * 0.97, 20.3, z - 0.07, 0, 0.14, 0.76, 0x1c2227);
        }
        if (i % 6 < 2) b.box(cx, 21.06, z, 0.86, 0.28, 0.42, 0xffb320);
        b.wall(cx - 0.34, 19.42, z - 2.31, 0.68, 0, 0.24, 0xe6ddb8);
        for (const k of [-1, 1])
          b.wall(
            cx + 0.64 * k - 0.21,
            19.63,
            z - 2.29,
            0.43,
            0,
            0.31,
            d > 0 ? 0xff3210 : 0xffeda2
          );
      }
    }
  }
  b.velocity = 0;
  for (const x of [13, 85])
    for (let z = 289; z < 674; z += 23)
      for (const side of [-1, 1]) {
        if (z > 390 && z < 465) continue;
        const edge = x + side * 11.2;
        b.bar([edge, 19, z], [edge, 26.5, z], 0.2, steel);
        b.bar([edge, 26.5, z], [edge - 2 * side, 27.25, z], 0.27, iron);
        b.box(edge - 2 * side, 27, z, 1.2, 0.24, 0.56, 0xffcc6a, 0, 0, true);
      }
  // Steel viaduct and a passing elevated train. The lowest beam clears
  // the eye by more than five metres at the bottom of the dive.
  b.box(10, 34.3, 361, 160, 1.8, 9, 0x364955, 0, 0, true);
  for (const z of [356, 366]) {
    b.box(10, 33.65, z, 155, 0.68, 0.8, 0x222e38, 0, 0, true);
    for (let i = -12; i <= 12; i++) {
      const x = i * 6 + 13;
      b.bar([x, 34.2, z], [x + 3, 37.7, z], 0.36, iron);
      b.bar([x + 6, 34.2, z], [x + 3, 37.7, z], 0.36, iron);
    }
    b.box(13, 37.6, z, 148, 0.35, 0.6, 0x36404a);
    for (const x of [0, 26]) {
      b.box(x, 19, z, 1.28, 15, 1.5, 0x405361);
      b.bar([x, 29, z], [x + 5, 34, z], 0.58, iron, true);
      b.bar([x, 29, z], [x - 5, 34, z], 0.58, iron, true);
    }
  }
  b.wall(6, 33.5, 355.48, 14, 0, 4.65, 0xffffff, m.exit);
  b.velocity = 22;
  for (let i = 0; i < 12; i++) {
    const x = -64 - i * 18.4;
    b.box(x, 36.1, 361, 18, 4.1, 4, 0xb1b8bc);
    b.wall(x - 9, 36.4, 358.92, 18, 0, 3.7, 0xffffff, m.train, 3);
  }
  b.velocity = 0;
}

function waterTower(b: Blocks, x: number, y: number, z: number) {
  const point = (n: number, h: number, r: number): V => [
    x + Math.sin((n * Math.PI) / 6) * r,
    y + h,
    z + Math.cos((n * Math.PI) / 6) * r,
  ];
  for (let i = 0; i < 12; i++) {
    b.quad(
      point(i, 8, 2.55),
      point(i + 1, 8, 2.55),
      point(i + 1, 3, 2.55),
      point(i, 3, 2.55),
      i > 5 ? 0x764933 : 0x473632
    );
    for (const h of [3.5, 7.4])
      b.bar(point(i, h, 2.6), point(i + 1, h, 2.6), 0.18, iron);
    b.quad(
      point(i, 8, 2.74),
      point(i + 1, 8, 2.74),
      [x, y + 9.65, z],
      [x, y + 9.65, z],
      0x424e53
    );
    if (i % 3 === 0) b.bar(point(i, 0, 2), point(i, 3, 2), 0.34, iron);
  }
}

export function manhattan() {
  const b = new Blocks();
  let seed = 48;
  const rand = () => hash(++seed);
  eastRiver(b);
  traffic(b);
  const tower = (
    x: number,
    z: number,
    w: number,
    d: number,
    h: number,
    style: number,
    detail = 1
  ) => {
    const hue = style === m.curtain || style === m.mirror ? 0xf7f8ff : 0xfff5e4;
    const stepping = style === m.deco || style === m.limestone;
    const lower = stepping ? h * 0.68 : h;
    b.box(x, 19.2, z, w, lower, d, hue, style, m.roof);
    if (detail === 0) return;
    const cap = 19.2 + h;
    b.box(x, lower + 18.8, z, w + 1.2, 1.3, d + 1, steel);
    if (stepping) {
      b.box(
        x,
        lower + 20,
        z,
        w * 0.81,
        h * 0.22,
        d * 0.81,
        cream,
        m.deco,
        m.roof
      );
      b.box(
        x,
        h * 0.9 + 19,
        z,
        w * 0.63,
        h * 0.1,
        d * 0.64,
        cream,
        m.deco,
        m.roof
      );
    }
    b.box(x, cap + 0.38, z, w * 0.31, 2 + rand() * 6, d * 0.34, steel, m.vents);
    const mast = 4 + rand() ** 2 * 26;
    b.bar([x, cap, z], [x, cap + mast, z], 0.47, iron);
    b.box(x, cap + mast, z, 0.7, 0.83, 0.74, 0xff5226);
    if (detail < 2) return;
    b.box(x, 19.12, z, w + 4, 0.38, d + 3, 0x9c8a79);
    b.box(x, 19.52, z, w + 0.4, 6, d + 0.36, 0xd8b599, m.curtain);
    b.box(x, 25.52, z, w + 2.2, 0.68, d + 1.92, iron, 0, 0, true);
    for (const side of [-1, 1]) {
      b.box(
        x + side * (w * 0.5 - 0.46),
        26.2,
        z,
        w * 0.019,
        lower - 7,
        d + 0.27,
        style % 2 ? steel : 0xcfbca4
      );
      b.box(
        x + side * (w * 0.5 - 0.15),
        29,
        z - d * 0.5,
        0.17,
        lower * 0.7,
        0.21,
        0xff8029
      );
      if (stepping)
        for (let j = 1; j < 5; j++)
          b.box(
            x + side * (w * 0.5 - 0.7),
            26,
            z - d * 0.5 + j * d * 0.2,
            2.2,
            lower - 7,
            0.77,
            0xc0a88c
          );
    }
    if (!stepping && rand() < 0.57)
      waterTower(b, x + w * 0.36, cap + 1, z - d * 0.3);
    for (let i = 0; i < 5; i++)
      b.box(
        x - w * 0.25,
        cap + 0.62,
        z - d * 0.28 + i * d * 0.14,
        4,
        2.1,
        2.54,
        0x958c80,
        m.vents
      );
  };
  // Silhouettes of the far shore. Leave open sky between the spires.
  for (let i = -12; i <= 12; i++)
    for (let j = 0; j < 13; j++) {
      const x = 13 + i * 72 + 36,
        z = 305 + 62 * j;
      if (i >= -2 && i <= 1 && j < 7) continue;
      if ((i === -3 && j === 0) || (i === 2 && j === 1)) continue;
      const h = z > 800 ? 63 + rand() ** 2 * 117 : 51 + rand() ** 2 * 106;
      tower(
        x,
        z,
        36 + rand() * 20,
        32 + rand() * 21,
        h,
        1 + Math.floor(rand() * 7),
        Math.abs(i) < 6 && j < 8 ? 1 : 0
      );
    }
  function needle(x: number, z: number, h: number) {
    tower(x, z, 49, 48, h, m.deco);
    for (let i = 0; i < 6; i++) {
      const width = 25 - 3.85 * i;
      b.box(x, h + 19 + i * 7, z, width, 8, width, cream, m.limestone);
      b.box(x, h + 25 + i * 7, z, width + 0.25, 0.67, width + 0.25, 0xff933f);
    }
    b.box(x, h + 61, z, 2.4, 18, 2.4, steel);
    b.bar([x, h + 76, z], [x, h + 95, z], 0.81, iron);
    b.box(x, h + 95, z, 1.3, 1.4, 1.3, 0xff5821);
  }
  needle(-167, 305, 139);
  needle(193, 367, 108);
  // Broad cross street at z=432 lets the path pass diagonally between blocks.
  const rows = [
    [308, 49, 69, 46, 58, 71],
    [372, 52, 92, 62, 75, 113],
    [490, 45, 82, 78, 112, 76],
    [549, 44, 116, 84, 106, 138],
    [607, 42, 92, 116, 171, 122],
    [665, 42, 63, 54, 80, 69],
  ];
  for (let j = 0; j < rows.length; j++) {
    const [z, d, ...heights] = rows[j];
    for (let i = 0; i < 4; i++) {
      const x = -95 + i * 72,
        style = [1, 4, 7, 2, 5, 6, 3][(i + 3 * j) % 7];
      tower(x, z, 41, d, heights[i], style, 2);
    }
  }
  // Street signs are fixed to the actual facades; they have proper parallax.
  b.wall(-2, 31, 295, 0, 11, 29, 0xffffff, m.theater);
  b.wall(28, 31, 308, 0, -19, 26, 0xffffff, m.poster);
  b.wall(28, 32, 383, 0, -13, 40, 0xffffff, m.tower);
  b.wall(31, 34, 467.35, 33, 0, 32, 0xffffff, m.poster);
  b.wall(100, 39, 496, 0, -18, 43, 0xffffff, m.theater);
  b.wall(69.71, 62, 527, 0, 21, 36, 0xffffff, m.tower);
  // A final parapet hides the airship until the bird crests it.
  b.box(85, 19, 665, 51, 97, 37, cream, m.deco, m.roof);
  b.box(85, 115.8, 665, 52, 2, 38, steel, 0, m.roof);
  waterTower(b, 73, 117.8, 656);
  b.box(96, 117.8, 664, 12, 3.6, 8, 0x918e87, m.vents);
  return b.faces;
}
