import { hash, type V } from "./airship";
import type { Blocks } from "./blocks";
import { material as m } from "./atlas";
import { panel as p } from "./district";

const steel = 0xb6c7cc,
  iron = 0x172d3b,
  blue = 0x1673f1;

// Close to the lens the corner crowd needs a readable silhouette in
// profile, including a staggered walking pose and bent elbows.
function commuter(b: Blocks, x: number, z: number, i: number) {
  const h = 1.59 + 0.29 * hash(i + 56),
    dir = i % 3 === 0 ? -1 : 1;
  const coat = [0x9b4834, 0x224561, 0xefa848, 0x767d61, 0x37324a][i % 5];
  const skin = [0x8f563a, 0xe8b693, 0xc58759][i % 3];
  const at = (u: number, y: number, v: number): V => [
    x + dir * u,
    19.56 + h * y,
    z + v,
  ];
  b.plane(x - 0.25, 19.606, z - 0.3, 1.46, 1.45, iron, p.contact);
  const stride = 0.09 + 0.19 * hash(i + 54);
  for (const s of [-1, 1]) {
    const foot = at(s * stride, 0.04, 0.106 * s),
      knee = at(0.064 + s * stride * 0.44, 0.25, 0.1 * s);
    b.bar(foot, knee, 0.148, iron, true);
    b.bar(knee, at(0, 0.49, 0.097 * s), 0.19, iron, true);
    b.box(
      foot[0] + dir * 0.042,
      19.57,
      foot[2],
      0.27,
      0.084,
      0.129,
      i % 3 ? 0x212026 : steel
    );
    const elbow = at(-0.04 - s * stride * 0.3, 0.664, s * 0.242);
    const hand = at(0.056 - s * stride * 0.78, 0.533, s * 0.261);
    b.bar(at(0, 0.8, 0.19 * s), elbow, 0.157, coat, true);
    b.bar(elbow, hand, 0.135, coat, true);
    b.box(hand[0], hand[1] - 0.061, hand[2], 0.105, 0.136, 0.09, skin);
    if (s === -1 && i % 2)
      b.box(hand[0], hand[1] - 0.39, hand[2], 0.32, 0.33, 0.135, 0xbb9366);
  }
  b.box(x, 19.56 + h * 0.451, z, 0.291, h * 0.39, 0.405, coat);
  b.box(x, 19.56 + h * 0.81, z, 0.332, h * 0.065, 0.414, i % 2 ? iron : coat);
  b.box(x + 0.026 * dir, 19.56 + h * 0.854, z, 0.221, h * 0.134, 0.225, skin);
  b.box(
    x,
    19.56 + h * 0.953,
    z,
    0.258,
    h * 0.052,
    0.249,
    i % 3 ? 0x342821 : 0x763e24
  );
  b.box(
    x - 0.082 * dir,
    19.56 + h * 0.882,
    z,
    0.086,
    h * 0.08,
    0.237,
    0x352721
  );
  if (i % 3 === 1)
    b.box(x - 0.2 * dir, 19.56 + h * 0.563, z, 0.184, 0.451, 0.35, 0x55362b);
}

function wheel(b: Blocks, x: number, z: number) {
  const at = (i: number, r: number): V => [
    x,
    19.97 + r * Math.sin((i * Math.PI) / 10),
    z + r * Math.cos((i * Math.PI) / 10),
  ];
  for (let i = 0; i < 20; i++) {
    b.quad(
      at(i, 0.382),
      at(i + 1, 0.382),
      at(i + 1, 0.304),
      at(i, 0.304),
      iron
    );
    b.bar(at(i, 0.352), at(i + 1, 0.352), 0.085, iron, true);
    if (i % 2 === 0) b.bar(at(i, 0), at(i, 0.315), 0.018, steel);
    if (i < 10)
      b.quad(
        at(i, 0.408),
        at(i + 1, 0.408),
        at(i + 1, 0.32),
        at(i, 0.32),
        blue
      );
  }
}

// Bikes point into individual docks. The tyre faces, pedals, handlebars
// and forks are all visible during a low look back towards the corner.
export function bikeDock(b: Blocks) {
  for (const [i, x] of [27.16, 28.47, 30.77, 32.05, 34.92, 36.48].entries())
    commuter(b, x, 400.46 + hash(i + 5) * 2.11, 811 + i);
  const red = 0xb23216;
  b.box(25.24, 19.56, 403.45, 0.46, 0.2, 0.46, iron);
  b.box(25.24, 19.76, 403.45, 0.36, 0.66, 0.36, red, p.enamel);
  b.box(25.24, 20.42, 403.45, 0.47, 0.095, 0.47, iron);
  b.box(25.24, 20.515, 403.45, 0.32, 0.122, 0.32, red, p.enamel);
  b.bar([24.96, 20.19, 403.45], [25.52, 20.19, 403.45], 0.23, steel, true);
  b.box(32.04, 19.56, 405.9, 8.63, 0.082, 0.77, iron);
  for (let i = 0; i < 8; i++) {
    const x = 28.36 + i * 1.05;
    b.box(x, 19.64, 405.97, 0.36, 0.92, 0.49, iron);
    b.box(x, 20.53, 405.97, 0.39, 0.23, 0.51, blue);
    b.box(x, 20.76, 405.97, 0.31, 0.039, 0.35, steel);
    b.box(x, 20.64, 405.7, 0.18, 0.048, 0.03, 0x47db9e, p.lamp);
    if (i === 1 || i === 6) continue;
    const rear: V = [x, 19.97, 404.22],
      front: V = [x, 19.97, 405.37];
    const hub: V = [x, 19.93, 404.72],
      saddle: V = [x, 20.66, 404.48],
      stem: V = [x, 20.62, 405.16];
    wheel(b, x, rear[2]);
    wheel(b, x, front[2]);
    for (const [a, c] of [
      [rear, hub],
      [rear, saddle],
      [saddle, hub],
      [hub, stem],
      [stem, front],
    ] as [V, V][])
      b.bar(a, c, 0.105, blue, true);
    b.bar([x, 20.31, 404.59], stem, 0.094, blue, true);
    b.bar(stem, [x, 20.87, 405.16], 0.068, steel, true);
    b.box(x, 20.86, 405.16, 0.74, 0.069, 0.081, iron);
    b.box(x, 20.63, 404.45, 0.24, 0.109, 0.42, iron);
    b.box(x, 20.52, 405.48, 0.46, 0.25, 0.35, 0x34475a, 0, m.vents);
    b.box(x, 20.1, 404.58, 0.42, 0.17, 0.38, blue, p.enamel);
    b.bar(
      [x - 0.23, 19.97, 404.72],
      [x + 0.23, 19.97, 404.72],
      0.074,
      steel,
      true
    );
    b.plane(x - 0.2, 19.6, 404.66, 1.1, 2.9, 0x171d23, p.contact);
  }
  b.box(26.84, 19.56, 405.42, 0.75, 2.61, 1.02, iron);
  b.box(26.84, 21.97, 405.42, 0.8, 0.35, 1.08, blue, p.enamel, p.enamel);
  b.wall(26.45, 20.85, 405.86, 0, -0.88, 1.02, 0xffffff, m.poster);
  b.wall(26.45, 20.46, 405.73, 0, -0.62, 0.31, 0x244767, p.transom);
  b.box(26.84, 20.32, 405.42, 0.83, 0.081, 1.04, steel);
}

// Stainless street cart with a folded serving shelf and two-tone umbrella.
export function foodCart(b: Blocks, x: number, z: number) {
  b.plane(x - 0.52, 19.62, z - 0.64, 4.58, 4.6, 0x131d2a, p.contact);
  b.box(x, 19.91, z, 1.75, 1.04, 3.1, steel, p.bronze, p.bronze, true);
  b.box(x, 20.95, z, 1.98, 0.12, 3.37, 0xffefd8, p.whiteSteel, p.whiteSteel);
  for (const s of [-1, 1]) {
    b.box(x + s * 0.75, 19.56, z + 0.91, 0.24, 0.78, 0.73, iron);
    b.box(x + s * 0.75, 19.56, z - 1.22, 0.16, 0.54, 0.16, iron);
    b.box(x + s * 0.81, 21.06, z, 0.093, 1.08, 3.04, 0xe3ad65, p.transom);
    for (const d of [-1, 1])
      b.box(
        x + s * 0.86,
        21.03,
        z + 1.43 * d,
        0.08,
        1.21,
        0.09,
        steel,
        p.whiteSteel
      );
  }
  b.wall(x - 0.84, 21.08, z - 1.51, 1.68, 0, 0.98, 0xb47037, p.transom);
  b.wall(x - 0.9, 20.01, z + 1.43, 0, -2.86, 0.86, 0xffffff, m.deli);
  b.wall(x + 0.9, 20.01, z - 1.43, 0, 2.86, 0.86, 0xffffff, m.deli);
  // The display case faces the crossing. Warm lights beneath the canopy
  // illuminate both the food trays and the pavement around the cart.
  b.box(x, 21.98, z - 1.61, 2.09, 0.13, 0.12, 0xffc25d, p.lamp, p.lamp);
  for (const s of [-1, 1]) {
    b.box(x + s * 1.04, 21.99, z, 0.088, 0.128, 3.32, 0xffbb46, p.lamp, p.lamp);
    b.box(x + s * 0.43, 21.07, z - 1.57, 0.76, 0.1, 0.21, steel, p.whiteSteel);
    for (let j = -1; j <= 1; j++)
      b.box(
        x + s * 0.43 + j * 0.23,
        21.17,
        z - 1.56,
        0.18,
        0.19,
        0.15,
        s > 0 ? 0xffb13c : 0xc13d11,
        p.enamel
      );
  }
  b.box(x - 1.03, 20.82, z, 0.57, 0.091, 2.57, steel, p.whiteSteel, p.bronze);
  for (let i = 0; i < 4; i++)
    b.box(
      x - 1.11,
      20.91,
      z - 0.86 + i * 0.18,
      0.13,
      0.35,
      0.128,
      i % 2 ? 0xed371e : 0xffc819,
      p.enamel
    );
  b.box(x, 22.11, z, 2.21, 0.18, 3.41, steel, p.bronze, p.whiteSteel, true);
  b.bar([x, 22.23, z], [x, 23.68, z], 0.094, steel, true);
  const rim = (i: number): V => [
    x + 1.97 * Math.cos((i * Math.PI) / 6),
    22.93,
    z + 2.19 * Math.sin((i * Math.PI) / 6),
  ];
  const tip: V = [x, 23.72, z];
  for (let i = 0; i < 12; i++) {
    const a = rim(i),
      c = rim(i + 1),
      tone = i % 2 ? 0xffba12 : 0x0879d9;
    b.quad(a, c, tip, tip, tone, p.enamel);
    b.quad(a, c, [c[0], 22.64, c[2]], [a[0], 22.64, a[2]], tone, p.enamel);
    b.bar([x, 22.53, z], a, 0.041, steel);
  }
  for (const [i, [dx, dz]] of [
    [-1.97, 0.46],
    [-2.87, -0.21],
    [1.28, 0.23],
  ].entries())
    commuter(b, x + dx, z + dz, 683 + i);
}
