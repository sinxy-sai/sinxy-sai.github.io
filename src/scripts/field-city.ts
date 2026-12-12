import {
  clamp,
  ease,
  type FieldPose,
  type Layer,
  type Mark,
  type Stroke,
} from "./field-geometry";
import type { FieldFrame } from "./field-scenes";

type Point = [number, number];
type Building = {
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
  tier?: boolean;
};
const avenues = [-7.2, -5.17, -3.12, -0.94, 1.27, 3.31, 5.36, 7.17];
const streets = [
  -4.65, -3.64, -2.73, -1.79, -0.88, 0, 1.15, 2.13, 3.07, 4.11, 5.06,
];
const park = { x: -2.98, y: -0.79, w: 1.78, d: 0.68 };
const terminal: Building = {
  x: 1.45,
  y: 0.16,
  w: 1.58,
  d: 0.86,
  h: 0.72,
  tier: true,
};
const route: Point[] = [
  [-4.65, 0],
  [-2.9, 0],
  [-0.94, 0],
  [1.71, 0],
  [1.71, 0.16],
];
const district: Point[] = [
  [-7.5, -4.45],
  [-7.18, -4.92],
  [6.83, -4.92],
  [7.48, -4.34],
  [7.48, 4.78],
  [6.94, 5.37],
  [-6.96, 5.37],
  [-7.5, 4.91],
];
const diagonal: Point[] = [
  [-4.21, -4.86],
  [-4.95, -2.66],
  [-5.17, -1.67],
  [-5.91, 0.03],
  [-6.15, 1.71],
  [-6.98, 5.26],
];
const buildings: Building[] = [];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const hash = (n: number) => {
  const wave = Math.sin(n * 71.19 + 3.7) * 7921.131;
  return wave - Math.floor(wave);
};

// A fixed, illustrative model of the streets around Bryant Park and Grand Central.
for (let c = 0; c < avenues.length - 1; c++) {
  for (let r = 0; r < streets.length - 1; r++) {
    if ((c === 2 && r === 4) || (c === 4 && r === 5)) continue;
    const edge = avenues[c] + 0.16;
    const available = avenues[c + 1] - edge - 0.16;
    const row = streets[r] + 0.1;
    const depth = streets[r + 1] - row - 0.11;
    const seed = c * 131 + r * 29;
    const lots = hash(seed + 2) > 0.38 ? 3 : 2;
    const lot = available / lots;
    for (let i = 0; i < lots; i++) {
      const k = seed + i * 7;
      const x = edge + i * lot + 0.035 + hash(k) * 0.085;
      const y = row + hash(k + 1) * 0.13;
      const w = lot * (0.62 + hash(k + 2) * 0.25);
      const d = depth * (0.66 + hash(k + 4) * 0.24);
      const cluster = Math.exp(
        -((x - 0.4) ** 2 * 0.04 + (y - 0.43) ** 2 * 0.14)
      );
      const tower = hash(k + 9) > 0.83;
      const h =
        (0.23 + hash(k + 6) ** 2 * 1.25 + (tower ? 1.57 : 0)) *
        (0.63 + cluster * 0.53);
      buildings.push({ x, y, w, d, h, tier: tower });
    }
  }
}

export const cityProgress = (age: number) => clamp((age - 0.7) / 6.2);
export const cityLayer = (progress: number) =>
  progress < 0.31 ? "街道" : progress < 0.7 ? "街廓" : "车站";

export function cityFrame(
  width: number,
  height: number,
  portrait: boolean,
  pose: FieldPose,
  progress: number
): FieldFrame {
  const land = ease(pose.assembly);
  const model = ease((progress - 0.15) / 0.42);
  const fix = ease((progress - 0.61) / 0.39);
  const alpha = 1 - pose.scroll * 0.62;
  const pitch = mix(0.86, 0.54, model);
  const yaw = mix(-0.25, -0.47, model) + (pose.x - 0.5) * pose.pull * 0.075;
  const lift = Math.sqrt(1 - pitch * pitch);
  const cos = Math.cos(yaw),
    sin = Math.sin(yaw);
  const cx = fix * 1.35,
    cy = fix * 0.22;
  const landscapeUnit =
    Math.min(width / (portrait ? 17.7 : 19.1), height / 12.3) *
    (1 + fix * (portrait ? 0.13 : 0.24));
  // Keep the whole plate in frame as the camera approaches Grand Central.
  const horizontal = district.map(([x, y]) => x * cos - y * sin);
  const left = Math.min(...horizontal),
    right = Math.max(...horizontal);
  const margin = width * (portrait ? 0.055 : 0.064);
  const unit = Math.min(landscapeUnit, (width - 2 * margin) / (right - left));
  const center = Math.max(
    margin - left * unit,
    Math.min(
      width - margin - right * unit,
      width * 0.5 - (cx * cos - cy * sin) * unit
    )
  );
  const project = ([x, y]: Point, z = 0): Mark => ({
    x: center + (x * cos - y * sin) * unit,
    y:
      height * (0.55 + pose.scroll * 0.075) +
      (((x - cx) * sin + (y - cy) * cos) * pitch - z * lift) * unit,
  });
  const strokes: Stroke[] = [];
  const annotations: NonNullable<FieldFrame["annotations"]> = [];
  function draw(
    marks: Mark[],
    layer: Layer,
    opacity: number,
    weight: number,
    closed = false,
    fill = false,
    dash?: number[]
  ) {
    if (opacity > 0.018)
      strokes.push({
        marks,
        layer,
        opacity: opacity * alpha,
        weight,
        closed,
        fill,
        dash,
        dots: marks.length === 1,
      });
  }
  const map = (points: Point[], z = 0) =>
    points.map(point => project(point, z));
  const bounds = map(district);
  const deck = model * 0.84;
  const paper = map(district, deck);
  draw(bounds, "guide", land * 0.57, 1, true);
  roads(0, land * (1 - model * 0.6), model < 0.12);
  if (model > 0.02) {
    draw(paper, "paper", land * model * 0.87, 0, true, true);
    draw(paper, "guide", land * model * 0.76, 0.9, true);
    for (let i = 0; i < district.length; i++)
      draw(
        [bounds[i], paper[i]],
        "guide",
        land * model * 0.56,
        0.72,
        false,
        false,
        [3, 4]
      );
  }
  function roads(z: number, tone: number, fine: boolean) {
    for (const x of avenues) {
      draw(
        map(
          [
            [x, -4.78],
            [x, 5.24],
          ],
          z
        ),
        "ink",
        tone * 0.42,
        fine ? 0.55 : 0.9
      );
      if (fine)
        draw(
          map(
            [
              [x + 0.085, -4.78],
              [x + 0.085, 5.24],
            ],
            z
          ),
          "guide",
          tone * 0.36,
          0.51
        );
    }
    for (const y of streets) {
      draw(
        map(
          [
            [-7.35, y],
            [7.3, y],
          ],
          z
        ),
        y === 0 ? "ink" : "guide",
        tone * (y === 0 ? 0.77 : 0.54),
        y === 0 ? 1.18 : 0.69
      );
      if (fine)
        draw(
          map(
            [
              [-7.35, y - 0.085],
              [7.3, y - 0.085],
            ],
            z
          ),
          "guide",
          tone * 0.32,
          0.5
        );
    }
    draw(map(diagonal, z), "ink", tone * 0.69, 1.1, false, false, [5, 3]);
  }
  if (model > 0.02) roads(deck, land * model, true);

  const corners = ({
    x,
    y,
    w,
    d,
  }: Pick<Building, "x" | "y" | "w" | "d">): Point[] => [
    [x, y],
    [x + w, y],
    [x + w, y + d],
    [x, y + d],
  ];
  const modelInk = land * mix(0.16, 1, ease((progress - 0.04) / 0.3));
  for (const block of buildings)
    draw(map(corners(block), deck), "guide", modelInk * 0.31, 0.63, true);
  const parkOutline = map(corners(park), deck + 0.012);
  draw(parkOutline, "guide", land * 0.15, 0, true, true);
  draw(parkOutline, "ink", land * 0.62, 0.83, true);
  for (let i = 1; i < 12; i++) {
    const x = park.x + (i / 12) * park.w;
    draw(
      map(
        [
          [x, park.y + 0.04],
          [x - 0.05, park.y + park.d - 0.04],
        ],
        deck + 0.02
      ),
      "guide",
      land * 0.47,
      0.6
    );
  }
  if (model > 0.07) {
    const order = [...buildings, terminal].sort(
      (a, b) => (a.x - b.x) * sin + (a.y - b.y) * cos
    );
    for (const block of order) {
      const special = block === terminal;
      const activated = ease(
        (model - hash((block.x + block.y) * 81) * 0.38) / 0.62
      );
      if (activated < 0.032) continue;
      const h = block.h * activated;
      const floor = map(corners(block), deck),
        top = map(corners(block), deck + h);
      const weight = special ? 1.12 : 0.63;
      const ink = land * (0.46 + model * 0.4);
      const color = special ? "signal" : "ink";
      for (const [i, j, shade] of [
        [2, 3, 0.23],
        [3, 0, 0.11],
      ]) {
        const wall = [floor[i], floor[j], top[j], top[i]];
        draw(wall, "paper", ink, 0, true, true);
        draw(wall, color, ink * shade, 0, true, true);
        draw(wall, color, ink * 0.55, weight, true);
      }
      draw(top, "paper", ink, 0, true, true);
      draw(top, color, ink * (special ? 0.29 : 0.075), 0, true, true);
      draw(top, color, ink, weight, true);
      if (block.tier && unit > 14) {
        const cap = map(
          corners({
            x: block.x + block.w * 0.23,
            y: block.y + block.d * 0.22,
            w: block.w * 0.51,
            d: block.d * 0.53,
          }),
          deck + h + activated * 0.16
        );
        draw([top[3], cap[3], cap[2], top[2]], color, ink * 0.36, 0.54);
        draw(cap, color, ink * 0.64, 0.63, true);
      }
      if (h > 0.8 && unit > 24)
        for (let z = 0.28; z < h - 0.14; z += 0.27)
          draw(
            map(
              [
                [block.x, block.y + block.d],
                [block.x + block.w, block.y + block.d],
              ],
              deck + z
            ),
            color,
            ink * 0.29,
            0.51
          );
    }
  }

  const routeP = ease((progress - 0.44) / 0.5);
  const traced = Math.max(
    0,
    Math.min(route.length - 1, routeP * (route.length - 1))
  );
  const end = Math.min(route.length - 2, Math.floor(traced));
  const fraction = traced - end;
  const probe: Point = [
    mix(route[end][0], route[end + 1][0], fraction),
    mix(route[end][1], route[end + 1][1], fraction),
  ];
  const path = [...route.slice(0, end + 1), probe];
  draw(map(path, 0.025), "signal", routeP * 0.43, 1, false, false, [3, 5]);
  draw(map(path, deck + 0.03), "signal", routeP, portrait ? 1.72 : 2.05);
  const marker = project(probe, deck + 0.035);
  const waypoint = project(
    [terminal.x + terminal.w * 0.46, terminal.y + terminal.d * 0.43],
    deck + terminal.h + 0.14
  );
  if (routeP > 0.1) draw([marker], "signal", routeP, 4.5, false, true);
  if (fix > 0.1) {
    const sx = Math.min(width - 52, waypoint.x + 46);
    const sy = Math.max(height * 0.18, waypoint.y - (portrait ? 32 : 55));
    draw(
      [waypoint, { x: sx - 9, y: sy }, { x: sx + 28, y: sy }],
      "signal",
      fix,
      0.98
    );
    draw([waypoint], "signal", fix, 4.9, false, true);
    annotations.push({
      x: sx,
      y: sy - 7,
      text: "GCT",
      layer: "signal",
      opacity: fix * alpha,
    });
  }
  const x42 = project([-4.55, 0], deck + 0.024);
  const parkMark = project([-2.22, -0.35], deck + 0.024);
  annotations.push({
    x: x42.x - 2,
    y: x42.y - 7,
    text: "42 ST",
    opacity: land * alpha * 0.78,
  });
  if (unit > 25 && model < 0.46)
    annotations.push({
      x: parkMark.x,
      y: parkMark.y + 2,
      text: "BRYANT PARK",
      align: "center",
      opacity: land * alpha * (1 - model * 2),
    });
  const ruleX = width * (portrait ? 0.096 : 0.104),
    ruleY = height * 0.86;
  draw(
    [
      { x: ruleX, y: ruleY },
      { x: ruleX + 79, y: ruleY },
    ],
    "guide",
    land * 0.8,
    0.8
  );
  for (let i = 0; i < 3; i++) {
    const x = ruleX + i * 39.5;
    draw(
      [
        { x, y: ruleY - 4 },
        { x, y: ruleY + 5 },
      ],
      "guide",
      land * 0.82,
      0.8
    );
  }
  const tick = ruleX + progress * 79;
  draw(
    [
      { x: tick, y: ruleY - 5 },
      { x: tick, y: ruleY + 6 },
    ],
    "signal",
    land,
    1.6
  );
  annotations.push({
    x: ruleX,
    y: ruleY + 22,
    text: "MIDTOWN / SCHEMATIC",
    opacity: land * alpha * 0.78,
  });
  return { strokes, annotations, readout: `纽约中城 / ${cityLayer(progress)}` };
}
