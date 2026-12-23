import type { V } from "./airship";
import { makeAtlas, material } from "./atlas";
import { districtAtlas, finish, panel } from "./district";
import { retailAtlas, sign } from "./retail";
import { frustum, partition, ranges, visibility } from "./sectors";
import { ease } from "./cuts";
import type { Panel } from "./blocks";
import { manhattan } from "./manhattan";
import { clip, type View } from "./passage";

// Same path and solids on browsers without WebGL. Clip against the near
// plane before sorting, so crossing a cable never flips it across the sky.
export function cityFallback(ctx: CanvasRenderingContext2D) {
  const atlas = makeAtlas();
  const artwork = districtAtlas();
  const shops = retailAtlas();
  const { panels, sectors } = partition(manhattan());
  return (view: View, day: boolean) => {
    const { width: w, height: h } = ctx.canvas;
    const { start: fade, end } = visibility(view.t);
    const visible: { pts: V[]; z: number; face: Panel }[] = [];
    for (const { first, count } of ranges(sectors, frustum(view)))
      for (let i = first; i < first + count; i++) {
        const f = panels[i];
        const dx = f.across ? f.velocity * view.t : 0;
        const dz = f.across ? 0 : f.velocity * view.t;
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
        if (z > end) continue;
        visible.push({ pts, z, face: f });
      }
    visible.sort((a, b) => b.z - a.z);
    ctx.save();
    ctx.globalAlpha = 1;
    for (const {
      pts,
      z,
      face: { paint, tile: skin, width, start, startY, height },
    } of visible) {
      const tile = skin === finish.window ? material.steel : skin;
      ctx.beginPath();
      for (const p of pts) ctx.lineTo(p[0] * w, p[1] * h);
      ctx.closePath();
      ctx.globalAlpha = 1 - ease((z - fade) / (end - fade));
      const fog = 1 - Math.exp(-z * 0.0022);
      const k =
        (day ? 0.91 : 0.65) *
        (1 - fog) *
        (tile && tile < panel.pond ? 0.45 : 1);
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
      if (tile === panel.contact) ctx.globalAlpha *= 0.48;
      if (tile === panel.glass) ctx.globalAlpha *= 0.23;
      if (tile !== panel.shadow) ctx.fill();
      if (
        !tile ||
        tile > sign.tickets ||
        (tile >= panel.pond && tile < sign.shack) ||
        (z > 280 && tile < sign.shack && startY === undefined) ||
        pts.length !== 4 ||
        pts.some(v => v[2] === 1)
      )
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
      if (tile >= panel.square) {
        const shop = tile >= sign.shack;
        const index = tile - (shop ? sign.shack : panel.square);
        const cellHeight = shop ? 256 : 512;
        if (!shop) ctx.globalAlpha *= 1 - fog * 0.58;
        const extent = !shop && tile >= panel.taxiStand ? 1 : width;
        const offset = start + (tile === panel.ticker ? view.t * 0.123 : 0);
        for (let p = 0; p < extent - 1e-6;) {
          const u = (offset + p) % 1;
          const du = Math.min(extent - p, 1 - u);
          ctx.drawImage(
            shop ? shops : artwork,
            ((index % 4) + u) * 512,
            Math.floor(index / 4) * cellHeight,
            512 * du,
            cellHeight,
            p / extent,
            0,
            du / extent,
            1
          );
          p += du;
        }
      } else
        ctx.drawImage(
          atlas,
          (((tile - 1) % 4) + (tile === material.flag ? start : 0)) * 512,
          Math.floor((tile - 1) / 4) * 256 + (startY ?? 0) * 256,
          tile === material.flag ? width * 512 : 512,
          startY === undefined ? 256 : height * 256,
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
