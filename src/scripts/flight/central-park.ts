import { hash, type V } from "./airship";
import { type Blocks, tint } from "./blocks";
import { deciduous, oak, lime, maple, crown } from "./trees";
import { panel as p } from "./district";
import { material as m } from "./atlas";
import { gapstow } from "./gapstow";
import { northSkyline, parkLandmark } from "./park-skyline";
import { parkBounds } from "./park-floor";
import { museumTreeHeight, metMuseum } from "./museum";

type XZ = [number, number];
const tau = Math.PI * 2;
const stone = 0xc3b388;
export const water = 19.57;

function plant(
  b: Blocks,
  x: number,
  z: number,
  h: number,
  kind: number,
  seed: number
) {
  h = museumTreeHeight(x, z, h);
  if (!h) return;
  const w = h * (0.32 + 0.175 * hash(seed));
  const near = z < 1135 && x > -60 && x < 215;
  b.plane(x - 1.6, 19.38, z + 0.8, w * 2.95, w * 2.27, 0x243e26, p.shadow);
  deciduous(b, x, 19.31, z, h, kind, seed, w, near);
}

function curve(
  b: Blocks,
  pts: XZ[],
  width: number,
  tone: number,
  level = 19.44
) {
  let prev: V[] = [];
  for (const [i, [x, z]] of pts.entries()) {
    const a = pts[Math.max(0, i - 1)],
      d = pts[Math.min(pts.length - 1, i + 1)];
    const u = d[0] - a[0],
      v = d[1] - a[1],
      k = (width * 0.5) / Math.hypot(u, v);
    const cur: V[] = [
      [x - v * k, level, z + u * k],
      [x + v * k, level, z - u * k],
    ];
    if (i) b.quad(prev[0], cur[0], cur[1], prev[1], tone, p.path);
    prev = cur;
  }
}

function meadow(b: Blocks, x: number, z: number, w: number, d: number) {
  const pts: XZ[] = [];
  for (let i = 0; i <= 56; i++) {
    const a = (tau * i) / 56;
    const px = x + w * Math.sin(a),
      pz = z + d * Math.cos(a);
    if (i) {
      const [ax, az] = pts[i - 1];
      b.quad(
        [ax, 19.37, az],
        [px, 19.37, pz],
        [x, 19.37, z],
        [x, 19.37, z],
        0x91ae51,
        p.lawn
      );
    }
    pts.push([px, pz]);
  }
  curve(b, pts, 3.1, stone, 19.48);
  // Picnic blankets and small groups give the open lawn a human scale.
  for (let i = 0; i < w * 0.72; i++) {
    const radius = 0.86 * Math.sqrt(hash(i + 69));
    const cx = x + w * radius * Math.cos(i * 2.4),
      cz = z + d * radius * Math.sin(i * 2.4);
    const hue = [0xf9cb72, 0xb84b38, 0x6ba3b5, 0xfdebc3][i % 4];
    if (i % 2 === 0) b.plane(cx, 19.39, cz, 2.34, 1.48, hue);
    for (const sign of [-1, 1]) {
      const px = cx + sign * 0.78,
        pz = cz - sign * hash(i + 42);
      const h = i % 2 === 0 ? 0.71 : 1.4;
      b.plane(px - 0.7, 19.4, pz, 1.62, 0.37, 0x3b5627);
      b.box(px, 19.4, pz, 0.49, h, 0.41, sign < 0 ? hue : 0x2b4758);
      b.box(px, 19.4 + h, pz, 0.28, 0.3, 0.28, 0x71463b);
    }
  }
}

// Tilted slabs step into the pond. The wet lower course sits below the
// reflection plane, with the broad, warmer faces exposed above it.
function shoreRock(
  b: Blocks,
  x: number,
  z: number,
  w: number,
  h: number,
  color: number,
  seed: number
) {
  const at = (i: number, top: boolean): V => {
    const angle = ((i % 7) * Math.PI * 2) / 7 + seed;
    const r = w * (0.47 + 0.2 * hash(seed + (i % 7)));
    const u = Math.cos(angle) * r,
      v = Math.sin(angle) * r;
    return top
      ? [
          x + u * 0.69,
          19.31 +
            h * (0.75 + 0.18 * Math.cos(angle) + 0.09 * hash((i % 7) + seed)),
          z + v * 0.6,
        ]
      : [x + u, 19.19, z + v];
  };
  const peak: V = [x, 19.3 + h, z];
  for (let i = 0; i < 7; i++) {
    const a = at(i, true),
      c = at(i + 1, true);
    b.quad(
      a,
      c,
      at(i + 1, false),
      at(i, false),
      tint(color, 0.41 + 0.31 * hash(i + seed))
    );
    b.quad(a, c, peak, peak, tint(color, 0.82 + 0.18 * hash(i + seed)));
  }
}

function ponds(b: Blocks) {
  let seed = 9478;
  const rand = () => hash(++seed);
  // Irregular shorelines. The first lake narrows to the crossing below
  // the turn, the larger lake sits beyond the open field.
  for (const [cx, cz, r, d] of [
    [28, 1030, 61, 80],
    [79, 1368, 139, 88],
    [116, 1580, 162, 73],
  ]) {
    const near = r === 61;
    const edge = (t: number, s: number): V => {
      const z = cz - d * Math.cos(t * Math.PI);
      const k = near ? 1 - 0.635 * Math.exp(-(((z - 991) / 18) ** 2)) : 1;
      return [
        cx +
          s *
            r *
            Math.sin(t * Math.PI) *
            k *
            (0.9 + 0.08 * Math.sin(t * 28 + s) + 0.067 * Math.sin(t * 47 + s)),
        water,
        z,
      ];
    };
    for (let i = 0; i < 96; i++) {
      const a = edge(i / 96, -1),
        c = edge(i / 96, 1),
        d = edge((i + 1) / 96, 1),
        e = edge((i + 1) / 96, -1);
      b.quad(a, c, d, e, 0x387b85, p.pond);
      for (const [x, , z] of [a, c]) {
        const side = Math.sign(x - cx);
        if (near && Math.abs(z - 991) < 3) continue;
        const w = 1.25 + rand() * 3.6,
          h = 0.48 + rand() * 1.8;
        const color = rand() < 0.6 ? 0x827970 : 0xb4a589;
        if (near) {
          shoreRock(b, x, z, w, h, color, seed);
          if (i % 3 === 1) {
            const bank = x + side * (w * 0.37 + 1.1);
            crown(
              b,
              [bank, 19.81, z],
              1.46,
              0.96,
              i % 2 ? oak : lime,
              seed + 41
            );
            for (let k = 0; k < 9; k++) {
              const a = x + side * (hash(seed + k) * 1.6 - 0.36);
              const d = z + 0.55 + hash(seed + 3 * k) * 1.57;
              b.bar(
                [a, 19.29, d],
                [a + 0.31 * Math.sin(k), 20 + hash(seed + k) * 1.37, d + 0.18],
                0.12,
                k % 2 ? 0x9a993b : 0xbeb25e
              );
            }
          }
        } else b.box(x, 19.21, z, w, h, w * 0.84, color, 0, m.granite);
        if (i % 2 === 0)
          plant(
            b,
            x + side * (4 + rand() * 4),
            z,
            6.2 + rand() * 9,
            rand() > 0.84 ? maple : rand() > 0.42 ? oak : lime,
            seed
          );
      }
    }
    if (!near)
      for (let i = 0; i < 12; i++) {
        const x = cx + (rand() - 0.5) * r * 1.18,
          z = cz + (rand() - 0.5) * d;
        b.box(x, water, z, 1.83, 0.69, 5.53, white);
        b.quad(
          [x, 28, z],
          [x + 2, 20, z + 1],
          [x - 1.2, 20, z - 2],
          [x - 1.2, 20, z - 2],
          white
        );
      }
  }
  gapstow(b);
}
const white = 0xffecd5;

function perimeter(b: Blocks) {
  // A continuous line of narrow lots along both long avenues. The second
  // row rises above the first one with a staggered cornice line.
  b.box(105, 1, 1305, 987, 18.2, 794, 0x343e44, 0, m.roof);
  for (const side of [-1, 1]) {
    const curb = 108 + side * 235;
    b.plane(curb, 19.2, 1320, 21, 796, 0x3e494e);
    b.plane(curb, 19.26, 1320, 0.26, 796, 0xf7b440);
    for (let i = 0; i < 42; i++) {
      const z = 947 + 18 * i;
      for (const offset of [-5, 5]) {
        b.plane(curb + offset, 19.32, z, 0.22, 7, white);
        if (i % 4 < 2)
          b.box(
            curb + offset + 2,
            19.35,
            z + hash(58 + i) * 5,
            2.2,
            1.72,
            4.83,
            i % 2 ? 0xffb536 : white
          );
      }
    }
    for (let k = 0; k < 2; k++)
      for (let i = 0; i < 19; i++) {
        const seed = 1000 + i * 13 + side + 120 * k;
        const x = curb + side * (36 + k * 53),
          z = 949 + i * 42;
        if (k === 0 && parkLandmark(b, side, i, x, z)) continue;
        const h = 23 + 28 * k + Math.pow(hash(seed), 2) * 105;
        const skin = [
          m.limestone,
          m.brick,
          m.deco,
          m.mirror,
          m.brownstone,
          m.steel,
        ][Math.floor(hash(seed + 61) * 6)];
        const w = 31 + hash(seed + 3) * 8;
        b.box(x, 19, z, 42, h, w, white, skin, m.roof);
        b.box(x, h + 18, z, 44, 1.8, w + 1, 0x997d62);
        b.box(x, h + 19, z, 31, h * 0.14, w * 0.6, white, skin, m.roof);
        for (const s of [-1, 1]) {
          const a = z + s * w * 0.39;
          b.box(x - side * 18, 19, a, 8, h + 5, w * 0.17, 0xdabfa1, m.deco);
          if (i % 4 === 0) b.box(x - side * 18, 24 + h, a, 6, 7, 6, 0x4d796e);
        }
        if (i % 3 === 2)
          b.bar([x, h + 21, z], [x, 1.27 * h + 43, z], 0.5, 0x3d4555);
      }
  }
  northSkyline(b);
  b.plane(95, 19.25, 925, 501, 17, 0x253842);
  for (let i = 0; i < 54; i++)
    b.plane(-117 + i * 9, 19.33, 925, 4.5, 0.22, white);
}

export function centralPark(b: Blocks) {
  perimeter(b);
  const { x, z, width, depth } = parkBounds;
  b.plane(x, 19.31, z, width, depth, 0xeffcdc, p.grass, 13, 22);
  meadow(b, 119, 1186, 82, 71);
  meadow(b, 276, 1109, 28, 49);
  for (let i = 0; i < 6; i++) {
    const points: XZ[] = [];
    for (let j = 0; j <= 104; j++) {
      const z = 940 + j * 7;
      const x =
        -94 +
        79 * i +
        Math.sin(i * 2.1 + j * 0.23) * (i === 0 || i === 5 ? 11 : 23);
      points.push([x, z]);
      if (j % 2 === 0 && (i === 0 || i === 5))
        plant(b, x + 7, z, 9 + hash(32 + i + j) * 5, oak, j + i);
    }
    curve(b, points, i === 0 || i === 5 ? 5 : 3.18, stone);
  }
  for (let i = 0; i < 6; i++) {
    const pts: XZ[] = [];
    for (let j = 0; j < 64; j++)
      pts.push([
        -116 + 7 * j,
        973 + i * 111 + Math.sin(j * 0.167 + i * 3) * 21,
      ]);
    curve(b, pts, 2.54, 0xd7b17c, 19.46);
  }
  // Near, middle and distant groves, with clearings for the water and lawns.
  let seed = 5342;
  const rand = () => hash(++seed);
  for (let i = 0; i < 2940; i++) {
    const x = -112 + rand() * 438,
      z = 940 + rand() * (i < 1340 ? 316 : 716);
    if (
      [
        [28, 1030, 62, 82],
        [119, 1186, 85, 73],
        [276, 1109, 30, 50],
        [79, 1368, 140, 91],
        [116, 1580, 168, 77],
      ].some(([a, c, w, h]) => ((x - a) / w) ** 2 + ((z - c) / h) ** 2 < 1.04)
    )
      continue;
    const h = 8 + rand() * 12;
    const hue = Math.sin(x * 0.091) + Math.sin(z * 0.126) + rand() * 2;
    plant(b, x, z, h, hue > 2.61 ? maple : hue > 1.12 ? lime : oak, seed);
  }
  ponds(b);
  metMuseum(b);
  for (let i = 0; i < 48; i++)
    plant(
      b,
      -112 + i * 9.23,
      939.8,
      9 + hash(56 + i) * 4,
      i % 6 ? oak : lime,
      i
    );
}
