import { clamp, ease } from "./field-geometry";

const duration = 1.08;
const rows = 52;

export function createFieldHandoff(canvas: HTMLCanvasElement) {
  const previous = document.createElement("canvas");
  const incoming = document.createElement("canvas");
  const mask = document.createElement("canvas");
  const old = previous.getContext("2d");
  const next = incoming.getContext("2d");
  const matte = mask.getContext("2d");
  let active = false;
  let direction = 1;

  function clear() {
    if (!active) return;
    active = false;
    for (const buffer of [previous, incoming, mask])
      buffer.width = buffer.height = 1;
  }

  function capture(sign: number) {
    if (!old || !next || !matte) return;
    direction = sign;
    for (const buffer of [previous, incoming, mask]) {
      buffer.width = canvas.width;
      buffer.height = canvas.height;
    }
    old.drawImage(canvas, 0, 0);
    active = true;
  }

  function begin(age: number, scale: number) {
    if (!active || !next) return;
    if (age >= duration) {
      clear();
      return;
    }
    next.setTransform(scale, 0, 0, scale, 0, 0);
    return next;
  }

  function composite(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    age: number
  ) {
    if (!active || !next || !matte) return;
    const p = clamp(age / duration);
    const drift = ease(p);
    const reach = ease((p - 0.07) / 0.9);
    const pixels = mask.width;
    const seam = pixels * (-0.19 + reach * 1.41);
    const feather = pixels * (0.1 + 0.035 * Math.sin(p * Math.PI));

    // Each band samples the same curved boundary. The gradient softens the
    // overlap while both materials share the slight camera movement.
    matte.clearRect(0, 0, pixels, mask.height);
    for (let row = 0; row < rows; row++) {
      const y = Math.floor((row * mask.height) / rows);
      const end = Math.floor(((row + 1) * mask.height) / rows);
      const curve =
        Math.sin((row / rows - 0.26) * Math.PI * 1.43) * 0.12 * pixels;
      const edge = seam + curve * Math.sin(Math.PI * p);
      const a = direction > 0 ? pixels - edge + feather : edge - feather;
      const b = direction > 0 ? a - 2 * feather : a + 2 * feather;
      const fade = matte.createLinearGradient(a, 0, b, 0);
      fade.addColorStop(0, "#fff");
      fade.addColorStop(1, "#fff0");
      matte.fillStyle = fade;
      matte.fillRect(0, y, pixels, end - y);
    }
    ctx.save();
    ctx.globalAlpha = 1 - ease((p - 0.14) / 0.86);
    const shrink = 1 - 0.042 * drift;
    ctx.drawImage(
      previous,
      width * ((1 - shrink) / 2 - drift * 0.052 * direction),
      height * (1 - shrink) * 0.44,
      width * shrink,
      height * shrink
    );
    ctx.globalAlpha = ease(p / 0.36) * (1 - reach) * 0.26;
    const offset = (1 - drift) * width * 0.037 * direction;
    ctx.drawImage(incoming, offset, 0, width, height);
    next.save();
    next.resetTransform();
    next.globalCompositeOperation = "destination-in";
    next.drawImage(mask, 0, 0);
    next.restore();
    ctx.globalAlpha = 1;
    ctx.drawImage(incoming, offset, 0, width, height);
    ctx.restore();
  }

  return { clear, capture, begin, composite };
}
