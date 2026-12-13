import { hash } from "./airship";
import { type Blocks, tint } from "./blocks";
import { material as m } from "./atlas";
import { panel as p } from "./district";

import { crown, oak, lime } from "./trees";

// The flight turns to the south over the Pond. The bridge is a vaulted
// passage, including the soffit, masonry arch voussoirs, path and parapets.
export function gapstow(b: Blocks) {
  const x = 28,
    z = 991,
    stone = 0xe2c7a2;
  const crest = (u: number) => 28.05 - 5.8 * (u / 32) ** 2;
  for (let i = 0; i < 48; i++) {
    const u = 32 * (i / 24 - 1),
      v = 32 * ((i + 1) / 24 - 1);
    const vault = (k: number) =>
      19.1 + 6.25 * Math.sqrt(Math.max(0, 1 - (k / 13.8) ** 2));
    const a = crest(u),
      c = crest(v),
      lo = vault(u),
      hi = vault(v);
    const start = x + u,
      end = x + v;
    b.quad(
      [start, a, z - 3],
      [end, c, z - 3],
      [end, c, z + 3],
      [start, a, z + 3],
      0xb79c76
    );
    b.quad(
      [start, lo, z - 3],
      [end, hi, z - 3],
      [end, hi, z + 3],
      [start, lo, z + 3],
      0x37332c
    );
    for (const side of [-1, 1]) {
      const f = z + side * 3;
      const base = tint(stone, 0.76 + 0.23 * hash(i * 6 + side));
      b.quad(
        [start, a + 1, f],
        [end, c + 1, f],
        [end, hi, f],
        [start, lo, f],
        base,
        m.ashlar,
        0.154,
        0.39
      );
      b.bar([start, a + 1.16, f], [end, c + 1.16, f], 0.62, base, true);
      if (Math.abs(u) < 14.5) {
        const face = f + 0.16 * side;
        b.quad(
          [start - 0.014 * u, lo + 0.83, face],
          [end - 0.014 * v, hi + 0.83, face],
          [end - 0.03, hi, face],
          [start + 0.03, lo, face],
          tint(stone, 0.86 + hash(i) * 0.14),
          m.arch
        );
        b.bar(
          [start, lo + 0.84, face],
          [end, hi + 0.84, face],
          0.17,
          0xe6ba85,
          true
        );
      }
      if (Math.abs(u) > 14 && i % 7 === 1)
        b.box(start, 19, f, 1.3, a - 17, 1.2, base, m.granite);
      if (Math.abs(u) > 11 && hash(i + side) > 0.28) {
        const drop = 0.76 + 2.35 * hash(i + 32 * side);
        for (let j = 0; j < 4; j++) {
          crown(
            b,
            [
              start + 0.46 + 0.34 * Math.sin(i + j),
              a + 0.96 - (drop * j) / 3,
              f + side * 0.32,
            ],
            1.46 - j * 0.29,
            0.87 - j * 0.11,
            (i + j) % 3 ? oak : lime,
            i + j * 51
          );
        }
      }
    }
  }
  for (const k of [-27, -17, 17, 27]) {
    const y = crest(k);
    b.bar([x + k, y, z - 2], [x + k, y + 3.8, z - 2], 0.17, 0x29383a);
    for (const h of [0, 0.84, 3.62])
      b.box(x + k, y + h, z - 2, 0.43, 0.18, 0.43, 0xa58556, p.bronze);
    b.box(x + k, y + 3.8, z - 2, 0.58, 0.86, 0.54, 0xffcf79, p.lamp);
    b.box(x + k, y + 4.64, z - 2, 0.82, 0.18, 0.8, 0x344536);
  }
  for (const u of [-21, -19, -9, -2, 0.8, 9.7, 14]) {
    const y = crest(u);
    b.box(x + u, y, z, 0.42, 1.5, 0.46, u === -2 ? 0xc33f1d : 0x3f4848);
    b.box(x + u, y + 1.5, z, 0.29, 0.32, 0.31, 0x805541);
  }
}
