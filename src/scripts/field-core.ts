import { clamp, type FieldPose } from "./field-geometry";

type Point = { x: number; y: number };
type Box = {
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  h: number;
  id: number;
  layer: number;
  finish: "metal" | "carbon" | "ceramic" | "ember";
};
export type CoreView = { heading: number; tilt: number; spread: number };
export const coreHome: CoreView = { heading: 39, tilt: 27, spread: 0 };
const radians = Math.PI / 180;

function noise(n: number) {
  const x = Math.sin(n * 47.321 + 1.672) * 18712.741;
  return x - Math.floor(x);
}

// Keep each row contiguous. The signs of the two camera axes then give an
// exact back-to-front order even for modules that span several grid cells.
const decks = [
  { z: -5.4, h: 1.94, rows: [2, 3, 2, 1, 2, 2] },
  { z: -3.36, h: 2.1, rows: [3, 2, 2, 3, 2] },
  { z: -0.99, h: 1.98, rows: [2, 1, 3, 2, 1, 1, 2] },
  { z: 1.26, h: 1.84, rows: [2, 1, 3, 2, 2, 2] },
  { z: 3.19, h: 2.21, rows: [3, 2, 1, 3, 2, 1] },
];

function finishFor(layer: number, tone: number): Box["finish"] {
  if (layer === 2) return tone < 0.78 ? "ember" : "carbon";
  if (tone < 0.052) return "ember";
  if (tone < (layer === 4 ? 0.23 : 0.38)) return "carbon";
  return tone < 0.69 ? "metal" : "ceramic";
}

function machine() {
  let key = 0;
  return decks.map(({ z, h, rows }, layer) => {
    let y = -6;
    return rows.map(depth => {
      const row: Box[] = [];
      for (let x = -6; x < 6;) {
        const id = ++key;
        const core = layer === 2;
        const width = Math.min(
          6 - x,
          1 + Math.floor(noise(id + 92) * (core ? 2.6 : 3.75))
        );
        const gap = core ? 0.16 : 0.085;
        const j = noise(id + 613);
        const offset = Math.max(0, j - 0.68) * 1.6;
        row.push({
          id,
          layer,
          finish: finishFor(layer, noise(id + 861)),
          x:
            x + width / 2 + (x === -6 ? -offset : x + width === 6 ? offset : 0),
          y:
            y + depth / 2 + (y === -6 ? -offset : y + depth === 6 ? offset : 0),
          z: z + h / 2,
          w: width - gap,
          d: depth - gap,
          h: h + (layer === 4 ? 0.24 * (j - 0.45) : 0),
        });
        x += width;
      }
      y += depth;
      return row;
    });
  });
}
const model = machine();

function camera(
  width: number,
  height: number,
  view: CoreView,
  pose: FieldPose
) {
  const { clock, x, y, pull, assembly, scroll } = pose;
  const open = view.spread + scroll * 0.55 + (1 - assembly) * 0.56;
  const yaw =
    (view.heading +
      6 * Math.sin(clock * 0.41) +
      (x - 0.5) * 17 * pull +
      (1 - assembly) * 13) *
    radians;
  const tilt =
    (view.tilt + 1.7 * Math.sin(clock * 0.6) + (y - 0.5) * 10 * pull) * radians;
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    p = Math.sin(tilt),
    q = Math.cos(tilt);
  const unit = Math.min(width / 25, height / (22.7 + 6.4 * open));
  const cx = width * 0.5;
  const cy =
    height * 0.483 + unit * (0.135 * Math.sin(clock * 1.24) + scroll * 0.8);
  const project = (x: number, y: number, z: number): Point => ({
    x: cx + unit * (c * x - s * y),
    y: cy + unit * ((s * x + c * y) * p - q * z),
  });
  return { project, c, s, p, q, unit, cx, cy, open, yaw, tilt };
}
type Camera = ReturnType<typeof camera>;
type Face = "top" | "left" | "right";
type Paint = (box: Box, face: Face, o: Point, u: Point, v: Point) => void;

// Give the painter three corners in material space. Reusing that basis for
// rivets, grooves and highlights keeps the engravings attached during orbit.
function solid(cam: Camera, b: Box, paint: Paint) {
  const { c, s, project } = cam;
  const { x, y, z, w, d, h } = b;
  const i = (Math.sign(s || 1) * w) / 2,
    j = (Math.sign(c || 1) * d) / 2;
  const a = project(x - i, y - j, z + h / 2),
    n = project(x + i, y + j, z + h / 2);
  const dx = project(x + i, y - j, z + h / 2),
    dy = project(x - i, y + j, z + h / 2);
  const left = dy.x < dx.x ? dy : dx,
    right = dy.x < dx.x ? dx : dy;
  const dyPixels = cam.q * h * cam.unit;
  paint(b, "left", left, n, { x: left.x, y: left.y + dyPixels });
  paint(b, "right", n, right, { x: n.x, y: n.y + dyPixels });
  // Keep the top UVs tied to +X and -Y, including across quadrant boundaries.
  if (s >= 0 && c >= 0) paint(b, "top", dy, n, a);
  else if (s < 0 && c >= 0) paint(b, "top", n, dy, dx);
  else if (s < 0) paint(b, "top", dx, a, n);
  else paint(b, "top", a, dx, dy);
}

function assembly(cam: Camera, clock: number, paint: Paint) {
  const { c, s, open } = cam;
  for (let level = 0; level < model.length; level++) {
    const rows = model[level];
    const dz = (level - 2) * (open * 1.84 + 0.065 * Math.sin(clock * 1.45));
    for (let i = 0; i < rows.length; i++) {
      const row = rows[c < 0 ? rows.length - 1 - i : i];
      for (let j = 0; j < row.length; j++) {
        const b = row[s < 0 ? row.length - 1 - j : j];
        const shift = open * (0.075 + noise(b.id + 531) * 0.07);
        const placed = {
          ...b,
          x: b.x * (1 + shift),
          y: b.y * (1 + shift),
          z: b.z + dz,
        };
        if (b.layer === 2 && b.finish === "carbon") {
          for (const offset of [-0.72, 0, 0.72])
            solid(cam, { ...placed, z: placed.z + offset, h: 0.45 }, paint);
        } else solid(cam, placed, paint);
      }
    }
  }
}

function alloy(level: number) {
  const n = Math.min(243, Math.max(12, Math.round(level)));
  return `rgb(${n},${n + Math.round(Math.min(4, n * 0.045))},${n + Math.round(Math.min(8, n * 0.085))})`;
}
const ember = {
  top: { lit: "#ffb35c", dark: "#ff6416", bright: true },
  left: { lit: "#ff6612", dark: "#fc4605", bright: false },
  right: { lit: "#ff4700", dark: "#c92a00", bright: false },
};
type Pigment = { lit: string; dark: string; bright: boolean };
const pigments: Record<Face, Map<number, Pigment>> = {
  top: new Map(),
  left: new Map(),
  right: new Map(),
};
function material(b: Box, face: Face): Pigment {
  if (b.finish === "ember") return ember[face];
  const cached = pigments[face].get(b.id);
  if (cached) return cached;
  const t = noise(b.id + 201);
  const shade =
    b.finish === "ceramic" ? 1 : b.finish === "carbon" ? 0.22 : 0.59;
  const front = face === "left";
  const luminance =
    (face === "top" ? 233 : front ? 164 : 88) * shade * (0.8 + 0.28 * t);
  const pigment = {
    lit: alloy(luminance + 12),
    dark: alloy(luminance * 0.67),
    bright: luminance > 125,
  };
  pigments[face].set(b.id, pigment);
  return pigment;
}

// A small vector edition for the first paint and script-free readers.
export function corePlate(width: number, height: number, pose: FieldPose) {
  const paths: { d: string; fill: string }[] = [];
  const f = (v: number) => v.toFixed(1);
  assembly(
    camera(width, height, coreHome, pose),
    pose.clock,
    (b, face, o, u, v) => {
      const color = material(b, face).lit;
      const path = `M${f(o.x)} ${f(o.y)}L${f(u.x)} ${f(u.y)}L${f(u.x + v.x - o.x)} ${f(u.y + v.y - o.y)}L${f(v.x)} ${f(v.y)}Z`;
      paths.push({ d: path, fill: color });
    }
  );
  return paths;
}

function painter(
  ctx: CanvasRenderingContext2D,
  cam: Camera,
  clock: number
): Paint {
  const { unit } = cam;
  const scale = ctx.getTransform().a;
  return (b, face, o, u, v) => {
    const dx = u.x - o.x,
      dy = u.y - o.y,
      ex = v.x - o.x,
      ey = v.y - o.y;
    const w = Math.hypot(dx, dy),
      h = Math.hypot(ex, ey);
    if (Math.abs(dx * ey - ex * dy) < 0.35) return;
    ctx.setTransform(
      (dx / w) * scale,
      (dy / w) * scale,
      (ex / h) * scale,
      (ey / h) * scale,
      o.x * scale,
      o.y * scale
    );
    const top = face === "top";
    const hot = b.finish === "ember";
    const shade = material(b, face);
    // Inside the assembled shell only a sliver of the underlying material
    // is visible through the seams. Detail it when the layers move apart.
    const inner =
      b.layer >= 0 &&
      b.layer < 4 &&
      Math.abs(b.x) + b.w / 2 < 5.8 &&
      Math.abs(b.y) + b.d / 2 < 5.8;
    if (inner && cam.open < 0.18) {
      ctx.fillStyle = shade.dark;
      ctx.fillRect(0, 0, w, h);
      return;
    }
    const light = ctx.createLinearGradient(
      0,
      top ? h : 0,
      top ? w * 0.64 : w * 0.18,
      top ? 0 : h
    );
    light.addColorStop(0, shade.lit);
    light.addColorStop(1, shade.dark);
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, w, h);
    // Narrow specular rims and a warm bounce off the two walls facing the core.
    if (!hot && (b.layer === 3 || b.layer === 1) && !top) {
      const reflect = ctx.createLinearGradient(
        0,
        b.layer === 3 ? h : 0,
        0,
        b.layer === 3 ? 0 : h
      );
      reflect.addColorStop(0, "#ff601aa6");
      reflect.addColorStop(0.2, "#ff51002e");
      reflect.addColorStop(1, "#f0390000");
      ctx.fillStyle = reflect;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.lineWidth = 0.85;
    ctx.strokeStyle = hot ? "#ffbe6dc2" : "#07090e88";
    ctx.strokeRect(0, 0, w, h);
    ctx.fillStyle = hot ? "#ffe6a9d6" : top ? "#ffffff8a" : "#e3f1ff5e";
    ctx.fillRect(0, 0, w, top ? 1.1 : 0.8);
    ctx.fillRect(0, 0, 0.76, h);
    ctx.fillStyle = hot ? "#ff941abf" : "#06080759";
    ctx.fillRect(0, h - 1, w, 1);
    ctx.fillRect(w - 1, 0, 1, h);
    if (Math.min(w, h) < 10) return;
    const code = b.id * 7 + (top ? 1 : face === "left" ? 2 : 3);
    const feature = noise(code + 12);
    const ink = shade.bright ? "#111419a6" : "#e7edfb99";
    const inset = Math.max(2, Math.min(h, w) * 0.085);
    if (hot) {
      const luma = (Math.sin(clock * 2.6 + b.id) + 1) * 0.18;
      ctx.fillStyle = `rgba(255,246,169,${0.28 + luma})`;
      ctx.fillRect(1, 1, w - 2, 1.45);
      if (feature > 0.63) {
        ctx.fillStyle = "#9d1c0080";
        for (let x = 3; x < w - 3; x += 3) ctx.fillRect(x, 3, 0.7, h - 6);
      }
      return;
    }
    if (feature < 0.2) {
      // Milled vents.
      for (let x = inset + 1; x < w - inset; x += Math.max(2.65, unit * 0.12)) {
        ctx.fillStyle = "#d6e0f14d";
        ctx.fillRect(x + 0.55, inset + 0.65, 1.55, h - 2 * inset);
        ctx.fillStyle = "#080a0edf";
        ctx.fillRect(x, inset, 1.4, h - 2 * inset);
      }
    } else if (feature < 0.33) {
      ctx.fillStyle = shade.bright ? "#171920ac" : "#0b0d10c7";
      for (let x = inset + 1; x < w - inset; x += 4)
        for (let y = inset + 1; y < h - inset; y += 4)
          ctx.fillRect(x, y, 1.5, 1.5);
    } else if (feature < 0.51) {
      // Recessed hatch, alignment marks and fasteners.
      ctx.strokeStyle = shade.bright ? "#1012165e" : "#bfc6d047";
      ctx.lineWidth = 0.7;
      ctx.strokeRect(inset, inset, w - inset * 2, h - inset * 2);
      ctx.fillStyle = ink;
      for (const x of [inset * 1.6, w - inset * 1.6])
        for (const y of [inset * 1.6, h - inset * 1.6])
          ctx.fillRect(x - 0.75, y - 0.75, 1.5, 1.5);
      if (w > 24 && feature > 0.41) {
        ctx.fillRect(w / 2 - 3, h / 2, 6, 0.85);
        ctx.fillRect(w / 2, h / 2 - 3, 0.85, 6);
      }
    } else if (w > 16 && feature > 0.72) {
      ctx.fillStyle = ink;
      if (feature > 0.88 && w >= 30 && h >= 18) {
        ctx.font = `bold ${Math.min(h * 0.35, w * 0.22, 12)}px monospace`;
        ctx.fillText(String(b.id).padStart(3, "0"), inset, h - inset - 1);
        ctx.fillRect(inset, inset, w * 0.32, 1);
      } else {
        for (let i = 0; i < 5; i++)
          ctx.fillRect(inset + i * 2.5, inset, i === 2 ? 1.5 : 0.9, h * 0.18);
        ctx.fillStyle = "#ff6018";
        ctx.fillRect(inset, h - inset - 2, Math.min(w * 0.6, 12), 2.1);
      }
    }
  };
}

function atmosphere(
  ctx: CanvasRenderingContext2D,
  cam: Camera,
  ink: string,
  clock: number
) {
  const { unit, cx, cy, project } = cam;
  ctx.save();
  ctx.lineWidth = 0.75;
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  const line = (a: Point, b: Point) => {
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  };
  // Long orthographic construction lines continue through the floating parts.
  for (let i = -12; i <= 12; i++) {
    ctx.globalAlpha = (i % 6 === 0 ? 0.23 : 0.08) * (1 - Math.abs(i) / 14);
    line(project(i, -18, 0), project(i, 18, 0));
    line(project(-18, i, 0), project(18, i, 0));
  }
  ctx.setLineDash([2, 4]);
  for (const x of [-6, 0, 6]) {
    for (const y of [-6, 0, 6]) {
      ctx.globalAlpha = x && y ? 0.5 : 0.23;
      line(project(x, y, -13), project(x, y, 13));
      for (const z of [-5.5, 5.5]) {
        const a = project(x, y, z);
        line(a, project(x, Math.sign(y) * 15, z));
        line(a, project(Math.sign(x) * 15, y, z));
      }
    }
  }
  ctx.setLineDash([]);
  for (let i = 0; i < 210; i++) {
    const k = noise(i + 20);
    const x = cx + (noise(i + 63) - 0.5) * unit * 27;
    const y =
      cy +
      ((noise(i + 481) - 0.5) * 19 + 0.46 * Math.cos(clock * 0.68 + k * 7)) *
        unit;
    const size = k > 0.84 ? 2.4 : 1.2;
    ctx.fillStyle = k > 0.8 ? "#ff6417" : ink;
    ctx.globalAlpha =
      (0.5 + 0.32 * Math.sin(clock * 1.45 + 4 * i)) *
      clamp(1.3 - Math.abs(y - cy) / (unit * 8.5));
    ctx.fillRect(x, y, size, size);
    if (i % 12 === 0) ctx.fillRect(x, y - size * 4, 0.7, size * 9);
  }
  for (const [x, y] of [
    [-10, -5.8],
    [9.2, 5.6],
    [-11.8, 3.3],
    [11.4, -2],
  ]) {
    const a = cx + x * unit,
      b = cy + y * unit;
    ctx.globalAlpha = 0.8;
    ctx.fillStyle = ink;
    ctx.fillRect(a - 4.5, b, 10, 1);
    ctx.fillRect(a, b - 4.5, 1, 10);
  }
  ctx.restore();
}

function halo(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  alpha: number
) {
  const light = ctx.createRadialGradient(x, y, 0, x, y, r);
  light.addColorStop(0, `rgba(255,104,10,${alpha})`);
  light.addColorStop(0.36, `rgba(255,70,0,${alpha * 0.42})`);
  light.addColorStop(1, "#ff370000");
  ctx.fillStyle = light;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// These satellite parts are tethered to the drawing plane, with their local
// axes following the same camera as the chassis.
const parts = [
  [-9.3, -3.3, 1.28],
  [-8.2, -4.25, 0.42],
  [-10.1, -1.2, 0.45],
  [-9.05, 2.45, 0.8],
  [-7.9, 3.42, 0.4],
  [-6.2, 5.2, 1.28],
  [-6.46, -6.7, 0.68],
  [-4.5, -7.3, 0.33],
  [4.8, -7, 0.72],
  [7.9, -4.5, 1.18],
  [9.2, -5.06, 0.58],
  [9.75, -3.3, 0.36],
  [9.6, -0.84, 0.8],
  [10.74, 0.64, 0.47],
  [9.3, 2.7, 1.34],
  [7.7, 3.5, 0.57],
  [6.34, 5.2, 0.36],
  [4.2, 6.9, 0.67],
] as const;
function fragments(
  ctx: CanvasRenderingContext2D,
  cam: Camera,
  clock: number,
  paint: Paint,
  ink: string
) {
  const { unit, cx, cy, open } = cam;
  parts.forEach(([x, y, side], i) => {
    const t = clock * (0.65 + noise(i) * 0.55) + i * 7.1;
    const px = cx + unit * (x * (1 + open * 0.11) + 0.13 * Math.sin(t));
    const py = cy + unit * (y * (1 + open * 0.16) + 0.23 * Math.cos(t));
    const finish =
      i % 5 === 0 || i === 8 ? "ember" : i % 3 === 0 ? "ceramic" : "metal";
    ctx.save();
    if (finish === "ember") halo(ctx, px, py, unit * side * 1.65, 0.28);
    if (side > 0.7) {
      ctx.globalAlpha = 0.6;
      ctx.strokeStyle = ink;
      ctx.setLineDash([1, 3]);
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px, py + (y < 0 ? 1 : -1) * unit * 3);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.setLineDash([]);
    }
    const local = {
      ...cam,
      project: (x: number, y: number, z: number) => {
        const p = cam.project(x, y, z);
        return { x: p.x - cx + px, y: p.y - cy + py };
      },
    };
    solid(
      local,
      {
        x: 0,
        y: 0,
        z: 0,
        w: side,
        d: side,
        h: side,
        id: 800 + i,
        layer: -1,
        finish,
      },
      i % 4 === 1
        ? (_, __, a, b, d) => {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.lineTo(b.x + d.x - a.x, b.y + d.y - a.y);
            ctx.lineTo(d.x, d.y);
            ctx.closePath();
            ctx.strokeStyle = ink;
            ctx.globalAlpha = 0.63;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        : paint
    );
    ctx.restore();
  });
}

export function drawCore(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  pose: FieldPose,
  view: CoreView,
  ink: string
) {
  const cam = camera(width, height, view, pose);
  const { unit, cx, cy, project, c, s } = cam;
  const clock = pose.clock;
  const paint = painter(ctx, cam, clock);
  ctx.save();
  ctx.setLineDash([]);
  ctx.textAlign = "left";
  atmosphere(ctx, cam, ink, clock);
  halo(ctx, cx, cy, unit * 11, 0.14);
  ctx.save();
  assembly(cam, clock, paint);
  ctx.restore();
  const nearX = Math.sign(s) * 6,
    nearY = Math.sign(c) * 6;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let i = 0; i <= 12; i++) {
    const px = i < 6 ? nearX * (i / 3 - 1) : nearX;
    const py = i < 6 ? nearY : nearY * (3 - i / 3);
    const xy = project(
      px * (1 + cam.open * 0.13),
      py * (1 + cam.open * 0.13),
      0
    );
    halo(ctx, xy.x, xy.y, unit * 2.2, 0.23 + 0.09 * Math.cos(i - clock * 1.85));
  }
  ctx.restore();
  fragments(ctx, cam, clock, paint, ink);
  ctx.restore();
  return `AZ ${String(Math.round(cam.yaw / radians + 360) % 360).padStart(3, "0")}°  /  EL ${Math.round(cam.tilt / radians)}°`;
}
