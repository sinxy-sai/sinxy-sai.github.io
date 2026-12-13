import { add, scale, type V } from "./airship";
import { type Blocks, tint } from "./blocks";
import { material as m } from "./atlas";
import { panel } from "./district";
import { cornice, elevation } from "./elevation";
import { oculus } from "./oculus";

const chalk = 0xffe6c2,
  bronze = 0x88705b,
  copper = 0x418584,
  gold = 0xffb436,
  stone = 0xdabf99;

// Polygonal drums, conical roofs and the communication rings share a profile.
export function drum(
  b: Blocks,
  x: number,
  z: number,
  base: number,
  top: number,
  r: number,
  end: number,
  color: number,
  n = 16,
  tile = 0
) {
  const pt = (i: number, h: number, r: number): V => [
    x + Math.sin((2 * Math.PI * i) / n) * r,
    h,
    z - Math.cos((2 * Math.PI * i) / n) * r,
  ];
  for (let i = 0; i < n; i++) {
    const k = (1 + Math.sin(((i + 0.5) * 2 * Math.PI) / n)) * 0.5;
    b.quad(
      pt(i, top, end),
      pt(i + 1, top, end),
      pt(i + 1, base, r),
      pt(i, base, r),
      tint(color, 0.48 + 0.52 * k),
      tile
    );
    if (end > 0)
      b.quad(
        pt(i, top, end),
        pt(i + 1, top, end),
        [x, top, z],
        [x, top, z],
        color
      );
  }
}

// The corners of the square base rise to the edges of the diamond roof.
// Horizontal mullions follow each of the eight triangular glass planes.
function worldTrade(b: Blocks) {
  const x = -29,
    z = 493,
    y = 42,
    h = 184,
    r = 24;
  b.box(x, 19, z, r * 2, y - 19, r * 2, 0xc9d3dd, m.steel);
  const base: V[] = [
    [x - r, y, z - r],
    [x + r, y, z - r],
    [x + r, y, z + r],
    [x - r, y, z + r],
  ];
  const roof: V[] = [
    [x, h, z - r],
    [x + r, h, z],
    [x, h, z + r],
    [x - r, h, z],
  ];
  const glass = [
    0x42637a, 0x92b5ca, 0x628ca6, 0x385063, 0x263e56, 0x617e91, 0x365368,
    0x2c4556,
  ];
  const mix = (p: V, q: V, u: number) => add(scale(p, 1 - u), scale(q, u));
  function facet(a: V, c: V, point: V, id: number) {
    const color = glass[id];
    for (let k = 0; k < 54; k++) {
      const edge = (p: V, t: number) => mix(p, point, (k + t) / 54);
      b.quad(
        edge(a, 0),
        edge(c, 0),
        edge(c, 0.86),
        edge(a, 0.86),
        tint(color, 0.88 + 0.12 * Math.cos(k * 0.39)),
        panel.towerGlass
      );
      b.quad(
        edge(a, 0.86),
        edge(c, 0.86),
        edge(c, 1),
        edge(a, 1),
        tint(color, 0.5)
      );
      if (k % 6 === 1)
        b.bar(edge(a, 0.91), edge(c, 0.91), 0.12, id % 2 ? 0xffcb86 : 0x88b4c9);
    }
    b.bar(a, point, 0.62, 0xc9d8de);
    b.bar(c, point, 0.65, 0xb9d5e1);
  }
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    facet(base[i], base[j], roof[i], 2 * i);
    facet(roof[i], roof[j], base[j], 2 * i + 1);
    b.bar(roof[i], roof[j], 1.48, 0xeee1ca, true);
    b.quad(roof[i], roof[j], [x, h, z], [x, h, z], 0x334752);
  }
  for (const h of [185, 188, 191]) drum(b, x, z, h, h + 0.57, 9, 9, 0x8fa59f);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    b.bar(
      [x + 8 * Math.cos(a), 185, z + 8 * Math.sin(a)],
      [x, 207, z],
      0.29,
      0x5a6369
    );
  }
  drum(b, x, z, 185, 210, 1.8, 1.08, 0xd5e4e9, 8);
  b.bar([x, 209, z], [x, 228, z], 0.82, 0xabbbca);
  for (const y of [197, 202, 205, 210, 221, 228])
    b.box(x, y, z, 1.52, 1.4, 1.52, 0xff6035);
}

function municipal(b: Blocks) {
  const x = 116,
    z = 310;
  for (const s of [-1, 1]) {
    b.box(x + 21 * s, 19, z, 19, 65, 39, chalk, m.limestone, m.roof);
    b.box(x + 34 * s, 19, z - 6, 9, 65, 36, chalk, m.limestone, m.roof);
    b.box(x + 34 * s, 84, z - 6, 11, 2.2, 38, stone);
    for (const dx of [13, 17, 21, 25, 29, 33, 37]) {
      const f = dx >= 29 ? z - 24 : z - 20;
      b.box(x + dx * s, 19, f, 1.95, 17, 1.8, stone);
      b.box(x + dx * s, 68, f, 1.35, 13, 1.5, chalk);
    }
    drum(b, x + 34 * s, z - 12, 86, 91, 4.4, 4.4, stone, 10);
    drum(b, x + 34 * s, z - 12, 91, 96, 4.8, 1.6, chalk, 10);
  }
  for (let i = 0; i < 20; i++) {
    const p = (j: number): V => [
      x - 11.6 * Math.cos((j * Math.PI) / 20),
      29 + 10 * Math.sin((j * Math.PI) / 20),
      z - 20,
    ];
    const a = p(i),
      c = p(i + 1);
    b.quad([a[0], 40, z - 20], [c[0], 40, z - 20], c, a, stone);
    b.bar(a, c, 1.56, chalk, true);
  }
  b.box(x, 39.5, z, 25, 46, 40, chalk, m.limestone);
  for (const y of [42, 68, 81, 84]) b.box(x, y, z - 1, 62, 1.35, 42, stone);
  b.box(x, 85, z, 29, 14, 28, chalk, m.limestone, m.roof);
  b.box(x, 98, z, 31, 2.2, 30, stone);
  for (const [y, h, r] of [
    [100, 13, 10],
    [114, 12, 7.6],
    [127, 8, 5.4],
  ]) {
    drum(b, x, z, y, y + h, r, r - 0.7, bronze);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      b.box(x + r * Math.cos(a), y, z + r * Math.sin(a), 1.42, h, 1.42, chalk);
    }
    drum(b, x, z, y + h - 1, y + h + 1, r + 2, r + 1, chalk);
  }
  drum(b, x, z, 136, 139, 5, 1.6, stone);
  drum(b, x, z, 139, 146, 1.6, 0.71, gold, 8);
  b.bar([x, 144, z], [x + 2.6, 147.2, z], 0.79, gold);
  b.box(x, 146, z, 1.15, 1.5, 1.15, gold);
}

function woolworth(b: Blocks) {
  const x = -95,
    z = 322;
  b.box(x, 19, z, 56, 64, 45, chalk, m.limestone, m.roof);
  b.box(x, 83, z, 31, 45, 30, chalk, m.deco);
  const facade = elevation(b, x, z, 56, 45, "south");
  for (const y of [35, 62, 80.5]) cornice(b, x, z, 56, 45, y, stone);
  // The entrance sits behind the two projecting wings. Light the recessed
  // windows separately so the arch and the bronze doors read from the river.
  facade.arch(0, 19.55, 28.1, 5.6, 0.98, 1.65, chalk, 0xffc078);
  for (const s of [-1, 1]) {
    facade.arch(s * 9.65, 19.55, 28.1, 2.41, 0.55, 1.07, stone, 0xb97e49);
    facade.block(s * 6.8, 22, 0.71, 2.68, 1.95, 0.64, 0xffd289, panel.lamp);
    const wing = elevation(b, x + 21 * s, z - 13, 16, 22, "south");
    for (const u of [-3.25, 3.25]) {
      wing.arch(u, 19.55, 28, 2.51, 0.46, 1.09, chalk, 0xf4ad60);
      wing.block(u, 25.3, 5.9, 0.71, 3.81, 4, 0x1e4946, panel.bronze);
      wing.panelAt(u, 25.28, 5.89, 0.22, 3.88, 0xffcb7e, panel.lamp);
    }
    b.bar(
      wing.point(0, 29, 0.56),
      wing.point(0, 34.4, 7.9),
      0.21,
      bronze,
      true
    );
    b.wall(...wing.point(0, 31.2, 7.9), 5.22, 0, 3.18, chalk, m.flag);
    b.bar(
      facade.point(5 * s, 28.9),
      facade.point(5 * s, 24.78, 6),
      0.13,
      bronze
    );
  }
  facade.block(0, 24.29, 12.73, 0.56, 6.15, 6.2, bronze, panel.bronze);
  facade.panelAt(0, 24.32, 12.69, 0.22, 6.23, 0xffda91, panel.lamp);
  for (let i = -3; i <= 3; i++) {
    const u = i * 4;
    facade.block(u, 35, 0.63, 45, 0.79, 0.98, chalk, panel.freestone);
    for (const s of [-1, 1])
      b.bar(
        facade.point(u, 76, 0.78),
        facade.point(u + 1.9 * s, 79.4, 0.78),
        0.5,
        chalk
      );
  }
  for (const i of [-1, 1]) {
    b.box(x + 21 * i, 19, z - 13, 16, 74, 22, stone, m.deco);
    for (const j of [-1, 0, 1]) {
      const a = x + i * 21 + j * 6.5;
      b.box(a, 21, z - 24, 1.07, 75, 1.22, chalk, panel.freestone);
      drum(b, a, z - 24, 96, 101, 1.38, 0, copper, 4);
    }
    for (const j of [-1, 1]) {
      const a = x + i * 14,
        c = z + j * 14;
      b.box(a, 80, c, 4.6, 54, 4.6, chalk, m.deco);
      drum(b, a, c, 134, 143, 3.4, 0, copper, 4);
    }
  }
  for (let i = 0; i < 7; i++) {
    b.box(x - 12 + 4 * i, 82, z - 15, 0.82, 51, 1.6, chalk, panel.freestone);
    b.box(x + 15, 82, z - 12 + 4 * i, 1.6, 51, 0.82, chalk);
  }
  b.box(x, 128, z, 32, 6, 32, chalk);
  for (let i = 0; i < 4; i++) {
    const p = (n: number, h: number, r: number): V => [
      x + Math.sign(Math.cos(0.7854 + n * Math.PI * 0.5)) * r,
      h,
      z + Math.sign(Math.sin(0.7854 + n * Math.PI * 0.5)) * r,
    ];
    b.quad(
      p(i, 134, 14),
      p(i + 1, 134, 14),
      p(i + 1, 163, 2),
      p(i, 163, 2),
      tint(copper, 0.64 + 0.12 * i),
      panel.bronze
    );
    b.bar(p(i, 134, 14), p(i, 163, 2), 1, 0xb7d6cb);
    for (let j = 1; j < 8; j++) {
      const y = 134 + j * 3.625,
        r = 14.15 - j * 1.5;
      b.bar(p(i, y, r), p(i + 1, y, r), 0.33, 0x79b3a1);
    }
  }
  b.box(x, 163, z, 3.8, 3.7, 3.8, gold);
  b.bar([x, 166, z], [x, 174, z], 0.53, bronze);
}
export function downtown(b: Blocks) {
  worldTrade(b);
  oculus(b);
  municipal(b);
  woolworth(b);
}
