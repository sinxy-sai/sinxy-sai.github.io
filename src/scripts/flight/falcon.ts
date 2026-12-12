import { type V, add, scale, cross, dot } from "./airship";
import { ease, eyeStart, departure, exterior } from "./cuts";
import { falconMesh, flap, part, stride } from "./falcon-mesh";

const { sin, cos } = Math;

export function birdScale(q: number, w: number, h: number) {
  return (
    0.302 * Math.min(w, 1.67 * h) +
    Math.max(39 * w, 24 * h) * Math.exp(-1.46 * q)
  );
}
export const eyeRadius = 0.054;

// A metre-scale, articulated bird. X runs from the hooked bill towards
// the tail, Z from the far wing to the near wing. Track the near eye
// throughout the macro and then pan out to the centre of lift.
export function falconPose(
  t: number,
  w: number,
  h: number,
  full: boolean,
  compact: boolean
) {
  if (t < eyeStart || t > departure + 1.91) return;
  const phone = compact || w / h < 1.03;
  const q = t - eyeStart;
  const side = ease((q - 1.75) / 2.32);
  const dive = ease((t - departure + 0.3) / 1.91);
  const beat = (q - 2.8) * 6.48 + dive * 5.2;
  const size = birdScale(q, w, h) * (1 - dive * 0.5);
  const axis = full || phone ? 0.5 : 0.626;
  const x0 =
    w * (axis + side * (phone ? -0.152 : -0.062) - 1.15 * dive ** 1.85);
  const y0 =
    h *
    ((full ? 0.49 : phone ? 0.507 : 0.5) +
      side * 0.065 +
      side * 0.024 * sin(beat - 1.3) -
      0.179 * dive ** 2);
  const angle = side * (0.65 + sin(beat * 0.28) * 0.16) - dive * 0.54;
  const pitch = side * (0.22 + 0.046 * cos(beat));
  const roll =
    0.055 * sin(q * 1.6) +
    side * 0.113 +
    side * 0.054 * cos(beat) +
    0.265 * dive;
  const eyeDir: V = [
    -sin(angle) * cos(pitch),
    sin(pitch),
    cos(angle) * cos(pitch),
  ];
  const along: V = [cos(angle), 0, sin(angle)];
  const up = cross(eyeDir, along);
  const axisX = add(scale(along, cos(roll)), scale(up, -sin(roll)));
  const axisY = cross(eyeDir, axisX);
  const radius = eyeRadius * size;
  // Allow for the largest pupil, but keep the cut inside the iris.
  const hole = t < exterior ? radius * 0.72 : 0;
  return {
    x0,
    y0,
    size,
    eyeDir,
    axisX,
    axisY,
    beat,
    dive,
    hole,
    radius,
    roll,
    angle,
  };
}

export type Pose = NonNullable<ReturnType<typeof falconPose>>;

// Canvas uses the same articulated mesh and lens as the depth-buffered pass.
export function falconFallback(ctx: CanvasRenderingContext2D) {
  const model = falconMesh();
  const data = model.vertices.slice();
  const order = model.indices;
  return (pose: Pose, lights?: HTMLCanvasElement) => {
    if (lights) ctx.drawImage(lights, 0, 0);
    const { x0, y0, size, eyeDir, axisX, axisY, hole, beat, dive } = pose;
    const { width: w, height: h } = ctx.canvas;
    flap(model, data, beat, dive);
    const points: V[] = [];
    for (let k = 0; k < data.length; k += stride) {
      const point: V = [data[k], data[k + 1], data[k + 2] - 0.185];
      const z = dot(point, eyeDir);
      const mag = (size * 5) / (5 - z);
      points.push([
        x0 + dot(point, axisX) * mag,
        y0 - dot(point, axisY) * mag,
        z,
      ]);
    }
    const faces: { corners: V[]; z: number; color: string }[] = [];
    for (let i = 0; i < order.length; i += 6) {
      const corners = [
        points[order[i]],
        points[order[i + 1]],
        points[order[i + 2]],
        points[order[i + 5]],
      ];
      if (
        corners.every(p => p[0] < 0) ||
        corners.every(p => p[0] > w) ||
        corners.every(p => p[1] < 0) ||
        corners.every(p => p[1] > h)
      )
        continue;
      const k = order[i] * stride;
      const u = data[k + 6],
        v = data[k + 7],
        id = data[k + 8];
      const throat = v > 0.61 && u > -0.081;
      const color =
        id === part.body
          ? throat
            ? 0xffedd1
            : v > 0.34
              ? 0x172539
              : 0x486179
          : id <= part.jaw
            ? u < -0.237
              ? 0x263043
              : 0xffb524
            : id === part.covert
              ? 0x527087
              : 0x2e425a;
      const light =
        0.65 + 0.32 * Math.abs(data[k + 4]) + 0.19 * Math.max(0, -data[k + 3]);
      const rgb = [color >> 16, (color >> 8) & 255, color & 255].map(c =>
        Math.round(c * light)
      );
      faces.push({
        corners,
        z: corners.reduce((s, v) => s + v[2], 0),
        color: "rgb(" + rgb.join(",") + ")",
      });
    }
    ctx.save();
    if (hole) {
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.arc(x0, y0, hole, 0, Math.PI * 2);
      ctx.clip("evenodd");
    }
    faces.sort((a, b) => a.z - b.z);
    ctx.lineWidth = 0.63;
    for (const { corners, color } of faces) {
      ctx.beginPath();
      for (const p of corners) ctx.lineTo(p[0], p[1]);
      ctx.closePath();
      ctx.strokeStyle = ctx.fillStyle = color;
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  };
}
