import { sunPosition, type View } from "./passage";
import { hash } from "./airship";

const tau = Math.PI * 2;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const limit = (x: number) => Math.max(0, Math.min(1, x));
function sheet(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return canvas.getContext("2d")!;
}

function cloudBank(day: boolean) {
  const ctx = sheet(960, 312),
    img = ctx.createImageData(960, 312);
  const noise = Float32Array.from({ length: 65536 }, (_, i) => hash(i + 22));
  function sample(x: number, y: number) {
    const i = Math.floor(x),
      j = Math.floor(y);
    const a = x - i,
      b = y - j,
      dx = a * a * (3 - 2 * a),
      dy = b * b * (3 - 2 * b);
    const n = (i + j * 256) & 65535;
    return mix(
      mix(noise[n], noise[(n + 1) & 65535], dx),
      mix(noise[(n + 256) & 65535], noise[(n + 257) & 65535], dx),
      dy
    );
  }
  for (let x = 0; x < 960; x++)
    for (let y = 0; y < 312; y++) {
      let sum = 0,
        amp = 0.56;
      for (let f = 1; f <= 32; f *= 2) {
        sum += amp * sample(4.1 + (x * f) / 115, 32 + (y * f) / 27);
        amp *= 0.5;
      }
      const density = limit((sum - 0.5) * 4.3);
      const a = (y * 960 + x) * 4;
      const glow = limit((0.69 - sum) * 4.7);
      img.data[a] = day ? 247 : mix(30, 220, glow);
      img.data[a + 1] = day ? 237 : mix(38, 186, glow);
      img.data[a + 2] = day ? 213 : mix(48, 153, glow);
      img.data[a + 3] = density * limit(y / 65) * limit((312 - y) / 55) * 152;
    }
  ctx.putImageData(img, 0, 0);
  return ctx.canvas;
}

// A tiled skyline for each depth plane. Only the near plane has individual
// railings, utility lines, bridges and illuminated office floors.
function skyline(layer: number, day: boolean) {
  const w = 2000,
    h = 560,
    ctx = sheet(w, h);
  const r = () => hash(++seed);
  let seed = 839 * layer + 75;
  const ink = (
    day
      ? ["#a8927b", "#777875", "#4e5656", "#212b30"]
      : ["#916f5e", "#5a5049", "#30373a", "#101a21"]
  )[layer];
  const shadow = (
    day
      ? ["#988778", "#676c6c", "#374448", "#111d24"]
      : ["#846655", "#4d4845", "#222a30", "#081016"]
  )[layer];
  const rect = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h));
  };
  function wire(x: number, y: number, u: number, v: number, sag: number) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo((x + u) / 2, (y + v) / 2 + sag, u, v);
    ctx.strokeStyle = shadow;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  const stride = 10 + layer * 9;
  for (let x = -1; x < w;) {
    const width = stride * (r() * 1.5 + 0.48);
    let y = 420 - r() * 78 - 100 * r() ** 5;
    if (r() < 0.14) y -= r() * 148;
    const edge = width * (0.18 + r() * 0.31);
    rect(x, y, width, h - y, ink);
    rect(x, y, width - edge, h - y, shadow);
    rect(x + width - edge, y, 1, h - y, "#e6b18150");
    for (let i = 0; i < 4; i++)
      rect(
        x + r() * width * 0.67,
        y - r() * width * 0.33,
        width * 0.18,
        width * 0.4,
        shadow
      );
    const mast = x + width * 0.35;
    if (r() < 0.48) {
      const rise = 14 + r() * 76;
      rect(mast, y - rise, 1.7, rise, shadow);
      rect(mast - 1, y - rise * 0.56, 4, rise * 0.56, shadow);
      rect(mast - 1, y - rise, 3, 3, "#ff7839");
      if (r() < 0.32)
        wire(
          mast,
          y - rise * 0.66,
          x + width * 2,
          y + width * 0.5,
          width * 0.9
        );
    }
    const rows = layer < 2 ? 6 : 9;
    for (let j = y + 6; j < h; j += rows) {
      if (r() < 0.45) rect(x, j, width, 1, "#110e1138");
      for (let u = x + 4; u < x + width - 4; u += 5) {
        const a = r();
        if (a < 0.27)
          rect(
            u,
            j + 2,
            2,
            layer === 3 ? 3 : 1.6,
            a < 0.06 ? "#ffc371" : a < 0.11 ? "#ff6629" : "#dfc39866"
          );
      }
    }
    if (layer > 1 && r() < 0.55) {
      const k = x + width * 0.27;
      rect(k, y - 5, 4, h, ink);
      rect(k + 1, y, 1, r() * 90, "#ff6c2c");
      rect(x - 4, y + width, 6 + width, 6, shadow);
      for (let j = 0; j < 3; j++)
        rect(x - 1, y + width + j * 4, width + 5, 1, "#80919d60");
    }
    x += width - 1;
  }
  if (layer > 1)
    for (const x of [256, 878, 1622]) {
      const y = 170 + r() * 130,
        tower = 21 + layer,
        top = y - 70;
      rect(x - 5, y, 2 * tower, h - y, shadow);
      rect(x + 1, top, tower, 190, shadow);
      rect(x + 4, top - 40, 4, 68, ink);
      rect(x + 12, top - 87, 2, 90, shadow);
      rect(x + 12, top - 87, 2, 3, "#ffa44a");
      for (let j = 0; j < 5; j++)
        rect(x - 6, top + 3 + j * 8, tower + 13, 3, ink);
      for (let j = 0; j < 12; j++)
        rect(x + tower + 3, y + 8 + j * 8, 8, 2, "#ec853790");
      rect(x - 17, y + 12, tower * 2 + 22, 11, shadow);
      rect(x + 3, y + 30, 2, 113, "#ff591c");
      rect(x + 10, y + 30, 1, 90, "#c6dfed70");
      wire(x + 9, y - 23, x + 310, 400, 183);
      wire(x + 13, y - 26, x + 310, 400, 168);
      wire(x, top + 7, x - 170, 446, 89);
      rect(x - 147, y + 148, 460, 10, shadow);
      for (let j = -14; j < 30; j++) rect(x + 10 * j, y + 125, 1, 28, shadow);
      rect(x - 140, y + 123, 430, 1, shadow);
    }
  return ctx.canvas;
}

export function atmosphere(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d", { alpha: false })!;
  let light = false,
    layers: HTMLCanvasElement[] = [],
    clouds: HTMLCanvasElement;
  let last = "",
    gradient: CanvasGradient;
  const ring = (x: number, y: number, r: number) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
  };
  return (
    time: number,
    shot: number,
    scan: number,
    drift: number,
    day: boolean,
    view?: View
  ) => {
    const w = canvas.width,
      h = canvas.height;
    const narrow = w / h < 1.03;
    if (light !== day || !clouds) {
      light = day;
      layers = [0, 1, 2, 3].map(i => skyline(i, day));
      clouds = cloudBank(day);
    }
    let sx =
      w *
      ((narrow ? 0.69 : 0.735) +
        [0.035, -0.12, -0.1, -0.09, 0.04][shot] +
        drift * 0.024);
    let sy =
      h * ((narrow ? 0.447 : 0.43) + [0, 0.13, -0.02, 0.07, -0.068][shot]);
    let r =
      Math.min(w * (narrow ? 0.322 : 0.18), h * 0.328) *
      (shot === 2 ? 1.48 : shot === 1 ? 0.7 : 1);
    const weight = view ? 1 : 0;
    const disc = view && sunPosition(view);
    if (view && disc) {
      sx = disc[0] * w;
      sy = disc[1] * h;
      r = Math.min(w * 0.24, h * 0.22) * view.magnification;
    }
    const key = [w, h, day, shot].join("-");
    if (key !== last) {
      gradient = ctx.createLinearGradient(0, 0, 0, h);
      const stops = day
        ? ["#90a6ad", "#b9c6c1", "#efd8b6", "#ffc485", "#69635c"]
        : ["#0a141e", "#1c2e3a", "#66605b", "#eb9e68", "#382d2b"];
      for (const [i, v] of [0, 0.29, 0.515, 0.712, 1].entries())
        gradient.addColorStop(v, stops[i]);
      last = key;
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
    if (!view || disc) {
      const glare = ctx.createRadialGradient(sx, sy, r * 0.81, sx, sy, r * 2.2);
      glare.addColorStop(0, "#ff6618a6");
      glare.addColorStop(0.23, "#ff712246");
      glare.addColorStop(1, "#ff733400");
      ctx.fillStyle = glare;
      ctx.fillRect(0, 0, w, h);
      ctx.lineWidth = 1;
      ctx.strokeStyle = day ? "#7d402e5e" : "#fff2dc50";
      ring(sx, sy, r * 1.125);
      ctx.stroke();
      ctx.strokeStyle = day ? "#652b2026" : "#f7e7dc33";
      ring(sx, sy, r * 1.44);
      ctx.stroke();
      ctx.save();
      ring(sx, sy, r);
      ctx.clip();
      const sun = ctx.createLinearGradient(0, sy - r, 0, sy + r);
      sun.addColorStop(0, day ? "#ff4609" : "#ff6012");
      sun.addColorStop(0.55, "#ff8d33");
      sun.addColorStop(1, "#ffe594");
      ctx.fillStyle = sun;
      ctx.fillRect(sx - r, sy - r, 2 * r, 2 * r);
      ctx.fillStyle = "#993e2338";
      for (let i = 0; i < 22; i++)
        ctx.fillRect(sx - r, sy + r * (0.24 + 0.035 * i), 2 * r, 1 + i * 0.095);
      ctx.restore();
    }
    const shift = Math.sin(time * 0.035) * 0.07 + drift * 0.05;
    ctx.save();
    if (view) {
      ctx.translate(w * 0.5, h * 0.5);
      ctx.rotate(-view.bank * weight);
      ctx.scale(1 + 0.57 * weight, 1 + 0.57 * weight);
      ctx.translate(
        -w * (0.5 + Math.sin(view.heading) * 0.28 * weight),
        h * (-0.5 + 0.41 * view.elevation * weight)
      );
    }
    ctx.globalAlpha = 0.68;
    ctx.drawImage(clouds, w * (-0.22 + shift), 0, w * 1.44, h * 0.75);
    ctx.globalAlpha = 1;
    // Parallel contrails, lit airborne particles and the far traffic.
    for (let j = 0; j < 3; j++) {
      const start = w * (0.3 + j * 0.24) + w * shift;
      const mid = h * (0.245 + j * 0.03);
      ctx.strokeStyle = day ? "#fffdec95" : "#f6dfbb50";
      ctx.lineWidth = j === 2 ? 1.2 : 2;
      ctx.beginPath();
      ctx.moveTo(start, mid);
      ctx.lineTo(start + w * 0.42, mid - h * 0.171);
      ctx.stroke();
      ctx.fillStyle = "#ffb45c";
      ctx.fillRect(start - 3, mid, 6, 2);
    }
    for (let j = 1; j < 184; j++) {
      const x = ((hash(j * 4) + time * (0.0002 + hash(j) * 0.007)) % 1) * w;
      const y = hash(j * 2 + 43) * h * 0.82;
      ctx.fillStyle = j % 5 ? "#fff7d670" : "#ff913e";
      ctx.fillRect(x, y, 1 + hash(j) * 2, 1.45);
    }
    ctx.restore();
    // Keep the distant antennae below the silhouette as the bird climbs.
    const rise = view ? 0.42 * limit((28.2 - view.t) / 3.7) ** 1.25 : 0;
    const horizon =
      shot === 2 ? 0.33 : shot === 1 ? -0.057 : weight * 0.22 + rise;
    const horizonFade = view ? limit((view.t - 24.1) / 2.7) : 1;
    if (!horizonFade) return;
    const factor = Math.max(h / 875, w / 2040);
    for (let i = 0; i < 4; i++) {
      const size = factor * (0.56 + i * 0.31) * (narrow ? 0.81 : 1);
      const line = h * (0.784 + i * 0.071 + horizon + 0.018 * drift);
      const tile = layers[i],
        tw = tile.width * size,
        th = tile.height * size;
      const l =
        (time * (0.006 + i * i * 0.006) + shot * 70 + drift * 0.093) * h;
      const off = (((l + tw * 0.15 * i) % tw) + tw) % tw;
      if (line - th >= h) continue;
      ctx.globalAlpha = horizonFade * (i === 0 ? 0.61 : i === 1 ? 0.8 : 1);
      for (let left = off - tw; left < w; left += tw) {
        ctx.drawImage(tile, Math.round(left), line - th, Math.ceil(tw) + 1, th);
      }
      ctx.globalAlpha = horizonFade;
      ctx.fillStyle = (
        day
          ? ["#a8927b", "#777875", "#4e5656", "#212b30"]
          : ["#916f5e", "#5a5049", "#30373a", "#101a21"]
      )[i];
      if (line < h) ctx.fillRect(0, line - 1, w, h - line + 1);
    }
    ctx.globalAlpha = 1;
    if (scan > 0.01) {
      ctx.globalAlpha = scan;
      ctx.fillStyle = day ? "#ccd9d5" : "#07141f";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = day ? "#223c5033" : "#a4c1dd22";
      const step = w / (narrow ? 15 : 34);
      for (let x = 0; x < w; x += step) ctx.fillRect(x, 0, 1, h);
      for (let y = 0; y < h; y += step) ctx.fillRect(0, y, w, 1);
      ctx.strokeStyle = "#f16523";
      ctx.lineWidth = 2;
      ring(sx, sy, r);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  };
}
