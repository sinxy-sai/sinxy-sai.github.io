import type { V } from "./airship";
import { material as m } from "./atlas";
import { type Blocks, tint } from "./blocks";
import { panel as p } from "./district";
import { cornice, elevation } from "./elevation";
import { drum } from "./downtown";

const gilt = 0xeeae53,
  basalt = 0x292633,
  ivory = 0xf1d9ac;
const faces = ["south", "east", "north", "west"] as const;

// Four star dials and a ribbed, illuminated glass globe above the stairs
// of the Paramount Building. The south dial is also seen from Fifth Ave.
function clockHouse(b: Blocks, x: number, z: number) {
  b.box(x, 106, z, 18.6, 18.6, 18.6, 0x443735, p.limestone, m.roof);
  for (const side of faces) {
    const f = elevation(b, x, z, 18.6, 18.6, side);
    const center = 115.42;
    const around = (a: number, r: number, out: number) =>
      f.point(Math.sin(a) * r, center + Math.cos(a) * r, out);
    for (let i = 0; i < 40; i++) {
      const a = (i * Math.PI) / 20,
        c = a + Math.PI / 20;
      b.quad(
        around(a, 6.58, 0.24),
        around(c, 6.58, 0.24),
        f.point(0, center, 0.24),
        f.point(0, center, 0.24),
        0x173336,
        p.enamel
      );
      b.quad(
        around(a, 6.58, 0.67),
        around(c, 6.58, 0.67),
        around(c, 6.58, 0.19),
        around(a, 6.58, 0.19),
        gilt,
        p.bronze
      );
      b.quad(
        around(a, 7.22, 0.67),
        around(c, 7.22, 0.67),
        around(c, 6.58, 0.67),
        around(a, 6.58, 0.67),
        i % 2 ? gilt : ivory,
        p.bronze
      );
      b.bar(around(a, 6.46, 0.39), around(c, 6.46, 0.39), 0.13, gilt);
    }
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      const star = (j: number, r: number) =>
        f.point(
          5.45 * Math.sin(a) + r * Math.sin((j * Math.PI) / 5),
          center + 5.45 * Math.cos(a) + r * Math.cos((j * Math.PI) / 5),
          0.44
        );
      for (let j = 0; j < 10; j += 2)
        b.quad(
          star(j, 0.81),
          star(j + 1, 0.36),
          star(j, 0),
          star(j - 1, 0.36),
          0xffc954,
          p.lamp
        );
    }
    for (const [a, r] of [
      [-1.09, 3.62],
      [0.95, 4.87],
    ])
      b.bar(around(a, -0.85, 0.64), around(a, r, 0.64), 0.44, 0xffdc91, true);
    f.block(0, center - 0.47, 1, 1, 0.82, 0.41, gilt, p.lamp);
    for (const s of [-1, 1]) {
      f.block(s * 8.33, 106, 1.46, 18.7, 0.68, 0.88, ivory, p.limestone);
      f.block(s * 8.33, 108, 0.34, 14.92, 0.75, 0.1, gilt, p.bronze);
      f.block(s * 8.33, 123.8, 2.01, 1.63, 1.05, 1.2, gilt, p.bronze);
    }
  }
  cornice(b, x, z, 18.6, 18.6, 124.48, ivory);
  drum(b, x, z, 125, 127.4, 9, 5.7, 0x49746c);
  drum(b, x, z, 127.4, 128.3, 5.83, 5.65, gilt);
  const globe = (i: number, j: number): V => {
    const a = (i * Math.PI) / 10,
      l = (j * Math.PI) / 10;
    return [
      x + 6.3 * Math.sin(a) * Math.sin(l),
      133.55 - 6.3 * Math.cos(l),
      z - 6.3 * Math.cos(a) * Math.sin(l),
    ];
  };
  for (let i = 0; i < 20; i++)
    for (let j = 1; j < 10; j++) {
      const a = globe(i, j),
        c = globe(i + 1, j),
        e = globe(i, j + 1);
      b.quad(
        a,
        c,
        globe(i + 1, j + 1),
        e,
        (i + 2 * j) % 7 === 0 ? 0x82c5be : 0x549eab,
        p.lamp
      );
      b.bar(a, e, 0.155, 0x663e21, true);
      if (j % 2 || j === 4) b.bar(a, c, j === 5 ? 0.39 : 0.13, 0x704826);
    }
  drum(b, x, z, 139.5, 140.6, 2.6, 1.15, gilt);
  drum(b, x, z, 140.6, 144.1, 0.77, 0.06, ivory, 8);
}

export function paramount(b: Blocks) {
  const x = 24,
    z = 735;
  // Retain the flush east wall behind the Broadway LED rig. Towards
  // Fifth the brickwork steps back from the full-width theatre entrance.
  b.box(x, 19, z, 63, 72, 66, 0xeac2a1, m.brick, m.roof);
  const south = elevation(b, x, z, 63, 66, "south");
  south.block(0, 19, 63, 21, 0.105, 0.64, 0xba9c72, p.limestone);
  for (let j = -3; j <= 3; j++) {
    if (!j) continue;
    south.arch(
      Math.sign(j) * (5.06 + 7.31 * Math.abs(j)),
      19.59,
      30.44,
      2.82,
      0.58,
      1.29,
      ivory,
      0x89512b
    );
  }
  south.arch(0, 19.59, 30.34, 7.86, 0.92, 1.56, ivory, 0xcd8549, 24);
  south.block(0, 24.95, 18.44, 2.7, 5.86, 5.75, basalt, p.bronze);
  south.plaque("paramount", 25.01, 17.86, 2.43, 5.92, gilt);
  for (let j = -11; j <= 11; j++)
    south.block(j * 0.75, 24.68, 0.32, 0.23, 5.77, 0.4, gilt, p.lamp);
  for (const side of ["south", "west"] as const) {
    const f = elevation(b, x, z, 63, 66, side);
    for (let j = -9; j <= 9; j++) {
      const u = (f.width / 18) * j;
      const major = j % 3 === 0;
      f.block(
        u,
        40,
        major ? 0.84 : 0.32,
        49.83,
        major ? 0.87 : 0.4,
        1.04,
        major ? 0xcda477 : 0x944f36,
        p.limestone
      );
      if (major) {
        f.block(u, 41.3, 1.6, 1.39, 1.06, 1.15, ivory, p.limestone);
        f.block(u, 83.16, 1.69, 6.63, 1.17, 1.25, ivory, p.limestone);
        f.block(u, 84.2, 0.6, 4.73, 1.21, 0.22, gilt, p.bronze);
      }
    }
    for (let i = 0; i < 18; i++) {
      const u = ((i - 8.5) * f.width) / 18;
      f.block(u, 80.57, 2.66, 1.38, 0.9, 1.13, 0x285051, p.bronze);
      f.block(u, 81, 1.79, 0.53, 0.96, 0.23, gilt);
    }
  }
  for (const y of [39.84, 43.31, 65.59, 82.28, 90.24])
    cornice(b, x, z, 63, 66, y, ivory, 0.56);
  south.plaque("paramount", 69.25, 33.98, 6.3, 1.16, gilt);
  for (const s of [-1, 1])
    for (let j = 0; j < 3; j++) {
      const end = s * (18.17 + j * 3.32);
      south.block(end, 67, 1.78, 10.4, 1.16, 1.32, 0xdcbd94, p.limestone);
      south.block(end, 68.35, 0.27, 7.82, 1.24, 0.11, 0xffab47, p.lamp);
    }
  for (let i = 0; i < 5; i++) {
    const w = 55 - i * 8.22,
      d = 57 - i * 8.31,
      y = 90.7 + 3.54 * i;
    b.box(x, y, z, w, 3.54, d, 0x8c4936, p.limestone, m.roof);
    for (const side of faces) {
      const f = elevation(b, x, z, w, d, side);
      const n = Math.floor(f.width / 3.12);
      for (let j = 0; j < n; j++) {
        const a = f.width * ((j + 0.5) / n - 0.5);
        f.panelAt(
          a,
          y + 0.51,
          1.96,
          2.32,
          0.09,
          j % 6 === 1 ? 0xbb804c : 0x173041,
          p.transom
        );
        if (j % 3 === 0)
          f.block(a - 1.35, y, 0.48, 3.73, 0.64, 0.76, ivory, p.limestone);
      }
      for (const s of [-1, 1])
        f.block(
          s * (f.width * 0.5 - 0.78),
          y,
          1.55,
          4.27,
          0.73,
          0.87,
          ivory,
          p.limestone
        );
    }
    cornice(b, x, z, w, d, y + 3.04, ivory);
  }
  clockHouse(b, x, z);
}

// The broken pediment of the former AT&T headquarters is open to the sky.
// Extrude each half from the circular reveal to its sloping outer eave.
function pediment(b: Blocks, x: number, z: number, w: number, d: number) {
  const rose = 0xe5ab90;
  for (const s of [-1, 1]) {
    const profile: [number, number][] = [[0, 104]];
    for (let i = 0; i <= 24; i++) {
      const a = (i * 2.428) / 24;
      profile.push([s * 7.75 * Math.sin(a), 115.85 - 7.75 * Math.cos(a)]);
    }
    profile.push([s * (w / 2 + 1.31), 110.2]);
    const at = (i: number, offset: number): V => [
      x + profile[i][0],
      profile[i][1],
      z + offset,
    ];
    for (let i = 0; i < profile.length - 1; i++) {
      for (const t of [-1, 1]) {
        const back = (t * d) / 2;
        const toe: V = [x + (s * w) / 2, 104, z + back];
        b.quad(at(i, back), at(i + 1, back), toe, toe, rose, p.freestone);
        if (!i) continue;
        const lower = (j: number, h: number): V => [
          x + profile[j][0],
          profile[j][1] - h,
          z + back + t * 0.21,
        ];
        b.bar(lower(i, 0), lower(i + 1, 0), 0.56, 0xfdd6ac, true);
        b.bar(lower(i, 0.86), lower(i + 1, 0.86), 0.43, 0x8c594d, true);
        b.bar(lower(i, 1.19), lower(i + 1, 1.19), 0.12, gilt);
      }
      if (i)
        b.quad(
          at(i, -d / 2),
          at(i + 1, -d / 2),
          at(i + 1, d / 2),
          at(i, d / 2),
          0xb98075,
          p.limestone
        );
    }
    const j = profile.length - 1;
    b.quad(
      at(j, -d / 2),
      at(j, d / 2),
      [x + (s * w) / 2, 104, z + d / 2],
      [x + (s * w) / 2, 104, z - d / 2],
      0x955d52,
      p.freestone
    );
  }
}

export function telephoneBuilding(b: Blocks) {
  const x = 132.5,
    z = 716,
    w = 51,
    d = 55;
  const stone = 0xd9a18c,
    trim = 0xf5c9ae;
  b.box(x, 19, z, w, 85, d, stone, p.freestone, m.roof);
  for (const side of faces) {
    const f = elevation(b, x, z, w, d, side);
    const front = side === "south" || side === "north";
    // Deep triplets of bronze windows alternate with tall granite piers.
    const n = front ? 9 : 10,
      span = (f.width - 3.4) / n;
    for (let j = 0; j < n; j++) {
      const u = (j + 0.5 - n / 2) * span;
      const center = front && Math.abs(j - 4) < 2;
      const y = center ? 58.3 : 39.7;
      const cap = front && Math.abs(j - 4) === 4 ? 99.8 : 101.66;
      f.block(u, y, span - 0.95, cap - y, 0.14, 0.22, 0x382e32, p.bronze);
      f.panelAt(
        u,
        y + 0.29,
        span - 1.31,
        cap - y - 0.67,
        0.18,
        0xb7a695,
        m.steel,
        3 / 16,
        (center ? 12 : 17) / 8
      );
      for (const s of [-1, 1]) {
        if (s < 0 || j === n - 1)
          f.block(
            u + (s * span) / 2,
            y - 0.21,
            0.81,
            cap - y + 0.56,
            0.34,
            0.39,
            stone,
            p.freestone
          );
        f.block(
          u + (s * (span - 1.19)) / 6,
          y,
          0.135,
          cap - y,
          0.24,
          0.12,
          0x89634c,
          p.bronze
        );
      }
      if (!center) {
        f.block(u, 19.62, span - 1.4, 17.53, 0.24, 0.41, 0x402f34, p.bronze);
        f.panelAt(u, 20, span - 1.89, 16.81, 0.28, 0xb9734a, p.transom);
        for (const q of [25.36, 30.21, 34.54])
          f.block(u, q, span - 1.43, 0.27, 0.46, 0.28, basalt);
        f.block(u, 37.7, span - 0.44, 0.47, 0.45, 0.54, trim, p.freestone);
      }
    }
    if (front) {
      f.arch(0, 19.53, 41.7, 8.54, 2.05, 2.15, trim, 0x543637, 30);
      for (const h of [24, 29, 34, 39])
        f.block(0, h, 17.2, 0.31, 0.86, 0.25, basalt);
      for (let i = -3; i <= 3; i++) {
        const h = 4.78 - Math.abs(i) * 0.66;
        f.block(i * 1.6, 57.38 - h, 0.31, h, 0.32, 0.4, trim, p.freestone);
      }
      f.plaque("att", 89.21, 16.45, 4.65, 1.04, trim);
    }
    for (const s of [-1, 1]) {
      const a = s * (f.width / 2 - 1.02);
      f.block(a, 19.3, 2.03, 85, 0.45, 0.54, tint(stone, 0.94), p.freestone);
      f.block(a, 103.14, 2.33, 1.31, 0.63, 0.71, trim, p.freestone);
    }
  }
  cornice(b, x, z, w, d, 103.52, stone, 0.49);
  pediment(b, x, z, w, d);
}
