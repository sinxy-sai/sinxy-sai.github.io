import type { Panel } from "./blocks";
import { panel } from "./district";
import { textureSheet } from "./surfaces";

export const parkBounds = { x: 108, z: 1305, width: 448, depth: 742 };
export const floorDetail = (face: Panel) =>
  face.tile === panel.shadow ||
  face.tile === panel.lawn ||
  face.tile === panel.path;

// Store shade, paths and lawn in independent channels of a single surface.
// The stamp has a feathered edge and overlaps accumulate without any depth
// writes. Trails that cross a lawn share the exact same sample positions.
export function parkFloor(faces: Panel[]) {
  const map = textureSheet(2048, 4096);
  const ctx = map.getContext("2d", { alpha: false })!;
  const brush = textureSheet(128, 128);
  const c = brush.getContext("2d")!;
  const shade = c.createRadialGradient(64, 64, 5, 64, 64, 64);
  shade.addColorStop(0, "#ed0000");
  shade.addColorStop(0.58, "#ba0000");
  shade.addColorStop(1, "#00000000");
  c.fillStyle = shade;
  c.fillRect(0, 0, 128, 128);
  const { x, z, width, depth } = parkBounds;
  ctx.scale(map.width / width, -map.height / depth);
  ctx.translate(width / 2 - x, -depth / 2 - z);
  ctx.globalCompositeOperation = "lighter";
  const walks = new Path2D(),
    lawns = new Path2D();
  for (const f of faces) {
    if (f.tile === panel.shadow) {
      const [a, , b] = f.corners;
      // Long, soft evening shadows run south of the contact shadows.
      const w = b[0] - a[0],
        d = a[2] - b[2];
      ctx.globalAlpha = 0.41;
      ctx.drawImage(brush, a[0] - 0.04 * w, b[2] - 1.47 * d, w, 2.36 * d);
      ctx.globalAlpha = 1;
      ctx.drawImage(brush, a[0], b[2], b[0] - a[0], a[2] - b[2]);
    } else if (f.tile === panel.lawn || f.tile === panel.path) {
      const path = f.tile === panel.lawn ? lawns : walks;
      const [a, b, c, d] = f.corners;
      path.moveTo(a[0], a[2]);
      for (const p of [b, c, d]) path.lineTo(p[0], p[2]);
      path.closePath();
    }
  }
  ctx.fillStyle = "#0000ff";
  ctx.fill(lawns);
  ctx.fillStyle = "#00ff00";
  ctx.fill(walks);
  return map;
}
