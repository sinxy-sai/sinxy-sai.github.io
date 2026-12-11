import {
  clamp,
  ease,
  fieldStrokes,
  type FieldPose,
  type Layer,
  type Mark,
  type Stroke,
} from "./field-geometry";
import {
  stationCompass,
  stationHomeView,
  stationScan,
  wrapHeading,
  type StationView,
} from "./field-station";

export const fieldScenes = [
  { id: "weave", label: "线带", detail: "三维编织线带" },
  { id: "wave", label: "柱浪", detail: "起伏柱阵" },
  { id: "station", label: "车站", detail: "纽约中央车站立体点云" },
  { id: "map", label: "街图", detail: "纽约中城街区缩放" },
] as const;
export type SceneId = (typeof fieldScenes)[number]["id"];
type Annotation = {
  x: number;
  y: number;
  text: string;
  layer?: Layer;
  opacity?: number;
  align?: CanvasTextAlign;
};
export type FieldFrame = {
  strokes: Stroke[];
  annotations?: Annotation[];
  readout: string;
};

const TAU = Math.PI * 2;
const path = (
  marks: Mark[],
  layer: Layer,
  opacity: number,
  weight: number,
  closed = false,
  fill = false
): Stroke => ({ marks, layer, opacity, weight, closed, fill });
const segment = (a: Mark, b: Mark): Mark[] => [a, b];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const samples = (count: number, fn: (t: number) => Mark) =>
  Array.from({ length: count }, (_, i) => fn(i / (count - 1)));
const ellipse = (point: Mark, rx: number, ry: number) =>
  samples(44, t => ({
    x: point.x + rx * Math.cos(t * TAU),
    y: point.y + ry * Math.sin(t * TAU),
  }));

function localRings(width: number, height: number, pose: FieldPose) {
  const strokes: Stroke[] = [];
  for (const { x, y, age } of pose.impulses)
    for (let ring = 0; ring < 3; ring++) {
      const progress = age - ring * 0.1;
      if (progress < 0) continue;
      const radius = 9 + progress * Math.min(width, height) * 0.57;
      strokes.push({
        ...path(
          ellipse({ x: x * width, y: y * height }, radius, radius * 0.69),
          ring === 0 ? "signal" : "guide",
          0.64 * (1 - clamp(progress)) ** 2,
          ring === 0 ? 1.26 : 0.82
        ),
        dash: ring === 2 ? [3, 4] : undefined,
      });
    }
  return strokes;
}

function pilings(
  width: number,
  height: number,
  portrait: boolean,
  pose: FieldPose,
  age: number
): FieldFrame {
  const cols = portrait ? 16 : 23,
    rows = portrait ? 14 : 17;
  const unit = Math.min(width * (portrait ? 0.03 : 0.027), height * 0.032);
  const cx = width * 0.5,
    baseY = height * (portrait ? 0.58 : 0.6) + pose.scroll * height * 0.07;
  const slant = 0.82 + (pose.x - 0.5) * 0.16 * pose.pull;
  const gate = clamp((pose.assembly - 0.15) / 0.84);
  const alpha = 1 - pose.scroll * 0.62;
  const strokes: Stroke[] = [];
  const coords = (x: number, y: number, z = 0): Mark => ({
    x: cx + (x - y) * unit * slant,
    y: baseY + (x + y) * unit * 0.43 - z * unit,
  });
  const energy = (x: number, y: number) => {
    const distance = Math.hypot(x * 0.89, y);
    const lead = Math.sin(
      x * 0.56 + y * 0.66 - age * 2.6 + 0.18 * Math.sin(age)
    );
    const echo = Math.cos(distance * 0.86 - age * 2.3);
    const fold = Math.sin(x * 0.31 - y * 0.54 + age * 1.76);
    const p = coords(x, y, 4.0);
    const near =
      Math.exp(
        -((p.x / width - pose.x) ** 2 * 30 + (p.y / height - pose.y) ** 2 * 21)
      ) * pose.pull;
    let ripple = 0;
    for (const hit of pose.impulses) {
      const d = Math.hypot(
        (p.x - hit.x * width) / unit,
        (p.y - hit.y * height) / unit
      );
      const at = d - hit.age * 28;
      ripple +=
        Math.sin(at * 1.37) * Math.exp(-at * at * 0.13) * (1 - hit.age) * 2.9;
    }
    return (
      Math.max(
        0.6,
        4.42 + 2.15 * lead + 1.26 * echo + 0.75 * fold + 2.28 * near + ripple
      ) *
      (1 - pose.scroll * 0.28)
    );
  };

  for (let i = -Math.ceil(cols / 2) - 3; i <= Math.ceil(cols / 2) + 3; i += 2)
    strokes.push({
      ...path(
        segment(coords(i, -rows / 2 - 2), coords(i, rows / 2 + 2)),
        "guide",
        alpha * 0.34 * gate,
        0.64
      ),
      dash: i % 4 === 0 ? undefined : [3, 4],
    });
  for (let j = -Math.ceil(rows / 2) - 2; j <= Math.ceil(rows / 2) + 3; j += 2)
    strokes.push(
      path(
        segment(coords(-cols / 2 - 3, j), coords(cols / 2 + 3, j)),
        "guide",
        alpha * 0.33 * gate,
        0.62
      )
    );

  const tops: { x: number; y: number; e: number }[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      tops.push({
        x: c - (cols - 1) / 2,
        y: r - (rows - 1) / 2,
        e: energy(c - (cols - 1) / 2, r - (rows - 1) / 2),
      });
  tops.sort((a, b) => a.x + a.y - b.x - b.y);
  for (const { x, y, e } of tops) {
    const lane = (x + y + (cols + rows) / 2 - 1) / (cols + rows - 2);
    const reveal = ease((gate - lane * 0.76) / 0.23);
    if (reveal < 0.015) continue;
    const z = e * reveal,
      q = 0.35;
    const m = coords(x - q, y - q, z),
      n = coords(x + q, y - q, z),
      o = coords(x + q, y + q, z),
      p = coords(x - q, y + q, z);
    const bn = coords(x + q, y - q),
      bo = coords(x + q, y + q),
      bp = coords(x - q, y + q);
    const glow = clamp((e - 6.11) / 2.38);
    strokes.push(
      path([n, bn, bo, o], "guide", alpha * reveal * 0.18, 0, true, true)
    );
    strokes.push(
      path(
        [p, o, bo, bp],
        glow > 0.42 ? "signal" : "ink",
        alpha * reveal * (0.1 + glow * 0.09),
        0,
        true,
        true
      )
    );
    strokes.push(
      path([bn, bo, bp, p, o, n, bn], "guide", alpha * reveal * 0.49, 0.75)
    );
    strokes.push(
      path(
        [m, n, o, p],
        glow > 0.19 ? "signal" : "ink",
        alpha * reveal * (0.58 + glow * 0.31),
        glow > 0.4 ? 1.18 : 0.8,
        true
      )
    );
    if (glow > 0.37)
      strokes.push(
        path(
          [m, n, o, p],
          "signal",
          alpha * reveal * glow * 0.32,
          0,
          true,
          true
        )
      );
  }

  const chartX = width * (portrait ? 0.1 : 0.105),
    chartY = height * (portrait ? 0.84 : 0.82),
    chartW = width * (portrait ? 0.8 : 0.252);
  strokes.push(
    path(
      segment({ x: chartX, y: chartY }, { x: chartX + chartW, y: chartY }),
      "guide",
      gate * alpha * 0.52,
      0.75
    )
  );
  for (let i = 0; i < 35; i++) {
    const x = chartX + (i * chartW) / 34;
    strokes.push(
      path(
        segment(
          { x, y: chartY + 13 },
          { x, y: chartY + 13 + (i % 5 === 0 ? 6 : 2.5) }
        ),
        "guide",
        gate * alpha * 0.44,
        0.71
      )
    );
  }
  for (const k of [-1, 0, 1]) {
    strokes.push(
      path(
        samples(91, t => ({
          x: chartX + chartW * t,
          y:
            chartY -
            (energy(t * (cols - 1) - (cols - 1) / 2, k * 1.25) - 4.6) *
              height *
              0.012,
        })),
        k === 0 ? "signal" : "ink",
        gate * alpha * (k === 0 ? 0.85 : 0.34),
        k === 0 ? 1.38 : 0.79
      )
    );
  }
  return {
    strokes,
    annotations: [
      {
        x: chartX,
        y: chartY + 31,
        text: "Y = 0",
        opacity: gate * alpha * 0.64,
      },
      {
        x: chartX + chartW,
        y: chartY + 31,
        text: `${cols} × ${rows}`,
        opacity: gate * alpha * 0.64,
        align: "right",
      },
    ],
    readout: `A ${energy(0, 0).toFixed(2)}`,
  };
}

type Tile = { x: number; y: number; w: number; h: number; tone: number };
const avenues = [
  -4.78, -3.77, -2.64, -1.52, -0.38, 0.69, 1.49, 2.59, 3.67, 4.45,
];
const town: Tile[] = [];
const blocks = (column: number, row: number) =>
  ((Math.imul((column + 11) * 43 + (row + 22) * 71, 3100384429) >>> 12) %
    1000) /
  1000;
for (let i = 0; i < avenues.length - 1; i++)
  for (let j = -11; j < 15; j++) {
    if ((i === 3 && j < 0 && j >= -2) || (i === 6 && j >= 0 && j < 3)) continue;
    const x = avenues[i] + 0.095,
      y = j * 0.34 + 0.056;
    const w = avenues[i + 1] - x - 0.095,
      h = 0.217;
    const n = 3 + Math.floor(blocks(i, j) * 5);
    for (let k = 0; k < n; k++) {
      const tw = w / n;
      const right = blocks(i + k, j + 3);
      const a = 0.022 + right * 0.035;
      const tH = h * (0.74 + right * 0.24);
      town.push({
        x: x + k * tw + a,
        y: y + (h - tH) * blocks(k, j + 9),
        w: tw - a - 0.022,
        h: tH,
        tone: blocks(i - k, j - k),
      });
    }
  }

function atlas(
  width: number,
  height: number,
  portrait: boolean,
  pose: FieldPose,
  age: number
): FieldFrame {
  const gate = clamp((pose.assembly - 0.15) / 0.84),
    alpha = 1 - pose.scroll * 0.49;
  const gesture = pose.impulses.length
    ? Math.max(
        ...pose.impulses.map(hit => Math.sin(Math.PI * clamp(hit.age)) * 0.28)
      )
    : 0;
  const zoom =
    1 +
    0.86 * ease((age - 0.64) / 4.5) +
    0.12 * ease((age - 3.5) / 3.8) +
    gesture;
  const focusX =
    mix(-0.15, 1.39, (zoom - 1) / 1.04) + (pose.x - 0.5) * 0.46 * pose.pull;
  const focusY =
    mix(0.33, 0.22, (zoom - 1) / 1.04) - (pose.y - 0.5) * 0.49 * pose.pull;
  const angle =
    (portrait ? -0.38 : -0.48) +
    0.16 * (zoom - 1) +
    (pose.x - 0.5) * 0.075 * pose.pull;
  const unit =
    Math.min(
      width * (portrait ? 0.073 : 0.083),
      height * (portrait ? 0.105 : 0.078)
    ) * zoom;
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const map = (x: number, y: number): Mark => {
    const dx = x - focusX,
      dy = focusY - y;
    return {
      x: width * 0.5 + (dx * c - dy * s) * unit,
      y: height * 0.48 + (dx * s + dy * c) * unit + pose.scroll * height * 0.1,
    };
  };
  const rect = (x: number, y: number, w: number, h: number): Mark[] => [
    map(x, y),
    map(x + w, y),
    map(x + w, y + h),
    map(x, y + h),
  ];
  const strokes: Stroke[] = [];
  const annotation: Annotation[] = [];
  const early = ease(gate / 0.63) * alpha;
  const built = ease((gate - 0.19) / 0.79) * alpha;
  const acc = ease((gate - 0.48) / 0.5) * alpha;

  // This is a drawn schematic, not a navigable basemap or a survey of footprints.
  const bounds = [
    [-5.3, -3.8],
    [-5.53, -2.72],
    [-5.55, -0.94],
    [-5.34, 0.6],
    [-5.6, 2.2],
    [-5.55, 4.88],
    [4.91, 4.88],
    [4.72, 2.56],
    [4.45, 1.15],
    [4.91, 0.12],
    [4.82, -1.71],
    [5.27, -3.8],
  ];
  strokes.push(
    path(
      bounds.map(([x, y]) => map(x, y)),
      "guide",
      early * 0.75,
      1.13,
      true
    )
  );
  strokes.push(
    path(
      bounds.map(([x, y]) => map(x, y)),
      "ink",
      early * 0.061,
      0,
      true,
      true
    )
  );
  for (let row = -13; row <= 19; row++) {
    const y = row * 0.27;
    strokes.push(
      path(
        segment(map(-5.65, y), map(-7.15, y - 0.69)),
        "guide",
        0.2 * early,
        0.66
      )
    );
    strokes.push(
      path(
        segment(map(5.11, y), map(6.65, y + 0.72)),
        "guide",
        0.2 * early,
        0.66
      )
    );
  }

  for (const a of avenues)
    strokes.push(
      path(
        segment(map(a, -3.8), map(a, 4.89)),
        "guide",
        early * (a === 1.49 ? 0.75 : 0.61),
        a === 1.49 ? 1.14 : 0.71
      )
    );
  for (let i = -11; i <= 14; i++) {
    const y = i * 0.34;
    strokes.push(
      path(
        segment(
          map(-5.37 + Math.max(0, Math.abs(y) - 1.2) * 0.04, y),
          map(4.65, y)
        ),
        "guide",
        early * (i === 0 ? 0.86 : 0.59),
        i === 0 ? 1.64 : 0.76
      )
    );
  }
  strokes.push({
    ...path(
      [
        map(-2.04, -3.8),
        map(-2.48, -2.31),
        map(-2.76, -0.86),
        map(-3.47, 0.72),
        map(-4.25, 2.11),
        map(-4.37, 4.9),
      ],
      "ink",
      early * 0.61,
      1.22
    ),
    dash: [6, 3],
  });

  for (const tile of town) {
    const marks = rect(tile.x, tile.y, tile.w, tile.h);
    if (
      marks.every(m => m.x < 20) ||
      marks.every(m => m.x > width - 20) ||
      marks.every(m => m.y < -15) ||
      marks.every(m => m.y > height + 15)
    )
      continue;
    const stay = Math.max(
      0,
      0.53 + 0.25 * Math.sin(tile.x * 1.6 + tile.y * 0.83)
    );
    const tone = built * stay * (0.33 + tile.tone * 0.41);
    strokes.push(path(marks, "ink", tone, 0.61, true));
    if (tile.tone > 0.74)
      strokes.push(path(marks, "guide", tone * 0.34, 0, true, true));
  }

  const bryant = rect(-1.44, -0.63, 0.96, 0.57);
  strokes.push(path(bryant, "guide", built * 0.78, 1.12, true));
  strokes.push(path(bryant, "guide", built * 0.2, 0, true, true));
  for (let offset = 0.08; offset < 0.95; offset += 0.08) {
    const a = map(-1.44 + offset, -0.63),
      b = map(-1.44 + offset, -0.06);
    strokes.push(path(segment(a, b), "guide", built * 0.45, 0.66));
  }
  const terminal = rect(1.59, 0.05, 0.91, 0.91);
  strokes.push(path(terminal, "signal", acc * 0.28, 0, true, true));
  strokes.push(path(terminal, "signal", acc, 1.17, true));
  for (let offset = 0.1; offset < 0.88; offset += 0.11)
    strokes.push(
      path(
        segment(map(1.59 + offset, 0.1), map(1.59 + offset, 0.89)),
        "signal",
        acc * 0.56,
        0.73
      )
    );
  const tripStart = -2.6,
    tripEnd = 1.49;
  const endpoint = map(mix(tripStart, tripEnd, ease((gate - 0.49) / 0.5)), 0);
  strokes.push(
    path(segment(map(tripStart, 0), endpoint), "signal", acc * 0.93, 1.74)
  );
  const pin = map(1.49, 0.08);
  const mark = map(1.92, 0.49);
  const markerSize = 6 + 2.1 * Math.sin(age * 2.35);
  strokes.push(
    path(ellipse(pin, markerSize, markerSize), "signal", acc * 0.98, 1.3)
  );
  strokes.push(
    path(
      ellipse(pin, markerSize + 6, markerSize + 6),
      "signal",
      acc * 0.36,
      0.77
    )
  );
  const anchor = {
    x: Math.min(width - 38, mark.x + 56),
    y: Math.max(height * 0.18, mark.y - 54),
  };
  strokes.push(
    path(
      [mark, { x: anchor.x - 10, y: anchor.y }, anchor],
      "signal",
      acc * 0.86,
      0.92
    )
  );
  annotation.push({ ...anchor, text: "GCT", layer: "signal", opacity: acc });
  const at42 = map(-2.48, 0),
    pk = map(-1.0, -0.31);
  annotation.push({
    x: at42.x,
    y: at42.y - 7,
    text: "42 ST",
    layer: "signal",
    opacity: acc,
  });
  annotation.push({
    x: pk.x,
    y: pk.y + 5,
    text: "BRYANT PK",
    opacity: acc * 0.82,
    align: "center",
  });
  const legendY = height * 0.84,
    legendX = width * (portrait ? 0.11 : 0.091),
    legendW = width * (portrait ? 0.215 : 0.12);
  strokes.push(
    path(
      segment({ x: legendX, y: legendY }, { x: legendX + legendW, y: legendY }),
      "ink",
      built * 0.64,
      0.8
    )
  );
  for (let i = 0; i <= 8; i++) {
    const x = legendX + (i * legendW) / 8;
    strokes.push(
      path(
        segment({ x, y: legendY }, { x, y: legendY + (i % 4 === 0 ? 9 : 4) }),
        "ink",
        built * 0.63,
        0.8
      )
    );
  }
  annotation.push({
    x: legendX,
    y: legendY + 24,
    text: "MIDTOWN / SCHEMATIC",
    opacity: built * 0.83,
  });
  return { strokes, annotations: annotation, readout: `× ${zoom.toFixed(2)}` };
}

export function frameFor(
  id: SceneId,
  width: number,
  height: number,
  portrait: boolean,
  pose: FieldPose,
  age: number,
  view: StationView = stationHomeView
): FieldFrame {
  if (id === "weave")
    return {
      strokes: fieldStrokes(width, height, portrait, pose),
      readout: `φ ${(pose.clock % TAU).toFixed(2)}`,
    };
  let drawing: FieldFrame;
  if (id === "wave") drawing = pilings(width, height, portrait, pose, age);
  else if (id === "map") drawing = atlas(width, height, portrait, pose, age);
  else {
    const cloud = stationScan(width, height, portrait, pose, age, view);
    const azimuth = (Math.round(wrapHeading(view.heading)) + 360) % 360;
    const tilt = Math.round(view.tilt);
    const opacity =
      ease((pose.assembly - 0.5) / 0.5) * (1 - pose.scroll * 0.57);
    drawing = {
      strokes: cloud.strokes,
      annotations: [
        {
          x: width * (portrait ? 0.105 : 0.12),
          y: height * (portrait ? 0.824 : 0.85),
          text: `GCT / ${stationCompass(view.heading)}`,
          opacity,
        },
        {
          x: width * (portrait ? 0.895 : 0.88),
          y: height * (portrait ? 0.824 : 0.85),
          text: `N ${String(cloud.pointCount).padStart(5, "0")}`,
          layer: "signal",
          opacity,
          align: "right",
        },
      ],
      readout: `AZ ${String(azimuth).padStart(3, "0")}° / EL ${tilt >= 0 ? "+" : "−"}${Math.abs(tilt)}°`,
    };
  }
  drawing.strokes.push(...localRings(width, height, pose));
  return drawing;
}
