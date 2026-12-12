import { type V, add, scale, cross, dot, unit, hash } from "./airship";
import { ease, eyeStart, departure, exterior } from "./cuts";
import { makeEye } from "./iris";

type Surface = { points: V[]; light: string; z: number };
const ink = 0x192735,
  blue = 0x354857,
  slate = 0x556571,
  white = 0xffedd1;
const { sin, cos, PI } = Math;
const shade = (color: number, l: number) => {
  const tint = (v: number, w: number) =>
    Math.min(255, Math.round(v * l + w * (1 - l)));
  return (
    "rgb(" +
    tint(color >> 16, 11) +
    "," +
    tint((color >> 8) & 255, 22) +
    "," +
    tint(color & 255, 39) +
    ")"
  );
};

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
export function falcon(reflection: HTMLCanvasElement) {
  const eye = makeEye(reflection);
  return (
    ctx: CanvasRenderingContext2D,
    t: number,
    full: boolean,
    compact: boolean
  ) => {
    if (t < eyeStart || t > departure + 1.91) return;
    const { width: w, height: h } = ctx.canvas;
    const phone = compact || w / h < 1.03;
    const q = t - eyeStart;
    const side = ease((q - 1.75) / 2.32);
    const dive = ease((t - departure + 0.3) / 1.91);
    const beat = (t - 23.2) * 6.48 + dive * 5.2;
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
    const project = (v: V): V => {
      const p: V = [v[0], v[1], v[2] - 0.185];
      const depth = dot(p, eyeDir);
      const mag = (size * 5) / (5 - depth);
      return [x0 + dot(p, axisX) * mag, y0 - dot(p, axisY) * mag, depth];
    };
    ctx.save();
    if (t < exterior + 0.55) {
      ctx.globalAlpha = 1 - ease((t - exterior) / 0.55);
      ctx.fillStyle = "#243241";
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
    }
    const surfaces: Surface[] = [];
    function face(c: number, ...p: V[]) {
      const pts = p.map(project);
      if (
        pts.every(v => v[0] < 0) ||
        pts.every(v => v[0] > w) ||
        pts.every(v => v[1] < 0) ||
        pts.every(v => v[1] > h)
      )
        return;
      const n = unit(
        cross(add(p[1], scale(p[0], -1)), add(p[2], scale(p[0], -1)))
      );
      const lighting = dot(n, eyeDir) < 0 ? -1 : 1;
      const k =
        0.64 + 0.5 * Math.max(0, lighting * dot(n, [-0.58, 0.77, 0.25]));
      surfaces.push({
        points: pts,
        z: pts.reduce((a, v) => a + v[2], 0) / pts.length,
        light: shade(c, k),
      });
    }
    const flush = () => {
      surfaces.sort((a, b) => a.z - b.z);
      for (const s of surfaces) {
        ctx.beginPath();
        for (const p of s.points) ctx.lineTo(p[0], p[1]);
        ctx.closePath();
        ctx.fillStyle = s.light;
        ctx.strokeStyle = s.light;
        ctx.lineWidth = 0.76;
        ctx.fill();
        ctx.stroke();
      }
      surfaces.length = 0;
    };
    // Loft elliptical sections along the spine and bill.
    const loft = (
      rings: number[][],
      pigment: (row: number, y: number) => number,
      steps = 20
    ) => {
      const point = (i: number, j: number): V => {
        const [x, y, ry, rz] = rings[i];
        const a = (j / steps) * 2 * PI;
        return [x, y + ry * sin(a), rz * cos(a)];
      };
      for (let i = 1; i < rings.length; i++)
        for (let j = 0; j < steps; j++) {
          const a = point(i - 1, j),
            b = point(i, j),
            c = point(i, j + 1),
            d = point(i - 1, j + 1);
          face(pigment(i, (a[1] + b[1] + c[1] + d[1]) / 4), a, b, c, d);
        }
    };
    // Each feather has a raised shaft and two independently shaded vanes.
    const feather = (a: V, b: V, width: V, c: number, d: number) => {
      const bend = add(scale(a, 0.31), scale(b, 0.69));
      const middle = add(bend, [0, 0.016, 0]);
      const l = add(bend, width),
        r = add(bend, scale(width, -1));
      face(c, a, l, middle);
      face(c, middle, l, b);
      face(d, a, middle, r);
      face(d, r, middle, b);
    };
    const wing = (sign: number) => {
      const down = (0.78 + 0.22 * dive) * sin(beat);
      const lag = sin(beat - 0.73);
      const fold = 0.19 + 0.43 * dive;
      const root: V = [0.35, -0.018, sign * 0.157];
      const elbow: V = [
        0.62 + fold * 0.11,
        0.38 * down,
        sign * (0.58 - 0.09 * down ** 2),
      ];
      const wrist: V = [
        0.34 + fold * 0.55,
        0.68 * down + 0.165 * lag,
        sign * (1 - 0.26 * down ** 2 - 0.32 * fold),
      ];
      const rear: V = [0.958, -0.049, sign * 0.19];
      face(blue, root, elbow, rear);
      face(ink, wrist, elbow, rear);
      let previous = rear;
      for (let i = 0; i <= 10; i++) {
        const u = i / 10;
        const quill = add(scale(elbow, 1 - u), scale(wrist, u));
        const tip: V = [
          1.07 + 0.1 * sin(u * PI) + fold * 0.22,
          quill[1] - 0.083 + lag * 0.098,
          quill[2] + sign * 0.068,
        ];
        face(ink, elbow, previous, tip, quill);
        previous = tip;
        feather(
          quill,
          tip,
          [0, (down + lag * 0.25) * 0.068, 0.069 * sign],
          i % 2 ? blue : slate,
          ink
        );
      }
      for (let i = 0; i < 11; i++) {
        const u = i / 10;
        const extension = 0.63 * Math.sin(u * 1.52 + 0.135);
        const tip: V = [
          1.27 - 0.64 * u + fold * 0.27,
          wrist[1] + (0.62 * lag - 0.22) * extension,
          wrist[2] + sign * extension * (1 - fold * 0.7 - 0.18 * lag * lag),
        ];
        // Overlap the inner vanes, leaving only the primary tips separated.
        face(
          ink,
          wrist,
          add(scale(previous, 0.86), scale(wrist, 0.14)),
          add(scale(tip, 0.86), scale(wrist, 0.14))
        );
        previous = tip;
        feather(
          wrist,
          tip,
          [0.079, (0.62 * lag - 0.22) * 0.057, 0.057 * sign],
          i % 3 === 1 ? blue : ink,
          0x101b29
        );
      }
      face(slate, root, elbow, wrist);
      for (let i = 0; i < 14; i++) {
        const u = i / 14;
        const origin = add(scale(root, 1 - u), scale(wrist, u));
        feather(
          origin,
          add(origin, [0.39 + 0.09 * sin(u * PI), -0.021, sign * 0.113]),
          [0, 0.02, sign * 0.057],
          i % 2 ? slate : blue,
          blue
        );
      }
    };
    if (q > 1.55) {
      wing(-1);
      flush();
      for (let i = -5; i <= 5; i++) {
        const u = i / 5;
        feather(
          [0.86, -0.094, 0.084 * u],
          [
            1.698 - 0.108 * Math.abs(u),
            -0.16 + 0.06 * sin(beat - 0.65),
            u * (0.191 + 0.064 * cos(beat)),
          ],
          [0, 0, 0.054],
          blue,
          ink
        );
      }
      loft(
        [
          [0.015, -0.096, 0.097, 0.107],
          [0.253, -0.125, 0.23, 0.213],
          [0.48, -0.127, 0.263, 0.239],
          [0.73, -0.143, 0.206, 0.195],
          [0.98, -0.138, 0.116, 0.136],
          [1.3, -0.153, 0.055, 0.058],
        ],
        (_, y) => (y < -0.147 ? white : y < -0.097 ? slate : blue)
      );
      flush();
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 10; i++) {
          const x = 0.24 + i * 0.053 + j * 0.027,
            y = -0.174 - j * 0.043;
          const z =
            0.232 *
            Math.sqrt(
              Math.max(
                0.03,
                1 - ((x - 0.44) / 0.54) ** 2 - ((y + 0.134) / 0.26) ** 2
              )
            );
          face(
            blue,
            [x, y, z],
            [x + 0.045, y - 0.013, z],
            [x + 0.061, y - 0.056, z - 0.012]
          );
        }
      flush();
    }
    // White malar patch and a dark hood above the pale throat.
    loft(
      [
        [-0.155, -0.032, 0.022, 0.028],
        [-0.134, -0.018, 0.094, 0.112],
        [-0.076, -0.008, 0.157, 0.158],
        [0.016, -0.014, 0.195, 0.186],
        [0.113, -0.031, 0.205, 0.188],
        [0.218, -0.05, 0.188, 0.161],
        [0.302, -0.081, 0.154, 0.116],
        [0.35, -0.11, 0.102, 0.092],
      ],
      (i, y) => (y < -0.068 && i > 2 ? white : y > 0.073 ? blue : ink),
      28
    );
    flush();
    face(
      ink,
      [-0.075, -0.032, 0.142],
      [0.035, -0.036, 0.19],
      [0.095, -0.205, 0.13],
      [0.012, -0.157, 0.153]
    );
    face(
      blue,
      [0.035, -0.03, 0.19],
      [0.158, 0.016, 0.18],
      [0.245, -0.12, 0.14],
      [0.114, -0.066, 0.169]
    );
    // The golden cere narrows into a sharply downturned, dark bill.
    loft(
      [
        [-0.283, -0.129, 0.003, 0.003],
        [-0.236, -0.114, 0.027, 0.034],
        [-0.129, -0.098, 0.041, 0.081],
        [-0.076, -0.069, 0.037, 0.084],
      ],
      i => (i < 2 ? ink : 0xc18022),
      14
    );
    loft(
      [
        [-0.306, -0.164, 0.003, 0.003],
        [-0.311, -0.11, 0.051, 0.025],
        [-0.285, -0.065, 0.047, 0.043],
        [-0.245, -0.047, 0.038, 0.064],
        [-0.17, -0.036, 0.055, 0.087],
        [-0.096, -0.05, 0.044, 0.113],
      ],
      i => (i < 3 ? ink : i === 3 ? slate : 0xffae23),
      16
    );
    flush();
    face(
      ink,
      [-0.212, -0.052, 0.079],
      [-0.19, -0.029, 0.092],
      [-0.169, -0.038, 0.096],
      [-0.189, -0.054, 0.093]
    );
    face(
      0x111b27,
      [-0.3, -0.1, 0.04],
      [-0.17, -0.085, 0.094],
      [-0.073, -0.068, 0.153],
      [-0.18, -0.098, 0.092]
    );
    flush();
    // Short directional feather barbs surrounding the orbit.
    if (q < 3.6) {
      ctx.save();
      ctx.globalAlpha = (1 - ease((q - 2.74) / 0.86)) * 0.59;
      for (let i = 0; i < 680; i++) {
        const a = hash(i + 72) * PI * 2,
          r = 0.063 + hash(i + 417) * 0.112;
        const x = cos(a) * r,
          y = sin(a) * r;
        if (x < -0.106 || y < -0.114 || y > 0.14) continue;
        const z = 0.188 - 1.73 * ((x - 0.013) ** 2 + y * y);
        const p = project([x, y, z]),
          e = project([
            x + 0.009 + 0.014 * cos(a),
            y + 0.011 * sin(a),
            z - 0.002,
          ]);
        ctx.beginPath();
        ctx.moveTo(p[0], p[1]);
        ctx.lineTo(e[0], e[1]);
        ctx.lineWidth = Math.max(0.44, size * 0.00066);
        ctx.strokeStyle = i % 3 ? "#101721" : "#b9b59f";
        ctx.stroke();
      }
      ctx.restore();
    }
    eye(ctx, x0, y0, eyeRadius * size, t, roll);
    face(
      0x9b6d36,
      [-0.106, 0.071, 0.142],
      [0.068, 0.074, 0.182],
      [-0.077, 0.033, 0.178]
    );
    face(
      blue,
      [-0.132, 0.091, 0.109],
      [0.043, 0.124, 0.148],
      [0.15, 0.063, 0.175],
      [-0.107, 0.054, 0.165]
    );
    flush();
    if (q > 2.1) {
      wing(1);
      flush();
    }
    ctx.restore();
  };
}
