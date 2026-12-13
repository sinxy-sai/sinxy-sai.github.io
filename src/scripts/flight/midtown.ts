import type { V } from "./airship";
import { type Blocks, tint } from "./blocks";
import { material as m } from "./atlas";
import { drum } from "./downtown";

const ivory = 0xffe3ba,
  grey = 0xb2b8b9,
  aluminium = 0xe1ebea,
  shadow = 0x172735,
  amber = 0xffaf47;
function empire(b: Blocks) {
  const x = 31,
    z = 820;
  // Vertical ribbons terminate on successive terraces, before the narrow
  // illuminated observation floors and mooring mast.
  for (const [y, top, w, d, n] of [
    [19, 49, 71, 55, 19],
    [49, 75, 60, 49, 17],
    [75, 152, 46, 36, 13],
    [152, 164, 40, 32, 11],
    [164, 177, 34, 27, 9],
    [177, 185, 27, 24, 7],
    [185, 191, 21, 19, 5],
  ]) {
    b.box(x, y, z, w, top - y, d, ivory, m.deco, m.roof);
    const crown = y >= 164;
    for (let i = 0; i <= n; i++) {
      const px = x + w * (i / n - 0.5);
      const t = i === 0 || i === n ? 1.6 : 0.72;
      b.box(px, y, z - d * 0.5, t, top - y, 0.89, crown ? amber : ivory);
      b.box(px, y, z + d * 0.5, t, top - y, 0.89, crown ? amber : ivory);
      b.box(
        x + w * 0.5,
        y,
        z + d * (i / n - 0.5),
        0.98,
        top - y,
        t,
        crown ? 0xffdc8a : 0xedcba7
      );
    }
    b.box(
      x,
      top - 0.68,
      z,
      w + 1.4,
      0.71,
      d + 1.4,
      crown ? 0xffce76 : 0xafa28f
    );
  }
  b.box(x, 191, z, 18, 3, 16, 0x565e62);
  b.box(x, 193, z, 19, 1.2, 17, amber);
  drum(b, x, z, 194, 198, 8, 5, ivory);
  drum(b, x, z, 198, 211, 4.8, 2.9, grey);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    b.bar(
      [x + 4.88 * Math.cos(a), 198, z + 4.88 * Math.sin(a)],
      [x + 2.96 * Math.cos(a), 211, z + 2.96 * Math.sin(a)],
      0.62,
      amber
    );
  }
  for (const y of [200, 209, 211, 213])
    drum(b, x, z, y, y + 0.77, 4.2, 4.2, ivory);
  drum(b, x, z, 213, 224, 2.6, 1.25, 0xbcab96);
  b.bar([x, 224, z], [x, 245, z], 0.91, grey, true);
  for (const y of [218, 222, 228, 233, 238, 244])
    b.box(x, y, z, 1.65, 1.45, 1.7, 0xff6632);
}

function chrysler(b: Blocks) {
  const x = 124,
    z = 793;
  // Recess the west face behind the Palace's curved LED wall.
  b.box(x + 0.75, 19, z, 60.5, 49, 59, ivory, m.limestone, m.roof);
  b.box(x, 68, z, 51, 42, 48, ivory, m.deco, m.roof);
  b.box(x, 110, z, 41, 48, 41, 0xf7eee1, m.deco, m.roof);
  for (const y of [108, 109.3, 147, 151.5, 155]) {
    const w = y < 110 ? 51.74 : 41.58;
    b.box(x, y, z, w, 0.82, w, y === 147 ? shadow : grey);
  }
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const a = x + sx * 19,
        c = z + sz * 19;
      // Terminate the corner piers below the first fan. Their outer faces
      // otherwise coincide exactly with its stainless steel cladding.
      b.box(a, 110, c, 3.8, 46.39, 3.8, aluminium);
      // Projecting stainless steel eagles at the corners.
      const beak: V = [a + sx * 6, 149, c + sz * 6];
      b.bar([a, 146, c], beak, 2.63, aluminium, true);
      b.bar(beak, [a + sx * 6.42, 147.54, c + sz * 6.42], 1.29, grey, true);
      for (let j = 0; j < 4; j++)
        b.bar(
          [a - 2 * sx, 144 - j, c],
          [a + 4 * sx, 149 - j * 0.66, c + 4 * sz],
          0.54,
          grey
        );
    }
  // Seven receding arched shells. Cut triangular windows into each fan
  // with their points on the radial seams.
  for (let j = 0; j < 7; j++) {
    const r = 20.9 - j * 2.64,
      base = 157.5 + j * 5.91;
    const n = 13 - j,
      h = r * 0.68 + 2.1;
    b.box(x, base - 1, z, 2 * r - 0.4, 5.9, 2 * r - 0.4, 0x65757e);
    if (j === 0) b.box(x, 156.12, z, 42.34, 0.55, 42.34, aluminium);
    for (let k = 0; k < 4; k++) {
      const u = Math.cos(k * Math.PI * 0.5),
        v = Math.sin(k * Math.PI * 0.5);
      const local = (dx: number, y: number, out = 0): V => [
        x + dx * u + (r + out) * v,
        y,
        z + dx * v - (r + out) * u,
      ];
      function p(i: number, shrink = 0, out = 0) {
        const t = Math.PI * (i / n);
        return local(
          -(r - shrink) * Math.cos(t),
          base + (h - shrink) * Math.sin(t),
          out
        );
      }
      const foot = (i: number) =>
        local(-r * Math.cos((Math.PI * i) / n), base - 1);
      for (let i = 0; i < n; i++) {
        const metal = tint(
          aluminium,
          (k === 1 ? 0.69 : 0.79) + 0.18 * Math.cos((i + j) * 0.93)
        );
        b.quad(p(i), p(i + 1), foot(i + 1), foot(i), metal, m.stainless);
        b.bar(p(i, 0, 0.08), p(i + 1, 0, 0.08), 0.5, 0xf9e4c2);
        b.bar(p(i, 0.71, 0.1), p(i + 1, 0.71, 0.1), 0.24, shadow);
        b.bar(p(i, 0.77, 0.09), p(i, Math.min(4.5, h), 0.09), 0.17, 0xffefda);
        if (i === 0 || i === n - 1) continue;
        const apex = p(i + 0.5, 1.04, 0.16),
          inset = Math.min(4.65, h * 0.68);
        const a = p(i + 0.08, inset, 0.16),
          c = p(i + 0.92, inset, 0.16);
        b.quad(apex, c, a, a, (i + 2 * j) % 9 === 7 ? amber : shadow);
        b.bar(p(i + 0.08, inset, 0.28), p(i + 0.92, inset, 0.28), 0.15, shadow);
      }
    }
  }
  drum(b, x, z, 196, 207, 3.8, 1.04, aluminium, 12);
  drum(b, x, z, 206, 229, 1.05, 0.13, aluminium, 8);
  b.box(x, 228.3, z, 0.52, 0.7, 0.52, 0xff6136);
}

export function midtown(b: Blocks) {
  empire(b);
  chrysler(b);
}
