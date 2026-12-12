import { dot, type V } from "./airship";
import { ease } from "./cuts";
import type { Shot } from "./renderer";

// Right-handed screen basis over a city whose avenues run towards +Z.
// Distances are in metres. Each row sets time, east, height, heading,
// elevation and bank. The forward speed remains continuous at every key.
const path = [
  [0, -47, 78, 0.342, -0.151, -0.112],
  [1.35, -25, 57, 0.26, -0.182, -0.21],
  [2.56, -13.5, 43, 0.095, -0.09, -0.045],
  [3.4, -9, 40, 0.25, 0.047, 0.25],
  [4.62, 9, 44, 0.216, -0.046, -0.19],
  [5.6, 13.5, 35, -0.012, -0.165, -0.21],
  [6.6, 9, 29, -0.075, -0.064, 0.024],
  [7.65, 6, 32, 0.035, -0.068, 0.148],
  [8.58, 11, 26.8, 0.17, -0.018, 0.136],
  [9.12, 15, 25.3, 0.355, 0.072, 0.29],
  [9.73, 25, 28, 0.78, 0.17, 0.46],
  [10.39, 55, 33, 0.769, 0.113, -0.07],
  [11.12, 80, 38, 0.269, 0.118, -0.464],
  [11.86, 91.5, 42, -0.028, 0.086, -0.24],
  [12.64, 89, 48, -0.191, 0.216, -0.132],
  [13.47, 80, 60, -0.011, 0.45, 0.278],
  [14.36, 82, 97, 0.188, 0.56, 0.171],
  [15.24, 90, 136, 0.132, 0.39, -0.186],
  [16.5, 98, 174, -0.019, 0.224, -0.153],
  [17.9, 96, 202, -0.147, 0.018, -0.07],
  [19.8, 78, 232, -0.263, -0.121, 0.053],
  [21, 64, 245, -0.268, -0.14, 0.085],
];
export const speed = 42;
export const skylineEnd = 19.8;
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
  hover: number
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
  const focal = Math.min(0.9, (0.83 - 0.08 * Math.sin(t * 0.75) ** 2) / aspect);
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
  const dissolve = ease((t - 17.5) / (skylineEnd - 17.5));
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
    aspect,
    project,
    dissolve,
  };
}

// Match the airship's perspective to the moving eye before easing into its
// inspection pass. Sharing clip depth lets the hotel roof hide the approach.
export function rendezvous(view: View, shot: Shot) {
  const { position, t, project, focal, bank } = view;
  const target: V = [
    126 - (t - 14) * 10.5,
    208 + 1.2 * (t - 14),
    847 + (t - 14) * 21,
  ];
  const [x, y, z] = project(target);
  const horizontal = target[0] - position[0],
    depth = target[2] - position[2];
  const mix = ease((t - 15.4) / (skylineEnd - 15.4));
  const follow = (start: number, end: number) => start + (end - start) * mix;
  shot.x = follow(x, shot.x);
  shot.y = follow(y, shot.y);
  shot.pitch = follow(
    Math.atan2(position[1] - target[1], Math.hypot(horizontal, depth)),
    shot.pitch
  );
  shot.yaw = follow(0.99 - Math.atan2(horizontal, depth), shot.yaw);
  shot.roll = follow(bank, shot.roll);
  shot.zoom = follow(focal / z, shot.zoom);
  shot.distance = follow(z, shot.distance);
}
