import type { V } from "./airship";
import { material as m } from "./atlas";
import { type Blocks, tint } from "./blocks";
import { panel } from "./district";
import { terminalApproach } from "./station";
import { clockGroup } from "./terminal-clock";
import { sign } from "./retail";

const limestone = 0xf9deba,
  trim = 0xd0b38f,
  metal = 0x384749,
  brass = 0xf9ba58;

// A narrow curved prow and two non-parallel street walls. Use the same
// footprint at every cornice so the shadow lines wrap around the point.
export function flatiron(b: Blocks) {
  const edge = (i: number, y: number, gap = 0): V => {
    if (i < 0) return [24.3 - gap, y, 520 + gap];
    if (i > 8) return [69 + gap, y, 520 + gap];
    const a = Math.PI + i * ((Math.PI * 0.84) / 8);
    return [29 + (4.7 + gap) * Math.cos(a), y, 460 + (4.7 + gap) * Math.sin(a)];
  };
  for (let i = -1; i <= 8; i++) {
    const side = i < 0 || i === 8;
    const light = side ? (i < 0 ? 0.54 : 1) : 0.6 + i * 0.044;
    const p = (y: number, r = 0) => edge(i, y, r),
      q = (y: number, r = 0) => edge(i + 1, y, r);
    const skin = (
      y: number,
      h: number,
      r: number,
      color: number,
      tile = 0,
      u = 1,
      v = 1
    ) => {
      b.quad(
        p(y + h, r),
        q(y + h, r),
        q(y, r),
        p(y, r),
        tint(color, light),
        tile,
        u,
        v
      );
    };
    skin(19, 7, 0, limestone, m.curtain, side ? 3 : 0.12, 0.28);
    skin(26, 10, 0, limestone, m.limestone, side ? 3 : 0.125, 0.5);
    skin(36, 36, 0, 0xfff8e8, m.flatiron, side ? 3 : 0.167, 2);
    skin(72, 8, 0, limestone, m.limestone, side ? 3 : 0.125, 0.38);
    for (const [y, w, h] of [
      [25.6, 0.6, 0.65],
      [29.5, 0.55, 0.45],
      [35, 1.05, 1],
      [37, 0.42, 0.38],
      [69, 0.69, 0.72],
      [71, 1, 1],
      [76.8, 0.54, 0.52],
      [78.4, 1.63, 0.65],
      [79, 1.95, 0.84],
      [79.8, 2.14, 0.45],
    ]) {
      skin(y, h, w, y === 79 ? trim : limestone);
      b.quad(p(y, w), q(y, w), q(y), p(y), 0x775641);
      b.quad(p(y + h, w), q(y + h, w), q(y + h), p(y + h), trim);
    }
    if (side) {
      const a = p(0),
        c = q(0);
      const dx = (c[0] - a[0]) / 18,
        dz = (c[2] - a[2]) / 18;
      for (let j = 0; j < 18; j++) {
        const x = a[0] + dx * j,
          z = a[2] + dz * j;
        b.box(x, 19, z, 1.28, 16, 1.12, trim);
        // The long arcade faces the tables on the diagonal plaza.
        if (i === 8) {
          const ox = x + 0.38,
            oz = z - 0.21;
          for (const y of [26.45, 30.34]) {
            b.wall(
              ox + dx * 0.14,
              y,
              oz + dz * 0.14,
              dx * 0.72,
              dz * 0.72,
              2.93,
              j % 4 === 1 ? 0xb88754 : 0x274557,
              panel.transom
            );
            b.bar(
              [ox + 0.07 + dx * 0.5, y, oz - 0.04 + dz * 0.5],
              [ox + 0.07 + dx * 0.5, y + 2.94, oz - 0.04 + dz * 0.5],
              0.11,
              metal
            );
            b.bar([ox, y, oz], [ox + dx, y, oz + dz], 0.26, limestone, true);
          }
          const start: V = [ox, 22.26, oz],
            end: V = [ox + dx, 22.26, oz + dz];
          const a: V = [ox + 1.68, 21.71, oz - 0.96],
            c: V = [a[0] + dx, 21.71, a[2] + dz];
          const shade = [
            0x24443c, 0x751e28, 0xc66d3d, 0x21574c, 0x593738, 0x2e4356,
          ][Math.floor(j / 3)];
          b.quad(start, end, c, a, shade);
          b.wall(a[0], 21.45, a[2], dx, dz, 0.26, shade);
          b.bar([a[0], 21.45, a[2]], [c[0], 21.45, c[2]], 0.062, limestone);
        }
        b.box(x, 72, z, 0.92, 6.54, 0.94, limestone);
        if (j % 3 === 0) b.box(x, 36, z, 0.85, 34.5, 0.85, limestone);
        b.box(x, 77.4, z, 1.3, 1.53, 1.5, trim);
      }
    } else {
      b.bar(p(19), p(35), 0.43, limestone, true);
      b.bar(p(71), p(79), 0.38, limestone, true);
    }
    b.quad(p(80.25), q(80.25), [38, 80.25, 507], [38, 80.25, 507], 0x807a72);
  }
  b.wall(24.3, 19, 520, 44.7, 0, 61, trim, m.limestone, 2, 2);
  b.box(42, 80.25, 507, 10, 2.7, 11, trim, m.vents);
  b.wall(26.1, 21.7, 454.44, 5.8, 0, 2.75, 0xffffff, sign.shack);
  b.box(29, 21.61, 455.43, 5.94, 2.93, 1.91, metal, 0, panel.bronze, true);
  // Follow the actual facade and mount each sign proud of the full
  // pilaster depth, with a return to the wall at both ends.
  const a = edge(8, 0),
    c = edge(9, 0);
  const point = (u: number, y: number, offset: number): V => [
    a[0] + (c[0] - a[0]) * u + 0.866 * offset,
    y,
    a[2] + (c[2] - a[2]) * u - 0.5 * offset,
  ];
  for (let i = 0; i < 6; i++) {
    const left = (i + 0.053) / 6,
      right = (i + 0.947) / 6;
    const lo = 22.33,
      hi = 25.27;
    const p = point(left, lo, 1.14),
      q = point(right, lo, 1.14);
    b.quad(
      point(left, hi, 1.14),
      point(right, hi, 1.14),
      q,
      p,
      0xffffff,
      [sign.zara, sign.muji, m.pizza, sign.starbucks, sign.cvs, m.deli][i]
    );
    for (const u of [left, right])
      b.quad(
        point(u, hi, 0),
        point(u, hi, 1.14),
        point(u, lo, 1.14),
        point(u, lo, 0),
        metal
      );
    b.quad(
      point(left, hi, 0),
      point(right, hi, 0),
      point(right, hi, 1.14),
      point(left, hi, 1.14),
      metal
    );
    b.bar(p, q, 0.21, brass, true);
  }
  b.bar([29, 80, 457], [29, 90, 457], 0.21, metal);
  b.wall(29, 86, 457, 5, 0, 3, 0xffffff, m.flag);
}

// The climb exposes the entire roof between the statuary and Times
// Square. Each barrel light sits behind its corresponding fanlight.
function stationRoof(b: Blocks) {
  const copper = 0x598580,
    frame = 0x304c4f;
  b.box(85, 54.97, 647, 68, 0.32, 34.2, copper, 0, m.roof);
  for (let i = -21; i <= 21; i++) {
    const x = 85 + i * 1.56;
    b.box(x, 55.29, 647, 0.086, 0.127, 34, copper, panel.bronze);
  }
  for (const x of [65, 85, 105]) {
    b.box(x, 55.28, 647, 15, 1.02, 26.7, frame, m.vents);
    for (const z of [633.52, 660.48])
      b.box(x, 56.15, z, 15.62, 0.41, 0.63, trim, panel.freestone);
    const point = (i: number, z: number): V => {
      const t = (i * Math.PI) / 16;
      return [x - 7.46 * Math.cos(t), 56.3 + 2.71 * Math.sin(t), z];
    };
    for (let i = 0; i < 16; i++) {
      const a = point(i, 633.69),
        c = point(i + 1, 633.69);
      b.quad(
        a,
        c,
        point(i + 1, 660.31),
        point(i, 660.31),
        0x7394a0,
        panel.skylight
      );
      b.bar(a, point(i, 660.31), 0.12, frame);
      for (const z of [633.69, 660.31]) {
        const center: V = [x, 56.3, z];
        b.quad(
          point(i, z),
          point(i + 1, z),
          center,
          center,
          0x986d45,
          panel.transom
        );
        b.bar(point(i, z), center, 0.125, copper);
      }
      for (let j = 0; j <= 9; j++) {
        const z = 633.69 + (26.62 * j) / 9;
        b.bar(
          point(i, z),
          point(i + 1, z),
          j % 3 === 0 ? 0.31 : 0.147,
          copper,
          true
        );
      }
    }
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const x = 85 + 42 * s;
      const z = 631 + i * 4.73;
      b.box(x, 52.69, z, 7.7, 1.46, 3.42, frame, m.vents);
      b.box(x, 54.14, z, 8.13, 0.27, 3.81, copper, panel.bronze, m.vents);
    }
  }
}

export function grandCentral(b: Blocks) {
  const mid = 85,
    z = 629;
  b.box(mid, 19, 651, 104, 33, 42, 0xffede2, m.limestone, m.roof);
  b.box(mid, 19, 647, 69, 36, 36, trim, panel.limestone);
  for (const s of [-1, 1]) {
    b.box(mid + s * 44, 19, 638, 20, 33, 22, limestone, m.limestone);
    b.box(mid + s * 44, 51, 638, 22, 1.7, 24, trim);
    b.bar([mid + s * 38, 52, 628], [mid + s * 38, 65, 628], 0.26, metal);
    b.wall(mid + s * 38, 60, 628, 7.5, 0, 4.5, 0xffffff, m.flag);
    for (let i = 0; i < 5; i++)
      b.box(mid + s * (36 + i * 4), 23, 626.8, 1.15, 21, 2.1, limestone);
  }
  // Three glazed arches with independently extruded reveals and fanlights.
  for (const x of [65, 85, 105]) {
    const p = (i: number): V => [
      x - 7.4 * Math.cos((i * Math.PI) / 20),
      42 + 7.7 * Math.sin((i * Math.PI) / 20),
      z - 0.36,
    ];
    b.wall(x - 7.4, 31, z - 0.35, 14.8, 0, 11.06, metal);
    for (let i = 0; i < 20; i++) {
      const a = p(i),
        c = p(i + 1);
      b.quad(
        a,
        c,
        [x, 42, z - 0.36],
        [x, 42, z - 0.36],
        i % 4 ? 0x283e48 : 0x946439,
        panel.transom
      );
      b.bar(a, c, 1.3, limestone, true);
      if (i % 2 === 0) b.bar([x, 42, z - 0.52], a, 0.21, 0xba9158);
      if (i % 4 === 2) b.box(a[0], a[1] - 0.55, z - 0.63, 0.7, 1.68, 1.1, trim);
    }
    for (let i = -3; i <= 3; i++) {
      b.wall(
        x + 2 * i - 0.82,
        31.4,
        z - 0.47,
        1.64,
        0,
        10.4,
        i % 3 ? 0x395063 : 0xa06b36,
        panel.transom
      );
      b.wall(x + 2 * i - 0.76, 31.6, z - 0.49, 0.16, 0, 10.2, brass);
      b.wall(x + 2 * i - 0.65, 21, z - 0.85, 1.32, 0, 6, metal);
    }
    for (let j = -6; j <= 6; j++) {
      const a = x + j * 1.07;
      b.box(a, 30.42, 626.57, 0.19, 0.85, 0.22, brass);
      b.box(a, 50.52, 625.11, 0.47, 0.41, 0.62, trim);
    }
    b.box(x, 31.23, 626.57, 14.25, 0.14, 0.23, brass);
    for (const y of [33.3, 36.4, 39.5, 42])
      b.wall(x - 7.4, y, z - 0.6, 14.8, 0, 0.31, metal);
    b.wall(x - 7.4, 42.26, z - 0.59, 14.8, 0, 0.36, brass);
    b.box(x, 49.2, z - 0.72, 1.85, 2.33, 1.8, limestone);
    b.box(x, 29, z - 1, 16, 1.3, 3, limestone);
  }
  for (let i = -3; i <= 3; i++)
    for (const s of [-1, 1]) {
      const x = mid + 10 * i + s * 1.37;
      if (i % 2 === 0) continue;
      b.box(x, 19, 627, 2.8, 11, 4.05, trim);
      b.box(x, 29.8, 627, 2.1, 21.5, 2.25, limestone, panel.limestone);
      for (const dx of [-0.65, -0.21, 0.21, 0.65])
        b.box(x + dx, 31.03, 625.83, 0.126, 18, 0.19, trim);
      for (const y of [29, 30.5, 49.3, 50.2])
        b.box(x, y, 627, 2.85, 0.84, 3.1, trim);
      for (const y of [31.28, 48.38, 48.91, 50.69])
        b.box(x, y, 627, 2.73, 0.21, 3.28, limestone, panel.freestone);
      for (let j = -3; j <= 3; j++) {
        const a = x + j * 0.359;
        b.bar(
          [a, 48.5, 625.62],
          [a + j * 0.084, 50.3, 625.23],
          0.29,
          limestone,
          true
        );
      }
    }
  for (const [y, h, d] of [
    [27.4, 0.45, 6],
    [50.9, 0.7, 5],
    [52.1, 1.65, 6],
    [54.7, 1.04, 7],
  ])
    b.box(mid, y, 628, 70, h, d, limestone);
  for (let i = -33; i <= 33; i++)
    b.box(
      mid + i * 1.035,
      54.02,
      624.92,
      0.58,
      0.77,
      1.02,
      limestone,
      panel.freestone
    );
  for (const y of [51.42, 54.63, 55.71])
    b.box(mid, y, 625.66, 70.54, 0.22, 3.2, limestone, panel.freestone);
  b.wall(63, 51.77, 624.79, 44, 0, 2.64, 0xffffff, m.terminal);
  clockGroup(b);
  stationRoof(b);
  terminalApproach(b);
}
