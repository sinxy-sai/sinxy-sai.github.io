import { hash } from "./airship.ts";
import { textureSheet } from "./texture.ts";

// Second material sheet. The large faces below are original billboard
// designs. They stay mipmapped while ticker motion is done by the GPU.
export const panel = {
  spray: -2, // GPU-only, retractable outer leaf clusters.
  halo: -1, // GPU-only, additive light around small lamps.
  square: 33,
  ticker: 34,
  ny: 35,
  theater: 36,
  orbit: 37,
  citrus: 38,
  record: 39,
  steps: 40,
  broadway: 41,
  ribbon: 42,
  spectrum: 43,
  subway: 44,
  taxiStand: 45,
  bus: 46,
  pier: 47,
  grass: 48,
  pond: 49,
  lamp: 50,
  shadow: 51,
  towerGlass: 52,
  lawn: 53,
  path: 54,
  glass: 55,
  leaves: 56,
  asphalt: 57,
  paving: 58,
  contact: 59,
  limestone: 60,
  bronze: 61,
  transom: 62,
  avenue: 63,
  wheel: 64,
  windshield: 65,
  enamel: 66,
  whiteSteel: 67,
  freestone: 68,
  skylight: 69,
};

// Per-surface finishes after the last retail sign (101). These don't take
// up atlas cells. In the canvas renderer they keep their mesh colours.
export const finish = {
  window: 102,
  foldedGlass: 103,
  flutedGlass: 104,
  nickel: 105,
  gilding: 106,
  limestone: 107,
  glazedBrick: 108,
  gallery: 109,
  marble: 110,
};

export function districtAtlas() {
  const paper = textureSheet(2048, 2048);
  const c = paper.getContext("2d")!;
  const ink = "#091225",
    white = "#fffcdf",
    yellow = "#ffc728";
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  function start(id: number, base?: string) {
    if (id !== panel.square) c.restore();
    c.save();
    c.translate(((id - 33) % 4) * 512, Math.floor((id - 33) / 4) * 512);
    c.beginPath();
    c.rect(0, 0, 512, 512);
    c.clip();
    if (base) rect(0, 0, 512, 512, base);
  }
  function label(
    text: string,
    x: number,
    y: number,
    w: number,
    size: number,
    color = white,
    family = "Arial"
  ) {
    c.fillStyle = color;
    c.font = "900 " + size + "px " + family + ",sans-serif";
    c.save();
    c.translate(x, y);
    c.scale(w / c.measureText(text).width, 1);
    c.fillText(text, 0, 0);
    c.restore();
  }
  function disc(x: number, y: number, r: number, color: string) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
  function ring(
    x: number,
    y: number,
    a: number,
    b: number,
    angle: number,
    color: string,
    w = 3
  ) {
    c.strokeStyle = color;
    c.lineWidth = w;
    c.beginPath();
    c.ellipse(x, y, a, b, angle, 0, Math.PI * 2);
    c.stroke();
  }
  const lights = (y: number) => {
    for (let i = 0; i < 23; i++) disc(14 + i * 22, y, 6, "#ffeba3");
  };
  start(panel.square, "#101326");
  rect(0, 18, 512, 13, "#ff4a17");
  label("TIMES", 21, 195, 470, 201);
  label("SQUARE", 20, 352, 472, 191);
  rect(0, 382, 512, 122, "#f62912");
  label("★  42 ST  ★", 32, 472, 447, 86);
  start(panel.ticker, "#030b16");
  label(
    "• NYC   ✦   LIVE   /   ON BROADWAY   +   42 ST   /",
    8,
    397,
    496,
    367,
    "#ffab2a",
    "Consolas"
  );
  start(panel.ny, "#ef1325");
  for (let i = 0; i < 17; i++)
    ring(253, 231, 118 + 14 * i, 118 + 14 * i, 0, "#ff805150", 3);
  label("NEW", 39, 194, 433, 194);
  label("YORK", 31, 389, 443, 242);
  label(
    "T H E   C I T Y   T H A T   N E V E R   S L E E P S",
    44,
    465,
    419,
    34
  );
  start(panel.theater, "#3c1020");
  for (let i = 0; i < 30; i++)
    rect(i * 18, 0, 16, 512, i % 3 ? "#ac182ab0" : "#651325cc");
  for (let i = -1; i <= 1; i++) {
    c.fillStyle = "#ffca6c42";
    c.beginPath();
    c.moveTo(256 + i * 193, 0);
    c.lineTo(110 - i * 128, 512);
    c.lineTo(356 - i * 128, 512);
    c.fill();
  }
  rect(0, 117, 512, 262, ink);
  lights(127);
  lights(369);
  label("★   NOW   PLAYING   ★", 68, 193, 376, 44, yellow);
  label("BROADWAY", 20, 315, 472, 144, white, "Georgia");
  label("M U S I C A L", 82, 458, 348, 56);
  start(panel.orbit, "#0044cb");
  for (let i = 0; i < 29; i++)
    ring(
      264,
      201,
      161,
      Math.abs(Math.cos(i * 0.11)) * 162,
      -0.45,
      "#a5ffffed",
      2
    );
  ring(270, 201, 315, 57, -0.52, yellow, 9);
  disc(425, 77, 22, yellow);
  label("ORBIT", 22, 482, 468, 148);
  start(panel.citrus, "#18bbaa");
  for (let i = 0; i < 26; i++)
    ring(280, 250, 166 + i * 11, 166 + i * 11, 0, "#05869469", 3);
  disc(308, 177, 170, white);
  disc(308, 177, 159, "#ff8117");
  for (let i = 0; i < 10; i++) {
    c.save();
    c.translate(308, 177);
    c.rotate(i * 0.6283);
    rect(-3, 0, 6, 162, white);
    c.restore();
  }
  disc(308, 177, 19, white);
  label("CITRUS", 21, 464, 470, 164);
  start(panel.record, "#b72690");
  disc(315, 306, 227, ink);
  for (let i = 0; i < 27; i++)
    ring(315, 306, 79 + i * 5.4, 79 + i * 5.4, 0, "#7a52e2b5", 2);
  disc(315, 306, 64, "#ff750e");
  disc(315, 306, 13, ink);
  label("AFTER", 26, 109, 394, 121);
  label("DARK", 24, 220, 287, 121);
  label("JAZZ   /   10 PM", 21, 486, 309, 51, yellow);
  start(panel.steps, "#df0b1f");
  label("tkts", 32, 394, 442, 418);
  start(panel.broadway, ink);
  for (let i = 0; i < 33; i++)
    for (const x of [14, 498]) disc(x, 7 + i * 15.5, 6, yellow);
  for (const [i, l] of [..."BROADWAY"].entries())
    label(l, 81, 63 + i * 62, 350, 73, yellow);
  start(panel.ribbon, white);
  for (let i = 0; i < 30; i++)
    ring(245, 207, 192, 67, i * 0.097, i % 3 ? ink : "#fd5124", 5);
  label("SX   /   01", 32, 487, 448, 95, ink, "Consolas");
  start(panel.spectrum, "#15123c");
  for (let i = 0; i < 51; i++) {
    const h = 99 + 137 * Math.cos(0.26 * i) + 101 * Math.sin(i * 0.38);
    rect(
      i * 10.3,
      215 - Math.abs(h) * 0.5,
      6,
      Math.abs(h) + 25,
      "hsl(" + (169 + i * 3) + " 97% 65%)"
    );
  }
  label("W A V E", 29, 464, 455, 109);
  start(panel.subway, "#0a1016");
  label("Times Sq – 42 St", 19, 169, 473, 139);
  for (const [i, l] of [..."123NQR7"].entries()) {
    const x = 44 + i * 71;
    c.save();
    c.translate(x, 352);
    c.scale(1, 2.57);
    disc(0, 0, 32, i < 3 ? "#ea162e" : i === 6 ? "#a42c98" : yellow);
    label(l, -17, 16, 34, 44, i > 2 && i < 6 ? ink : white);
    c.restore();
  }
  start(panel.taxiStand, yellow);
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 8; i++)
      rect((2 * i + j) * 32, 14 + j * 42, 32, 42, ink);
  label("TAXI", 21, 356, 470, 311, ink);
  label("★   STAND   ★", 22, 476, 468, 113, ink);
  start(panel.bus, "#004b8d");
  rect(14, 15, 484, 298, white);
  label("M23", 30, 275, 452, 306, "#004b8d");
  label("23 STREET", 20, 461, 472, 131);
  start(panel.pier, "#113945");
  for (const y of [15, 477]) rect(16, y, 480, 18, "#ffc271");
  label("EAST RIVER", 27, 154, 458, 119);
  label("FERRY", 20, 427, 472, 312, "#ffc271");
  let seed = 293;
  const rand = () => hash(++seed);
  start(panel.grass, "#759642");
  for (let i = 0; i < 16000; i++)
    rect(
      rand() * 512,
      rand() * 512,
      rand() * 6 + 1,
      rand() * 3 + 1,
      i % 3 ? "#305a343f" : "#e7db694f"
    );
  c.restore();
  return paper;
}
