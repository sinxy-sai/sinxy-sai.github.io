import { hash } from "./airship";

// Mipmapped facade sheets keep window grids stable when seen end-on.
export const material = {
  brownstone: 1,
  deco: 2,
  curtain: 3,
  limestone: 4,
  brick: 5,
  steel: 6,
  mirror: 7,
  roof: 8,
  river: 9,
  exit: 10,
  theater: 11,
  tower: 12,
  train: 13,
  granite: 14,
  poster: 15,
  vents: 16,
  flag: 17,
  flatiron: 18,
  terminal: 19,
  clock: 20,
  broadway: 21,
  west23: 22,
  park: 23,
  east42: 24,
  subway: 25,
  theatreNames: 26,
  deli: 27,
  pizza: 28,
  oneWay: 29,
  taxi: 30,
  books: 31,
  avenueNames: 32,
};

// Each of the two wide-sign cells holds three inscriptions. Keep a gutter
// between them for mipmapping on the long approach down the avenue.
export const inscription = {
  paramount: [
    material.theatreNames,
    0,
    "Paramount",
    "#192e30",
    "#ffdb8c",
    "bold italic 100px Georgia, serif",
  ],
  att: [
    material.theatreNames,
    1,
    "AT&T",
    "#231e25",
    "#ffefcf",
    "bold 100px Georgia, serif",
  ],
  taxi: [
    material.theatreNames,
    2,
    "TAXI  ONLY",
    "#ffc134",
    "#1f2225",
    "900 100px Arial",
  ],
  life: [
    material.avenueNames,
    0,
    "NEW YORK LIFE",
    "#17334b",
    "#fff5d3",
    "bold 100px Georgia, serif",
  ],
  hearst: [
    material.avenueNames,
    1,
    "H E A R S T",
    "#162936",
    "#edfcff",
    "900 100px Arial",
  ],
  radiator: [
    material.avenueNames,
    2,
    "AMERICAN RADIATOR",
    "#17161b",
    "#ffcb6c",
    "bold 100px Georgia, serif",
  ],
} as const;
export function makeAtlas() {
  const paper = document.createElement("canvas");
  const size = 512;
  paper.width = paper.height = size * 4;
  const ctx = paper.getContext("2d", { alpha: false })!;
  let seed = 831;
  const rand = () => hash(++seed);
  const rect = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  };
  const tile = (n: number, c: string) => {
    ctx.setTransform(
      1,
      0,
      0,
      0.5,
      ((n - 1) % 4) * size,
      Math.floor((n - 1) / 4) * size * 0.5
    );
    rect(0, 0, size, size, c);
  };
  function type(
    t: string,
    x: number,
    y: number,
    px: number,
    c: string,
    weight = 800
  ) {
    ctx.font = weight + " " + px + "px Arial, sans-serif";
    ctx.fillStyle = c;
    ctx.fillText(t, x, y, 460);
  }
  const { deco, curtain, steel, mirror } = material;
  for (let m = 1; m <= 7; m++) {
    const glass = m === curtain || m === steel || m === mirror;
    const base = [
      "",
      "#986b54",
      "#b59f85",
      "#7994a6",
      "#dfcbae",
      "#985747",
      "#627480",
      "#98acb7",
    ][m];
    tile(m, base);
    const cols = glass ? 16 : m === deco ? 16 : 8;
    const w = size / cols,
      h = 64;
    for (let i = 0; i < cols; i++) {
      const x = i * w;
      for (let j = 0; j < 8; j++) {
        const y = j * h;
        const pad = glass ? 1 : m === deco ? 6 : 11;
        const top = glass ? 1 : m === deco ? 4 : 9;
        const ww = w - 2 * pad,
          wh = h - top - (glass ? 7 : m === deco ? 5 : 10);
        const v = rand();
        const light = v > (glass ? 0.87 : 0.81);
        rect(x, y, w, h, rand() > 0.5 ? "#ffeac012" : "#090f1816");
        if (!glass) {
          rect(x + pad - 2, y + top - 2, ww + 4, wh + 5, "#432e2c8a");
          rect(x + pad - 4, y + h - 10, ww + 8, 3, "#f5d6aeae");
          rect(x + pad - 4, y + h - 7, ww + 8, 4, "#160f1542");
        }
        const color = light
          ? rand() < 0.3
            ? "#ff9644"
            : "#ffe49a"
          : glass
            ? v < 0.11
              ? "#253c4d"
              : v < 0.27
                ? "#3b5466"
                : m === mirror
                  ? "#85a1b0"
                  : "#557284"
            : v < 0.17
              ? "#495765"
              : v < 0.42
                ? "#2f444c"
                : "#142535";
        rect(x + pad, y + top, ww, wh, color);
        if (light || rand() > 0.63)
          rect(x + pad, y + top, ww, rand() * wh * 0.77, "#2a30389c");
        if (!glass || m === steel) {
          rect(x + w / 2 - 1, y + top, 2, wh, "#282a2bcc");
          rect(x + pad, y + top + wh * 0.41, ww, 2, "#17272bc7");
        }
        rect(x + pad, y + top, ww, 2, "#e2dfcb5b");
        rect(x + pad, y + top, 1.7, wh, "#0c121b9e");
        rect(x, y + h - 5, w, 5, "#171b2382");
        if (m === deco) {
          rect(x, y, 4, h, "#e3cda8");
          rect(x + w - 4, y, 4, h, "#574339");
        }
        if (m === 1 || m === 5) {
          for (let a = 0; a < 8; a++) rect(x, y + 8 * a, 6, 1, "#301f1f5e");
          if (v < 0.25) rect(x + 9, y + h - 18, 28, 12, "#b5aea1");
        }
      }
      rect(x, 0, w, size, rand() > 0.5 ? "#fffacf0d" : "#03071219");
    }
    if (glass) {
      const g = ctx.createLinearGradient(-60, 0, 590, 0);
      for (let k = 0; k <= 10; k++)
        g.addColorStop(
          k / 10,
          k % 5 === 2 ? "#ffd09080" : k % 2 ? "#47536510" : "#2233405a"
        );
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);
    }
  }
  tile(material.roof, "#81786a");
  for (let i = 0; i < 16; i++) {
    rect(0, i * 32, 512, 1, "#433d3c");
    rect(i * 32, 0, 1, 512, "#514d4d");
  }
  tile(material.river, "#344e5f");
  for (let i = 0; i < 3500; i++) {
    const x = rand() * 512,
      y = rand() * 512;
    rect(
      x,
      y,
      Math.min(512 - x, rand() * 36 + 2),
      1 + rand() * 2,
      rand() > 0.35 ? "#c0cbc048" : "#102c436b"
    );
  }
  tile(material.exit, "#0a594e");
  for (const d of [5, 500]) {
    rect(d, 5, 7, 500, "#f9efd8");
    rect(5, d, 500, 7, "#f9efd8");
  }
  type("MANHATTAN", 30, 160, 75, "#fff5da");
  type("5 AV    ↗", 28, 401, 172, "#fff5da");
  tile(material.theater, "#c72c0f");
  for (let j = 0; j < 24; j++)
    for (const x of [6, 486]) rect(x, 8 + j * 21, 18, 13, "#ffdf75");
  for (const [i, c] of [..."RADIO"].entries())
    type(c, 90, 94 + 100 * i, 98, "#ffecd2", 900);
  tile(material.tower, "#13232f");
  rect(8, 6, 12, 500, "#ff4405");
  type("N", 76, 233, 282, "#f2ead6");
  type("Y", 85, 482, 282, "#ff531e");
  tile(material.train, "#acb0ad");
  for (let j = 0; j < 3; j++) {
    const x = 12 + j * 168;
    rect(x, 74, 150, 252, "#13222f");
    rect(x + 8, 88, 135, 215, "#ffd78c");
    rect(x + 18, 114, 110, 182, "#334857");
    rect(x + 61, 78, 9, 246, "#26323a");
  }
  rect(0, 356, 512, 66, "#143a54");
  for (let j = 0; j < 4; j++) rect(0, 430 + j * 20, 512, 6, "#474850");
  tile(material.granite, "#75685b");
  for (let j = 0; j < 16; j++)
    for (let i = 0; i < 8; i++) {
      const x = i * 64 + (j % 2) * 32;
      const c = rand() > 0.45 ? "#b796794a" : "#48393750";
      rect(x, j * 32, Math.min(62, 512 - x), 30, c);
      rect(x, j * 32, Math.min(62, 512 - x), 2, "#eadbc755");
      rect(0, j * 32 + 30, 512, 2, "#32292b93");
    }
  tile(material.poster, "#fd501d");
  for (let i = 0; i < 18; i++) {
    ctx.strokeStyle = "#101a24";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(256, 206, 176, 72, i * 0.18, 0, Math.PI * 2);
    ctx.stroke();
  }
  type("SX / 01", 36, 480, 106, "#121a21");
  tile(material.vents, "#423c39");
  for (let y = 0; y < 512; y += 16) rect(0, y, 512, 7, "#b2a599");
  tile(material.flag, "#f5eee1");
  for (let i = 0; i < 13; i += 2)
    rect(0, (512 * i) / 13, 512, 512 / 13, "#cc2e32");
  rect(0, 0, 211, (512 * 7) / 13, "#14376a");
  for (let j = 0; j < 9; j++)
    for (let i = 0; i < 6 - (j % 2); i++)
      rect(13 + 34 * i + 17 * (j % 2), 10 + 30 * j, 11, 14, "#fff9e1");

  tile(material.flatiron, "#dac0a1");
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 5; j++) {
      const x = i * 85.33,
        y = j * 102.4;
      rect(x + 2, y, 5, 102.4, "#fff4d1");
      rect(x + 5, y, 4, 102.4, "#966645");
      rect(x + 15, y + 17, 58, 76, "#79523b");
      rect(x + 18, y + 21, 51, 67, rand() < 0.76 ? "#1b2c38" : "#ffbf5e");
      rect(x + 41, y + 21, 5, 69, "#98684c");
      rect(x + 19, y + 51, 50, 4, "#121923");
      rect(x + 12, y + 89, 67, 5, "#fae1bb");
      rect(x + 10, y + 94, 69, 6, "#654937");
      rect(x + 18, y + 7, 51, 5, "#b07a53");
    }
  tile(material.terminal, "#d2b798");
  ctx.font = "bold 54px Georgia,serif";
  ctx.fillStyle = "#423526";
  ctx.fillText("GRAND CENTRAL TERMINAL", 12, 275, 488);
  const circle = (x: number, y: number, r: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  tile(material.clock, "#6e5330");
  for (const [i, color] of [
    "#9a602b",
    "#ffce75",
    "#55381c",
    "#eed18a",
    "#503721",
    "#ffefbb",
  ].entries())
    circle(256, 256, [252, 246, 238, 229, 208, 205][i], color);
  const face = ctx.createRadialGradient(256, 256, 22, 256, 256, 206);
  face.addColorStop(0, "#fffbdc");
  face.addColorStop(0.7, "#fff3c9");
  face.addColorStop(1, "#e8b762");
  ctx.fillStyle = face;
  ctx.beginPath();
  ctx.arc(256, 256, 205, 0, Math.PI * 2);
  ctx.fill();
  const hours = [
    "XII",
    "I",
    "II",
    "III",
    "IV",
    "V",
    "VI",
    "VII",
    "VIII",
    "IX",
    "X",
    "XI",
  ];
  for (let i = 0; i < 60; i++) {
    ctx.save();
    ctx.translate(256, 256);
    ctx.rotate((i * Math.PI) / 30);
    rect(-2, -227, 4, 19, "#402c20");
    if (i % 5 === 0) {
      ctx.textAlign = "center";
      ctx.font = "bold 53px Georgia,serif";
      ctx.fillStyle = "#271e19";
      ctx.fillText(hours[i / 5], 0, -144, 74);
      circle(0, -217, 7, "#35271d");
      rect(-1, -136, 2, 30, "#cb974b");
    }
    ctx.restore();
  }
  for (const [r, col] of [
    [137, "#946336"],
    [134, "#ffebbb"],
    [106, "#e6b56d"],
    [103, "#fff4c7"],
  ] as const)
    circle(256, 256, r, col);
  for (const angle of [-1.035, 1.02]) {
    ctx.save();
    ctx.translate(256, 256);
    ctx.rotate(angle);
    const len = angle < 0 ? 128 : 199;
    ctx.fillStyle = "#30231d";
    ctx.beginPath();
    ctx.moveTo(0, -len);
    for (const [x, y] of [
      [-12, -len + 43],
      [-5, -len + 53],
      [-8, 34],
      [0, 54],
      [8, 34],
      [5, -len + 53],
      [12, -len + 43],
    ])
      ctx.lineTo(x, y);
    ctx.fill();
    circle(0, -len + 39, 6, "#ffc560");
    ctx.restore();
  }
  circle(256, 256, 16, "#764320");
  circle(256, 256, 9, "#f9bf54");
  for (const [id, name] of [
    [material.broadway, "Broadway"],
    [material.west23, "W 23 St"],
    [material.park, "Park Av"],
    [material.east42, "E 42 St"],
  ] as const) {
    tile(id, "#f7f4dc");
    rect(5, 15, 502, 482, "#00634b");
    type(name, 24, 388, 372, "#ffffff", 700);
  }
  tile(material.subway, "#10141a");
  rect(10, 13, 492, 15, "#fffbe9");
  type("23 Street", 18, 200, 170, "#ffffff");
  for (const [i, letter] of [..."FM6"].entries()) {
    const center = 75 + i * 132;
    ctx.save();
    ctx.translate(center, 362);
    ctx.scale(0.51, 1);
    circle(0, 0, 108, i === 2 ? "#149146" : "#fc5619");
    ctx.textAlign = "center";
    type(letter, 0, 54, 150, "#ffffff");
    ctx.restore();
  }
  for (const [id, name, base] of [
    [material.deli, "DELI · MARKET", "#c52916"],
    [material.pizza, "PIZZA", "#ae2314"],
  ] as const) {
    tile(id, base);
    type(name, 24, 307, 242, "#fff2be", 900);
    for (let i = 0; i < 12; i++) rect(i * 43, 351, 20, 164, "#fff0d8");
    rect(4, 20, 504, 16, "#fcd475");
  }
  tile(material.oneWay, "#10171b");
  rect(14, 79, 394, 354, "#fff8ee");
  ctx.beginPath();
  ctx.moveTo(402, 18);
  ctx.lineTo(503, 256);
  ctx.lineTo(402, 494);
  ctx.fill();
  type("ONE WAY", 24, 341, 226, "#151b20");
  tile(material.taxi, "#ffa900");
  type("NYC  T", 26, 344, 235, "#131920");
  tile(material.books, "#141e30");
  ctx.font = "bold 245px Georgia,serif";
  ctx.fillStyle = "#ffe7bb";
  ctx.fillText("BOOKS", 53, 345, 406);
  for (const y of [40, 455]) rect(14, y, 484, 11, "#b48645");
  for (const [id, row, text, base, ink, font] of Object.values(inscription)) {
    if (row === 0) tile(id, base);
    ctx.save();
    ctx.translate(0, (row * 512) / 3);
    rect(0, 0, 512, 171, base);
    ctx.translate(256, 85);
    ctx.font = font;
    ctx.textAlign = "center";
    const metrics = ctx.measureText(text);
    const {
      actualBoundingBoxAscent: ascent,
      actualBoundingBoxDescent: descent,
    } = metrics;
    const width = text === "Paramount" ? 348 : text === "AT&T" ? 267 : 457;
    if (width < 400) {
      for (const side of [-1, 1]) {
        const x = side * 207;
        if (text === "Paramount") {
          ctx.font = "54px Georgia, serif";
          ctx.fillStyle = ink;
          ctx.fillText("★", x, 18);
        } else for (let j = -1; j <= 1; j++) rect(x - 35, j * 17, 70, 4, ink);
      }
    }
    ctx.font = font;
    ctx.scale(width / metrics.width, 108 / (ascent + descent));
    ctx.fillStyle = ink;
    ctx.fillText(text, 0, (ascent - descent) / 2);
    ctx.restore();
  }
  return paper;
}
