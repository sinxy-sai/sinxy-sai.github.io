import type { V } from "./airship";
import { clip, type View } from "./passage.ts";

export const water = 19.57;

// The mesh builder and the reflection pass use exactly the same shore.
// The southern pond narrows at Gapstow Bridge.
export const ponds = [
  [28, 1030, 61, 80],
  [79, 1368, 139, 88],
  [116, 1580, 162, 73],
].map(([cx, cz, r, d]) => {
  const near = r === 61;
  const rows = Array.from({ length: 97 }, (_, i) => {
    const t = i / 96;
    const z = cz - d * Math.cos(t * Math.PI);
    const k = near ? 1 - 0.635 * Math.exp(-(((z - 991) / 18) ** 2)) : 1;
    const edge = (s: number): V => [
      cx +
        s *
          r *
          Math.sin(t * Math.PI) *
          k *
          (0.9 + 0.08 * Math.sin(t * 28 + s) + 0.067 * Math.sin(t * 47 + s)),
      water,
      z,
    ];
    return [edge(-1), edge(1)];
  });
  return { cx, cz, r, d, near, rows };
});

export type Crop = { left: number; top: number; right: number; bottom: number };
// Maximum texture displacement in the pond shader, plus a filtering margin.
export const rippleLimit = 0.019;

// The river extends behind the camera. After clipping at the near plane,
// intersect its sloping shoreline with the two sides of the screen. A
// corner far beyond the viewport must not expand the mirror to the sky.
export function riverCrops(view: View, surfaces: V[][]) {
  // In the water shader |wave| <= .48*.5 + .32*.5 + .45*.74, |chop| <= .5.
  const dx = Math.abs(view.right[1]),
    dy = Math.abs(view.up[1]);
  const padding = (a: number, b: number, focal: number) =>
    (a * 0.733 * 0.079 + b * 0.5 * 0.013) * 2 * focal + 0.006;
  const padX = padding(dx, dy, view.focal),
    padY = padding(dy, dx, view.focal * view.aspect);
  const crops: Crop[] = [];
  for (const corners of surfaces) {
    const points = clip(corners.map(view.project));
    let left = 1,
      right = 0,
      top = 1,
      bottom = 0;
    const include = (x: number, y: number) => {
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    };
    let a = points[points.length - 1];
    for (const b of points) {
      if (b[0] >= 0 && b[0] <= 1) include(b[0], b[1]);
      for (const edge of [0, 1]) {
        if (a[0] < edge !== b[0] < edge) {
          const t = (edge - a[0]) / (b[0] - a[0]);
          include(edge, a[1] + (b[1] - a[1]) * t);
        }
      }
      a = b;
    }
    if (left >= right || top >= bottom) continue;
    addCrop(crops, left - padX, top - padY, right + padX, bottom + padY);
  }
  return crops;
}

export function pondCrops(view: View) {
  const crops: Crop[] = [];
  const pad = rippleLimit + 0.006;
  for (const { rows } of ponds) {
    let left = 1,
      top = 1,
      right = 0,
      bottom = 0;
    let a = view.project(rows[0][0]),
      b = view.project(rows[0][1]);
    for (let i = 1; i < rows.length; i++) {
      const c = view.project(rows[i][1]),
        d = view.project(rows[i][0]);
      // Clip each strip before taking bounds. During the bank the lens
      // crosses the lake and part of the shore is behind the camera.
      const strip = [a, b, c, d];
      const points = strip.every(p => p[2] >= 1) ? strip : clip(strip);
      a = d;
      b = c;
      if (
        !points.length ||
        points.every(p => p[0] < 0) ||
        points.every(p => p[0] > 1) ||
        points.every(p => p[1] < 0) ||
        points.every(p => p[1] > 1)
      )
        continue;
      for (const [x, y] of points) {
        left = Math.min(left, x - pad);
        right = Math.max(right, x + pad);
        top = Math.min(top, y - pad);
        bottom = Math.max(bottom, y + pad);
      }
    }
    if (right <= left || bottom <= top) continue;
    addCrop(crops, left, top, right, bottom);
  }
  return crops;
}

function addCrop(
  crops: Crop[],
  left: number,
  top: number,
  right: number,
  bottom: number
) {
  // Merge overlapping lakes so translucent panes are only blended once.
  for (let i = crops.length - 1; i >= 0; i--) {
    const rect = crops[i];
    if (
      rect.right < left ||
      rect.left > right ||
      rect.top > bottom ||
      rect.bottom < top
    )
      continue;
    left = Math.min(left, rect.left);
    top = Math.min(top, rect.top);
    right = Math.max(right, rect.right);
    bottom = Math.max(bottom, rect.bottom);
    crops.splice(i, 1);
    // Growing the union can bring a previously disjoint lake into it.
    i = crops.length;
  }
  crops.push({
    left: Math.max(0, left),
    top: Math.max(0, top),
    right: Math.min(1, right),
    bottom: Math.min(1, bottom),
  });
}
