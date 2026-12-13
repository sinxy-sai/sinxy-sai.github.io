import type { Shot } from "./renderer";
// The camera follows the avenue in metres, then the bird and the airship
// share an exterior tracking shot. All cue times are in film seconds.
export const streetRate = 0.8;
export const riverEnd = 6.2;
export const eyeStart = 32.4;
export const exterior = eyeStart + 1.64;
export const departure = eyeStart + 4.95;
export const approach = Math.round(eyeStart + 4.6);
export const catchTime = eyeStart * streetRate + 0.18;
export const squareStart = 18.1;
export const parkStart = 24.2;
// Place names use presentation time. Show them in the existing slate
// only while the corresponding building is visible in the travel shot.
const routeMarks: [number, string][] = [
  [0, "布鲁克林大桥"],
  [3.76, "市政大楼"],
  [5.24, "东河桥塔"],
  [7.9, "第五大道"],
  [10.54, "熨斗大厦"],
  [12.77, "公园大道"],
  [14.22, "中央车站"],
  [squareStart, "时代广场"],
  [parkStart, "中央公园"],
  [28.9, "盖普斯托桥"],
  [30.7, "中城天际线"],
];
export const locationName = (t: number) =>
  routeMarks.findLast(([start]) => t >= start)?.[1] ?? routeMarks[0][1];
export const shots = [
  { time: 0, name: "云端巡航" },
  { time: 7.2, name: "动力舱" },
  { time: 9.6, name: "低空掠过" },
  { time: 12.6, name: "结构透视" },
  { time: 17.4, name: "尾流追踪" },
];
export const edits = [
  { time: 0, name: "飞越东河" },
  { time: 6.5 / streetRate, name: "街谷穿行" },
  { time: squareStart, name: "时代广场" },
  { time: parkStart, name: "中央公园" },
  { time: eyeStart, name: "飞鸟之眼" },
  { time: departure, name: "飞艇全景" },
  { time: approach + shots[1].time, name: "近距掠过" },
  ...shots.slice(3).map(({ time, name }) => ({ time: approach + time, name })),
];
export const length = approach + 22;
export const clamp = (n: number, min = 0, max = 1) =>
  Math.max(min, Math.min(max, n));
export const section = (t: number, marks = edits) =>
  Math.max(
    0,
    marks.findLastIndex(e => t >= e.time)
  );
export const ease = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t));

// City time, also used for direct seeks. Fade out the low river light
// between the first arch and the end of the reflection pass.
export const riverWeight = (t: number) =>
  1 - ease((t - 3.45) / (riverEnd - 3.45));

// Follow the same clock as the slowing city during the match into the iris.
// The frozen corneal reflection must still use the original exposure.
export const cityWeight = (t: number) =>
  (1 - riverWeight(t)) *
  (1 - ease((t - eyeStart * streetRate) / (catchTime - eyeStart * streetRate)));

export function direct(t: number, ratio: number, full: boolean): Shot {
  const index = section(t, shots);
  const q = t - shots[index].time;
  const duration =
    (shots[index + 1]?.time ?? length - approach) - shots[index].time;
  const s = q / duration,
    a = ease(s);
  const phone = ratio < 1.03;
  const x = full ? 0.484 : phone ? 0.469 : 0.637,
    y = full ? 0.472 : phone ? 0.507 : 0.475;
  const width = full
    ? Math.min(0.78, 1.12 / ratio)
    : phone
      ? Math.min(0.79, 0.69 / ratio)
      : Math.min(0.55, 1.07 / ratio);
  const zoom = width / 78;
  // Primary dolly. The last beat pushes into the cut to the forward motor.
  if (index === 0)
    return {
      yaw: 0.76 - 0.46 * a,
      pitch: 0.29 - 0.32 * a,
      roll: -0.082 + 0.04 * a,
      x: x + 0.018 - 0.035 * a,
      y: y + 0.017 * Math.sin(s * 6.28),
      zoom: zoom * (1.075 - 0.17 * a + 0.49 * ease((s - 0.933) * 15)),
      distance: 106 + 26 * a,
      target: [-3, 1, 0],
      open: 0,
      scan: 0,
    };
  // A short insert on the bow separates the motor pass and the low angle.
  if (index === 1 && q > 1.63) {
    const beat = (q - 1.63) / 0.77;
    return {
      yaw: 1.22 - 0.48 * beat,
      pitch: -0.11,
      roll: 0.11 + 0.1 * beat,
      x,
      y,
      distance: 46,
      zoom: zoom * (3.14 + beat * 0.84),
      target: [-36, 2, 4],
      open: 0,
      scan: 0,
    };
  }
  if (index === 1)
    return {
      yaw: 1.22 - 1.22 * s,
      pitch: -0.15 + 0.29 * s,
      roll: 0.22 - 0.34 * s,
      x: x + 0.09 - 0.16 * s,
      y: y + 0.017,
      distance: 47 + 15 * a,
      zoom: zoom * (3.86 - 0.98 * s),
      target: [-16 + 13 * s, -4.2, 11.8],
      open: 0,
      scan: 0,
    };
  if (index === 2)
    return {
      yaw: 0.79 - 1.46 * s,
      pitch: -0.41 - 0.29 * Math.sin(s * Math.PI),
      roll: -0.32 + 0.45 * a,
      x,
      y,
      zoom: zoom * (1.08 + 0.73 * Math.sin(s * Math.PI)),
      distance: 87,
      target: [-9 + 19 * s, 0, 0],
      open: 0,
      scan: 0,
    };
  if (index === 3)
    return {
      yaw: -0.48 + 0.95 * a,
      pitch: 0.05 + 0.29 * Math.sin(s * Math.PI),
      roll: 0,
      x,
      y,
      zoom: zoom * (0.84 - 0.17 * Math.sin(s * Math.PI)),
      distance: 260,
      target: [1.5, 1, 0],
      open: ease(s * 3.2) * ease((1 - s) * 4.6),
      scan: 1,
    };
  if (q < 0.73)
    return {
      yaw: -1.7 + q * 0.58,
      pitch: 0.19 - 0.34 * q,
      roll: 0.27 - 0.4 * q,
      x,
      y,
      zoom: zoom * (3.2 - 1.24 * q),
      distance: 51,
      target: [38, 2, 0],
      open: 0,
      scan: 0,
    };
  return {
    yaw: -1.35 + 0.87 * a,
    pitch: 0.28 + 0.24 * Math.sin(s * Math.PI),
    roll: 0.13 - 0.28 * a,
    x,
    y,
    zoom: zoom * (1.85 - 0.99 * ease(s * 1.57)),
    distance: 98 + 16 * a,
    target: [13 - 10 * a, 1, 0],
    open: 0,
    scan: 0,
  };
}
