import type { Blocks } from "./blocks";
import { panel as p } from "./district";
import { sign } from "./retail";
import { material as m } from "./atlas";

// Order runs along the block from south to north. Keep some local shops
// and unlit service bays, especially either side of the viaduct columns.
const rows: Record<number, number[][]> = {
  308: [
    [m.books, sign.hm, sign.cvs, 0, sign.dunkin],
    [sign.zara, sign.shack, m.pizza, sign.target, 0],
  ],
  372: [
    [sign.starbucks, m.books, sign.muji, sign.target, sign.zara],
    [m.deli, 0, sign.uniqlo, sign.shack, sign.mcdonalds],
  ],
  490: [[], [sign.cvs, m.books, sign.dunkin, sign.hm, 0]],
  549: [
    [sign.mcdonalds, sign.muji, m.deli, 0, m.books],
    [sign.uniqlo, sign.starbucks, m.pizza, sign.target, sign.zara],
  ],
};
export function shopAt(z: number, side: number, i: number) {
  return rows[z][side > 0 ? 1 : 0][i + 2];
}

const blades: Record<number, number> = {
  [sign.uniqlo]: sign.uniqloBox,
  [sign.shack]: sign.burger,
  [sign.mcdonalds]: sign.arches,
  [sign.target]: sign.bullseye,
};
const iron = 0x23313a;
export function canopy(
  b: Blocks,
  face: number,
  s: number,
  z: number,
  kind: number
) {
  const trim =
    kind === sign.starbucks
      ? 0x006241
      : kind === sign.uniqlo || kind === sign.target
        ? 0xd21821
        : kind === sign.muji
          ? 0x790821
          : kind === sign.shack
            ? 0x83bc54
            : kind === sign.mcdonalds
              ? 0xf6b609
              : iron;
  const edge = face - s * 1.22;
  b.box(face - s * 0.64, 23.04, z, 1.06, 2.1, 8.81, iron, 0, 0, true);
  b.box(face - s * 0.97, 22.69, z, 2.02, 0.19, 8.91, trim, 0, 0, true);
  b.wall(
    edge - 0.78 * s,
    22.7,
    z + s * 4.12,
    0,
    -s * 8.24,
    0.073,
    0xffdb99,
    p.lamp
  );
  for (const j of [-1, 1])
    b.box(face - 0.25 * s, 19.56, z + 4.31 * j, 0.54, 3.16, 0.21, trim);
  const tile = blades[kind];
  if (!tile) return;
  const x = face - s * 2.09,
    a = z + 1.83;
  const size = 2.66;
  for (const y of [25.32, 27.22])
    b.box(face - s * 0.97, y, a, 2.98, 0.16, 0.2, iron);
  b.box(x, 24.92, a, size + 0.16, size + 0.16, 0.44, iron, 0, 0, true);
  b.wall(x - size / 2, 25, a - 0.23, size, 0, size, 0xffffff, tile);
  b.wall(x + size / 2, 25, a + 0.23, -size, 0, size, 0xffffff, tile);
}

// The display sits between the back of each bay and its mullions.
export function windowDisplay(
  b: Blocks,
  face: number,
  s: number,
  z: number,
  kind: number,
  k: number
) {
  const x = face - s * 0.135;
  if (kind === sign.uniqlo || kind === sign.zara || kind === sign.hm) {
    const color = [0xddd7cb, 0xbc3724, 0x1b2c45, 0xd8ae6e][
      k < 0 ? k + 2 : k + 1
    ];
    b.box(x, 20.02, z, 0.047, 0.21, 1.28, 0xf0dfca);
    for (const d of [-1, 1]) {
      b.box(x, 20.23, z + d * 0.105, 0.048, 0.74, 0.16, 0x262633);
      b.bar([x, 21.52, z + 0.23 * d], [x, 21.04, z + 0.39 * d], 0.135, color);
    }
    b.box(x, 20.94, z, 0.085, 0.67, 0.49, color);
    b.box(x, 21.61, z, 0.071, 0.27, 0.22, 0xfad3a4);
    return;
  }
  const goods = kind === sign.target || kind === sign.muji || kind === sign.cvs;
  const colors = goods
    ? [0xd9c2a2, 0xa14a38, 0xf9e4cd, 0xb5a06d]
    : [0xe08a2a, 0xdab376, 0xf1cd8e, 0x91543d];
  for (let i = 0; i < (goods ? 3 : 1); i++) {
    const y = 20.38 + i * 0.48;
    b.box(x, y, z, 0.06, 0.07, 1.35, 0xb59060);
    for (let j = 0; j < 4; j++)
      b.box(
        x,
        y + 0.07,
        z - 0.49 + j * 0.32,
        0.044,
        0.16 + 0.08 * ((j + i) % 3),
        0.22,
        colors[(j + i) % 4]
      );
  }
  if (!goods) {
    b.wall(x, 21.41, z - 0.59, 0, 1.18, 0.53, iron);
    for (let i = 0; i < 3; i++)
      b.wall(
        x - 0.02 * s,
        21.48 + i * 0.17,
        z - 0.48,
        0,
        0.65 + 0.11 * i,
        0.045,
        0xffc775,
        p.lamp
      );
  }
}
