import { add, dot, scale, hash, offsets, type V } from "./airship";
import { camera, type Shot } from "./renderer";

// Put the beacons and the registration marks in the same perspective as
// the hull. A near lamp grows brighter and wider as the lens travels past.
export function lensEffects(
  ctx: CanvasRenderingContext2D,
  shot: Shot,
  time: number
) {
  const { eye, right, up } = camera(shot);
  const { width: w, height: h } = ctx.canvas;
  ctx.clearRect(0, 0, w, h);
  const project = (p: V, part: number) => {
    const q = add(
      add(p, scale(shot.target, -1)),
      scale(offsets[part], shot.open)
    );
    const unit =
      (w * shot.zoom * shot.distance) / (shot.distance - dot(q, eye));
    return [
      shot.x * w + dot(q, right) * unit,
      shot.y * h - dot(q, up) * unit,
      unit,
    ];
  };
  if (shot.scan) {
    ctx.strokeStyle = "#ff783e";
    ctx.lineWidth = 1;
    ctx.font = "bold 11px monospace";
    const mark = (p: V, part: number, dx: number, dy: number, text: string) => {
      const [x, y] = project(p, part);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + dx, y + dy);
      ctx.lineTo(x + dx + Math.sign(dx) * 36, y + dy);
      ctx.stroke();
      ctx.fillStyle = "#ff793a";
      ctx.fillRect(x - 2, y - 2, 4, 4);
      ctx.fillText(text, x + dx + (dx < 0 ? -36 : 3), y + dy - 5);
    };
    const span = Math.min(w * 0.062, h * 0.089);
    mark([-22, 11, 0], 0, -span, -span, "A–01");
    mark([10, 14, 0], 0, span, -span, "A–02");
    mark([-14, -12, 0], 3, -span, span * 0.76, "B–01");
    return;
  }
  function bloom(
    p: V,
    part: number,
    size: number,
    brightness: number,
    trail = 0
  ) {
    const [x, y, unit] = project(p, part);
    if (x < 0 || x > w || y < 0 || y > h) return;
    const r = Math.max(5, unit * size);
    ctx.globalAlpha = brightness;
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
    gradient.addColorStop(0, "#ffe6a4");
    gradient.addColorStop(0.1, "#ffae48ac");
    gradient.addColorStop(0.26, "#ff6a1982");
    gradient.addColorStop(1, "#ff500000");
    ctx.fillStyle = gradient;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    if (trail) {
      ctx.fillStyle = gradient;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(trail, 0.027);
      ctx.translate(-x, -y);
      ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
      ctx.restore();
    }
  }
  ctx.globalCompositeOperation = "lighter";
  const blink = 0.32 + 0.64 * Math.max(0, Math.cos(time * 4.2)) ** 8;
  if (eye[0] < -0.22) bloom([-43.1, 3, 0], 1, 3.3, blink, 3);
  if (eye[1] > -0.16) bloom([-9, 19.25, 0], 6, 2.2, blink);
  if (eye[0] > 0.1) bloom([43.6, 3, 0], 2, 5, 0.72, 4);
  for (const side of [-1, 1]) {
    if (eye[2] * side < 0.06) continue;
    const part = side > 0 ? 4 : 5;
    const z = 12.6 * side;
    if (eye[0] < -0.14) bloom([-17.6, -5.7, z], part, 2.4, 0.56, 2.4);
    else if (eye[0] > 0.1) bloom([-5.85, -5.7, z], part, 3, 0.7, 3);
    if (eye[1] < 0.16)
      for (let i = 0; i < 7; i++)
        bloom([-20 + i * 4, -9.75, side * 3.15], 3, 3.5, 0.3);
    bloom([43, 3, side * 18], 2, 2.4, blink);
  }
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
  // Fast objects cross in a few frames during the inserts.
  const rush = (time > 6.9 && time < 12.6) || (time > 17.4 && time < 18.4);
  for (let i = 0; i < (rush ? 44 : 19); i++) {
    const t = hash(i * 12 + 47);
    const x =
      (((time * (rush ? 1.1 : 0.22) + t) * (0.7 + hash(i) * 0.6)) % 1) * w;
    const y = (0.15 + hash(i * 2 + 67) * 0.72) * h;
    ctx.fillStyle = i % 4 ? "#ffb1678c" : "#eaf4fa8a";
    ctx.fillRect(x, y, rush ? w * 0.045 * t : 1 + t * 3, 1.25);
  }
}
