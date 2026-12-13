import type { V } from "./airship";
import { material as m } from "./atlas";
import type { Blocks } from "./blocks";
import { finish, panel as p } from "./district";
import { sign } from "./retail";

const ivory = 0xfff7e6,
  bronze = 0xc18a4f,
  ink = 0x211c21,
  silver = 0xd6d2c6;
const street = 19.56;

// Local distance along the shopfront and projection from the glass. Both
// street faces read left to right, even as the camera rounds the corner.
function elevation(b: Blocks, x: number, z: number, side: boolean) {
  const at = (u: number, y: number, out: number): V =>
    side ? [x - out, y, z - u] : [x + u, y, z - out];
  function panel(
    u: number,
    y: number,
    out: number,
    w: number,
    h: number,
    color: number,
    tile = 0,
    repeat = 1
  ) {
    b.wall(
      ...at(u - w / 2, y, out),
      side ? 0 : w,
      side ? -w : 0,
      h,
      color,
      tile,
      repeat
    );
  }
  function trim(
    u: number,
    y: number,
    out: number,
    w: number,
    h: number,
    d: number,
    color: number,
    tile = 0
  ) {
    b.box(
      ...at(u, y, out),
      side ? d : w,
      h,
      side ? w : d,
      color,
      tile,
      tile,
      true
    );
  }
  return { at, panel, trim };
}

type Face = ReturnType<typeof elevation>;

function windowCase(
  b: Blocks,
  f: Face,
  u: number,
  w: number,
  index: number,
  couture: boolean
) {
  const h = couture ? 7.1 : 4.82;
  f.panel(u, street, 0.04, w, h, 0x332933);
  f.panel(
    u,
    street + 0.33,
    0.07,
    w - 0.35,
    h - 0.53,
    couture ? 0xffedcf : 0xe59544,
    couture ? sign.cannage : p.transom
  );
  f.trim(u, street, 0.55, w, 0.29, 1.14, ink, p.bronze);
  f.trim(u, street + h - 0.39, 0.58, w - 0.32, 0.13, 0.68, 0xffce83, p.lamp);
  for (const k of [-1, 1]) {
    f.trim(
      u + k * (w / 2 - 0.12),
      street,
      0.56,
      0.24,
      h,
      1.12,
      bronze,
      p.bronze
    );
    f.trim(u + k * w * 0.24, street, 0.99, 0.065, h, 0.11, ink);
  }
  if (index === 0) {
    f.panel(u, street, 0.79, 4.2, 4.46, 0x342a21, p.transom);
    f.trim(u, street + 4.48, 1.56, w + 0.62, 0.27, 3.11, ink, p.bronze);
    f.panel(u, street + 4.52, 3.13, w + 0.26, 0.082, 0xffd797, p.lamp);
    for (const k of [-2.04, 0, 2.04])
      f.trim(u + k, street, 0.93, 0.099, 4.45, 0.13, bronze);
    for (const k of [-1, 1]) {
      f.trim(u + 0.24 * k, street + 0.68, 1.18, 0.087, 2.13, 0.17, bronze);
      b.bar(
        f.at(u + k * w * 0.4, street + 4.7, 2.8),
        f.at(u + k * w * 0.4, street + h + 0.33, 1),
        0.066,
        silver
      );
    }
  } else {
    for (const k of [-1, 1]) {
      const a = u + k * w * 0.193;
      if (couture && k * index > 0) {
        // A flared skirt, fitted waist, shoulders and head on a plinth.
        const cloth = index > 0 ? 0x2f2833 : 0xad2628;
        f.trim(a, street + 0.29, 0.55, 1.93, 0.61, 0.75, ivory);
        const shape = [
          [0.86, 1.01],
          [2.72, 0.29],
          [3.48, 0.55],
          [3.63, 0.22],
        ];
        for (let i = 0; i < shape.length - 1; i++) {
          const [lo, r] = shape[i],
            [hi, t] = shape[i + 1];
          b.quad(
            f.at(a - t, street + hi, 0.71),
            f.at(a + t, street + hi, 0.71),
            f.at(a + r, street + lo, 0.71),
            f.at(a - r, street + lo, 0.71),
            cloth
          );
        }
        f.trim(a, street + 3.6, 0.69, 0.32, 0.58, 0.33, 0xf8deaf);
        for (const d of [-1, 1])
          b.bar(
            f.at(a + d * 0.36, street + 3.44, 0.68),
            f.at(a + d * 0.79, street + 2.51, 0.7),
            0.165,
            cloth,
            true
          );
      } else {
        const y = street + 1.41 + (k === 1 ? 0.67 : 0);
        f.trim(a, street + 0.25, 0.54, 1.66, y - street - 0.25, 0.68, ivory);
        f.trim(a, y, 0.61, 1.22, 0.88, 0.41, couture ? 0x603635 : 0x7a3a1e);
        f.panel(a, y + 0.34, 0.83, 0.17, 0.19, 0xffca64, p.lamp);
        for (let j = 0; j < 6; j++) {
          const pt = (n: number) =>
            f.at(
              a + 0.31 * Math.cos((n * Math.PI) / 6),
              y + 0.86 + 0.4 * Math.sin((n * Math.PI) / 6),
              0.66
            );
          b.bar(pt(j), pt(j + 1), 0.071, ink);
        }
      }
    }
  }
  f.panel(u, street + 0.29, 1.05, w - 0.23, h - 0.38, 0xd5edff, p.glass);
}

// Six Trianon-grey cases. The continuous seams and steel guards meet at
// the actual corner, with raised fittings on top of the leather binding.
export function vuitton(b: Blocks, x: number, z: number, w: number, d: number) {
  b.box(x, 19.08, z, w + 3, 0.45, d + 3, 0xb3a897, 0, p.paving);
  b.box(x, street, z, w - 2, 7.89, d - 2, ink, m.curtain);
  for (const side of [true, false]) {
    const f = elevation(
      b,
      side ? x - w / 2 + 1 : x,
      side ? z : z - d / 2 + 1,
      side
    );
    const span = (side ? d : w) - 2;
    for (let j = -3; j <= 3; j++)
      windowCase(b, f, (j * span) / 7, span / 7, j, false);
    f.trim(0, 24.36, 0.6, span + 2.38, 3.07, 1.31, ink);
    f.panel(0, 24.4, 1.29, 17, 2.94, 0xffffff, sign.vuitton);
    f.panel(0, 24.36, 1.32, span, 0.066, 0xffdd9c, p.lamp);
  }
  let y = 27.43;
  for (const [i, h] of [10.3, 9.1, 9.23, 8.4, 7.68, 7.41].entries()) {
    const width = w - i * 1.63,
      depth = d - i * 2.21;
    const edge = 0x422a1d;
    b.box(x, y, z, width, h, depth, 0x716358, sign.trianon, m.roof);
    for (const level of [y + 0.03, y + h - 0.41])
      b.box(x, level, z, width + 0.49, 0.39, depth + 0.49, edge, p.bronze);
    for (const side of [true, false]) {
      const f = elevation(
        b,
        side ? x - width / 2 : x,
        side ? z : z - depth / 2,
        side
      );
      const span = side ? depth : width;
      f.panel(
        0,
        y + 0.12,
        0.035,
        span,
        h - 0.24,
        0xfff9ed,
        sign.trianon,
        Math.round(span / (h * 1.6))
      );
      const seam = y + h * 0.61;
      for (const level of [y + 0.18, seam - 0.26, y + h - 0.75]) {
        f.trim(0, level, 0.17, span + 0.47, 0.57, 0.29, edge);
        f.panel(0, level, 0.33, span, 0.57, ivory, sign.binding, 4);
      }
      f.panel(0, y + h - 0.19, 0.34, span, 0.078, 0xffdc9e, p.lamp);
      for (const s of [-1, 1]) {
        const a = s * (span / 2 - 0.52);
        f.trim(a, y + 0.36, 0.18, 1.1, h - 0.69, 0.49, edge);
        for (const level of [y + 0.21, y + h - 1.25]) {
          f.trim(
            a - s * 0.25,
            level,
            0.34,
            1.81,
            1.05,
            0.42,
            silver,
            p.whiteSteel
          );
          f.trim(a, level - 0.07, 0.44, 0.87, 1.19, 0.42, silver, p.whiteSteel);
          for (const off of [-0.57, 0.57])
            f.panel(a - s * 0.25 + off, level + 0.46, 0.68, 0.17, 0.17, ink);
        }
        const strap = span * 0.278 * s;
        f.trim(strap, y + 0.49, 0.32, 1.22, h - 0.98, 0.36, edge, p.bronze);
        for (const line of [-0.47, 0.47])
          f.panel(strap + line, y + 0.56, 0.52, 0.038, h - 1.12, bronze);
        f.trim(
          strap,
          seam - 1.17,
          0.58,
          1.56,
          2.26,
          0.34,
          silver,
          p.whiteSteel
        );
        f.panel(strap, seam - 1.09, 0.78, 1.45, 2.13, ivory, sign.lock);
        for (const l of [-0.75, 0.68])
          f.trim(strap, seam + l, 0.81, 1.7, 0.14, 0.25, silver, p.whiteSteel);
      }
      if (side) {
        f.trim(0, seam - 1.9, 0.49, 3.48, 3.61, 0.53, silver, p.whiteSteel);
        f.panel(0, seam - 1.85, 0.79, 3.4, 3.51, 0xffffff, sign.lock);
        for (const s of [-1, 1])
          f.trim(
            s * 2.49,
            seam - 0.41,
            0.43,
            1.54,
            0.86,
            0.51,
            bronze,
            p.whiteSteel
          );
      } else {
        for (const s of [-1, 1]) {
          f.trim(
            s * 3.83,
            seam - 2.35,
            0.28,
            1.68,
            1.71,
            0.68,
            silver,
            p.whiteSteel
          );
          b.bar(
            f.at(s * 3.8, seam - 1.55, 0.46),
            f.at(s * 3.16, seam - 1.78, 1.49),
            0.55,
            bronze,
            true
          );
        }
        f.trim(0, seam - 2.16, 1.48, 6.98, 0.79, 0.76, edge, p.bronze);
        f.panel(0, seam - 2.09, 1.9, 5.86, 0.64, ivory, sign.vuitton);
      }
    }
    y += h;
  }
}

export function dior(b: Blocks, x: number, z: number, w: number, d: number) {
  const stone = 0xfff6e6;
  b.box(x, 19.07, z, w + 3, 0.46, d + 3, 0xcabcac, 0, p.paving);
  b.box(x, 19.53, z, w - 2.25, 30.33, d - 2.25, stone, finish.marble, m.roof);
  for (const [level, h, lip] of [
    [19.54, 0.38, 0.1],
    [26.59, 0.42, 0.23],
    [30.68, 0.44, 0.26],
    [36.63, 0.41, 0.13],
    [42.53, 0.39, 0.18],
    [48.42, 4.37, 0.38],
    [52.91, 0.42, 0.77],
  ]) {
    b.box(x, level, z, w + lip, h, d + lip, stone, finish.marble, m.roof, true);
    b.box(
      x,
      level + h,
      z,
      w + lip + 0.1,
      0.112,
      d + lip + 0.1,
      bronze,
      finish.gilding
    );
  }
  for (const side of [true, false]) {
    const f = elevation(
      b,
      side ? x - w / 2 + 1.125 : x,
      side ? z : z - d / 2 + 1.125,
      side
    );
    const span = (side ? d : w) - 2.25,
      bay = span / 5;
    f.trim(0, 26.94, 0.56, span + 2.23, 3.79, 1.15, stone, finish.marble);
    f.panel(0, 27, 1.15, span + 2.16, 3.67, stone, finish.marble);
    f.panel(0, 27.34, 1.19, 9.6, 2.78, 0xfff7ef, sign.dior);
    f.panel(0, 48.42, 1.34, span + 2.57, 4.37, stone, finish.marble);
    f.panel(side ? bay : -bay, 48.49, 1.38, 15.48, 4.19, 0xfff7ef, sign.dior);
    for (const y of [26.94, 30.47, 48.35, 52.61]) {
      f.trim(0, y, 1.25, span + 2.68, 0.15, 0.47, 0xffda9d, finish.gilding);
      f.panel(0, y + 0.15, 1.5, span + 2.71, 0.073, 0xffdaa4, p.lamp);
    }
    for (let i = -2; i <= 2; i++) {
      const u = i * bay;
      windowCase(b, f, u, bay - 1.54, i, true);
      for (const [j, y] of [31.11, 37.04, 42.92].entries()) {
        const glow = (j + i * 2 + 5) % 4;
        f.panel(
          u,
          y,
          0.053,
          bay - 1.42,
          5.57,
          glow === 0 ? 0x553526 : glow === 1 ? 0xdb9558 : 0xffdfaa,
          finish.gallery
        );
        // Brass rails, pleated screens and dropped lights behind the glazing.
        for (const s of [-1, 1]) {
          for (let k = 0; k < 4; k++)
            f.panel(
              u + s * (bay * 0.5 - 0.97 - 0.217 * k),
              y + 0.35,
              0.32,
              0.206,
              5.01,
              k % 2 ? 0xfbd497 : 0xa05d34,
              finish.gilding
            );
          const a = u + s * bay * 0.136;
          const level = y + 2.41 + 0.55 * Math.cos(i + j + s);
          b.bar(f.at(a, level, 0.41), f.at(a, y + 5.52, 0.41), 0.041, bronze);
          f.trim(a, level, 0.41, 0.59, 0.26, 0.42, 0xffc56b, p.lamp);
          f.trim(
            a,
            y + 0.34,
            0.38,
            1.48,
            0.86,
            0.44,
            glow ? 0x6f3c30 : 0xb99569
          );
          f.panel(a, y + 1.14, 0.64, 1.59, 0.087, ivory);
        }
        f.panel(u, y + 1.61, 0.83, bay - 1.55, 0.076, bronze);
        f.trim(u, y + 0.14, 0.84, bay - 1.69, 0.12, 0.38, 0xffc175, p.lamp);
        for (const k of [-1, 0, 1])
          f.trim(
            u + k * (bay - 1.54) * 0.249,
            y,
            0.48,
            0.12,
            5.48,
            0.67,
            bronze,
            finish.gilding
          );
        f.panel(u, y + 4.18, 0.85, bay - 1.55, 0.13, bronze);
        f.panel(u, y, 0.94, bay - 1.51, 5.51, 0xe6f0fa, p.glass);
      }
    }
    for (let j = 0; j <= 5; j++) {
      const u = (j - 2.5) * bay;
      for (const [y, h] of [
        [19.54, 7.07],
        [30.91, 17.67],
      ]) {
        f.trim(u, y, 0.55, 1.66, h, 1.21, stone, finish.marble);
        f.panel(u, y, 1.18, 1.66, h, stone, finish.marble);
        // Faceted reveals carry the floor lights up into the band above.
        for (const s of [-1, 1]) {
          const inner = u + 0.315 * s,
            outer = u + 0.65 * s;
          b.quad(
            f.at(inner, y + h, 1.37),
            f.at(outer, y + h, 1.19),
            f.at(outer, y, 1.19),
            f.at(inner, y, 1.37),
            s < 0 ? stone : 0xd6c0a2,
            finish.marble
          );
        }
        f.panel(u, y, 1.37, 0.63, h, ivory, finish.marble);
        for (const s of [-1, 1]) {
          f.trim(u + s * 0.671, y, 1.2, 0.121, h, 0.23, stone, p.whiteSteel);
          f.trim(u + s * 0.86, y, 0.81, 0.07, h, 0.18, bronze);
        }
      }
    }
    for (const s of [-1, 1]) {
      const a = s * bay * 1.5;
      b.bar(f.at(a, 32.11, 1), f.at(a, 34.36, 5.76), 0.127, bronze, true);
      const flag = (t: number, drop: number) =>
        f.at(
          a + 0.27 * Math.sin(t * 6.28 + drop * 0.22),
          34.11 + 1.53 * (t - 1) - drop,
          2.11 + 3.51 * t
        );
      for (let i = 0; i < 8; i++) {
        const l = side ? 1 - i / 8 : i / 8,
          r = side ? l - 0.125 : l + 0.125;
        b.quad(
          flag(l, 0),
          flag(r, 0),
          flag(r, 4.62),
          flag(l, 4.62),
          ivory,
          sign.diorFlag,
          0.125,
          1,
          i / 8
        );
      }
    }
  }
  // Close the corner joints, including the thin shadow above the parapet.
  for (const s of [-1, 1])
    for (const k of [-1, 1])
      b.box(
        x + s * (w / 2 - 0.53),
        19.54,
        z + k * (d / 2 - 0.53),
        1.21,
        30.42,
        1.21,
        stone,
        finish.marble
      );
}
