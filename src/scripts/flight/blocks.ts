import { add, cross, scale, unit, type V } from "./airship";
import { inscription, inscriptionRows, material as m } from "./atlas";

export type Crown = {
  center: V;
  radius: number;
  height: number;
  detail?: boolean;
};

export type Panel = {
  corners: [V, V, V, V];
  paint: number;
  tile: number;
  width: number;
  start: number;
  startY?: number;
  height: number;
  velocity: number;
  across: boolean;
  // All faces of the same canopy lobe share an ellipsoid.
  crown?: Crown;
};

export const tint = (n: number, f: number) =>
  (Math.round((n >> 16) * f) << 16) |
  (Math.round(((n >> 8) & 255) * f) << 8) |
  Math.round((n & 255) * f);

// Corners follow the texture clockwise, from the upper left. Coordinates
// are shared by the depth-buffered renderer and the 2D fallback.
export class Blocks {
  faces: Panel[] = [];
  velocity = 0;
  across = false;
  quad(
    a: V,
    b: V,
    c: V,
    d: V,
    paint: number,
    tile: number | keyof typeof inscription = 0,
    width = 1,
    height = 1,
    start = 0,
    crown?: Crown
  ) {
    let startY;
    if (typeof tile === "string") {
      const [id, row] = inscription[tile];
      tile = id;
      startY = (row + 0.08) / inscriptionRows;
      height = 0.84 / inscriptionRows;
    }
    this.faces.push({
      corners: [a, b, c, d],
      paint,
      tile,
      width,
      start,
      startY,
      height,
      velocity: this.velocity,
      across: this.across,
      crown,
    });
  }
  wall(
    x: number,
    y: number,
    z: number,
    dx: number,
    dz: number,
    h: number,
    paint: number,
    tile: number | keyof typeof inscription = 0,
    u = 1,
    v = 1,
    start = 0
  ) {
    this.quad(
      [x, y + h, z],
      [x + dx, y + h, z + dz],
      [x + dx, y, z + dz],
      [x, y, z],
      paint,
      tile,
      u,
      v,
      start
    );
  }
  plane(
    x: number,
    y: number,
    z: number,
    w: number,
    d: number,
    paint: number,
    tile = 0,
    u = 1,
    v = 1
  ) {
    this.quad(
      [x - w / 2, y, z + d / 2],
      [x + w / 2, y, z + d / 2],
      [x + w / 2, y, z - d / 2],
      [x - w / 2, y, z - d / 2],
      paint,
      tile,
      u,
      v
    );
  }
  box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    paint: number,
    tile = 0,
    roof = 0,
    under = false
  ) {
    const a = x - w / 2,
      b = z - d / 2;
    const size = tile === m.granite ? 14 : 29;
    const v = Math.max(1, Math.round(h / size));
    const u = Math.max(1, Math.round(w / size)),
      p = Math.max(1, Math.round(d / size));
    this.wall(a, y, b, w, 0, h, tint(paint, 0.72), tile, u, v);
    this.wall(a, y, b + d, w, 0, h, paint, tile, u, v);
    this.wall(a, y, b, 0, d, h, tint(paint, 0.6), tile, p, v);
    this.wall(a + w, y, b, 0, d, h, paint, tile, p, v);
    this.plane(x, y + h, z, w, d, paint, roof, u, p);
    if (under) this.plane(x, y, z, w, d, tint(paint, 0.32));
  }
  bar(a: V, b: V, width: number, paint: number, solid = false) {
    const dir = unit(add(b, scale(a, -1)));
    const v = scale(
      unit(cross(Math.abs(dir[2]) > 0.42 ? [0, 1, 0] : [0, 0, 1], dir)),
      width * 0.5
    );
    const extend = (p: V, d: number) => add(p, scale(v, d));
    const u = cross(v, dir);
    if (!solid) {
      this.quad(
        extend(a, 1),
        extend(b, 1),
        extend(b, -1),
        extend(a, -1),
        paint
      );
      this.quad(
        add(a, u),
        add(b, u),
        add(b, scale(u, -1)),
        add(a, scale(u, -1)),
        paint
      );
      return;
    }
    for (const sign of [-1, 1]) {
      const e = scale(u, sign);
      this.quad(extend(a, sign), extend(b, sign), add(b, e), add(a, e), paint);
      this.quad(
        extend(a, -sign),
        extend(b, -sign),
        add(b, e),
        add(a, e),
        tint(paint, 0.58)
      );
    }
  }
}
