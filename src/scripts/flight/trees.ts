import { hash, type V } from "./airship";
import { type Blocks, tint } from "./blocks";
import { panel } from "./district";

export const oak = 0x56804a,
  lime = 0x8b9b42,
  maple = 0xe27728;
const bark = 0x725041;
const tau = 2 * Math.PI;

// Closed, uneven whorls. Share the ring vertices, including the seam,
// so wind can displace the whole silhouette without opening any cracks.
export function crown(
  b: Blocks,
  center: V,
  radius: number,
  height: number,
  paint: number,
  seed: number,
  sides = 6,
  detail = false
) {
  const [x, y, z] = center;
  const lobe = { center, radius, height, detail };
  const tip: V = [x + radius * 0.18, y + height, z];
  const root: V = [x, y - height * 0.91, z - radius * 0.17];
  const ring = (level: number, size: number, phase: number) => {
    const points: V[] = [];
    for (let i = 0; i < sides; i++) {
      const a = seed + ((i + phase) * tau) / sides;
      const r = radius * size * (0.79 + hash(seed * 31 + i * 9 + phase) * 0.39);
      points.push([
        x + Math.cos(a) * r,
        y + height * (level + 0.29 * (hash(seed * 2 + i + size) - 0.5)),
        z + Math.sin(a) * r,
      ]);
    }
    return points;
  };
  const crest = ring(0.84, 0.54, -0.17),
    upper = ring(0.34, 0.97, 0.24),
    lower = ring(-0.37, 0.96, 0);
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    for (const [a, c, d, e] of [
      [tip, tip, crest[j], crest[i]],
      [crest[i], crest[j], upper[j], upper[i]],
      [upper[i], upper[j], lower[j], lower[i]],
      [lower[i], lower[j], root, root],
    ])
      b.quad(a, c, d, e, paint, panel.leaves, 1, 1, 0, lobe);
  }
}

// Small, asymmetric leaf clusters sit proud of the upper and outer
// branches. Each has a closed underside for low passes and reflections.
function spray(
  b: Blocks,
  center: V,
  radius: number,
  paint: number,
  seed: number
) {
  const [x, y, z] = center;
  const height = radius * (0.61 + 0.38 * hash(seed));
  const lobe = { center, radius, height, detail: true };
  const tip: V = [x + radius * 0.21, y + height, z - radius * 0.15];
  const bottom: V = [x, y - height * 0.89, z];
  const ring: V[] = [];
  for (let j = 0; j < 6; j++) {
    const t = seed + (tau * j) / 6;
    const reach = radius * (0.72 + hash(seed * 61 + j) * 0.54);
    ring.push([
      x + reach * Math.cos(t),
      y + height * (hash(seed + j + 53) - 0.39) * 0.69,
      z + reach * Math.sin(t),
    ]);
  }
  for (let j = 0; j < 6; j++) {
    const u = ring[j],
      v = ring[(j + 1) % 6];
    b.quad(u, tip, v, bottom, paint, panel.leaves, 1, 1, 0, lobe);
  }
}

export function deciduous(
  b: Blocks,
  x: number,
  base: number,
  z: number,
  h: number,
  hue: number,
  seed: number,
  spread: number,
  near = true
) {
  const paint = tint(hue, 0.8 + 0.2 * hash(seed + 14));
  const angle = hash(seed + 12) * tau;
  const dx = Math.cos(angle) * h * 0.054,
    dz = Math.sin(angle) * h * 0.054;
  const branch: V = [x + dx, base + h * 0.33, z + dz];
  b.bar([x, base, z], branch, h * 0.061, bark, true);
  if (!near) {
    const width = spread * (0.76 + 0.128 * hash(seed + 20));
    crown(
      b,
      [x + dx, base + h * 0.62, z + dz],
      width * 1.09,
      h * 0.411,
      paint,
      seed,
      7
    );
    // Small sprays fill out the contour on the approach.
    for (let j = 0; j < 9; j++) {
      const a = angle + j * 2.4;
      const r = width * (0.29 + 0.72 * hash(j + seed * 5));
      const y = base + h * (0.95 - 0.29 * (r / width) ** 2);
      spray(
        b,
        [x + dx + r * Math.cos(a), y, z + dz + r * Math.sin(a)],
        width * (0.37 + 0.25 * hash(seed + j * 23)),
        tint(paint, 0.78 + 0.29 * hash(seed + j)),
        seed * 29 + j
      );
    }
    return;
  }
  // A narrow, high leader and staggered lateral forks leave openings
  // under the canopy, especially when seen from the water.
  b.bar(branch, [x + dx, base + h * 0.77, z + dz], h * 0.041, bark, true);
  const leader: V = [
    x + dx,
    base + h * (0.73 + 0.073 * hash(seed + 40)),
    z + dz,
  ];
  const width = spread * (0.52 + 0.21 * hash(seed + 20));
  crown(b, leader, width, h * 0.276, paint, seed, 11);
  for (let j = 0; j < 9; j++) {
    const a = angle + j * 2.4;
    const r = width * (0.34 + 0.5 * hash(j + seed * 5));
    const y = leader[1] + h * (0.272 - 0.149 * (r / width) ** 2);
    spray(
      b,
      [leader[0] + r * Math.cos(a), y, leader[2] + r * Math.sin(a)],
      width * (0.24 + 0.28 * hash(seed + j * 23)),
      tint(paint, 0.87 + 0.21 * hash(j + seed)),
      seed * 29 + j
    );
  }
  const count = 4 + Math.floor(hash(83 + seed) * 3);
  for (let k = 0; k < count; k++) {
    const key = seed * 13 + k * 7;
    const t = angle + k * 2.4;
    const r = spread * (0.47 + 0.32 * hash(key + 21));
    const u = Math.cos(t) * r,
      v = Math.sin(t) * r;
    const cy = base + h * (0.495 + 0.228 * hash(key + 4));
    const elbow: V = [x + dx + u * 0.57, cy - h * 0.123, z + dz + v * 0.57];
    const end: V = [x + dx + u, cy, z + dz + v];
    b.bar(branch, elbow, h * 0.032, bark, true);
    b.bar(elbow, end, h * 0.021, bark, true);
    const w = spread * (0.39 + 0.29 * hash(key + 15));
    const height = h * (0.16 + 0.113 * hash(key));
    crown(b, end, w, height, tint(paint, 0.83 + 0.17 * hash(key + 10)), key, 7);
    // Outlying sprays break up the broad contour seen against the lake.
    crown(
      b,
      [end[0] + u * 0.53, cy + h * 0.013, end[2] + v * 0.53],
      w * 0.59,
      h * 0.114,
      paint,
      key + 38,
      6,
      true
    );
    for (let j = 0; j < 4; j++) {
      const a = t + (j - 1.5) * 1.17;
      const r = w * (0.48 + 0.48 * hash(key + j + 114));
      const y = cy + height * (0.91 - 0.6 * (r / w) ** 2);
      spray(
        b,
        [end[0] + r * Math.cos(a), y, end[2] + r * Math.sin(a)],
        w * (0.26 + 0.27 * hash(key + j + 65)),
        tint(paint, 0.78 + 0.29 * hash(key + j + 133)),
        key * 17 + j
      );
    }
  }
}
