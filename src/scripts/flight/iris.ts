import { hash } from "./airship";
import { ease, eyeStart, exterior } from "./cuts";

const tau = Math.PI * 2;
// Size of the reflected plate in units of iris radius. Its optical centre
// matches the centred city camera exactly until the head starts turning.
export const reflectionWidth = 1.8,
  reflectionHeight = 0.975;
function circle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string | CanvasGradient
) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, tau);
  ctx.fill();
}

// Build the iris once per film. Grouped radial fibres catch the light along
// the lower lid, while the pupil stays an aperture onto the moving city.
function iris() {
  const disk = document.createElement("canvas");
  disk.width = disk.height = 1024;
  const ctx = disk.getContext("2d")!;
  ctx.translate(512, 512);
  const tissue = ctx.createRadialGradient(0, 0, 186, 0, 0, 503);
  for (const [n, c] of [
    "#180f0b",
    "#b5490b",
    "#ff9824",
    "#db610b",
    "#612403",
    "#110e0b",
  ].entries())
    tissue.addColorStop(n / 5, c);
  circle(ctx, 0, 0, 504, tissue);
  let seed = 375;
  const rand = () => hash(seed++);
  for (let i = 0; i < 3000; i++) {
    const a = rand() * tau;
    const start = 211 + rand() * 100;
    const end = 345 + rand() * 149;
    const bend = 13 * Math.sin(a * 12) + rand() * 12;
    ctx.save();
    ctx.rotate(a);
    ctx.lineWidth = rand() * 3.9 + 0.5;
    ctx.strokeStyle = [
      "#390d047a",
      "#ffd04a84",
      "#ff671192",
      "#531b0562",
      "#fff4b88d",
    ][i % 5];
    ctx.beginPath();
    ctx.moveTo(start, 0);
    ctx.quadraticCurveTo(321, bend, 373, 0);
    ctx.lineTo(end, rand() * 7);
    ctx.stroke();
    ctx.restore();
  }
  const shadow = ctx.createLinearGradient(0, -477, 0, 464);
  shadow.addColorStop(0, "#12080bcf");
  shadow.addColorStop(0.58, "#1b111300");
  shadow.addColorStop(1, "#ffcc5080");
  circle(ctx, 0, 0, 489, shadow);
  circle(ctx, 0, 0, 239, "#190d0c");
  circle(ctx, 0, 0, 228, "#070e18");
  return disk;
}

export function makeEye(reflectedCity: HTMLCanvasElement) {
  let disk: HTMLCanvasElement | undefined;
  return (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    r: number,
    time: number,
    angle: number,
    yaw: number
  ) => {
    const { width: w, height: h } = ctx.canvas;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(r * (0.34 + 0.66 * Math.cos(yaw)), r);
    const lid = ctx.createLinearGradient(0, -1.32, 0, 1.35);
    lid.addColorStop(0, "#684120");
    lid.addColorStop(0.4, "#ffae31");
    lid.addColorStop(0.95, "#e69b35");
    circle(ctx, 0, 0, 1.32, "#151720");
    circle(ctx, 0, 0, 1.18, lid);
    circle(ctx, 0, 0, 1.075, "#201413");
    if (r > 3) {
      disk ??= iris();
      ctx.drawImage(disk, -1, -1, 2, 2);
    }
    const reflection = ease((time - eyeStart - 0.5) / 1.05);
    const pupil = 0.46 + 0.21 * (1 - reflection);
    circle(ctx, 0, 0, pupil + 0.012, "#040912");
    // The optical layer is above both landscapes. Punching through it
    // preserves the original perspective even while scrubbing backwards.
    if (time < exterior) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.globalAlpha = 1 - ease((time - eyeStart - 1.07) / 0.56);
      circle(ctx, 0, 0, pupil, "black");
      ctx.globalCompositeOperation = "source-over";
    }
    ctx.globalAlpha = reflection;
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, 0.96, 0, tau);
    ctx.clip();
    const glint = ctx.createLinearGradient(0, -1, 0, 0.26);
    glint.addColorStop(0, "#8398a1a0");
    glint.addColorStop(0.68, "#ead0ab3f");
    glint.addColorStop(1, "#ffc99000");
    circle(ctx, 0, 0, 0.97, glint);
    // The same two towers the camera just passed are reflected in the
    // cornea. Their light falls away at the edges as the head turns.
    const phase = (time - eyeStart) * 0.136;
    ctx.save();
    ctx.globalAlpha = ease((time - eyeStart - 1.07) / 0.56) * 0.83;
    const turn = ease((time - exterior) / 2.5);
    ctx.rotate(-angle * (1 - 0.52 * turn));
    ctx.translate(0.12 * turn, 0.02 * turn);
    ctx.drawImage(
      reflectedCity,
      -reflectionWidth * 0.5,
      -reflectionHeight * 0.49,
      reflectionWidth,
      reflectionHeight
    );
    ctx.restore();
    const flareX = -0.6 + 0.18 * phase;
    const shine = ctx.createRadialGradient(
      flareX,
      -0.36,
      0.02,
      flareX,
      -0.36,
      0.58
    );
    shine.addColorStop(0, "#fff3c2");
    shine.addColorStop(0.15, "#ffb23b7f");
    shine.addColorStop(1, "#ff9b4500");
    circle(ctx, flareX, -0.36, 0.59, shine);
    circle(ctx, flareX, -0.36, 0.088, "#fffbdc");
    circle(ctx, flareX + 0.19, -0.39, 0.027, "#fffbe6");
    ctx.lineWidth = 0.024;
    ctx.strokeStyle = "#fff5e7ca";
    ctx.beginPath();
    ctx.arc(0.08, 0.12, 0.89, 4.07, 4.94);
    ctx.stroke();
    ctx.restore();
    // The superciliary ridge rests over the globe as the head turns.
    ctx.globalAlpha = ease((time - exterior + 0.41) / 0.64);
    ctx.beginPath();
    ctx.moveTo(-1.88, -0.16);
    ctx.bezierCurveTo(-0.78, -0.83, 0.14, -1.12, 1.72, -0.98);
    ctx.bezierCurveTo(0.77, -1.64, -0.96, -1.45, -1.88, -0.16);
    const brow = ctx.createLinearGradient(0, -1.51, 0, -0.42);
    brow.addColorStop(0, "#37485d");
    brow.addColorStop(0.7, "#151e29");
    brow.addColorStop(1, "#c48631");
    ctx.fillStyle = brow;
    ctx.fill();
    ctx.restore();
    // Only in the extreme macro: a narrow travelling specular streak.
    if (r > h * 0.056 && reflection > 0) {
      const X = x - r * 0.54,
        Y = y - 0.36 * r;
      const len = Math.min(w * 0.39, r * 2);
      const glow = ctx.createLinearGradient(X - len, Y, X + len, Y);
      glow.addColorStop(0, "#ff741600");
      glow.addColorStop(0.5, "#ffcd79bb");
      glow.addColorStop(1, "#ff741600");
      ctx.save();
      ctx.globalAlpha = reflection * ease((r / h - 0.056) * 9);
      ctx.fillStyle = glow;
      ctx.fillRect(X - len, Y, len * 2, 1.6);
      ctx.restore();
    }
  };
}
