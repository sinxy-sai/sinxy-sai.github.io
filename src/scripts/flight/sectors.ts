import type { V } from "./airship.ts";
import { material } from "./atlas.ts";
import type { Panel } from "./blocks";
import { catchTime, ease, riverWeight } from "./cuts.ts";
import type { View } from "./passage";

type Span = { first: number; count: number };
type Bounds = { center: V; half: V };
type Sector = Span & Bounds;
export type Lens = Pick<
  View,
  "position" | "forward" | "up" | "right" | "focal" | "aspect" | "x" | "y" | "t"
> & { waterline?: number };

// The north frontage is over 800 m past the entrance. Open the view while
// Broadway still hides it, and shorten it again after the turn over the Pond.
export const farPlane = 1450;
export function visibility(t: number) {
  const park = ease((t - 13.5) / 4.6) * (1 - ease((t - 22.1) / 1.88));
  const eye = ease((t - 24) / 2);
  return {
    // Keep the far river towers opaque against the clouds. The same
    // sectors are visible; only the final stretch dissolves into the sky.
    start: 565 + 92 * riverWeight(t) + park * 650 - eye * 290,
    end: 738 + park * (farPlane - 738) - eye * 248,
  };
}

// Include both endpoints of traffic. The wind moves the leaves by 9 cm
// and the bridge flags by up to a metre. Keep that motion inside the box.
export function bounds(faces: Panel[]): Bounds {
  const low: V = [Infinity, Infinity, Infinity],
    high: V = [-Infinity, -Infinity, -Infinity];
  let margin = 0.35;
  for (const f of faces) {
    const move = f.across ? 0 : 2;
    if (f.tile === material.flag && f.corners[0][1] > 90) margin = 1.35;
    for (const corner of f.corners) {
      for (let j = 0; j < 3; j++) {
        const v = corner[j],
          end = j === move ? v + f.velocity * catchTime : v;
        low[j] = Math.min(low[j], v, end);
        high[j] = Math.max(high[j], v, end);
      }
    }
  }
  const center: V = [0, 0, 0],
    half: V = [0, 0, 0];
  for (let j = 0; j < 3; j++) {
    center[j] = (low[j] + high[j]) / 2;
    half[j] = high[j] - center[j] + margin;
  }
  return { center, half };
}

export function partition(faces: Panel[], offset = 0) {
  const bins = new Map<string, Panel[]>();
  let previous: Panel["crown"], bin: Panel[] | undefined;
  for (const f of faces) {
    if (bin && f.crown && f.crown === previous) {
      bin.push(f);
      continue;
    }
    previous = f.crown;
    // Keep each closed crown in one bin, away from large buildings
    // whose bounds may extend hundreds of metres beyond the trees.
    const [x, y, z] = f.crown?.center ?? f.corners[0];
    const step = f.crown ? 36 : 72;
    const key = f.velocity
      ? "traffic/" + Math.floor(z / 130) + "/" + Math.floor(x / 100)
      : Math.floor(z / step) +
        "/" +
        Math.floor(x / step) +
        "/" +
        Math.floor(y / 84);
    bin = bins.get(key);
    if (!bin) bins.set(key, (bin = []));
    bin.push(f);
  }
  const panels: Panel[] = [],
    sectors: Sector[] = [];
  const ordered = Array.from(bins.values());
  // The first 27 seconds look north. Submit nearer blocks first so
  // their depth rejects distant facades before texture sampling.
  ordered.sort((a, b) => a[0].corners[0][2] - b[0].corners[0][2]);
  for (const bin of ordered) {
    const first = panels.length + offset;
    for (const f of bin) panels.push(f);
    sectors.push({ first, count: bin.length, ...bounds(bin) });
  }
  return { panels, sectors };
}

// Test the most favourable corner against each plane. Tall buildings
// no longer inflate a block's horizontal reach by their entire height.
export function frustum(lens: Lens) {
  const { position, right, up, forward, focal, aspect } = lens;
  const { end } = visibility(lens.t);
  const l = lens.x / focal,
    r = (1 - lens.x) / focal,
    t = lens.y / (focal * aspect),
    b = (1 - lens.y) / (focal * aspect);
  let near = 0.74;
  if (lens.waterline !== undefined) {
    // Even the steepest upward ray in a cropped mirror frustum has to
    // reach the lake surface before it can encounter visible geometry.
    const rise =
      forward[1] +
      Math.max(-l * right[1], r * right[1]) +
      Math.max(-b * up[1], t * up[1]);
    near =
      rise <= 0
        ? Infinity
        : Math.max(near, (lens.waterline - position[1]) / rise);
  }
  const plane = (axis: V, sign: number, slope: number, distance = 0) => {
    const x = sign * axis[0] + slope * forward[0],
      y = sign * axis[1] + slope * forward[1],
      z = sign * axis[2] + slope * forward[2];
    return {
      x,
      y,
      z,
      ax: Math.abs(x),
      ay: Math.abs(y),
      az: Math.abs(z),
      distance,
    };
  };
  const planes = [
    plane(forward, 1, 0, near),
    plane(right, 1, l),
    plane(right, -1, r),
    plane(up, 1, b),
    plane(up, -1, t),
  ];
  return ({ center, half }: Bounds, limit = Infinity) => {
    const x = center[0] - position[0],
      y = center[1] - position[1],
      z = center[2] - position[2];
    const dx = Math.max(0, Math.abs(x) - half[0]),
      dy = Math.max(0, Math.abs(y) - half[1]),
      dz = Math.max(0, Math.abs(z) - half[2]);
    if (dx * dx + dy * dy + dz * dz > Math.min(limit, end) ** 2) return false;
    for (const p of planes) {
      const furthest =
        p.x * x +
        p.y * y +
        p.z * z +
        p.ax * half[0] +
        p.ay * half[1] +
        p.az * half[2];
      if (furthest < p.distance) return false;
    }
    return true;
  };
}

// Keep neighbouring visible sectors in a single draw.
export function* ranges(
  sectors: Sector[],
  visible: ReturnType<typeof frustum>,
  limit = Infinity
): Generator<Span> {
  let first = 0,
    count = 0;
  for (const s of sectors) {
    if (!visible(s, limit)) continue;
    if (first + count !== s.first) {
      if (count) yield { first, count };
      first = s.first;
      count = 0;
    }
    count += s.count;
  }
  if (count) yield { first, count };
}
