import type { V } from "./airship";
import { type Blocks, tint } from "./blocks";
import { material, type inscription } from "./atlas";
import { finish, panel } from "./district";

const directions = {
  south: [1, 0],
  east: [0, 1],
  north: [-1, 0],
  west: [0, -1],
} as const;

// Local horizontal coordinates increase to the viewer's right from the
// centre of each wall, so ornament and lettering turn the corner together.
export function elevation(
  b: Blocks,
  x: number,
  z: number,
  w: number,
  d: number,
  side: keyof typeof directions
) {
  const [dx, dz] = directions[side];
  const width = dx ? w : d;
  const point = (u: number, y: number, out = 0): V => [
    x + dx * u + dz * (w / 2 + out),
    y,
    z + dz * u - dx * (d / 2 + out),
  ];
  function block(
    u: number,
    y: number,
    span: number,
    height: number,
    front: number,
    depth: number,
    color: number,
    tile = 0
  ) {
    const [a, , c] = point(u, y, front - depth / 2);
    b.box(
      a,
      y,
      c,
      dx ? span : depth,
      height,
      dx ? depth : span,
      color,
      tile,
      tile,
      true
    );
  }
  function panelAt(
    u: number,
    y: number,
    span: number,
    height: number,
    out: number,
    color: number,
    tile: number | keyof typeof inscription,
    cols = 1,
    rows = 1
  ) {
    const [a, , c] = point(u - span / 2, y, out);
    // Consecutive recessed bays should sample different office interiors.
    const column = Math.round((width / 2 + u) / 1.6);
    const start =
      tile === finish.window
        ? column
        : tile === material.curtain || tile === material.steel
          ? column / 16
          : 0;
    b.wall(
      a,
      y,
      c,
      dx * span,
      dz * span,
      height,
      color,
      tile,
      cols,
      rows,
      start
    );
  }
  function plaque(
    name: keyof typeof inscription,
    y: number,
    span: number,
    h: number,
    out: number,
    trim: number
  ) {
    block(
      0,
      y - 0.28,
      span + 0.76,
      h + 0.56,
      out,
      out + 0.1,
      0x27262a,
      panel.bronze
    );
    panelAt(0, y, span, h, out + 0.06, 0xffffff, name);
    for (const level of [y - 0.18, y + h + 0.08])
      block(0, level, span + 0.64, 0.12, out + 0.14, 0.21, trim, panel.bronze);
  }
  // A recessed round-headed opening. The wedges form the intrados as
  // well as the ring on the street side, leaving a real reveal in profile.
  function arch(
    u: number,
    base: number,
    spring: number,
    r: number,
    thick: number,
    out: number,
    stone: number,
    glass: number,
    steps = 12
  ) {
    const recess = out * 0.24;
    const arc = (j: number, radius: number, offset: number) => {
      const a = (Math.PI * j) / steps;
      return point(
        u - radius * Math.cos(a),
        spring + radius * Math.sin(a),
        offset
      );
    };
    panelAt(u, base, 2 * r, spring - base, recess, glass, panel.transom);
    for (const s of [-1, 1]) {
      block(
        u + s * (r + thick / 2),
        base,
        thick,
        spring - base,
        out,
        out + 0.12,
        stone,
        panel.freestone
      );
      block(
        u + s * (r + thick / 2),
        spring - 0.3,
        thick * 1.47,
        0.35,
        out + 0.24,
        out + 0.31,
        stone
      );
    }
    for (let j = 0; j < steps; j++) {
      const a = arc(j, r, out),
        c = arc(j + 1, r, out);
      const e = arc(j, r, recess),
        f = arc(j + 1, r, recess);
      const ring = tint(stone, j % 2 ? 0.93 : 1);
      b.quad(
        arc(j, r + thick, out),
        arc(j + 1, r + thick, out),
        c,
        a,
        ring,
        panel.freestone
      );
      b.quad(a, c, f, e, tint(stone, 0.63));
      b.quad(
        e,
        f,
        point(u, spring, recess),
        point(u, spring, recess),
        glass,
        panel.transom
      );
      if (j % 2 === 0)
        b.bar(
          point(u, spring, recess + 0.05),
          arc(j, r, recess + 0.05),
          0.085 * r,
          0x292a2c
        );
    }
    for (let j = -2; j <= 2; j++)
      block(
        u + (r * j) / 3,
        base,
        r * 0.063,
        spring - base,
        recess + 0.1,
        0.15,
        0x1e252b
      );
    block(
      u,
      spring - 0.14,
      2 * r,
      0.225,
      out * 0.79,
      0.16,
      0xa88456,
      panel.bronze
    );
    block(
      u,
      spring + r - 0.22,
      thick * 1.22,
      thick + 0.51,
      out + 0.18,
      0.38,
      stone,
      panel.freestone
    );
  }
  return { width, point, block, panelAt, plaque, arch };
}

export function cornice(
  b: Blocks,
  x: number,
  z: number,
  w: number,
  d: number,
  y: number,
  stone: number,
  lip = 0.66
) {
  b.box(x, y - 0.71, z, w + 0.16, 0.65, d + 0.16, tint(stone, 0.44));
  b.box(
    x,
    y - 0.18,
    z,
    w + lip * 1.32,
    0.6,
    d + lip * 1.32,
    stone,
    panel.limestone,
    0,
    true
  );
  b.box(
    x,
    y + 0.44,
    z,
    w + lip * 2,
    0.21,
    d + lip * 2,
    tint(stone, 0.86),
    panel.bronze,
    panel.bronze,
    true
  );
}
