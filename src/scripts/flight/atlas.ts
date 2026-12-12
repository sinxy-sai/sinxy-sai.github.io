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
};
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
      1,
      ((n - 1) % 4) * size,
      Math.floor((n - 1) / 4) * size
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
  return paper;
}
