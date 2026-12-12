import { hash, type V } from "./airship";
import type { Crown, Panel } from "./blocks";

// Store the canopy's upper envelope on a metre grid. The camera passes
// below the treetops and reverses direction at the lake, so store both
// horizons and let the shader pick the one facing the sun.
export function canopyLight(faces: Panel[]) {
  const crowns = new Set<Crown>();
  for (const f of faces) if (f.crown) crowns.add(f.crown);
  let left = 0,
    right = 0,
    south = 0,
    north = 0;
  for (const {
    center: [x, , z],
    radius: r,
  } of crowns) {
    left = Math.min(left, x - r);
    right = Math.max(right, x + r);
    south = Math.min(south, z - r);
    north = Math.max(north, z + r);
  }
  left = Math.floor(left) - 4;
  south = Math.floor(south) - 15;
  const stride = Math.ceil(right) - left + 5;
  const tops = new Float32Array(stride * (Math.ceil(north) - south + 16));
  for (const {
    center: [x, y, z],
    radius: r,
    height: h,
  } of crowns) {
    for (let j = Math.ceil(z - r); j <= z + r; j++) {
      const row = (j - south) * stride - left;
      for (let i = Math.ceil(x - r); i <= x + r; i++) {
        const falloff = 1 - ((i - x) ** 2 + (j - z) ** 2) / (r * r);
        if (falloff > 0)
          tops[row + i] = Math.max(tops[row + i], y + h * Math.sqrt(falloff));
      }
    }
  }
  return ([x, y, z]: V): V => {
    const k = (Math.round(z) - south) * stride + Math.round(x) - left;
    const sky = Math.max(0, tops[k] - y - 0.29);
    const horizon = (step: number) =>
      Math.max(
        0,
        (tops[k + step * 2] - y - 0.54) / 2,
        (tops[k + step * 5] - y - 1.29) / 5,
        (tops[k + step * 11] - y - 2.65) / 11
      );
    return [
      1 / (1 + 0.47 * sky),
      1 / (1 + horizon(stride) * 2.7),
      1 / (1 + horizon(-stride) * 2.7),
    ];
  };
}

// A seamless relief map of overlapping twigs. Red is the leaf edge and
// midrib, green the shade of the spray, blue its tint. Repeating the same
// sprig on the far boundary keeps filtering continuous across each seam.
export function foliageMap() {
  const sheet = document.createElement("canvas");
  const size = 1024;
  sheet.width = sheet.height = size;
  const c = sheet.getContext("2d")!;
  c.fillStyle = "#192f66";
  c.fillRect(0, 0, size, size);
  let seed = 1488;
  const rand = () => hash(++seed);
  function sprig() {
    const count = 5 + Math.floor(rand() * 6);
    const shade = rand() * 122 + 69;
    const hue = rand() * 190 + 29;
    for (let j = 0; j < count; j++) {
      const t = j / count;
      const x = 37 * t;
      const r = (7 + rand() * 13) * (1 - 0.29 * t);
      const a = (j % 2 ? 1 : -1) * (0.41 + rand() * 0.97) * (1 - 0.55 * t);
      const value = 42 + rand() * 141;
      c.save();
      c.translate(x, 0);
      c.rotate(a);
      c.scale(r, r * (0.48 + rand() * 0.27));
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(0.49, -0.8, 1.42, -0.46, 1.92, 0.04);
      c.bezierCurveTo(1.29, 0.57, 0.51, 0.76, 0, 0);
      const tone = (light: number) =>
        "rgb(" + light + "," + (shade + 46 * t) + "," + hue + ")";
      c.fillStyle = tone(value);
      c.fill();
      c.beginPath();
      c.moveTo(0.08, 0);
      c.bezierCurveTo(0.52, -0.72, 1.37, -0.41, 1.91, 0.04);
      c.quadraticCurveTo(1, -0.14, 0.08, 0);
      c.fillStyle = tone(value + 61);
      c.fill();
      c.restore();
    }
  }
  for (let i = 0; i < 1490; i++) {
    const x = rand() * size,
      y = rand() * size,
      a = rand() * Math.PI * 2;
    const start = seed;
    for (const u of [x, x + (x < size / 2 ? size : -size)])
      for (const v of [y, y + (y < size / 2 ? size : -size)]) {
        if (u < -83 || u > size + 83 || v < -83 || v > size + 83) continue;
        seed = start;
        c.setTransform(
          Math.cos(a),
          Math.sin(a),
          -Math.sin(a),
          Math.cos(a),
          u,
          v
        );
        sprig();
      }
  }
  return sheet;
}
