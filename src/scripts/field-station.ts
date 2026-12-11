import {
  clamp,
  ease,
  type FieldPose,
  type Layer,
  type Mark,
  type Stroke,
} from "./field-geometry";

type CloudPoint = {
  x: number;
  y: number;
  z: number;
  tone: number;
  jitter: number;
  normal: Direction;
};
type Direction = readonly [number, number, number];
type Point3 = [number, number, number];
const front: Direction = [0, 0, 1];
const rear: Direction = [0, 0, -1];
const up: Direction = [0, 1, 0];
const points: CloudPoint[] = [];
const TAU = Math.PI * 2;

function dust(x: number, y: number, z: number, tone = 1, normal = front) {
  const n = points.length;
  const jitter = ((Math.imul(n + 91, 1367130551) >>> 11) % 1009) / 1009;
  points.push({
    x: x + (jitter - 0.5) * 0.025,
    y: y + (0.5 - jitter) * 0.019,
    z,
    tone,
    jitter,
    normal,
  });
}

function lattice(
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z: number,
  size: number,
  tone: number,
  visible: (x: number, y: number) => boolean = () => true
) {
  const cols = Math.ceil((x1 - x0) / size),
    rows = Math.ceil((y1 - y0) / size);
  for (let row = 0; row <= rows; row++)
    for (let col = 0; col <= cols; col++) {
      const x = x0 + (col / cols) * (x1 - x0),
        y = y0 + (row / rows) * (y1 - y0);
      if (visible(x, y)) dust(x, y, z, tone);
    }
}

function edge(a: Point3, b: Point3, tone = 2, normal = front) {
  const n = Math.max(
    1,
    Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 0.075)
  );
  for (let i = 0; i <= n; i++)
    dust(
      a[0] + ((b[0] - a[0]) * i) / n,
      a[1] + ((b[1] - a[1]) * i) / n,
      a[2] + ((b[2] - a[2]) * i) / n,
      tone,
      normal
    );
}

function molding(
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z: number,
  depth = 0.2
) {
  for (const y of [y0, y0 + (y1 - y0) * 0.3, y1]) {
    edge([x0, y, z], [x1, y, z]);
    edge([x1, y, z], [x1, y, z - depth], 1);
  }
  lattice(x0, x1, y0, y1, z, 0.16, 1);
}

function arched(cx: number, r: number, foot: number, spring: number) {
  return (x: number, y: number) =>
    Math.abs(x - cx) < r &&
    y >= foot &&
    (y < spring || (x - cx) ** 2 + (y - spring) ** 2 < r * r);
}

const windowCenters = [-2.72, 0, 2.72];
const windows = windowCenters.map(x => arched(x, 0.83, 1.22, 3.84));
const doorCenters = [
  -5.96, -4.8, -3.63, -2.46, -1.24, 0, 1.24, 2.46, 3.63, 4.8, 5.96,
];
const isDoor = (x: number, y: number) =>
  doorCenters.some(d => Math.abs(x - d) < 0.37 && y < 0.84);

// Stepped podium and the recessed loggia. Empty arches remain empty in the foreground cloud.
lattice(-6.7, 6.7, 0, 1.02, 0.28, 0.16, 1, (x, y) => !isDoor(x, y));
lattice(
  -4.24,
  4.24,
  1.06,
  4.86,
  0.28,
  0.146,
  1,
  (x, y) => !windows.some(test => test(x, y))
);
for (const center of windowCenters) {
  for (const inset of [0, 0.08, 0.17]) {
    const radius = 0.83 + inset;
    for (let i = 0; i <= 32; i++) {
      const angle = (i * Math.PI) / 32;
      dust(
        center + radius * Math.cos(angle),
        3.84 + radius * Math.sin(angle),
        0.43 + inset,
        2
      );
    }
    for (const side of [-1, 1])
      edge(
        [center + side * radius, 1.22, 0.44],
        [center + side * radius, 3.84, 0.44]
      );
  }
  const window = arched(center, 0.82, 1.25, 3.83);
  lattice(center - 0.8, center + 0.8, 1.26, 4.63, -0.37, 0.18, 0, window);
  for (let k = -6; k <= 6; k++) {
    const x = center + k * 0.128;
    const top = 3.84 + Math.sqrt(0.81 ** 2 - (x - center) ** 2);
    edge([x, 1.24, -0.29], [x, top, -0.29], k % 3 === 0 ? 2 : 1);
  }
  for (const y of [1.55, 2.22, 2.89, 3.54, 3.84])
    edge([center - 0.81, y, -0.25], [center + 0.81, y, -0.25], 1);
}

for (const side of [-1, 1]) {
  const inner = side * 4.24,
    outer = side * 6.45;
  lattice(
    Math.min(inner, outer),
    Math.max(inner, outer),
    1.05,
    4.37,
    -0.21,
    0.145,
    1,
    (x, y) =>
      !(
        Math.abs(x - side * 5.32) < 0.47 &&
        [2.1, 3.42].some(c => Math.abs(y - c) < 0.32)
      )
  );
  molding(Math.min(inner, outer), Math.max(inner, outer), 3.03, 3.13, -0.12);
  molding(Math.min(inner, outer), Math.max(inner, outer), 4.28, 4.54, 0.04);
  for (const y of [2.1, 3.42]) {
    const x = side * 5.32;
    for (const offset of [-0.53, 0.53])
      edge([x + offset, y - 0.38, -0.08], [x + offset, y + 0.38, -0.08], 2);
    for (const offset of [-0.38, 0.38])
      edge([x - 0.53, y + offset, -0.08], [x + 0.53, y + offset, -0.08], 2);
  }
}

for (const x of [
  -4.03, -3.8, -1.69, -1.41, -1.22, 1.22, 1.41, 1.69, 3.8, 4.03,
]) {
  for (let k = 0; k <= 9; k++) {
    const t = (k * Math.PI) / 9;
    for (let j = 0; j <= 39; j++) {
      const y = 1.06 + j * 0.097;
      const radius = (0.155 - (0.034 * j) / 39) * (1 + 0.08 * Math.cos(k * 3));
      dust(
        x + Math.cos(t) * radius,
        y,
        0.55 + Math.sin(t) * radius,
        k % 3 === 0 ? 2 : 1
      );
    }
  }
  for (const y of [1.06, 1.19, 4.79, 4.88])
    edge([x - 0.2, y, 0.75], [x + 0.2, y, 0.75]);
}

for (const [left, right, y0, y1, z] of [
  [-6.9, 6.9, 0, 0.12, 0.54],
  [-6.72, 6.72, 0.94, 1.12, 0.63],
  [-4.48, 4.48, 4.87, 5.13, 0.62],
  [-4.24, 4.24, 5.22, 5.52, 0.43],
  [-4.53, 4.53, 5.51, 5.68, 0.57],
  [-1.82, 1.82, 5.67, 5.85, 0.69],
]) {
  molding(left, right, y0, y1, z);
}
for (let j = 0; j < 42; j++)
  edge([-4.15 + j * 0.2, 4.92, 0.65], [-4.15 + j * 0.2, 5.08, 0.69], 1);
for (let j = 0; j < 27; j++)
  for (let i = 0; i < 9; i++)
    dust(-4.08 + j * 0.314, 5.67, -0.24 - i * 0.25, 0);

function stone(
  cx: number,
  cy: number,
  cz: number,
  rx: number,
  ry: number,
  rz: number,
  tilt = 0
) {
  for (let row = 1; row < 14; row++) {
    const angle = (row * Math.PI) / 14;
    for (let i = 0; i < 30; i++) {
      const t = (i * TAU) / 30,
        x = rx * Math.sin(angle) * Math.cos(t),
        y = ry * Math.cos(angle);
      dust(
        cx + x * Math.cos(tilt) - y * Math.sin(tilt),
        cy + y * Math.cos(tilt) + x * Math.sin(tilt),
        cz + rz * Math.sin(angle) * Math.sin(t),
        1,
        [
          Math.sin(angle) * Math.cos(t),
          Math.cos(angle),
          Math.sin(angle) * Math.sin(t),
        ]
      );
    }
  }
}

// Carved figures are abstract masses, not a photogrammetry model.
// Wrap the plinth behind them so it still connects to the roof from the rear.
for (const [half, y, z0, z1] of [
  [1.88, 5.67, -0.35, 0.75],
  [1.68, 5.84, -0.25, 0.73],
]) {
  for (let x = -half; x <= half; x += 0.075) {
    for (let z = z0; z <= z1; z += 0.09) dust(x, y, z, 2, up);
    dust(x, y - 0.08, z0, 2, rear);
  }
  for (const side of [-1, 1])
    edge([side * half, y, z0], [side * half, y, z1], 2, [side, 0, 0]);
  edge([-half, y, z0], [half, y, z0], 2, rear);
}
stone(-1.26, 6.03, 0.55, 0.61, 0.27, 0.27, 0.34);
stone(-0.91, 6.29, 0.57, 0.28, 0.3, 0.25, -0.2);
stone(-0.91, 6.55, 0.62, 0.126, 0.148, 0.13);
stone(1.23, 6.02, 0.57, 0.64, 0.24, 0.29, -0.36);
stone(0.96, 6.26, 0.57, 0.25, 0.29, 0.25, 0.26);
stone(0.88, 6.51, 0.62, 0.135, 0.148, 0.13);
stone(0, 6.49, 0.52, 0.28, 0.54, 0.26, -0.13);
stone(0.09, 7.03, 0.52, 0.14, 0.18, 0.14);
edge([-0.12, 6.51, 0.57], [-0.44, 6.87, 0.62]);
edge([0.16, 6.51, 0.57], [0.43, 6.7, 0.62]);
for (let i = 0; i < 100; i++) {
  const a = (i * TAU) / 100;
  for (const r of [0.39, 0.44, 0.49])
    dust(Math.cos(a) * r, 6.0 + Math.sin(a) * r, 0.99, r === 0.39 ? 3 : 2);
}
for (let i = 0; i < 12; i++) {
  const a = (i * TAU) / 12;
  edge(
    [Math.cos(a) * 0.32, 6 + Math.sin(a) * 0.32, 1],
    [Math.cos(a) * 0.37, 6 + Math.sin(a) * 0.37, 1],
    3
  );
}
edge([0, 6, 1], [-0.19, 6.17, 1], 3);
edge([0, 6, 1], [0.02, 5.74, 1], 3);

// Extend the reference elevation into a stylized solid. The rear and roof
// are drawn for this scene, not claimed as measured geometry of the station.
type Surface = (u: number, v: number) => Point3;

function panel(
  u0: number,
  u1: number,
  y0: number,
  y1: number,
  surface: Surface,
  normal: Direction,
  tone = 1,
  keep = (_u: number, _y: number) => true,
  spacing = 0.185
) {
  const nx = Math.ceil((u1 - u0) / spacing),
    ny = Math.ceil((y1 - y0) / spacing);
  for (let i = 0; i <= nx; i++)
    for (let j = 0; j <= ny; j++) {
      const u = u0 + ((u1 - u0) * i) / nx,
        y = y0 + ((y1 - y0) * j) / ny;
      if (keep(u, y)) dust(...surface(u, y), tone, normal);
    }
}

function sideBay(
  center: number,
  surface: Surface,
  normal: Direction,
  base = 1.2,
  spring = 3.05,
  radius = 0.68
) {
  for (const r of [radius, radius + 0.13]) {
    for (let i = 0; i <= 24; i++) {
      const a = (i * Math.PI) / 24;
      dust(
        ...surface(center + r * Math.cos(a), spring + r * Math.sin(a)),
        2,
        normal
      );
    }
  }
  for (let i = -3; i <= 3; i++) {
    const offset = (radius * i) / 4;
    edge(
      surface(center + offset, base),
      surface(center + offset, spring + Math.sqrt(radius ** 2 - offset ** 2)),
      i % 2 === 0 ? 2 : 0,
      normal
    );
  }
  for (const y of [base, (base + spring) / 2, spring])
    edge(surface(center - radius, y), surface(center + radius, y), 2, normal);
}

const backZ = -10.45;
const wingZ = -8.66;
const rearWall: Surface = (x, y) => [x, y, backZ];
const rearBays = [-2.84, -1.42, 0, 1.42, 2.84];
const rearOpenings = rearBays.map(x => arched(x, 0.45, 1.32, 3.48));
panel(
  -4.23,
  4.23,
  0.07,
  5.56,
  rearWall,
  rear,
  1,
  (x, y) => !rearOpenings.some(opening => opening(x, y))
);
for (const x of rearBays)
  sideBay(x, (u, y) => [u, y, backZ - 0.06], rear, 1.32, 3.48, 0.45);
for (const x of [-4.22, -3.57, -2.13, -0.71, 0.71, 2.13, 3.57, 4.22]) {
  edge([x, 0.14, backZ - 0.1], [x, 5.53, backZ - 0.1], 2, rear);
  edge([x + 0.12, 1.04, backZ - 0.17], [x + 0.12, 5.48, backZ - 0.17], 1, rear);
}
for (const y of [0.08, 0.92, 1.03, 4.43, 4.61, 5.27, 5.46, 5.62])
  edge([-4.25, y, backZ - 0.13], [4.25, y, backZ - 0.13], 2, rear);

for (const side of [-1, 1]) {
  const outward: Direction = [side, 0, 0];
  const xOuter = side * 6.45;
  const flank: Surface = (z, y) => [xOuter, y, z];
  const nearFlank: Surface = (z, y) => [xOuter + side * 0.11, y, z];
  const sideCenters = [-1.42, -3.46, -5.68, -7.58];
  const sideOpenings = sideCenters.map(z => arched(z, 0.67, 1.16, 3.09));
  panel(
    wingZ,
    -0.2,
    0.04,
    4.46,
    flank,
    outward,
    1,
    (z, y) => !sideOpenings.some(opening => opening(z, y))
  );
  for (const z of sideCenters) sideBay(z, nearFlank, outward, 1.16, 3.09, 0.67);
  for (const z of [wingZ, -6.67, -4.58, -2.45, -0.21])
    for (const trim of [0, 0.14])
      edge(nearFlank(z + trim, 0.06), nearFlank(z + trim, 4.46), 2, outward);
  for (const y of [0.07, 0.96, 1.08, 4.16, 4.31, 4.46])
    edge(nearFlank(wingZ, y), nearFlank(-0.22, y), 2, outward);

  const x0 = Math.min(side * 4.21, xOuter),
    x1 = Math.max(side * 4.21, xOuter);
  panel(
    x0,
    x1,
    0.07,
    4.46,
    (x, y) => [x, y, wingZ],
    rear,
    1,
    (x, y) => !(Math.abs(x - side * 5.3) < 0.49 && y > 2.04 && y < 3.42)
  );
  for (const y of [0.07, 1.08, 3.99, 4.16, 4.46])
    edge([x0, y, wingZ - 0.08], [x1, y, wingZ - 0.08], 2, rear);
  for (const x of [side * 4.28, side * 5.26, xOuter])
    edge([x, 0.1, wingZ - 0.06], [x, 4.46, wingZ - 0.06], 2, rear);

  // Enclose the attic above each wing and the stepped return to the rear wall.
  const centerWall: Surface = (z, y) => [side * 4.24, y, z];
  panel(
    backZ,
    -0.08,
    4.48,
    5.61,
    centerWall,
    outward,
    1,
    (z, y) =>
      !(y > 4.72 && y < 5.11 && sideCenters.some(c => Math.abs(z - c) < 0.43))
  );
  panel(backZ, wingZ, 0.08, 4.48, centerWall, outward, 1);
  for (const y of [4.46, 4.61, 5.32, 5.61])
    edge(centerWall(backZ, y), centerWall(-0.08, y), 2, outward);
  for (let z = -0.26; z > wingZ; z -= 0.22)
    for (let x = x0 + 0.04; x < x1; x += 0.19) dust(x, 4.48, z, 0, up);
  for (const z of [-0.18, wingZ]) edge([x0, 4.52, z], [x1, 4.52, z], 2, up);
  edge([xOuter, 4.52, wingZ], [xOuter, 4.52, -0.18], 2, up);
}

function roofHeight(x: number, z: number) {
  const hip = clamp(Math.min(-0.23 - z, z - backZ) / 1.28);
  return 5.61 + hip * (0.69 - 0.16 * Math.abs(x));
}

for (let x = -4.18; x <= 4.21; x += 0.187) {
  for (let z = -0.25; z >= backZ; z -= 0.184)
    dust(x, roofHeight(x, z), z, 0, up);
}
for (const x of [-4.22, -2.16, 0, 2.16, 4.22]) {
  for (let z = -0.23; z > backZ; z -= 0.073)
    dust(x, roofHeight(x, z) + 0.025, z, 2, up);
}
for (const z of [-0.24, -1.55, -3.48, -6.46, -9.22, backZ]) {
  for (let x = -4.22; x <= 4.22; x += 0.1)
    dust(x, roofHeight(x, z) + 0.026, z, 2, up);
}

// Repeated roof monitors make the silhouette read from high and rear views.
for (const z of [-3.08, -4.85, -6.62, -8.39]) {
  for (const side of [-1, 1]) {
    const normal: Direction = [side * 0.36, 0.92, 0];
    for (let i = 0; i <= 11; i++)
      for (let j = 0; j <= 7; j++)
        dust(
          side * j * 0.14,
          6.7 - j * 0.045,
          z + i * 0.105,
          i % 11 === 0 || j === 7 ? 2 : 0,
          normal
        );
  }
  for (const x of [-0.98, 0.98]) {
    edge([x, 6.38, z], [x, 6.38, z + 1.15], 2, [Math.sign(x), 0, 0]);
    for (let k = 0; k < 9; k++)
      edge([x, 6.195, z + k * 0.142], [x, 6.38, z + k * 0.142], 0, [
        Math.sign(x),
        0,
        0,
      ]);
  }
}

export type StationView = { heading: number; tilt: number };
export const stationHomeView: StationView = { heading: -27, tilt: 13 };
export const wrapHeading = (heading: number) =>
  ((((heading + 180) % 360) + 360) % 360) - 180;
export const limitTilt = (tilt: number) => Math.max(-12, Math.min(63, tilt));
export const stationCompass = (heading: number) =>
  ["SOUTH", "EAST", "NORTH", "WEST"][Math.floor((heading + 405) / 90) % 4];

type Scan = { strokes: Stroke[]; pointCount: number };

export function stationScan(
  width: number,
  height: number,
  portrait: boolean,
  pose: FieldPose,
  age: number,
  view: StationView = stationHomeView
): Scan {
  const yaw = (view.heading * Math.PI) / 180;
  const pitch = (view.tilt * Math.PI) / 180;
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    ct = Math.cos(pitch),
    st = Math.sin(pitch);
  const sweep = clamp((pose.assembly - 0.17) / 0.79);
  const scanLevel = 7.6 * sweep;
  const drift = 0.22 + ((((age * 0.43) % 7.01) + 7.01) % 7.01);
  function camera(x: number, y: number, z: number): Mark {
    const reach = z + 4.55;
    const alt = y - 3.36;
    const along = x * s + reach * c;
    const depth = along * ct + alt * st;
    const perspective = 38 / (38 - depth);
    return {
      x: (x * c - reach * s) * perspective,
      y: (along * st - alt * ct) * perspective,
      z: depth,
    };
  }

  // Fit a few enclosing masses instead of making the camera change scale as
  // each row of the scan appears. This also keeps the roof on screen at high tilt.
  const masses = [
    { x: [-6.95, 6.95], y: [0, 4.6], z: [wingZ, 0.7] },
    { x: [-4.53, 4.53], y: [0, 6.76], z: [backZ - 0.16, 0.59] },
    { x: [-1.95, 1.95], y: [5.6, 7.23], z: [0.2, 1.06] },
  ];
  let minX = Infinity,
    maxX = -Infinity,
    minY = Infinity,
    maxY = -Infinity;
  for (const mass of masses)
    for (const x of mass.x)
      for (const y of mass.y)
        for (const z of mass.z) {
          const q = camera(x, y, z);
          minX = Math.min(minX, q.x);
          maxX = Math.max(maxX, q.x);
          minY = Math.min(minY, q.y);
          maxY = Math.max(maxY, q.y);
        }
  const unit = Math.min(
    (width * 0.86) / (maxX - minX),
    (height * 0.695) / (maxY - minY),
    width * (portrait ? 0.052 : 0.058)
  );
  const centerX = width * 0.498 - ((minX + maxX) / 2) * unit;
  const centerY =
    height * 0.465 - ((minY + maxY) / 2) * unit + pose.scroll * height * 0.09;
  function project(x: number, y: number, z: number): Mark {
    const q = camera(x, y, z);
    q.x = centerX + q.x * unit;
    q.y = centerY + q.y * unit;
    return q;
  }

  const groups: Record<
    string,
    { marks: Mark[]; layer: Layer; opacity: number; weight: number }
  > = {
    ghost: { marks: [], layer: "guide", opacity: 0.15, weight: 0.93 },
    far: { marks: [], layer: "guide", opacity: 0.24, weight: 0.96 },
    distant: { marks: [], layer: "guide", opacity: 0.32, weight: 0.95 },
    stone: { marks: [], layer: "ink", opacity: 0.64, weight: 1.22 },
    edge: { marks: [], layer: "ink", opacity: 0.92, weight: 1.48 },
    flare: { marks: [], layer: "signal", opacity: 0.93, weight: 1.78 },
  };
  for (const p of points) {
    if (p.tone < 2 && p.jitter < (portrait ? 0.29 : 0.15)) continue;
    const head = scanLevel + (p.jitter - 0.5) * 0.54;
    if (p.y > head + 0.34) continue;
    const facing =
      p.normal[0] * s * ct + p.normal[1] * st + p.normal[2] * c * ct;
    if (facing < -0.15 && p.jitter < 0.44 + Math.min(0.43, -facing * 0.5))
      continue;
    const lit =
      facing > -0.08 &&
      (p.tone === 3 ||
        (Math.abs(p.y - (sweep < 0.99 ? head : drift)) < 0.1 &&
          p.jitter > 0.26));
    const group =
      p.y > head
        ? groups.ghost
        : facing < -0.15
          ? groups.far
          : lit
            ? groups.flare
            : p.tone === 2
              ? groups.edge
              : p.tone === 1
                ? groups.stone
                : groups.distant;
    group.marks.push(project(p.x, p.y, p.z));
  }

  const alpha = 1 - pose.scroll * 0.49;
  const strokes: Stroke[] = Object.values(groups).map(g => ({
    ...g,
    opacity: g.opacity * alpha,
    dots: true,
  }));
  const checked = ease((pose.assembly - 0.2) / 0.5);
  for (let i = 0; i < 3; i++) {
    const x = 6.86 + i * 0.43;
    const near = 0.64 + i * 0.47,
      far = backZ - 0.12 - i * 0.41;
    strokes.push({
      marks: [
        project(-x, -0.12, near),
        project(x, -0.12, near),
        project(x, -0.12, far),
        project(-x, -0.12, far),
      ],
      layer: "guide",
      opacity: (0.53 - i * 0.094) * checked * alpha,
      weight: 0.68,
      dash: i === 2 ? [3, 4] : undefined,
      closed: true,
    });
  }
  for (let i = 0; i <= 28; i++) {
    const x = -6.85 + i * 0.49;
    const z = 0.8 - i * 0.38;
    strokes.push({
      marks: [
        project(x, -0.13, 1.58),
        project(x, -0.13, 1.58 + (i % 4 === 0 ? 0.35 : 0.15)),
      ],
      layer: "guide",
      opacity: 0.49 * checked * alpha,
      weight: 0.75,
    });
    strokes.push({
      marks: [
        project(7.73, -0.13, z),
        project(7.73 + (i % 4 === 0 ? 0.33 : 0.14), -0.13, z),
      ],
      layer: "guide",
      opacity: 0.46 * checked * alpha,
      weight: 0.75,
    });
  }
  if (sweep > 0.04) {
    const y = sweep < 0.99 ? scanLevel : drift;
    strokes.push({
      marks: [
        project(-6.92, y, 0.82),
        project(6.92, y, 0.82),
        project(6.92, y, backZ - 0.36),
        project(-6.92, y, backZ - 0.36),
      ],
      layer: "signal",
      opacity: (sweep < 0.99 ? 0.66 : 0.2) * alpha,
      weight: 0.85,
      dash: [3, 5],
      closed: true,
    });
  }
  return {
    strokes,
    pointCount: Object.values(groups).reduce(
      (count, g) => count + g.marks.length,
      0
    ),
  };
}
