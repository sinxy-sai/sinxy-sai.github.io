import { cityFrame, cityProgress } from "./field-city";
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
  { id: "core", label: "体素核心", detail: "可拆解体素核心" },
  { id: "weave", label: "编织线带", detail: "三维编织线带" },
  { id: "wave", label: "波动柱阵", detail: "起伏柱阵" },
  { id: "station", label: "车站点云", detail: "纽约中央车站立体点云" },
  { id: "map", label: "街区剖面", detail: "纽约中城街区三层剖面" },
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

export function frameFor(
  id: Exclude<SceneId, "core">,
  width: number,
  height: number,
  portrait: boolean,
  pose: FieldPose,
  age: number,
  view: StationView = stationHomeView,
  progress = cityProgress(age)
): FieldFrame {
  if (id === "weave")
    return {
      strokes: fieldStrokes(width, height, portrait, pose),
      readout: `φ ${(pose.clock % TAU).toFixed(2)}`,
    };
  let drawing: FieldFrame;
  if (id === "wave") drawing = pilings(width, height, portrait, pose, age);
  else if (id === "map")
    drawing = cityFrame(width, height, portrait, pose, progress);
  else {
    const cloud = stationScan(width, height, portrait, pose, age, view);
    const azimuth = (Math.round(wrapHeading(view.heading)) + 360) % 360;
    const tilt = Math.round(view.tilt);
    const opacity =
      ease((pose.assembly - 0.5) / 0.5) * (1 - pose.scroll * 0.57);
    const gutter = width * (portrait ? 0.105 : 0.12);
    const captionY = height * (portrait ? 0.824 : 0.85);
    // Leave the lower right corner free for the touch controls.
    const stack = width <= 480;
    drawing = {
      strokes: cloud.strokes,
      annotations: [
        {
          x: gutter,
          y: captionY,
          text: `GCT / ${stationCompass(view.heading)}`,
          opacity,
        },
        {
          x: stack ? gutter : width - gutter,
          y: captionY + (stack ? 14 : 0),
          text: `N ${String(cloud.pointCount).padStart(5, "0")}`,
          layer: "signal",
          opacity,
          align: stack ? "left" : "right",
        },
      ],
      readout: `AZ ${String(azimuth).padStart(3, "0")}° / EL ${tilt >= 0 ? "+" : "−"}${Math.abs(tilt)}°`,
    };
  }
  drawing.strokes.push(...localRings(width, height, pose));
  return drawing;
}
