import { ease } from "./cuts";
import { route, speed, type View } from "./passage";

type Point = [number, number];
const ink = "#111c27",
  back = "#38434a",
  light = "#ffe2ac";

// Draw a gull from its own tangent frame. Its forearm, wrist and primary
// feathers flex at different phases. Distances are in world space.
function gull(
  ctx: CanvasRenderingContext2D,
  view: View,
  id: number,
  lead: number,
  east: number,
  alt: number
) {
  const { t, project } = view;
  const { width: w, height: h } = ctx.canvas;
  const phase = t * (8.2 + id * 0.38) + id * 1.93;
  const offset = lead + 1.7 * Math.sin(t * 0.84 + id);
  const track = route(t + offset / speed);
  const glide = 0.66 + 0.34 * Math.sin(t * 1.6 + id * 3.03);
  const exit = ease((t - 22.68 - id * 0.17) / 2.62);
  const lateral =
    east + Math.sin(phase * 0.178) * 1.42 + exit * (id % 2 === 0 ? -29 : 33);
  const bearing = track.heading * ease((t - 13.45) / 1.6);
  const x = track.position[0] + lateral * Math.cos(bearing);
  const y =
    track.position[1] +
    alt +
    0.69 * Math.cos(0.93 * t + id) +
    Math.sin(phase - 1) * glide * 0.085 +
    exit * (7 + id);
  const z = track.position[2] - lateral * Math.sin(bearing);
  const [px, py, depth] = project([x, y, z]);
  if (px < -0.24 || px > 1.24 || py < -0.22 || py > 1.22 || depth < 2) return;
  const heading = track.heading + Math.sin(t * 0.95 + id) * 0.15;
  const bank = track.roll + 0.32 * Math.cos(t * 1.7 + id);
  const a = Math.sin(heading),
    b = Math.cos(heading);
  const r = Math.cos(bank),
    s = Math.sin(bank);
  const point = (i: number, j: number, k: number): Point => {
    const u = i * r + j * s,
      v = j * r - i * s;
    const [dx, dy] = project([
      x + u * b + k * a,
      y + v + k * Math.sin(track.elevation),
      z - u * a + k * b,
    ]);
    return [dx * w, dy * h];
  };
  const face = (c: string, ...p: Point[]) => {
    ctx.beginPath();
    for (const q of p) ctx.lineTo(...q);
    ctx.closePath();
    ctx.fillStyle = c;
    ctx.fill();
  };
  const beat = glide * Math.sin(phase);
  for (const sign of [-1, 1]) {
    const p = (u: number, v: number, k: number) => point(sign * u, v, k);
    const elbow = 0.17 + 0.24 * beat;
    const finger = elbow + 0.32 * glide * Math.sin(phase - 0.76) - 0.15;
    const wrist = p(0.48, elbow, 0.18),
      joint = p(0.39, elbow - 0.032, -0.12);
    const shoulder = p(0.04, 0.055, 0.119);
    face("#a29b86", shoulder, wrist, joint, p(0.052, -0.058, -0.246));
    face("#fff2d1", shoulder, wrist, p(0.38, elbow * 0.66, 0.04));
    face(
      ink,
      p(0.051, -0.061, -0.232),
      joint,
      wrist,
      p(0.5, elbow - 0.023, -0.137)
    );
    for (let i = 0; i < 6; i++) {
      const f = i / 6;
      const tip = p(
        1.08 - f * 0.36 - 0.1 * beat * beat,
        finger + f * 0.035,
        -0.12 - f * 0.23
      );
      face(
        i % 2 ? ink : "#202b39",
        wrist,
        tip,
        p(0.72 - f * 0.31, finger * 0.45 + elbow * 0.55, -0.145 - f * 0.15),
        joint
      );
      if (i === 0) {
        face(light, wrist, tip, p(0.72, (finger + elbow) * 0.5, -0.003));
        ctx.beginPath();
        ctx.moveTo(...shoulder);
        ctx.lineTo(...wrist);
        ctx.lineTo(...tip);
        ctx.lineWidth = Math.max(
          0.72,
          Math.min(1.7, (w * view.focal * 0.021) / depth)
        );
        ctx.strokeStyle = "#ffda99";
        ctx.stroke();
      }
    }
  }
  face(
    ink,
    point(0, 0.062, 0.313),
    point(0.1, 0, 0.09),
    point(0.057, -0.056, -0.194),
    point(-0.057, -0.056, -0.194),
    point(-0.1, 0, 0.09)
  );
  face(
    back,
    point(0, 0.096, 0.302),
    point(0.081, 0.03, 0.12),
    point(0, 0.02, -0.24),
    point(-0.081, 0.03, 0.12)
  );
  face(
    ink,
    point(-0.036, 0, -0.15),
    point(-0.166, -0.073, -0.414),
    point(0, -0.042, -0.364),
    point(0.166, -0.073, -0.414),
    point(0.036, 0, -0.15)
  );
}

// The camera is between the eyes. During a deep recovery stroke the
// outer primaries briefly enter the peripheral field of view.
function primaries(ctx: CanvasRenderingContext2D, view: View, side: number) {
  const { width: w, height: h } = ctx.canvas;
  const { phase, bank, lift, t } = view;
  const power = Math.max(0, Math.sin(phase - 0.44)) ** 1.6 * lift;
  const reach =
    (power * 1.02 + Math.max(0, side * bank) * 1.2) *
    (1 - ease((t - 24.2) / 1.7));
  if (reach < 0.26) return;
  const size = Math.min(w * 0.225, h * 0.318);
  ctx.save();
  ctx.translate(
    side < 0 ? 0 : w,
    h * (0.658 + side * bank * 0.24 + Math.cos(phase) * 0.018)
  );
  ctx.scale(side < 0 ? size : -size, size);
  ctx.rotate(-0.16 + reach * 0.36);
  ctx.translate((reach - 1) * 0.71 - 0.14, 0.24);
  ctx.beginPath();
  ctx.moveTo(-0.5, -0.15);
  ctx.quadraticCurveTo(0.27, -0.75, 0.28, -0.53);
  ctx.quadraticCurveTo(0.24, 0.05, -0.34, 0.26);
  ctx.fillStyle = "#192636";
  ctx.fill();
  for (let i = 0; i < 8; i++) {
    const f = i / 7,
      end = 0.44 - 0.17 * f + 0.12 * Math.sin(f * 2.9);
    const v = -0.95 + 0.92 * f + 0.072 * Math.sin(phase - i * 0.15);
    ctx.beginPath();
    ctx.moveTo(-0.43, -0.08);
    ctx.quadraticCurveTo(end * 0.61, v + 0.12, end, v);
    ctx.quadraticCurveTo(end - 0.08, v + 0.18, -0.34, 0.22 + f * 0.06);
    ctx.fillStyle = i % 2 ? "#162532" : "#24313b";
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(end, v);
    ctx.quadraticCurveTo(end * 0.66, v + 0.102, -0.24, 0.025);
    ctx.strokeStyle = i === 0 ? "#ffb059" : "#b0947270";
    ctx.lineWidth = 0.006;
    ctx.stroke();
  }
  ctx.restore();
}
const formation = [
  [34, -4, 3.4],
  [29, 5.5, 2.85],
  [23, 2, 5.1],
  [18, -2, 1.05],
  [14, 3.5, 1.2],
  [9.4, -2.7, 0.68],
];
export function flock(ctx: CanvasRenderingContext2D, view: View) {
  if (view.t >= 25.9) return;
  ctx.save();
  ctx.globalAlpha = 1 - ease((view.t - 24.25) / 1.55);
  for (const [i, [lead, x, y]] of formation.entries())
    gull(ctx, view, i, lead, x, y);
  primaries(ctx, view, -1);
  primaries(ctx, view, 1);
  ctx.restore();
}
