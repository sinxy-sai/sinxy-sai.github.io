import { hash, type V } from "./airship";
import { material as m } from "./atlas";
import { type Blocks, tint } from "./blocks";
import { panel as p } from "./district";
import { cornice, elevation } from "./elevation";

const granite = 0xd7a889,
  metal = 0x97b5b9,
  frame = 0x26404b;

// The Winter Garden faces the river. Its end wall, fanlight and barrel
// vault share one arch, with the retail wings set back on either side.
export function winterGarden(b: Blocks, x: number, z: number) {
  const front = z - 22,
    spring = 49,
    r = 18,
    depth = 42;
  const arc = (i: number, offset: number, radius = r): V => [
    x - radius * Math.cos((i * Math.PI) / 16),
    spring + radius * Math.sin((i * Math.PI) / 16),
    front + offset,
  ];
  for (const side of [-1, 1]) {
    const a = x + side * 24;
    b.box(a, 19, z + 1, 12, 35, 38, granite, p.freestone, m.roof);
    b.box(a, 54, z + 3, 11, 5, 31, 0xb0c9cd, m.steel, m.roof);
    cornice(b, a, z + 1, 12, 38, 53.5, granite);
    for (const y of [21, 31, 41]) {
      b.box(a, y, z + 1, 12.3, 7.6, 38.2, 0x94b8bf, m.curtain);
      for (let j = -1; j <= 1; j++) {
        b.wall(
          a + j * 3.8 - 1.42,
          y + 0.38,
          z - 18.26,
          2.84,
          0,
          6.8,
          j === side ? 0x537586 : 0xd59854,
          p.transom
        );
      }
      b.box(a, y + 7.91, z - 18.26, 12, 0.37, 0.56, 0xffc67c, p.lamp);
    }
    b.box(x + side * r, 19, z - 1, 0.69, 30, depth, frame);
  }
  b.wall(x - r, 19, front + depth, 2 * r, 0, 30, 0x608197, m.mirror);
  b.wall(x - r, 19, front, 2 * r, 0, 30, 0x456371, p.skylight);
  for (let i = 0; i < 16; i++) {
    b.quad(
      arc(i, 0),
      arc(i + 1, 0),
      arc(i + 1, depth),
      arc(i, depth),
      tint(0x85cdda, 0.53 + i * 0.029),
      p.skylight
    );
    const hub: V = [x, spring, front + depth];
    b.quad(arc(i, depth), arc(i + 1, depth), hub, hub, 0x438898, p.skylight);
    // Separate the panes of the fanlight with concentric glazing bars.
    // The outer row catches the sky, the lower ones the gallery lights.
    for (let k = 1; k <= 3; k++) {
      const outer = (k * r) / 3,
        inner = outer - r / 3;
      const pane = k === 3 ? 0x609bac : k === 2 ? 0x32717f : 0xe7a960;
      b.quad(
        arc(i, 0, outer),
        arc(i + 1, 0, outer),
        arc(i + 1, 0, inner),
        arc(i, 0, inner),
        tint(pane, 0.69 + 0.31 * hash(16 * k + i)),
        p.skylight
      );
      b.bar(
        arc(i, -0.26, outer),
        arc(i + 1, -0.26, outer),
        0.5,
        0xffdfad,
        true
      );
    }
    for (let j = 0; j <= 7; j++) {
      const t = (j * depth) / 7;
      b.bar(
        arc(i, t, r + 0.09),
        arc(i + 1, t, r + 0.09),
        j ? 0.37 : 0.95,
        j ? metal : 0xe5d9b9
      );
    }
    b.bar(arc(i, 0, r + 0.07), arc(i, depth, r + 0.07), 0.31, frame);
    b.bar(arc(i, -0.3), [x, spring, front - 0.3], 0.54, 0xffe7c4, true);
  }
  // Warm display cases and the dark silhouettes of the palm crowns.
  for (let i = -6; i <= 6; i++) {
    const a = x + i * 3;
    b.box(a, 19, front - 0.32, 0.29, 30, 0.52, metal, p.bronze);
    if (i === 6) continue;
    for (let j = 0; j < 5; j++)
      b.wall(
        a + 0.16,
        19.3 + j * 6,
        front - 0.05,
        2.68,
        0,
        5.55,
        j === 0 || (i + j) % 4 === 0 ? 0xffb95f : j < 3 ? 0xb67a45 : 0x336375,
        p.transom
      );
  }
  for (let j = 0; j <= 5; j++)
    b.box(x, 19 + j * 6, front - 0.42, 36, 0.42, 0.53, j === 5 ? metal : frame);
  for (const u of [-12, -5, 6, 12]) {
    const a = x + u,
      y = 35 + hash(u) * 3;
    b.bar([a - 0.45, 20, front - 0.18], [a, y, front - 0.18], 0.57, 0x493b2a);
    for (let i = -3; i <= 3; i++) {
      const h = y + 3.7 - 0.97 * Math.abs(i);
      b.quad(
        [a, y, front - 0.2],
        [a + i * 0.63 - 0.62, h, front - 0.21],
        [a + i * 1.32, h - 1.2, front - 0.22],
        [a + i * 0.63 + 0.6, h, front - 0.21],
        i % 2 ? 0x426144 : 0x294b39
      );
    }
  }
}

// 200 Vesey Street. The blue-green pyramid is set into a square parapet.
export function americanExpress(b: Blocks, x: number, z: number) {
  for (const [width, base, top] of [
    [47, 19, 90],
    [40, 90, 135],
  ]) {
    b.box(x, base, z, width, top - base, width, 0xd6ebe7, m.mirror, m.roof);
    for (let i = 0; i < top - base; i += 4.55)
      b.box(
        x,
        base + i,
        z,
        width + 0.43,
        1.61,
        width + 0.43,
        granite,
        p.freestone
      );
    for (const s of [-1, 1])
      for (const t of [-1, 1])
        b.box(
          x + s * (width / 2 - 1.07),
          base,
          z + t * (width / 2 - 1.07),
          2.97,
          top - base,
          2.97,
          granite,
          p.freestone
        );
    cornice(b, x, z, width, width, top - 0.46, granite, 1.26);
  }
  for (const side of ["south", "east", "north", "west"] as const) {
    const f = elevation(b, x, z, 39, 39, side);
    const tip: V = [x, 154, z];
    b.quad(
      tip,
      tip,
      f.point(19.5, 135),
      f.point(-19.5, 135),
      side === "south" ? 0x377a78 : 0x64b4a9,
      p.bronze
    );
    for (let i = -6; i <= 6; i++)
      b.bar(f.point(i * 3.25, 135, 0.23), tip, 0.41, metal);
  }
}

// The folds of 8 Spruce change depth from floor to floor. Keep the edges
// pinned to the corners, and split each bay into steel and recessed glass.
export function eightSpruce(b: Blocks, x: number, z: number) {
  b.box(x, 19, z, 43, 22, 40, 0xffddbc, m.brick, m.roof);
  cornice(b, x, z, 43, 40, 41, granite);
  const width = 31,
    depth = 32,
    floors = 31,
    pitch = 3.49;
  const top = 41 + pitch * floors;
  for (const side of ["south", "east", "north", "west"] as const) {
    const f = elevation(b, x, z, width, depth, side);
    if (side === "north" || side === "west") {
      f.panelAt(0, 41, f.width, top - 41, 0, 0xdcebf1, m.steel, 1, 4);
      continue;
    }
    const fold = (i: number, j: number) => {
      const u = i / 12;
      const wave =
        Math.sin(i * 1.56 + j * 0.29) + 0.8 * Math.cos(i * 0.78 - j * 0.19);
      return f.point(
        (u - 0.5) * f.width,
        41 + j * pitch,
        Math.sin(Math.PI * u) * (2.6 + 1.81 * wave)
      );
    };
    for (let j = 0; j < floors; j++) {
      for (let i = 0; i < 12; i++) {
        const a = fold(i, j),
          c = fold(i + 1, j),
          e = fold(i, j + 1),
          g = fold(i + 1, j + 1);
        const light = 0.74 + 0.26 * Math.sin(i * 1.56 + j * 0.29);
        const mid = (q: V, t: V): V => [
          q[0] * 0.57 + t[0] * 0.43,
          q[1],
          q[2] * 0.57 + t[2] * 0.43,
        ];
        const high = mid(e, g),
          low = mid(a, c);
        b.quad(e, high, low, a, tint(0xb3ccd9, light), p.whiteSteel);
        b.quad(
          high,
          g,
          c,
          low,
          hash(i + j * 12) > 0.91 ? 0xefab63 : tint(0x375b70, light),
          p.skylight
        );
        b.bar(a, c, 0.29, metal);
        if (j === floors - 1)
          b.quad(
            e,
            g,
            f.point((i / 12 - 0.5) * f.width + f.width / 12, top),
            f.point((i / 12 - 0.5) * f.width, top),
            frame
          );
      }
    }
  }
  b.box(x, top - 0.17, z, width, 0.72, depth, metal, 0, m.roof);
  b.box(x - 2, top + 0.55, z, 23, 3.92, 24, 0x99b4bf, m.vents, m.roof);
}
