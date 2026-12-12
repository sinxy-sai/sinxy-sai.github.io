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
};
export function retailAtlas() {
  const sheet = document.createElement("canvas");
  sheet.width = 2048;
  sheet.height = 1024;
  const c = sheet.getContext("2d")!;
  const white = "#fffdf4",
    red = "#e10619",
    black = "#11191e",
    yellow = "#ffcc12";
  function start(tile: number, bg: string, height = 128) {
    const index = tile - sign.shack;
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
  return sheet;
}
