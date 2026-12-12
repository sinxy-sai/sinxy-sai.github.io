// The shop fascias, perpendicular light boxes and landmark signs share a
// mipmapped sheet. Paint them in their final aspect before packing the cells.
export const sign = {
  shack: 70,
  starbucks: 71,
  mcdonalds: 72,
  dunkin: 73,
  uniqlo: 74,
  zara: 75,
  muji: 76,
  target: 77,
  cvs: 78,
  uniqloBox: 79,
  arches: 80,
  bullseye: 81,
  burger: 82,
  met: 83,
  path: 84,
  hm: 85,
  dior: 86,
  vuitton: 87,
  trianon: 88,
  binding: 89,
  lock: 90,
  cannage: 91,
  diorFlag: 92,
  east34: 93,
  east40: 94,
  fifth: 95,
  palace: 96,
  skyline: 97,
  stereo: 98,
  cola: 99,
  marquee: 100,
  tickets: 101,
};
export function retailAtlas() {
  const sheet = document.createElement("canvas");
  sheet.width = 2048;
  sheet.height = 2048;
  const c = sheet.getContext("2d")!;
  const white = "#fffdf4",
    red = "#e10619",
    black = "#11191e",
    yellow = "#ffcc12";
  function start(tile: number, bg: string, height = 128) {
    const index = tile - sign.shack;
    c.restore();
    c.save();
    c.setTransform(
      1,
      0,
      0,
      256 / height,
      (index % 4) * 512,
      Math.floor(index / 4) * 256
    );
    c.fillStyle = bg;
    c.fillRect(0, 0, 512, height);
    c.beginPath();
    c.rect(0, 0, 512, height);
    c.clip();
  }
  function label(
    word: string,
    x: number,
    y: number,
    w: number,
    h: number,
    ink = white,
    font = "900 100px Arial"
  ) {
    c.save();
    c.textAlign = "center";
    c.textBaseline = "alphabetic";
    c.font = font;
    const m = c.measureText(word);
    const ascent = m.actualBoundingBoxAscent,
      descent = m.actualBoundingBoxDescent;
    c.translate(x, y);
    c.scale(w / m.width, h / (ascent + descent));
    c.fillStyle = ink;
    c.fillText(word, 0, (ascent - descent) / 2);
    c.restore();
  }
  function burger(x: number, y: number, size: number) {
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    c.strokeStyle = "#92db49";
    c.lineWidth = 0.066;
    c.lineJoin = c.lineCap = "round";
    c.beginPath();
    c.moveTo(-0.47, -0.105);
    c.bezierCurveTo(-0.44, -0.51, 0.44, -0.51, 0.47, -0.105);
    c.closePath();
    c.moveTo(-0.47, 0.17);
    c.lineTo(0.47, 0.17);
    c.quadraticCurveTo(0.46, 0.37, 0.31, 0.37);
    c.lineTo(-0.31, 0.37);
    c.quadraticCurveTo(-0.46, 0.37, -0.47, 0.17);
    c.moveTo(-0.47, 0.04);
    for (let i = 0; i < 5; i++)
      c.quadraticCurveTo(
        -0.376 + i * 0.188,
        i % 2 ? -0.06 : 0.14,
        -0.282 + i * 0.188,
        0.04
      );
    c.stroke();
    c.restore();
  }
  function arches(x: number, y: number, size: number) {
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    c.fillStyle = yellow;
    c.beginPath();
    c.moveTo(-0.49, 0.42);
    c.bezierCurveTo(-0.49, -0.54, -0.14, -0.68, 0, -0.15);
    c.bezierCurveTo(0.14, -0.68, 0.49, -0.54, 0.49, 0.42);
    c.lineTo(0.37, 0.42);
    c.bezierCurveTo(0.37, -0.52, 0.066, -0.61, 0.066, 0.34);
    c.lineTo(-0.066, 0.34);
    c.bezierCurveTo(-0.066, -0.61, -0.37, -0.52, -0.37, 0.42);
    c.fill();
    c.restore();
  }
  function target(x: number, y: number, r: number) {
    for (const k of [1, 2 / 3, 1 / 3]) {
      c.fillStyle = k === 2 / 3 ? white : red;
      c.beginPath();
      c.arc(x, y, r * k, 0, Math.PI * 2);
      c.fill();
    }
  }
  start(sign.shack, black);
  label("SHAKE", 112, 65, 180, 59);
  burger(256, 65, 87);
  label("SHACK", 403, 65, 181, 59);
  start(sign.starbucks, "#006241");
  label("STARBUCKS", 256, 64, 464, 63);
  start(sign.mcdonalds, "#381e1d");
  arches(66, 62, 93);
  label("McDonald’s", 306, 65, 366, 61);
  start(sign.dunkin, white);
  label("DUNK", 169, 64, 286, 75, "#ff6417");
  label("IN’", 398, 64, 169, 75, "#df1173");
  start(sign.uniqlo, red);
  label("UNIQLO", 256, 64, 384, 80);
  start(sign.zara, "#111015");
  label("ZARA", 256, 63, 314, 97, white, "100px 'Times New Roman'");
  start(sign.muji, "#7e0021");
  label("MUJI", 256, 64, 302, 80);
  start(sign.target, white);
  target(89, 64, 48);
  label("Target", 314, 67, 299, 84, red);
  start(sign.cvs, white);
  label("CVS", 119, 64, 178, 70, "#ca0014");
  label("pharmacy", 347, 71, 252, 57, "#ca0014", "700 100px Arial");
  start(sign.uniqloBox, red, 512);
  label("UNI", 256, 144, 373, 173);
  label("QLO", 256, 357, 390, 185);
  start(sign.arches, "#c80912", 512);
  arches(256, 250, 415);
  start(sign.bullseye, white, 512);
  target(256, 256, 196);
  start(sign.burger, black, 512);
  burger(256, 256, 398);
  start(sign.met, "#df0028", 1120);
  label("THE", 256, 342, 454, 201, white, "bold 100px 'Times New Roman'");
  label("MET", 256, 550, 462, 201, white, "bold 100px 'Times New Roman'");
  start(sign.path, "#133858", 70);
  label("PATH", 76, 36, 118, 41);
  label("WORLD TRADE CENTER", 325, 36, 323, 30);
  start(sign.hm, white);
  label("H&M", 256, 64, 258, 99, "#d70a29", "italic 900 100px Arial");
  const serif = "100px 'Times New Roman', serif";
  start(sign.dior, "#fff8e8", 152);
  label("DIOR", 256, 76, 420, 114, "#211e1e", serif);
  start(sign.diorFlag, "#14131b", 690);
  label("DIOR", 256, 335, 413, 122, white, serif);
  start(sign.vuitton, "#17171d", 98);
  label("LOUIS VUITTON", 256, 49, 474, 51, white, "600 100px Arial");
  // Grey jacquard, stitched leather rails and the polished S-lock.
  start(sign.trianon, "#bcbab3", 256);
  for (let i = 0; i < 512; i += 3) {
    c.fillStyle = "#57352329";
    c.fillRect(i, 0, 1, 256);
    c.fillStyle = "#fffef853";
    c.fillRect(0, i, 512, 1);
  }
  for (let j = 0; j <= 4; j++) {
    for (let i = 0; i <= 8; i++) {
      const x = 64 * i,
        y = 64 * j;
      c.save();
      c.translate(x, y);
      c.fillStyle = "#78716b";
      if ((i + j) % 2) {
        if (i % 2) c.rotate(Math.PI / 4);
        for (let n = 0; n < 4; n++) {
          c.beginPath();
          c.ellipse(0, 12, 6, 10, 0, 0, Math.PI * 2);
          c.fill();
          c.rotate(Math.PI / 2);
        }
      } else if (j % 2) {
        c.rotate(Math.PI / 4);
        c.fillRect(-16, -16, 32, 32);
        c.fillStyle = "#c9c7bf";
        for (let n = 0; n < 4; n++) {
          c.beginPath();
          c.arc(7, 0, 5, 0, Math.PI * 2);
          c.fill();
          c.rotate(Math.PI / 2);
        }
      } else {
        c.fillStyle = "#686461";
        c.fill(
          new Path2D(
            "M-16 -12H-2L-3 -10H-7L-12 15H1L6 8H8L5 18H-22L-21 16H-17L-12 -10H-16Z M-8 -20H7V-18H3L10 2L18 -18H14V-20H26V-18H22L9 10H7L-4 -18H-8Z"
          )
        );
      }
      c.restore();
    }
  }
  start(sign.binding, "#392521", 36);
  for (const y of [4, 30]) {
    c.fillStyle = "#bc7947";
    for (let i = 0; i < 512; i += 8) c.fillRect(i, y, 5, 1.25);
  }
  const stud = (x: number, y: number, r: number) => {
    const g = c.createRadialGradient(x - r * 0.33, y - r * 0.5, 0, x, y, r);
    g.addColorStop(0, white);
    g.addColorStop(0.46, "#e4d4ac");
    g.addColorStop(0.8, "#776452");
    g.addColorStop(1, "#291d1b");
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  };
  for (let i = 16; i < 512; i += 32) stud(i, 18, 6.6);
  start(sign.lock, "#33241c", 540);
  const nickel = c.createLinearGradient(0, 0, 350, 592);
  for (const [i, col] of [
    "#8a7562",
    white,
    "#b6aaa2",
    "#756252",
    "#ffe3ac",
    "#f1dab8",
    "#826c58",
  ].entries())
    nickel.addColorStop(i / 6, col);
  c.fillStyle = nickel;
  c.beginPath();
  c.roundRect(11, 11, 490, 518, 42);
  c.fill();
  for (const x of [52, 460])
    for (const y of [52, 197, 300, 483]) stud(x, y, 23);
  c.fillStyle = "#533e2f";
  c.fillRect(0, 240, 512, 17);
  c.fillRect(103, 78, 306, 264);
  c.fillStyle = nickel;
  c.fillRect(113, 86, 286, 239);
  label("L", 227, 226, 106, 136, "#432f1f", "italic bold " + serif);
  label("V", 277, 190, 146, 128, "#432f1f", "bold " + serif);
  stud(256, 405, 72);
  c.fillStyle = "#211917";
  c.beginPath();
  c.arc(256, 391, 18, 0, Math.PI * 2);
  c.fill();
  c.fillRect(246, 396, 20, 48);
  start(sign.cannage, "#d5aa72", 660);
  const silk = c.createLinearGradient(0, 0, 512, 0);
  for (const [i, col] of [
    "#845743",
    "#d7a16c",
    "#fff2c2",
    "#e4b379",
    "#784b3c",
  ].entries())
    silk.addColorStop(i / 4, col);
  c.fillStyle = silk;
  c.fillRect(0, 0, 512, 660);
  c.strokeStyle = "#73452370";
  c.lineWidth = 3;
  c.beginPath();
  for (let j = -10; j <= 10; j++) {
    for (const k of [-1, 1]) {
      c.moveTo(j * 108, 0);
      c.lineTo(j * 108 + k * 660, 660);
      c.rect(j * 108 + 54 + 5 * k, 0, 1, 660);
      c.rect(0, j * 108 + 54 + 5 * k, 512, 1);
    }
  }
  c.stroke();
  for (const [i, name] of ["E 34 St", "E 40 St", "5 Av"].entries()) {
    start(sign.east34 + i, "#155940");
    c.strokeStyle = "#efedcf";
    c.lineWidth = 5;
    c.strokeRect(9, 6, 494, 116);
    label(name, 256, 64, i === 2 ? 224 : 343, 78);
  }
  const bulbs = (y: number, n: number, r: number) => {
    for (let i = 0; i < n; i++) {
      c.fillStyle = "#ffeca7";
      c.beginPath();
      c.arc(((i + 0.5) * 512) / n, y, r, 0, Math.PI * 2);
      c.fill();
    }
  };
  // Two narrow projecting theatre blades. Set each glyph upright.
  for (const [j, word] of ["PALACE", "BROADWAY"].entries()) {
    start(j ? sign.tickets : sign.palace, j ? "#0b2445" : "#a00c23", 2048);
    for (const x of [17, 48, 453, 484]) {
      c.fillStyle = j ? "#48dff9" : "#ffad30";
      c.fillRect(x, 0, 9, 2048);
    }
    for (const [i, ch] of [...word].entries()) {
      const y = 118 + (1750 * (i + 0.5)) / word.length;
      label(
        ch,
        267,
        y + 16,
        308,
        1410 / word.length,
        "#110622",
        "bold " + serif
      );
      label(ch, 252, y, 308, 1410 / word.length, white, "bold " + serif);
    }
    bulbs(72, 12, 12);
    bulbs(1966, 12, 12);
  }
  start(sign.skyline, black, 512);
  const sky = c.createLinearGradient(0, 0, 0, 512);
  for (const [j, col] of [
    "#111242",
    "#39347b",
    "#db4767",
    "#fea632",
    "#241332",
  ].entries())
    sky.addColorStop(j * 0.25, col);
  c.fillStyle = sky;
  c.fillRect(0, 0, 512, 512);
  c.fillStyle = "#ffdb82";
  c.beginPath();
  c.arc(285, 329, 148, 0, Math.PI * 2);
  c.fill();
  for (let i = 0; i < 26; i++) {
    const x = i * 21,
      top = 203 + Math.sin(i * 74) * 55 + ((i + 1) % 4) * 29;
    c.fillStyle = "#352154";
    c.fillRect(x, top, 24, 360);
    c.fillStyle = "#ffb850";
    for (let j = 0; j < 12; j++) c.fillRect(x + 2, top + j * 10 + 6, 13, 4);
  }
  for (const [x, y] of [
    [22, 313],
    [83, 201],
    [163, 281],
    [256, 121],
    [346, 238],
    [428, 192],
    [501, 266],
  ]) {
    c.fillStyle = "#0a1229";
    c.fillRect(x - 34, y + 104, 68, 380);
    c.fillRect(x - 24, y + 66, 48, 108);
    c.fillRect(x - 15, y + 44, 30, 71);
    c.fillRect(x - 4, y, 8, 50);
    for (let i = 0; i < 5; i++) {
      c.fillStyle = i % 2 ? "#de6957" : "#fff8be";
      c.fillRect(x - 11 + i * 5, y + 52, 2, 224);
    }
  }
  c.fillStyle = "#090e25";
  c.fillRect(0, 415, 512, 101);
  label("M A N H A T T A N", 256, 460, 449, 43, white, serif);
  label("MIDNIGHT", 256, 72, 446, 86, white, "bold " + serif);
  start(sign.stereo, "#1b063c", 512);
  for (let j = 0; j < 42; j++) {
    c.strokeStyle = "hsl(" + (183 + j * 2) + ",94%,61%)";
    c.lineWidth = 4;
    c.beginPath();
    for (let x = -5; x <= 522; x += 3) {
      const y =
        254 +
        Math.sin(x * 0.016 + j * 0.073) * 91 +
        Math.cos(0.043 * x) * j * 0.6 +
        (j - 20) * 3;
      c.lineTo(x, y);
    }
    c.stroke();
  }
  const chrome = c.createLinearGradient(141, 162, 373, 357);
  for (const [i, col] of [
    "#0a1844",
    "#76c8ff",
    "#fbffff",
    "#5156ed",
    "#111143",
    "#ee5fc5",
  ].entries())
    chrome.addColorStop(i / 5, col);
  c.save();
  c.translate(256, 228);
  c.rotate(-0.38);
  for (const line of [48, 27]) {
    c.strokeStyle = line === 48 ? "#16092a" : chrome;
    c.lineWidth = line;
    c.beginPath();
    c.arc(0, 0, 144, -3.47, 0.36);
    c.stroke();
  }
  for (const s of [-1, 1])
    for (let j = 0; j < 4; j++) {
      c.fillStyle = j % 2 ? "#0b0e28" : chrome;
      c.beginPath();
      c.roundRect(s * (163 - j * 21) - 19, 24 - 9 * j, 39, 97 + 16 * j, 17);
      c.fill();
    }
  c.restore();
  label("S T E R E O", 256, 451, 450, 78);
  start(sign.cola, "#cf0017", 512);
  const redLight = c.createRadialGradient(256, 207, 30, 256, 207, 285);
  redLight.addColorStop(0, "#ff7032");
  redLight.addColorStop(1, "#c0000e");
  c.fillStyle = redLight;
  c.fillRect(0, 0, 512, 512);
  c.fillStyle = white;
  c.fill(
    new Path2D(
      "M-10 357 C 227 202 348 449 533 251 L534 285 C383 475 186 258 -10 375Z"
    )
  );
  c.save();
  c.translate(268, 242);
  c.rotate(0.24);
  const glass = c.createLinearGradient(-61, 0, 61, 0);
  for (const [i, col] of [
    "#190e14",
    "#844125",
    "#160814",
    "#351013",
    "#8c4527",
    "#130810",
  ].entries())
    glass.addColorStop(i / 5, col);
  c.fillStyle = glass;
  c.fill(
    new Path2D(
      "M-23 -199 L23 -199 Q25 -100 54 -69 C82 -18 31 42 58 131 Q70 179 48 181 L-48 181 Q-70 179 -58 131 C-31 42 -82 -18 -54 -69 Q-25 -100 -23 -199Z"
    )
  );
  c.fillStyle = "#ffede0";
  c.fillRect(-26, -207, 52, 14);
  c.fillStyle = "#ff4727";
  c.fillRect(-26, -202, 52, 10);
  c.fillStyle = "#ffe3bdae";
  c.fillRect(-14, -186, 6, 61);
  for (let i = -2; i <= 2; i++) c.fillRect(16 * i, 80, 4, 76);
  c.restore();
  c.save();
  c.translate(256, 249);
  c.rotate(-0.16);
  const script =
    "italic bold 110px 'Brush Script MT', 'Times New Roman', serif";
  label("Coca-Cola", 2, 7, 474, 117, "#a7000b", script);
  label("Coca-Cola", 0, 0, 474, 117, white, script);
  c.restore();
  label("I C E   C O L D", 256, 469, 226, 24);
  start(sign.marquee, "#42152a", 108);
  c.fillStyle = "#fff3cb";
  c.fillRect(0, 15, 512, 78);
  label("★   ON  BROADWAY   ★", 256, 54, 472, 44, black, "bold " + serif);
  bulbs(8, 36, 3.4);
  bulbs(100, 36, 3.4);
  c.restore();
  return sheet;
}
