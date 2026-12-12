import { dot, type V } from "./airship";
import type { Panel } from "./blocks";
import { catchTime, ease } from "./cuts";
import type { View } from "./passage";

type Span = { first: number; count: number };
type Sector = Span & { center: V; radius: number };
export type Lens = Pick<
  View,
  "position" | "forward" | "up" | "right" | "focal" | "aspect" | "x" | "y" | "t"
>;

// The north frontage is over 800 m past the entrance. Open the view while
// Broadway still hides it, and shorten it again after the turn over the Pond.
export const farPlane = 1450;
export function visibility(t: number) {
  const park = ease((t - 13.5) / 4.6) * (1 - ease((t - 22.1) / 1.88));
  const eye = ease((t - 24) / 2);
  return {
    start: 565 + park * 650 - eye * 290,
    end: 738 + park * (farPlane - 738) - eye * 248,
  };
}

// Bucket the static vertex buffer once. Use actual corner bounds, including
// both endpoints of moving traffic, so even the longest cables stay intact.
export function partition(faces: Panel[]) {
  const bins = new Map<string, Panel[]>();
  for (const f of faces) {
    const [x, y, z] = f.corners[0];
    const key = f.velocity
      ? "traffic"
      : Math.floor(z / 72) +
        "/" +
        Math.floor(x / 72) +
        "/" +
        Math.floor(y / 84);
    let bin = bins.get(key);
    if (!bin) bins.set(key, (bin = []));
    bin.push(f);
  }
  const panels: Panel[] = [],
    sectors: Sector[] = [];
  for (const bin of bins.values()) {
    const first = panels.length;
    const low: V = [Infinity, Infinity, Infinity],
      high: V = [-Infinity, -Infinity, -Infinity];
    for (const f of bin) {
      panels.push(f);
      const move = f.velocity > 20 ? 0 : 2;
      for (const corner of f.corners) {
        for (let j = 0; j < 3; j++) {
          const v = corner[j],
            end = j === move ? v + f.velocity * catchTime : v;
          low[j] = Math.min(low[j], v, end);
          high[j] = Math.max(high[j], v, end);
        }
      }
    }
    const center: V = [
      (low[0] + high[0]) / 2,
      (low[1] + high[1]) / 2,
      (low[2] + high[2]) / 2,
    ];
    const radius =
      Math.hypot(
        high[0] - center[0],
        high[1] - center[1],
        high[2] - center[2]
      ) + 0.35;
    sectors.push({ first, count: bin.length, center, radius });
  }
  return { panels, sectors };
}

// The editorial layout puts the optical axis off centre. Test all four
// side planes separately, merging surviving neighbours into one draw.
export function* ranges(sectors: Sector[], lens: Lens): Generator<Span> {
  const { position, right, up, forward, focal, aspect } = lens;
  const { end } = visibility(lens.t);
  const l = lens.x / focal,
    r = (1 - lens.x) / focal,
    t = lens.y / (focal * aspect),
    b = (1 - lens.y) / (focal * aspect);
  const nl = Math.hypot(1, l),
    nr = Math.hypot(1, r),
    nt = Math.hypot(1, t),
    nb = Math.hypot(1, b);
  let first = 0,
    count = 0;
  const delta: V = [0, 0, 0];
  for (const s of sectors) {
    const a = s.radius;
    for (let j = 0; j < 3; j++) delta[j] = s.center[j] - position[j];
    const z = dot(forward, delta);
    if (z + a < 0.74 || z - a > end) continue;
    const x = dot(right, delta),
      y = dot(up, delta);
    if (
      x < -l * z - nl * a ||
      x > r * z + nr * a ||
      y < -b * z - nb * a ||
      y > t * z + nt * a
    )
      continue;
    if (first + count !== s.first) {
      if (count) yield { first, count };
      first = s.first;
      count = 0;
    }
    count += s.count;
  }
  if (count) yield { first, count };
}
