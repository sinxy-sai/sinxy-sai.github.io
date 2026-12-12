import { add, scale, cross, hash, unit, type V } from "./airship";
import type { Blocks } from "./blocks";
import { panel as p } from "./district";
import { sign } from "./retail";
import { pedestrian } from "./sidewalks";

const porcelain = 0xfffcf0,
  blue = 0x427894,
  sill = 19.56;
const axis: V = [0.72, 0, 0.694],
  across: V = [0.694, 0, -0.72];
function point(u: number, v: number, h: number): V {
  return add([-16, h, 443], add(scale(axis, u), scale(across, v)));
}

// Loft a continuous diamond section through the knees and into a fine
// tip. Both faces of the cantilever remain visible when the camera banks.
function blade(b: Blocks, path: V[], widths: number[]) {
  let last: V[] = [];
  for (let i = 0; i < path.length; i++) {
    const a = path[Math.max(i - 1, 0)],
      d = path[Math.min(i + 1, path.length - 1)];
    const normal = unit(cross(axis, add(d, scale(a, -1))));
    const ring = [axis, normal, scale(axis, -1), scale(normal, -1)].map(
      (v, k) => add(path[i], scale(v, widths[i] * (k % 2 ? 0.86 : 0.5)))
    );
    if (i)
      for (let j = 0; j < 4; j++) {
        const k = (j + 1) % 4;
        b.quad(
          last[j],
          last[k],
          ring[k],
          ring[j],
          j % 2 ? 0xe3edf5 : porcelain,
          p.whiteSteel
        );
      }
    last = ring;
  }
}

// The lower arches enclose the glass hall. Above the split skylight
// their two families of ribs fan out over the plaza in opposite directions.
export function oculus(b: Blocks) {
  b.box(-23, 19, 445, 48, 0.56, 48, 0xc9bfaf, 0, p.paving);
  b.plane(-16, 19.58, 443, 39, 36, 0x272f37, p.contact);
  const bays = 36;
  for (const side of [-1, 1]) {
    let prev: V[] = [];
    for (let i = 0; i <= bays; i++) {
      const t = (2 * i) / bays - 1,
        span = Math.sqrt(1 - 0.96 * t * t);
      const u = 19 * t,
        w = side * span,
        crest = 23.1 + 9.7 * span;
      const section = [
        point(u, 9.5 * w, sill),
        point(u, 9.2 * w, 23),
        point(u, 7.9 * w, 23 + 4.4 * span),
        point(u, 5.5 * w, 23 + 7.6 * span),
        point(u, 1.03 * w, crest),
        point(u, 0, crest - 0.25),
      ];
      if (i) {
        for (let j = 0; j < section.length - 1; j++)
          b.quad(
            prev[j + 1],
            section[j + 1],
            section[j],
            prev[j],
            j === 0 ? 0x224052 : blue,
            p.skylight
          );
        b.bar(prev[4], section[4], 0.6, porcelain, true);
        b.bar(prev[1], section[1], 0.2, 0xffdb87);
        if (i % 3 === 0) b.bar(prev[0], prev[1], 0.14, 0xf6be76);
      }
      // The blades splay at either end. Keep the back row short of the
      // south face of the tower and cant the street side over the entry.
      const fan = side * (side < 0 ? 17.7 : 13.3);
      const tip = 41.8 + 6.4 * t * t + (side < 0 ? 1.6 : 0);
      blade(
        b,
        [
          ...section.slice(0, 5),
          point(u * 1.055, -side * 3.12, crest + 3.42),
          point(u * 1.115, -fan * 0.49, crest * 0.56 + tip * 0.44 + 1.12),
          point(u * 1.18, -fan, tip),
        ],
        [0.43, 0.49, 0.6, 0.71, 0.78, 0.69, 0.54, 0.045]
      );
      prev = section;
    }
    // Glazed end walls close the two narrow entrances.
    const u = side * 19;
    b.quad(
      point(u, -1.9, 25),
      point(u, 1.9, 25),
      point(u, 1.9, sill),
      point(u, -1.9, sill),
      blue,
      p.skylight
    );
    for (const d of [-1, 0, 1])
      b.bar(
        point(u, d * 1.89, sill),
        point(u, d * 1.89, 25),
        0.24,
        porcelain,
        true
      );
  }
  // South-east vestibule, recessed doors and the PATH entrance canopy.
  for (let i = -3; i <= 3; i++) {
    const u = i * 1.25;
    b.quad(
      point(u - 0.6, 9.75, 23),
      point(u + 0.6, 9.75, 23),
      point(u + 0.6, 9.75, sill),
      point(u - 0.6, 9.75, sill),
      i % 3 ? 0xd79346 : 0x365569,
      p.transom
    );
    b.bar(point(u - 0.6, 9.8, sill), point(u - 0.6, 9.8, 23), 0.12, porcelain);
  }
  b.quad(
    point(-4.8, 8.3, 23.2),
    point(4.8, 8.3, 23.2),
    point(4.8, 11.4, 23.2),
    point(-4.8, 11.4, 23.2),
    porcelain,
    p.whiteSteel
  );
  b.quad(
    point(-4.8, 11.4, 24.45),
    point(4.8, 11.4, 24.45),
    point(4.8, 11.4, 23.2),
    point(-4.8, 11.4, 23.2),
    0xffffff,
    sign.path
  );
  for (let i = 0; i < 17; i++) {
    const z = 423 + i * 2.6;
    b.box(0.55, sill, z, 0.26, 1.02, 0.26, 0x718088, p.bronze);
    b.box(0.55, 20.42, z, 0.27, 0.067, 0.27, 0xffcd7a, p.lamp);
    pedestrian(
      b,
      -1.24 - hash(i + 7) * 5.65,
      423.5 + i * 1.19 + hash(i + 74),
      578 + i,
      false
    );
  }
}
