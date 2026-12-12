import { add, cross, hash, scale, unit, type V } from "./airship";

export const falconLayout = { point: 3, normal: 3, vane: 4 };
export const stride = 10;
export const part = {
  body: 0,
  bill: 1,
  jaw: 2,
  tail: 3,
  arm: 4,
  primary: 5,
  secondary: 6,
  covert: 7,
};

type Section = [x: number, y: number, height: number, width: number];
type Sample = (u: number, v: number) => V;
const { sin, cos, PI } = Math;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const diff = (b: V, a: V) => add(b, scale(a, -1));

// The eye is at (0, 0, .185). Keep the nape, throat and breast on one
// skin, so that all three turn with the head throughout the pullback.
const trunk: Section[] = [
  [-0.165, -0.044, 0.008, 0.012],
  [-0.151, -0.033, 0.085, 0.083],
  [-0.101, -0.012, 0.147, 0.146],
  [-0.034, -0.009, 0.183, 0.176],
  [0.021, -0.009, 0.195, 0.188],
  [0.111, -0.019, 0.204, 0.192],
  [0.21, -0.052, 0.21, 0.18],
  [0.302, -0.083, 0.237, 0.205],
  [0.458, -0.099, 0.272, 0.243],
  [0.635, -0.111, 0.253, 0.23],
  [0.83, -0.123, 0.199, 0.194],
  [1.03, -0.14, 0.116, 0.14],
  [1.213, -0.147, 0.068, 0.089],
  [1.31, -0.15, 0.008, 0.018],
];
const upperBill: Section[] = [
  [-0.307, -0.175, 0.001, 0.002],
  [-0.312, -0.145, 0.015, 0.012],
  [-0.304, -0.111, 0.028, 0.025],
  [-0.284, -0.078, 0.037, 0.041],
  [-0.25, -0.056, 0.042, 0.061],
  [-0.206, -0.046, 0.041, 0.075],
  [-0.163, -0.042, 0.052, 0.092],
  [-0.108, -0.05, 0.047, 0.12],
];
const jaw: Section[] = [
  [-0.285, -0.125, 0.001, 0.002],
  [-0.24, -0.111, 0.019, 0.03],
  [-0.185, -0.103, 0.024, 0.054],
  [-0.143, -0.091, 0.029, 0.079],
  [-0.103, -0.071, 0.041, 0.11],
];

export function falconMesh() {
  const vertices: number[] = [],
    elements: number[] = [];
  function patch(
    rows: number,
    columns: number,
    kind: number,
    at: Sample,
    tone = 1
  ) {
    const start = vertices.length / stride;
    const delta = 0.0001;
    for (let i = 0; i <= rows; i++)
      for (let j = 0; j <= columns; j++) {
        const u = i / rows,
          v = j / columns;
        const p = at(u, v);
        const du = diff(
          at(Math.min(1, u + delta), v),
          at(Math.max(0, u - delta), v)
        );
        const dv = diff(at(u, v + delta), at(u, v - delta));
        const n = unit(cross(du, dv));
        const wrap = kind <= part.jaw;
        vertices.push(
          ...p,
          ...n,
          wrap ? p[0] : u,
          wrap ? Math.abs(1 - 2 * v) : v,
          kind,
          tone
        );
        if (!i || !j) continue;
        const k = start + i * (columns + 1) + j;
        elements.push(
          k - columns - 2,
          k - 1,
          k,
          k - columns - 2,
          k,
          k - columns - 1
        );
      }
  }

  function loft(profile: Section[], kind: number, steps: number) {
    const spans = profile.length - 1;
    patch(spans * 5, steps, kind, (u, v) => {
      const i = Math.min(spans - 1, Math.floor(u * spans));
      const t = u * spans - i;
      const interpolate = (k: number) => {
        const a = profile[i][k],
          b = profile[i + 1][k];
        const m = (b - profile[Math.max(0, i - 1)][k]) * 0.5;
        const n = (profile[Math.min(spans, i + 2)][k] - a) * 0.5;
        return (
          mix(a, b, t * t * (3 - 2 * t)) + t * (1 - t) * (m * (1 - t) - n * t)
        );
      };
      const a = (v * 2 - 0.5) * PI;
      return [
        interpolate(0),
        interpolate(1) + interpolate(2) * sin(a),
        interpolate(3) * cos(a),
      ];
    });
  }
  loft(trunk, part.body, 80);
  loft(upperBill, part.bill, 40);
  loft(jaw, part.jaw, 32);

  // Shallow, cambered vanes. A broader inner web overlaps its neighbour,
  // leaving the ends of the long primaries free to separate on the upstroke.
  const feather = (a: V, b: V, width: number, kind: number, seed: number) => {
    const dir = unit(diff(b, a));
    const nx = dir[2],
      nz = -dir[0];
    const bend = (hash(seed + 120) - 0.5) * width * 0.52;
    patch(
      12,
      6,
      kind,
      (t, v) => {
        // More samples at the rounded tip than at the buried quill.
        const u = 1 - (1 - t) ** 1.57;
        const span = 2 * v - 1;
        const curve = 0.16 + 0.84 * sin(Math.min(1, u * 1.42) * PI * 0.63);
        const tip = Math.sqrt(
          Math.max(0.001, 1 - u ** (kind === part.primary ? 6 : 14))
        );
        const lateral =
          width * curve * span * tip * (1 + 0.12 * span) + bend * sin(PI * u);
        return [
          mix(a[0], b[0], u) + nx * lateral,
          mix(a[1], b[1], u) +
            sin(PI * u) * width * (0.26 - 0.18 * span * span),
          mix(a[2], b[2], u) + nz * lateral,
        ];
      },
      0.87 + hash(seed) * 0.19
    );
  };
  const tailStart = vertices.length;
  for (let i = -5; i <= 5; i++) {
    const s = i / 5;
    feather(
      [0.93, -0.122, 0.089 * s],
      [1.693 - 0.044 * s * s, -0.167 - 0.042 * s * s, 0.224 * s],
      0.062,
      part.tail,
      i + 19
    );
  }
  const wingStart = vertices.length;
  for (const sign of [-1, 1]) {
    // Roll the leading edge under the first row of coverts.
    const shoulder = (u: number, v: number, underside = false): V => {
      const x = 0.239 + 0.166 * sin(u * PI) + 0.195 * u;
      const chord = 0.612 - 0.226 * u;
      const thickness =
        Math.sqrt(Math.max(0, v * (1 - v))) * (0.167 - 0.109 * u);
      return [
        x + v * chord,
        0.013 -
          0.082 * u +
          0.053 * sin(PI * v) * (1 - 0.62 * u) +
          (underside ? -thickness : thickness),
        sign * (0.096 + 0.894 * u),
      ];
    };
    patch(28, 32, part.arm, (u, t) =>
      shoulder(u, 0.5 - 0.5 * cos(2 * PI * t), sin(2 * PI * t) < 0)
    );
    for (let i = 0; i < 13; i++) {
      const u = i / 13;
      feather(
        shoulder(u, 0.42),
        [
          1.05 + 0.132 * sin(u * PI) + 0.116 * u,
          -0.087 - 0.077 * u,
          sign * (0.181 + 0.91 * u),
        ],
        0.092,
        part.secondary,
        71 + i
      );
    }
    for (let i = 0; i < 10; i++) {
      const u = i / 9;
      feather(
        shoulder(1 - u * 0.083, 0.95 - u * 0.84),
        [
          1.24 - 0.644 * u,
          -0.162 - 0.19 * u,
          sign * (1.03 + 0.656 * sin(u * 1.57)),
        ],
        0.098 - 0.018 * u,
        part.primary,
        i + 120
      );
    }
    for (let row = 0; row < 3; row++) {
      const count = 13 + row * 3;
      for (let i = 0; i < count; i++) {
        const u = (i + 0.35 * row) / count;
        const v = 0.36 - 0.18 * row + 0.021 * hash(36 * i + row);
        const start = shoulder(u, v),
          end = shoulder(u, v + 0.73 - row * 0.105);
        start[1] -= 0.018;
        end[0] += 0.089 + 0.055 * sin(u * PI) + 0.049 * hash(i + 48 * row);
        end[1] += 0.029 + 0.012 * row;
        end[2] += sign * (0.049 + 0.084 * u);
        feather(start, end, 0.088 - 0.009 * row, part.covert, 43 * row + i);
      }
    }
    // The underside is exposed on every upstroke.
    for (let i = 0; i < 19; i++) {
      const u = (i + 0.33) / 19;
      const a = shoulder(u, 0.012),
        tip = shoulder(u, 0.76 + 0.17 * hash(i + 71), true);
      a[1] -= 0.013;
      tip[1] -= 0.045;
      tip[2] += sign * 0.06;
      feather(a, tip, 0.061, part.covert, 181 + i);
    }
  }
  return {
    vertices: new Float32Array(vertices),
    indices: new Uint16Array(elements),
    tailStart,
    wingStart,
  };
}
export type FalconMesh = ReturnType<typeof falconMesh>;

// Bend points and rotate their normals in the same frame. Skin the inner
// wing about the shoulder, then let the wrist follow a fraction of a beat
// later. Both halves share the same hinge, even at full flexion.
export function flap(
  mesh: FalconMesh,
  data: Float32Array,
  beat: number,
  dive: number
) {
  const { vertices, tailStart, wingStart } = mesh;
  const a = (0.75 + 0.26 * dive) * sin(beat);
  const b = 0.83 * sin(beat - 0.73) - 0.09;
  const c = cos(a),
    s = sin(a),
    d = cos(b),
    e = sin(b);
  const wag = 0.077 * sin(beat - 0.65),
    fan = 1 + 0.24 * cos(beat);
  for (let k = tailStart; k < wingStart; k += stride) {
    data[k + 1] = vertices[k + 1] + wag * (vertices[k] - 0.91);
    data[k + 2] = vertices[k + 2] * fan;
  }
  for (let k = wingStart; k < vertices.length; k += stride) {
    const y = vertices[k + 1],
      z = vertices[k + 2],
      sign = Math.sign(z);
    const span = Math.abs(z) - 0.136;
    const fore = Math.min(span, 0.79),
      hand = span - fore;
    const f = Math.min(1, hand / 0.17);
    const cy = mix(c, d, f),
      sy = mix(s, e, f);
    data[k] = vertices[k] + (0.058 + 0.36 * dive) * span * span;
    data[k + 1] = y * cy + fore * s + hand * e;
    data[k + 2] = sign * (0.136 + fore * c + hand * d - y * sy);
    const ny = vertices[k + 4],
      nz = vertices[k + 5];
    data[k + 4] = ny * cy + sign * nz * sy;
    data[k + 5] = nz * cy - sign * ny * sy;
  }
}
