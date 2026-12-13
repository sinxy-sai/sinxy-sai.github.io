import sharp from "sharp";
import { hash, type V } from "@/scripts/flight/airship";
import { material as m } from "@/scripts/flight/atlas";
import type { Panel } from "@/scripts/flight/blocks";
import { manhattan } from "@/scripts/flight/manhattan";
import { clip, passage, sunPosition } from "@/scripts/flight/passage";
import { visibility } from "@/scripts/flight/sectors";

// Build only. Render in focal lengths so landscape and portrait screens
// can crop the same transparent plate around the optical axis.
const eye = passage(0, 1, false, false, 0, 0);
const { start, end } = visibility(eye.t);
// The opening shot looks towards the sun across the river.
const [u, v] = sunPosition(eye)!;
const focal = 400,
  width = 3.6 * focal,
  height = 2.4 * focal;
const sunX = (u - eye.x) / eye.focal,
  sunY = (v - eye.y) / eye.focal;
const colors = [
  0xffffff, 0x75503c, 0x846f5f, 0x566877, 0x9c8978, 0x80503d, 0x536678,
  0x778d99, 0x686257, 0x25384b, 0x1e5749, 0xd04b1c, 0x223346, 0x737b78,
  0x746456, 0xff601a, 0x555256, 0xd35b3d, 0xb49879,
];
colors[m.ashlar] = 0x91857b;
colors[m.arch] = 0xc2aa8c;

async function render() {
  const rgba = new Uint8ClampedArray(width * height * 4);
  const depth = new Float32Array(width * height);
  // Use inverse depth to keep the open arches, sloping cables and traffic
  // correctly ordered, even when one face spans the whole length of the bridge.
  function triangle(a: V, b: V, c: V, face: Panel) {
    const x0 = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]))),
      x1 = Math.min(width - 1, Math.floor(Math.max(a[0], b[0], c[0])));
    const y0 = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]))),
      y1 = Math.min(height - 1, Math.floor(Math.max(a[1], b[1], c[1])));
    const bx = b[0] - a[0],
      by = b[1] - a[1],
      cx = c[0] - a[0],
      cy = c[1] - a[1],
      det = bx * cy - by * cx;
    if (!det || x1 < x0 || y1 < y0) return;
    const { paint, tile } = face,
      tex = colors[tile] ?? 0x9e9286;
    const red = ((paint >> 16) * (tex >> 16)) / 255,
      green = (((paint >> 8) & 255) * ((tex >> 8) & 255)) / 255,
      blue = ((paint & 255) * (tex & 255)) / 255;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const i = (cy * (x - a[0]) - cx * (y - a[1])) / det,
          j = (bx * (y - a[1]) - by * (x - a[0])) / det;
        if (i < 0 || j < 0 || i + j > 1) continue;
        const dz = a[2] + i * (b[2] - a[2]) + j * (c[2] - a[2]),
          p = y * width + x;
        if (dz <= depth[p] || dz < 1 / end) continue;
        depth[p] = dz;
        const dist = 1 / dz;
        const glare = Math.max(
          0,
          1 - Math.abs((x - width / 2) / focal - sunX) * 2.45
        );
        const fog = 1 - Math.exp(-dist * 0.0018);
        const light =
          0.47 + 0.37 * Math.max(0, Math.min(1, (height / 2 + 50 - y) / 210));
        const gain = (1 - fog) * light;
        const lit =
          tile >= 1 && tile <= 7 && hash(x + width * y) > 0.956 ? 1 : 0;
        const glint = tile === m.river ? glare * hash(y) * 0.32 : 0;
        const warm = lit + glint;
        // Flags span several dozen screen pixels on the opening tower.
        // Sample their stripes in world space so the bank of the lens
        // doesn't rotate the pattern separately from the fabric.
        if (tile === m.flag) {
          const [top, right, , bottom] = face.corners;
          const world = (k: number) =>
            eye.position[k] +
            dist *
              (eye.forward[k] +
                (eye.right[k] * (x - width / 2)) / focal -
                (eye.up[k] * (y - height / 2)) / focal);
          const u =
            face.start +
            (face.width * (world(0) - top[0])) / (right[0] - top[0]);
          const v = (world(1) - top[1]) / (bottom[1] - top[1]);
          const color =
            u < 0.41 && v < 7 / 13
              ? 0x4a5269
              : Math.floor(v * 13) % 2
                ? 0xfde2b5
                : 0xd95739;
          rgba[p * 4] = color >> 16;
          rgba[p * 4 + 1] = (color >> 8) & 255;
          rgba[p * 4 + 2] = color & 255;
          rgba[p * 4 + 3] = 255;
          continue;
        }
        rgba[p * 4] = red * gain + fog * (108 + glare * 99) + warm * 91;
        rgba[p * 4 + 1] = green * gain + fog * (108 + glare * 41) + warm * 48;
        rgba[p * 4 + 2] =
          blue * (1 - fog) * 0.58 + fog * (112 + glare * 16) + warm * 15;
        rgba[p * 4 + 3] = Math.min(255, (255 * (end - dist)) / (end - start));
      }
  }
  for (const face of manhattan(true)) {
    const pts = clip(face.corners.map(eye.project)).map(([x, y, z]): V => [
      width / 2 + ((x - eye.x) * focal) / eye.focal,
      height / 2 + ((y - eye.y) * focal) / eye.focal,
      1 / z,
    ]);
    for (let i = 2; i < pts.length; i++)
      triangle(pts[0], pts[i - 1], pts[i], face);
  }
  const image = await sharp(rgba, { raw: { width, height, channels: 4 } })
    .webp({ quality: 80 })
    .toBuffer();
  return "data:image/webp;base64," + image.toString("base64");
}
export const opening = { image: render(), sunX, sunY };
