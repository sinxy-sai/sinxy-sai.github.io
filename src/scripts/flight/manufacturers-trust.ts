import { type V, hash } from "./airship";
import { material as m } from "./atlas";
import { type Blocks } from "./blocks";
import { panel as p } from "./district";
import { elevation } from "./elevation";
import { pedestrian } from "./sidewalks";

const aluminium = 0xa7b7b8,
  bronze = 0x695445,
  linen = 0xf8dfb8,
  ink = 0x213641;

// The street-level vault door at 510 Fifth. Its brushed metal face,
// hinges and locking wheel are visible through the double-height window.
function vault(b: Blocks, x: number, z: number) {
  const y = 22.94;
  const ring = (radius: number, i: number, dz: number): V => [
    x + radius * Math.sin((i * Math.PI) / 16),
    y + radius * Math.cos((i * Math.PI) / 16),
    z - dz,
  ];
  b.box(x, 19.6, z + 1.66, 8.21, 6.52, 3.24, 0x35454b, p.bronze);
  for (const [outer, inner, dz, color] of [
    [3.16, 2.97, 0.14, aluminium],
    [2.97, 2.69, 0.24, ink],
    [2.69, 2.39, 0.36, 0xd1bd91],
    [2.39, 0.46, 0.45, 0x7c9193],
    [1.28, 1.15, 0.76, linen],
    [0.46, 0, 0.82, ink],
  ]) {
    for (let i = 0; i < 32; i++)
      b.quad(
        ring(outer, i, dz),
        ring(outer, i + 1, dz),
        ring(inner, i + 1, dz),
        ring(inner, i, dz),
        color,
        i < 14 ? p.whiteSteel : p.bronze
      );
  }
  for (let j = 0; j < 8; j++) {
    const i = j * 4;
    b.bar(ring(0.23, i, 0.75), ring(1.19, i, 0.75), 0.13, aluminium, true);
    const [a, h, c] = ring(2.18, i, 0.54);
    b.box(a, h - 0.095, c, 0.19, 0.19, 0.12, ink);
  }
  for (const h of [21.03, 24.22])
    b.box(x - 2.28, h, z - 0.69, 2.38, 0.51, 0.41, aluminium, p.whiteSteel);
  b.box(x - 3.38, 20.7, z - 0.66, 0.48, 4.27, 0.61, bronze, p.bronze);
}

// Two ascending flights sit diagonally to the corner windows.
function escalators(b: Blocks, x: number, z: number) {
  const step = (run: number, side: number, h: number): V => [
    x + run * 0.8 - side * 0.6,
    h,
    z + run * 0.6 + side * 0.8,
  ];
  for (const offset of [-1.23, 1.23]) {
    for (const s of [-1, 1]) {
      const at = (u: number, h: number) => step(u, offset + s * 1.03, h);
      b.quad(
        at(0, 20.84),
        at(13, 28.16),
        at(13, 25.82),
        at(0, 18.5),
        aluminium,
        p.whiteSteel
      );
      b.bar(at(0, 20.9), at(13, 28.22), 0.23, ink, true);
      b.bar(at(0, 19.74), at(13, 27.06), 0.13, linen);
    }
    for (let j = 0; j < 32; j++) {
      const y = 19.65 + ((j + 1) * 7.32) / 32;
      const a = (j * 13) / 32,
        c = ((j + 1) * 13) / 32;
      const edge = (s: number, u: number, h = y) => step(u, offset + s, h);
      b.quad(edge(-1, a), edge(1, a), edge(1, c), edge(-1, c), 0xa09071);
      b.quad(
        edge(-1, a),
        edge(1, a),
        edge(1, a, y - 0.232),
        edge(-1, a, y - 0.232),
        ink
      );
    }
  }
}

export function manufacturersTrust(
  b: Blocks,
  x: number,
  z: number,
  w: number,
  d: number
) {
  const front = z - d / 2;
  const left = x - w / 2;
  const levels = [19.59, 26.97, 34.34, 40.11, 45.88, 51.37];
  const roof = levels.at(-1)!;
  b.box(x, 19.16, z, w + 1, 0.43, d + 0.37, 0xb9a997, 0, p.paving);
  // Opaque service core and recessed wall at the rear of the banking hall.
  b.box(
    x + 6.7,
    19.59,
    z + 6.68,
    w - 13.63,
    roof - 19.59,
    d - 13.6,
    0x425057,
    p.bronze,
    m.roof
  );
  b.box(left + 3, 19.59, z + 9.94, 6.1, 6.73, 28.74, ink);
  for (const a of [-13.3, 0, 13.3])
    for (const c of [-18.3, -5.2, 7.8, 20.8]) {
      b.box(
        x + a,
        19.59,
        z + c,
        0.85,
        roof - 19.59,
        0.85,
        0xb7ac95,
        p.whiteSteel
      );
    }
  for (let i = 0; i < levels.length - 1; i++) {
    const y = levels[i],
      cap = levels[i + 1],
      height = cap - y - 0.61;
    b.box(
      x,
      cap - 0.61,
      z,
      w + 0.49,
      0.61,
      d + 0.49,
      0x839c9f,
      p.bronze,
      i === 4 ? m.roof : p.paving,
      true
    );
    // Recess the luminous ceiling behind the perimeter channel.
    b.plane(
      x,
      cap - 0.65,
      z,
      w - 0.74,
      d - 0.74,
      i > 1 ? 0xaa8966 : 0xe5bc82,
      p.lamp
    );
    for (let j = -3; j <= 3; j++) {
      b.box(
        x + 5.73 * j,
        cap - 0.77,
        z,
        0.19,
        0.11,
        d - 0.74,
        bronze,
        0,
        0,
        true
      );
      b.box(x, cap - 0.78, z + 6.7 * j, w - 0.8, 0.1, 0.18, bronze, 0, 0, true);
    }
    for (const side of ["south", "west", "north", "east"] as const) {
      const f = elevation(b, x, z, w, d, side);
      const bays = side === "south" || side === "north" ? 8 : 10;
      if (side === "east" || side === "north") {
        f.panelAt(0, y, f.width, height, 0, 0x39707d, p.towerGlass);
      } else {
        // One translucent pane per floor keeps the transparent pass small.
        f.panelAt(0, y, f.width, height, 0, 0xffffff, p.glass);
      }
      f.block(
        0,
        cap - 0.68,
        f.width + 0.54,
        0.15,
        0.35,
        0.44,
        aluminium,
        p.whiteSteel
      );
      f.block(
        0,
        cap - 0.54,
        f.width + 0.55,
        0.32,
        0.36,
        0.38,
        0x445967,
        p.bronze
      );
      for (let j = 0; j <= bays; j++) {
        const u = f.width * (j / bays - 0.5);
        f.block(
          u,
          y,
          j % 2 ? 0.115 : 0.22,
          height,
          0.15,
          0.47,
          aluminium,
          p.whiteSteel
        );
      }
    }
    const lobby = i < 2;
    for (let j = -2; j <= 2; j++) {
      const u = x + 7.61 * j;
      if (i === 0 && j < 2) continue;
      b.box(
        u,
        y + 0.04,
        front + 10.92,
        6.73,
        height - 0.09,
        0.51,
        lobby ? (j % 2 ? 0xa37236 : 0x866039) : 0x416573,
        p.transom
      );
      for (let k = 0; k < 5; k++) {
        const xx = u - 2.82 + k * 1.41;
        const h = hash(i * 55 + j * 9 + k) * 1.98 + 1.47;
        b.box(
          xx,
          y + 1.17,
          front + 10.51,
          0.79,
          h,
          0.19,
          lobby ? 0xd19643 : 0x4a605b,
          p.bronze
        );
      }
    }
    for (let j = 0; j < 6; j++) {
      const xx = left + 4.45,
        zz = front + 4.2 + j * 8.78;
      if (!(i === 0 && j >= 2)) {
        b.box(xx, y, zz, 1.55, 1.23, 4.12, 0x705643, p.bronze);
        b.box(xx, y + 1.23, zz, 1.68, 0.17, 4.26, linen);
        b.box(xx - 0.32, y + 1.4, zz + 0.75, 0.14, 0.65, 1.06, ink);
      }
      if (i > 0 && j % 2 === 0)
        pedestrian(b, xx - 1.62, zz + 1.25, 700 + j + 10 * i, false, y);
    }
  }
  vault(b, x - 10.31, front + 3.86);
  escalators(b, x - 3.5, front + 3.5);
  for (let i = 0; i < 5; i++)
    pedestrian(
      b,
      x - 7 + i * 4.15,
      front + 1.25 + hash(i) * 1.37,
      510 + i,
      false,
      19.59
    );
  // The entrance canopy floats clear of the original corner mullion.
  b.box(
    x + 11,
    24.15,
    front - 1.27,
    10.17,
    0.46,
    3.21,
    0x56575a,
    p.bronze,
    m.roof,
    true
  );
  b.box(x + 11, 24.02, front - 2.85, 9.86, 0.13, 0.17, 0xf6bc68, p.lamp);
  for (const dx of [6.55, 11.26, 15.51]) {
    b.box(x + dx, 19.59, front - 0.41, 0.23, 4.56, 0.31, bronze, p.bronze);
  }
  b.box(
    x + 3.58,
    roof,
    z + 4.58,
    w - 10,
    3.09,
    d - 12,
    0x45616c,
    m.vents,
    m.roof
  );
}
