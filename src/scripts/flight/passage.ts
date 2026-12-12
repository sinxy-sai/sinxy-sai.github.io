import { dot, type V } from "./airship";
import { ease, exterior, departure } from "./cuts";
import type { Shot } from "./renderer";

// Right-handed screen basis over a city whose avenues run towards +Z.
// Distances are in metres. Each row sets time, east, height, heading,
// elevation and bank. The forward speed remains continuous at every key.
const path = [
  [0, -47, 78, 0.342, -0.068, -0.112],
  [1.35, -25, 57, 0.26, -0.182, -0.21],
  [2.56, -13.5, 43, 0.095, -0.09, -0.045],
  [3.4, -9, 40, 0.25, 0.047, 0.25],
  [4.62, 9, 44, 0.216, -0.046, -0.19],
  [5.6, 13.5, 35, -0.012, -0.165, -0.21],
  [6.6, 9, 29, -0.075, -0.064, 0.024],
  [7.65, 6, 32, 0.035, -0.068, 0.148],
  [8.58, 11, 26.8, 0.17, -0.018, 0.136],
  [9.12, 15, 25.3, 0.247, 0.129, 0.29],
  [9.73, 25, 28, 0.644, 0.249, 0.46],
  [10.39, 55, 33, 0.689, 0.146, -0.07],
  [11.12, 80, 38, 0.269, 0.118, -0.464],
  [11.86, 91.5, 42, -0.028, 0.012, -0.24],
  [12.64, 89, 48, -0.137, -0.042, -0.132],
  [13.47, 80, 60, -0.011, 0.016, 0.278],
  [14.36, 82, 97, 0.065, 0.286, 0.171],
  [15.24, 90, 136, -0.038, 0.227, -0.186],
  [16.5, 98, 174, -0.091, 0.129, 0.071],
  [17.9, 96, 202, 0.318, -0.048, -0.07],
  [19.8, 78, 232, -0.263, -0.121, 0.053],
  [21, 64, 245, -0.268, -0.14, 0.085],
];
export const speed = 42;

export function route(t: number) {
  const k = Math.max(
    0,
    Math.min(
      path.length - 2,
      path.findLastIndex(p => p[0] <= t)
    )
  );
  const p = path[k],
    q = path[k + 1];
  const prev = path[Math.max(0, k - 1)],
    next = path[Math.min(path.length - 1, k + 2)];
  const span = q[0] - p[0],
    s = (t - p[0]) / span;
  const interpolate = (i: number) => {
    const a = (q[i] - prev[i]) / (q[0] - prev[0]);
    const b = (next[i] - p[i]) / (next[0] - p[0]);
    return (
      p[i] +
      (q[i] - p[i]) * s * s * (3 - 2 * s) +
      span * s * (1 - s) * (a * (1 - s) - b * s)
    );
  };
  const position: V = [interpolate(1), interpolate(2), t * speed];
  return {
    position,
    heading: interpolate(3),
    elevation: interpolate(4),
    roll: interpolate(5),
  };
}

export type View = ReturnType<typeof passage>;
export function passage(
  t: number,
  aspect: number,
  full: boolean,
  compact: boolean,
  drift: number,
  hover: number,
  lens?: { focal: number; weight: number }
) {
  const track = route(t);
  // Lift strokes alternate with quiet glides. Motion is smallest at the head.
  const lift = 0.19 + 0.81 * (0.5 + 0.5 * Math.sin(t * 2.17)) ** 3;
  const phase = t * 12.2 + 0.43 * Math.sin(t * 4);
  track.position[1] += Math.sin(phase - 0.8) * lift * 0.17;
  const heading = track.heading + drift * 0.065;
  const elevation =
    track.elevation - hover * 0.045 + Math.sin(phase) * lift * 0.008;
  const bank = track.roll + Math.sin(t * 3.6) * 0.012 + drift * 0.035;
  const { sin, cos } = Math;
  const a = sin(heading),
    b = cos(heading),
    c = cos(elevation),
    d = sin(elevation);
  const r = cos(bank),
    s = sin(bank);
  const forward: V = [a * c, d, b * c];
  const right: V = [b * r + a * d * s, -c * s, -a * r + b * d * s];
  const up: V = [b * s - a * d * r, c * r, -a * s - b * d * r];
  const narrow = aspect < 1.03 || compact;
  const x = full || narrow ? 0.5 : 0.626;
  const y = full ? 0.49 : narrow ? 0.507 : 0.5;
  const normal = Math.min(
    0.9,
    (0.83 - 0.08 * Math.sin(t * 0.75) ** 2) / aspect
  );
  const focal = lens ? normal + (lens.focal - normal) * lens.weight : normal;
  const project = (p: V): V => {
    const v: V = [
      p[0] - track.position[0],
      p[1] - track.position[1],
      p[2] - track.position[2],
    ];
    const z = dot(forward, v);
    return [
      x + (dot(right, v) * focal) / z,
      y - (dot(up, v) * aspect * focal) / z,
      z,
    ];
  };

  return {
    t,
    position: track.position,
    forward,
    right,
    up,
    x,
    y,
    heading,
    elevation,
    bank,
    phase,
    lift,
    focal,
    magnification: focal / normal,
    aspect,
    project,
  };
}

// Clip projected corners before either software rasterizer divides the
// image into faces. An edge can straddle the eye, especially on the deck.
export function clip(p: V[]): V[] {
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

export function sunPosition(view: View) {
  const [x, y, z] = view.position;
  return view.project([x + 73, y + 147, z + 1000]);
}

// Match the flight vector of the bird first. Let it outpace the lens
// before moving away from the near nacelle to see the entire ship.
export function alongside(time: number, shot: Shot, aspect: number) {
  const follow = ease((time - exterior) / (departure - exterior));
  const pull = ease((time - departure - 0.24) / 4.45);
  const mix = (a: number, b: number) => a + (b - a) * pull;
  const nearWidth = Math.min(3.52, 4.45 / aspect);
  shot.x = mix(shot.x + 0.15 - 0.07 * follow, shot.x);
  shot.y = mix(0.38 + 0.028 * follow, shot.y);
  shot.yaw = mix(0.13 + 0.26 * follow, shot.yaw);
  shot.pitch = mix(-0.205 + 0.13 * follow, shot.pitch);
  shot.roll = mix(0.065 - 0.112 * follow, shot.roll);
  shot.distance = mix(56 + 6 * follow, shot.distance);
  shot.zoom = 1 / mix(78 / (nearWidth * (1.05 - 0.2 * follow)), 1 / shot.zoom);
  shot.target = [
    mix(10 - 22 * follow, shot.target[0]),
    mix(-2, shot.target[1]),
    mix(8, shot.target[2]),
  ];
}
