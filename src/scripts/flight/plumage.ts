import { hash } from "./airship";

// Unwrap each side of the body from the spine to the breastbone. Draw
// forward over the previous row, so the tips overlap towards the tail.
export function plumage() {
  const map = document.createElement("canvas");
  map.width = 2048;
  map.height = 1024;
  const c = map.getContext("2d")!;
  let seed = 830;
  const rand = () => hash(++seed);
  const gradient = c.createLinearGradient(0, 0, 0, map.height);
  gradient.addColorStop(0, "#638098");
  gradient.addColorStop(0.39, "#41566f");
  gradient.addColorStop(0.54, "#36495b");
  gradient.addColorStop(0.64, "#d3c3a5");
  gradient.addColorStop(1, "#f9ead2");
  c.fillStyle = gradient;
  c.fillRect(0, 0, map.width, map.height);

  // A dark cap swept back behind the eye, a tapered moustache and a
  // cream cheek. Coordinates correspond to the profile in falcon-mesh.
  const marking = (x: number, v: number) => {
    const cheek = 0.479 + 0.155 * Math.exp(-(((x - 0.039) / 0.081) ** 2));
    const collar = 0.585 + 0.069 * Math.sin((x - 0.32) * 3);
    if (x < -0.065 && v < 0.68 - (x + 0.065) * 0.8) return "#162637";
    if (x < 0.356 && v < cheek + 0.042 + 0.029 * Math.cos(x * 19))
      return v < 0.26 ? "#415771" : v < 0.36 ? "#2c425c" : "#162538";
    if (x > 0.24 && v < collar + 0.034 * Math.sin(x * 21))
      return v < 0.31 ? "#617994" : "#425c76";
    if (x < 0.25) return v < 0.74 ? "#fff1d3" : "#f6e6ce";
    return v < 0.77 ? "#e2d1b3" : "#f4e6cd";
  };
  c.lineCap = "round";
  for (let x = 1.46; x > -0.26;) {
    const scale = x < 0.24 ? 0.49 : 0.88 + 0.13 * Math.sin(x * 6);
    const step = 33 * scale;
    for (let h = -step; h < map.height + step; h += step) {
      const v = (h + step * rand()) / map.height;
      const u = x + scale * (rand() - 0.5) * 0.027;
      const w = step * (1.04 + rand() * 0.46);
      const length = scale * (96 + rand() * 53);
      const throat = v > 0.49 && u < 0.28;
      const slant = 0.17 * Math.sin(v * 6) + 0.23 * (rand() - 0.5);
      c.save();
      c.translate((u + 0.2) * 1280, v * map.height);
      c.rotate(slant + (throat ? 0.93 : 0.55 * Math.sin(v * Math.PI)));
      c.scale(length, w);
      c.beginPath();
      c.moveTo(-0.3, 0);
      c.bezierCurveTo(0.18, -0.79, 0.84, -0.72, 1, 0.04);
      c.bezierCurveTo(0.78, 0.54, 0.36, 0.72, -0.3, 0);
      c.fillStyle = marking(u + 0.021, v);
      c.fill();
      c.clip();
      c.fillStyle = rand() < 0.54 ? "#09182b" : "#fbe6c9";
      c.globalAlpha = 0.025 + rand() * 0.112;
      c.fillRect(-0.32, -0.75, 1.4, 1.5);
      c.globalAlpha = 1;
      // The throat is unmarked. Breast spots give way to curved bars
      // along the flanks, following the direction of each feather.
      if (u > 0.214 && v > 0.61 && (u > 0.4 || rand() > 0.41)) {
        c.strokeStyle = u < 0.38 ? "#775a42" : "#293348";
        c.lineWidth = 0.064 + 0.065 * rand();
        c.beginPath();
        if (u < 0.38) {
          c.moveTo(0.51, -0.07);
          c.quadraticCurveTo(0.7, 0.02, 0.81, 0.036);
        } else {
          c.moveTo(0.51, -0.53);
          c.quadraticCurveTo(0.94, -0.035, 0.54, 0.5);
        }
        c.stroke();
      }
      c.strokeStyle = "#10172540";
      c.lineWidth = 0.026;
      c.beginPath();
      c.moveTo(0.46, -0.563);
      c.quadraticCurveTo(1.34, -0.03, 0.59, 0.416);
      c.stroke();
      c.strokeStyle = "#fff2d931";
      c.lineWidth = 0.013;
      c.beginPath();
      c.moveTo(0.24, 0);
      c.quadraticCurveTo(0.66, -0.07, 0.97, 0.036);
      c.stroke();
      for (const side of [-1, 1]) {
        c.beginPath();
        for (let k = 0; k < 16; k++) {
          const t = 0.15 + k * 0.046 + 0.021 * rand();
          c.moveTo(t, -0.01);
          c.quadraticCurveTo(
            t + 0.22,
            0.14 * side,
            t + 0.34 + 0.1 * rand(),
            0.57 * side
          );
        }
        c.strokeStyle = side < 0 ? "#e6eff520" : "#03142735";
        c.lineWidth = 0.012;
        c.stroke();
      }
      c.restore();
    }
    x -= scale * 0.035;
  }
  return map;
}
