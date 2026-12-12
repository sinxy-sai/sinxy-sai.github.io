import type { V } from "./airship";
import { makeAtlas } from "./atlas";
import { manhattan } from "./manhattan";
import type { View } from "./passage";

// Same path and solids on browsers without WebGL. Clip against the near
// plane before sorting, so crossing a cable never flips it across the sky.
function clip(p: V[]): V[] {
  const result: V[] = [];
  let a = p[3];
  for (const b of p) {
    if (a[2] < 1 !== b[2] < 1) {
      const t = (1 - a[2]) / (b[2] - a[2]);
      result.push([
        a[0] * a[2] * (1 - t) + b[0] * b[2] * t,
        a[1] * a[2] * (1 - t) + b[1] * b[2] * t,
        1,
      ]);
    }
    if (b[2] >= 1) result.push(b);
    a = b;
  }
  return result;
}
export function cityFallback(ctx: CanvasRenderingContext2D) {
  const atlas = makeAtlas();
  const mesh = manhattan();
  return (view: View, day: boolean) => {
    const { width: w, height: h } = ctx.canvas;
    const visible: { pts: V[]; z: number; tile: number; paint: number }[] = [];
    for (const f of mesh) {
      const dx = f.velocity > 20 ? f.velocity * view.t : 0;
      const dz = f.velocity <= 20 ? f.velocity * view.t : 0;
      const positions = f.corners.map(v =>
        view.project([v[0] + dx, v[1], v[2] + dz])
      );
      const pts = positions.some(v => v[2] < 1) ? clip(positions) : positions;
      if (
        pts.length < 3 ||
        pts.every(v => v[0] < 0) ||
        pts.every(v => v[0] > 1) ||
        pts.every(v => v[1] < 0) ||
        pts.every(v => v[1] > 1)
      )
        continue;
      const z = pts.reduce((s, v) => s + v[2], 0) / pts.length;
      if (z > 720) continue;
      visible.push({ pts, z, tile: f.tile, paint: f.paint });
    }
    visible.sort((a, b) => b.z - a.z);
    ctx.save();
    ctx.globalAlpha = 1 - view.dissolve;
    for (const { pts, z, paint, tile } of visible) {
      ctx.beginPath();
      for (const p of pts) ctx.lineTo(p[0] * w, p[1] * h);
      ctx.closePath();
      const fog = 1 - Math.exp(-z * 0.0035);
      const k = (day ? 0.91 : 0.65) * (1 - fog) * (tile ? 0.45 : 1);
      const r = (paint >> 16) * k + (day ? 215 : 166) * fog;
      const g = ((paint >> 8) & 255) * k + (day ? 180 : 124) * fog;
      const b = (paint & 255) * k + (day ? 149 : 104) * fog;
      ctx.fillStyle =
        "rgb(" +
        Math.round(r) +
        "," +
        Math.round(g) +
        "," +
        Math.round(b) +
        ")";
      ctx.fill();
      if (!tile || z > 280 || pts.length !== 4 || pts.some(v => v[2] === 1))
        continue;
      const [a, c, , d] = pts;
      ctx.save();
      ctx.clip();
      ctx.globalAlpha *= (1 - fog) * (day ? 0.81 : 0.58);
      ctx.transform(
        (c[0] - a[0]) * w,
        (c[1] - a[1]) * h,
        (d[0] - a[0]) * w,
        (d[1] - a[1]) * h,
        a[0] * w,
        a[1] * h
      );
      ctx.drawImage(
        atlas,
        ((tile - 1) % 4) * 512,
        Math.floor((tile - 1) / 4) * 512,
        512,
        512,
        0,
        0,
        1,
        1
      );
      ctx.restore();
    }
    ctx.restore();
  };
}
