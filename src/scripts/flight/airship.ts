// Model coordinates run from the bow (-X) to the tail (+X), with Y up.
// Each face is a parallelogram. The still, CPU renderer and GPU share this mesh.
export type V = [number, number, number];
export type Face = {
  p: V;
  u: V;
  v: V;
  n: V;
  color: V;
  part: number;
  light: number;
  pivot?: V;
};
export const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V, b: V): V => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const scale = (p: V, t: number): V => [p[0] * t, p[1] * t, p[2] * t];
export const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const unit = (v: V) => scale(v, 1 / (Math.hypot(...v) || 1));
export const hash = (i: number) => {
  const n = Math.sin(i * 53.49 + 3.61) * 48377.4;
  return n - Math.floor(n);
};

const orange = 0xff5216,
  rust = 0xbc3010,
  bone = 0xfff4d9,
  pearl = 0xe7e2ce,
  grey = 0x848680;
const ink = 0x171e23,
  metal = 0x353f45,
  steel = 0x637075,
  windowBlue = 0x162e39;
const amber = 0xff7320,
  white = 0xffde94;
function rgb(c: number): V {
  return [(c >> 16) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255];
}

const marking = [
  "1111010001011110010",
  "1000001010010010110",
  "1111000100010010010",
  "0001001010010010010",
  "1111010001011110111",
];
function panel(x: number, y: number, z: number) {
  const sign = z > 0 ? 1 : -1;
  const label = marking[4 - y]?.[sign * x + 11];
  if (Math.abs(z) > 8 && label === "1") return ink;
  if (x < -36) return ink;
  if (x < -33) return steel;
  if (x < -26 || x === -24) return orange;
  if (x === -23 || x === -34 || x === 21 || x === 30) return metal;
  if ((x + 47) % 14 === 0 && (y > 5 || y < -1)) return grey;
  if (x > 30) return ink;
  if (x >= 20 && x < 27) return orange;
  if (y < -4 && x > -29) return y === -5 ? orange : x % 9 === 0 ? steel : metal;
  if (y === -3 && (x + 46) % 3 !== 0) return ink;
  if (x >= 12 && x < 18 && y > 0 && y < 5) return x % 2 ? metal : grey;
  if (y >= 10 && Math.abs(z) < 2) return metal;
  return hash(x * 43 + y * 7 + z * 3) > 0.84 ? pearl : bone;
}

// Offsets for the cutaway. Keep all struts and blades of a motor together.
export const offsets: V[] = [
  [0, 0, 0],
  [-8, 1, 0],
  [9, 1, 0],
  [0, -8, 0],
  [0, -5, 7],
  [0, -5, -7],
  [0, 6, 0],
];
export function makeAirship() {
  const faces: Face[] = [];
  let part = 0;
  function face(
    p: V,
    u: V,
    v: V,
    color: number,
    light = 0,
    tint = 1,
    pivot?: V
  ) {
    faces.push({
      p,
      u,
      v,
      n: unit(cross(u, v)),
      color: scale(rgb(color), tint),
      part,
      light,
      pivot,
    });
  }
  const axis: V[] = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ];
  function block(p: V, dims: V, c: number, light = 0, pivot?: V, basis = axis) {
    for (let i = 0; i < 3; i++)
      for (const s of [-1, 1]) {
        const j = (i + 1) % 3,
          k = (i + 2) % 3;
        face(
          add(p, scale(basis[i], dims[i] * s * 0.5)),
          scale(basis[j], dims[j] * s),
          scale(basis[k], dims[k]),
          c,
          light,
          1,
          pivot
        );
      }
  }
  function spar(a: V, b: V, size: number, c: number) {
    const delta = add(b, scale(a, -1)),
      dir = unit(delta);
    const side = unit(cross(dir, Math.abs(dir[2]) < 0.9 ? axis[2] : axis[0]));
    block(
      scale(add(a, b), 0.5),
      [Math.hypot(...delta), size, size],
      c,
      0,
      undefined,
      [dir, side, cross(dir, side)]
    );
  }

  // Build the gas envelope from a tapered solid. Emit only exposed voxel
  // faces and shade the recesses using their adjacent occupied cells.
  const key = (x: number, y: number, z: number) =>
    (x + 48) * 4096 + (y + 25) * 64 + z + 25;
  const hull = new Map<number, number>();
  for (let x = -38; x < 38; x++) {
    const a = (x + 0.5) / 38;
    const r = 12.3 * Math.sqrt(1 - a * a) * (1 - 0.2 * a);
    for (let y = -13; y <= 13; y++)
      for (let z = -13; z <= 13; z++)
        if ((y + 0.5) ** 2 + ((z + 0.5) * 1.04) ** 2 <= r * r)
          hull.set(key(x, y, z), panel(x, y, z));
  }
  for (const [index, color] of hull) {
    const x = Math.floor(index / 4096) - 48,
      y = Math.floor((index % 4096) / 64) - 25,
      z = (index % 64) - 25;
    const pos: V = [x + 0.5, y + 3.5, z + 0.5];
    part = x < -23 ? 1 : x >= 21 ? 2 : 0;
    for (let i = 0; i < 3; i++)
      for (const s of [-1, 1]) {
        const step = [4096, 64, 1][i] * s;
        if (hull.has(index + step)) continue;
        const j = (i + 1) % 3,
          k = (i + 2) % 3;
        let ao = 0.96 + hash(index) * 0.08;
        for (const n of [[4096, 64, 1][j], [4096, 64, 1][k]])
          if (hull.has(index + step + n) || hull.has(index + step - n))
            ao *= 0.84;
        // A rounded lighting normal over the flat face keeps the stepped silhouette.
        const p = add(pos, scale(axis[i], s * 0.5));
        face(p, scale(axis[j], s), axis[k], color, 0, ao);
        const f = faces[faces.length - 1];
        const envelope = unit([(p[0] + 7) * 0.115, p[1] - 3, p[2]]);
        f.n = unit(add(scale(f.n, 0.55), envelope));
      }
  }
  // Swept rudders, navigation beacons and the rear drive train.
  part = 2;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 16; i++) {
      const w = 13.5 - i * 0.34,
        x = 30 + i * 0.75;
      const c =
        i > 13
          ? orange
          : i === 13
            ? ink
            : i > 10
              ? bone
              : i === 9
                ? ink
                : orange;
      block([x, 3 + s * (i + 3), 0], [w, 1.05, 1.5 - i * 0.042], c);
      block([x, 3, s * (i + 3)], [w, 1.17, 1.06], c);
      block(
        [x + w / 2, 3 + s * (i + 3), 0],
        [1.2, 1.06, 1.62 - i * 0.04],
        metal
      );
      block([x + w / 2, 3, s * (i + 3)], [1.3, 1.23, 1.09], metal);
    }
    block([43, 3 + s * 18, 0], [1, 0.55, 1.15], amber, 1);
    block([43, 3, s * 18], [1, 0.95, 0.55], white, 1);
  }
  for (let i = 0; i < 9; i++) {
    const size = 5.3 - i * 0.32;
    block(
      [36 + i * 0.85, 3, 0],
      [0.92, size, size],
      i === 8 ? amber : i % 2 ? ink : steel,
      i === 8 ? 1 : 0
    );
  }
  part = 1;
  block([-38.2, 3, 0], [1.4, 3.5, 3.5], metal);
  block([-39.1, 3, 0], [0.52, 2.1, 2.1], orange);
  block([-41, 3, 0], [4, 0.32, 0.32], steel);
  block([-43.1, 3, 0], [0.5, 0.5, 0.5], white, 1);
  // A slung cabin, warm window lights, catwalks, suspended cargo.
  part = 3;
  block([-3, -7.7, 0], [39, 3.3, 6.8], ink);
  block([-4, -9.3, 0], [34, 1.7, 5.6], steel);
  block([-5, -10.6, 0], [30, 1.65, 5.4], metal);
  block([-6, -11.9, 0], [25, 1, 4.6], ink);
  block([-16, -10, 0], [10, 3.5, 6.3], orange);
  block([-21.35, -9.6, 0], [1.4, 2.4, 4.9], ink);
  block([-21.5, -9.6, 0], [1.3, 1.1, 4], windowBlue);
  block([-22.2, -9.6, 0], [0.15, 0.85, 3.9], white, 0.63);
  block([-21, -11.1, 0], [1.5, 0.6, 4.4], steel);
  for (let i = 0; i < 6; i++) {
    block(
      [-9 + i * 4, -11.85, 0],
      [3.7, 1 + hash(i) * 1.5, 4.9],
      i % 3 === 1 ? rust : metal
    );
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 32; i++) {
      const x = -20 + i * 0.99;
      const on = hash(i + 56) > 0.3;
      block(
        [x, -9.75, s * (x < -11 ? 3.19 : 2.88)],
        [0.74, 0.84, 0.24],
        on ? white : windowBlue,
        on ? 0.74 : 0
      );
      if (i % 4 === 1) block([x, -11.45, s * 2.86], [0.5, 0.2, 0.22], amber, 1);
    }
    for (const x of [-19, -7, 6, 14]) {
      spar(
        [x, -8.4, s * 3.35],
        [x - 1.85, -2.25, s * (x > 10 ? 8.2 : 11.45)],
        0.18,
        ink
      );
      spar([x + 0.4, -8.6, s * 3.3], [x + 3.65, -2.25, s * 10.25], 0.12, grey);
    }
    block([-4, -8.92, s * 3.48], [36, 0.28, 0.4], orange);
  }
  for (const x of [-15, -2, 6]) {
    block([x, -13.5, 0], [0.23, 4.8, 0.23], metal);
    block([x, -15.93, 0], [0.35, 0.35, 0.35], amber, 1);
  }
  part = 6;
  block([-6, 15.5, 0], [23, 0.76, 1.54], metal);
  for (const x of [-14, -9, 2]) {
    block([x, 16.72, 0], [0.24, x === -9 ? 5 : 3, 0.24], metal);
    block([x, x === -9 ? 19.25 : 18.27, 0], [0.39, 0.39, 0.39], amber, 1);
  }
  spar([-21, 14.3, 0], [-9, 19, 0], 0.09, metal);
  spar([-9, 19, 0], [10, 14.15, 0], 0.09, metal);

  for (const s of [-1, 1])
    for (const x of [-11, 14]) {
      part = s === 1 ? 4 : 5;
      const y = x < 0 ? -5.7 : -5.1,
        z = s * (x < 0 ? 12.6 : 11.5);
      spar([x - 2, -4.6, s * 4], [x - 2, y, z], 1, metal);
      spar([x + 1.5, -8, s * 2.8], [x + 1.5, y, z], 0.75, grey);
      for (let a = -4; a <= 4; a++) {
        const size = Math.abs(a) === 4 ? 2.7 : Math.abs(a) === 3 ? 3.7 : 4.2;
        block(
          [x + a, y, z],
          [1.02, size, size],
          a === -2 || a === 1 ? ink : a === 4 ? metal : orange
        );
        block(
          [x + a, y + size / 2, z],
          [0.88, 0.18, 1.4],
          a === 0 ? white : grey
        );
        if (Math.abs(a) < 3)
          block(
            [x + a, y, z + (s * size) / 2],
            [0.75, 1.6, 0.3],
            a === 0 ? bone : steel
          );
      }
      block([x + 4.75, y, z], [0.7, 2.3, 2.3], ink);
      block([x + 5.15, y, z], [0.22, 1.75, 1.75], amber, 1);
      block([x - 4.7, y, z], [1.18, 1.65, 1.65], steel);
      block([x - 5.8, y, z], [1.45, 1.18, 1.18], ink);
      block([x - 6.6, y, z], [0.32, 0.65, 0.65], amber, 0.9);
      const pivot: V = [x - 5.55, y, z];
      for (let blade = 0; blade < 4; blade++) {
        const a = (blade * Math.PI) / 2;
        const basis: V[] = [
          axis[0],
          [0, Math.cos(a), Math.sin(a)],
          [0, -Math.sin(a), Math.cos(a)],
        ];
        for (const [start, end, c] of [
          [0.5, 1.24, steel],
          [1.24, 4.4, ink],
          [4.4, 4.86, bone],
          [4.86, 5.28, orange],
        ]) {
          block(
            add(pivot, scale(basis[1], (start + end) / 2)),
            [0.34, end - start, 0.83],
            c,
            0,
            pivot,
            basis
          );
        }
      }
    }
  return faces;
}
