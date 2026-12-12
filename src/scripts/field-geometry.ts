const TAU = Math.PI * 2;
const STEPS = 156;
const STRANDS = 19;

export type Mark = { x: number; y: number; z?: number };
export type Layer = "ink" | "guide" | "signal" | "paper";
export type Stroke = {
  marks: Mark[];
  layer: Layer;
  opacity: number;
  weight: number;
  dash?: readonly number[];
  closed?: boolean;
  fill?: boolean;
  dots?: boolean;
};
export type Impulse = { x: number; y: number; age: number; power: number };
export type FieldPose = {
  clock: number;
  assembly: number;
  section: number;
  scroll: number;
  x: number;
  y: number;
  pull: number;
  impulses: readonly Impulse[];
};

export const fieldRest: FieldPose = {
  clock: 0.9,
  assembly: 1,
  section: 0,
  scroll: 0,
  x: 0.5,
  y: 0.5,
  pull: 0,
  impulses: [],
};

export const clamp = (value: number) => Math.min(1, Math.max(0, value));
export const ease = (value: number) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};
export const isPortrait = (width: number) => width < 650;

const fixed = Array.from({ length: STEPS + 1 }, (_, index) => {
  const t = (index / STEPS) * TAU;
  return {
    t,
    c2: Math.cos(2 * t),
    s2: Math.sin(2 * t),
    c3: Math.cos(3 * t),
    s3: Math.sin(3 * t),
  };
});

function wireGrid(
  width: number,
  height: number,
  portrait: boolean,
  pose: FieldPose
) {
  const { clock, scroll, pull, section } = pose;
  const alpha = portrait ? 0.79 : 0.46;
  const yaw =
    0.34 +
    0.25 * Math.sin(clock * 0.49) -
    section * 0.34 +
    (pose.x - 0.5) * 0.54 * pull;
  const pitch =
    0.37 +
    0.13 * Math.sin(clock * 0.64 + 0.3) +
    section * 0.78 +
    (pose.y - 0.5) * 0.5 * pull;
  const roll =
    (portrait ? -0.29 : -0.18) + 0.15 * Math.sin(clock * 0.39) + section * 0.27;
  const cy = Math.cos(yaw),
    sy = Math.sin(yaw),
    cp = Math.cos(pitch),
    sp = Math.sin(pitch),
    cr = Math.cos(roll),
    sr = Math.sin(roll);
  const size =
    Math.min(
      width * (portrait ? 0.229 : 0.262),
      height * (portrait ? 0.254 : 0.263)
    ) *
    (0.88 + 0.12 * pose.assembly);
  const midX = width * (portrait ? 0.5 : 0.515);
  const midY = height * (portrait ? 0.475 : 0.495) + scroll * height * 0.11;

  return fixed.map(({ t, c2, s2, c3, s3 }) => {
    const breath = Math.sin(clock * 0.75 + t * 3);
    const core = 1.03 + 0.44 * c3 + 0.046 * breath;
    const pitchWidth =
      (0.24 + 0.055 * s3 + 0.037 * breath) * (1 + section * 0.14);
    const twist = t + clock * 0.57 + 0.74 * s3;
    const twistX = Math.cos(twist),
      twistY = Math.sin(twist);
    const z0 = 0.49 * s3 + 0.11 * Math.cos(t * 2 + clock * 0.8);
    const flat = scroll * scroll;

    return Array.from({ length: STRANDS }, (_, i) => {
      const u = (2 * i) / (STRANDS - 1) - 1;
      const lat = u * pitchWidth;
      const crown = (1 - u * u) * (0.077 + 0.013 * breath);
      const rad = core + lat * twistX - crown * twistY;
      const x = rad * c2 * (1 + 0.07 * section) - lat * s2 * 0.29;
      const y = rad * s2 + lat * c2 * 0.29;
      const z =
        z0 * (1 - 0.23 * section) +
        lat * twistY +
        crown * twistX +
        section * 0.18 * Math.sin(t * 2);

      const x1 = cy * x + sy * z,
        z1 = cy * z - sy * x;
      const y2 = cp * y - sp * z1,
        depth = sp * y + cp * z1;
      const zoom = 3.7 / (3.7 - depth * 0.69);
      const sx = x1 * cr - y2 * sr;
      const sy2 = y2 * cr + x1 * sr;
      let px = midX + sx * size * zoom;
      let py = midY + sy2 * size * zoom * (1 - flat * 0.33);
      if (pull > 0.006) {
        const prox = Math.exp(
          -((px / width - pose.x) ** 2 * 33 + (py / height - pose.y) ** 2 * 26)
        );
        px += prox * pull * size * (0.24 * c2 + (pose.x - 0.5) * 0.26);
        py -= prox * pull * size * (0.28 + u * 0.17);
      }
      for (const impulse of pose.impulses) {
        const rx = px - impulse.x * width;
        const ry = py - impulse.y * height;
        const distance = Math.hypot(rx, ry) / size;
        const diff = distance - impulse.age * 2.2;
        py +=
          Math.sin(diff * 15) *
          Math.exp(-diff * diff * 18) *
          (1 - clamp(impulse.age / 0.99)) *
          impulse.power *
          size *
          0.19;
      }
      return { x: px, y: py, z: depth * alpha };
    });
  });
}

function linearPath(count: number, fn: (t: number) => Mark) {
  return Array.from({ length: count }, (_, i) => fn(i / (count - 1)));
}

const line = (x: number, y: number, toX: number, toY: number): Mark[] => [
  { x, y },
  { x: toX, y: toY },
];
const ring = (x: number, y: number, rx: number, ry: number, segments = 39) =>
  linearPath(segments, t => ({
    x: x + Math.cos(t * TAU) * rx,
    y: y + Math.sin(t * TAU) * ry,
  }));

function oscilloscope(
  width: number,
  height: number,
  portrait: boolean,
  pose: FieldPose
) {
  const { clock, section, scroll, pull, assembly } = pose;
  const bottom = height * (portrait ? 0.866 : 0.752);
  const left = {
    x: width * (portrait ? 0.09 : 0.071),
    y: bottom,
    w: width * (portrait ? 0.336 : 0.168),
    h: height * (portrait ? 0.071 : 0.119),
  };
  const right = {
    x: width * (portrait ? 0.584 : 0.78),
    y: portrait ? bottom : height * 0.285,
    w: width * (portrait ? 0.324 : 0.146),
    h: height * (portrait ? 0.071 : 0.134),
  };
  const opacity = ease((assembly - 0.12) / 0.88) * (1 - scroll * 0.68);
  const waves: Stroke[] = [];
  for (const graph of [left, right]) {
    const { x, y, w, h } = graph;
    waves.push({
      marks: line(x, y, x + w, y),
      layer: "guide",
      opacity: 0.57 * opacity,
      weight: 1,
    });
    waves.push({
      marks: line(x, y - h * 0.68, x, y + h * 0.68),
      layer: "guide",
      opacity: 0.52 * opacity,
      weight: 1,
    });
    for (let i = 0; i <= 26; i++) {
      const px = x + (i / 26) * w;
      waves.push({
        marks: line(px, y + h * 0.76, px, y + h * 0.76 + (i % 5 === 0 ? 6 : 3)),
        layer: "guide",
        opacity: 0.48 * opacity,
        weight: 0.8,
      });
    }
  }
  for (let layer = 0; layer < 3; layer++) {
    waves.push({
      marks: linearPath(85, t => ({
        x: left.x + left.w * t,
        y:
          left.y +
          left.h *
            Math.sin(t * Math.PI) ** 0.5 *
            (0.24 *
              Math.sin(
                t * (18 + section * 8) + clock * (2.1 + layer * 0.52) + layer
              ) +
              (0.13 + pull * 0.08) *
                Math.sin(t * 43 - clock * 2.2 + layer * 2)),
      })),
      layer: layer === 1 ? "signal" : "ink",
      opacity: (layer === 1 ? 0.86 : 0.45) * opacity,
      weight: layer === 1 ? 1.35 : 0.76,
    });
    waves.push({
      marks: linearPath(85, t => ({
        x: right.x + right.w * t,
        y:
          right.y +
          right.h *
            (0.45 *
              Math.sin(t * Math.PI) ** 1.8 *
              Math.cos(t * (24 - section * 9) - clock * 1.4 + layer * 0.52) +
              (layer - 1) * 0.18),
      })),
      layer: layer === 0 ? "signal" : "ink",
      opacity: (layer === 0 ? 0.68 : 0.39) * opacity,
      weight: layer === 0 ? 1.14 : 0.71,
    });
  }
  return waves;
}

export function fieldStrokes(
  width: number,
  height: number,
  portrait: boolean,
  pose: FieldPose
) {
  const { clock, assembly, section, scroll } = pose;
  const palette: Stroke[] = [];
  const weightScale = portrait ? 0.88 : 1;
  const alpha = 1 - scroll * 0.55;
  const slices = wireGrid(width, height, portrait, pose);
  const sweep = ease((assembly - 0.12) / 0.88);
  const center = Math.floor(STRANDS / 2);
  const n = Math.max(3, Math.round(sweep * STEPS));
  const mx = width * (portrait ? 0.5 : 0.515);
  const my = height * (portrait ? 0.475 : 0.495) + scroll * height * 0.115;
  const radius = Math.min(width * (portrait ? 0.375 : 0.298), height * 0.416);

  for (let i = 0; i < 6; i++) {
    const radiusX = radius * (0.73 + i * 0.092);
    const radiusY = radius * (0.53 + i * 0.087);
    palette.push({
      marks: linearPath(100, p => {
        const t = (p * 0.67 + (i % 2) * 0.38 + i * 0.019) * TAU;
        const beat =
          1 +
          0.048 * Math.sin(t * 5 + clock * 0.55) +
          0.028 * Math.cos(t * 8 - i * 0.42);
        return {
          x: mx + Math.cos(t) * radiusX * beat,
          y: my + Math.sin(t) * radiusY * beat + 0.11 * radius * Math.cos(t),
        };
      }),
      layer: i === 3 ? "signal" : "guide",
      opacity: alpha * (0.28 + 0.72 * sweep) * (i === 3 ? 0.29 : 0.31),
      weight: 0.66 * weightScale,
      dash: i % 2 ? [3, 6] : undefined,
    });
  }

  if (assembly < 1) {
    const wander = slices[n - 1][center];
    const cueA = {
      x: width * (portrait ? 0.1 : 0.16),
      y: height * (portrait ? 0.34 : 0.35),
    };
    const cueB = {
      x: width * (portrait ? 0.89 : 0.84),
      y: height * (portrait ? 0.61 : 0.7),
    };
    const fade = (1 - assembly) * 0.69;
    for (const cue of [cueA, cueB]) {
      const corner = { x: (cue.x + wander.x) / 2, y: cue.y };
      palette.push({
        marks: [cue, corner, wander],
        layer: "guide",
        opacity: fade,
        weight: weightScale * 0.8,
        dash: [3, 4],
      });
      palette.push({
        marks: ring(cue.x, cue.y, 4.5, 4.5, 15),
        layer: "signal",
        opacity: fade,
        weight: 0.9,
      });
    }
  }

  if (n > 9) {
    for (let i = 0; i < n - 1; i += 8) {
      const span = slices.slice(i, Math.min(i + 9, n));
      const front = (span[2]?.[center].z ?? 0) > -0.15;
      palette.push({
        marks: span
          .map(row => row[center - 3])
          .concat(span.map(row => row[center + 4]).reverse()),
        layer: front ? "signal" : "guide",
        opacity: alpha * (front ? 0.146 : 0.086) * (1 - section * 0.76),
        fill: true,
        closed: true,
        weight: 0,
      });
    }
  }

  // Back portions are deliberately quieter. The lattice can cross itself without
  // turning every overlap into a solid block of ink.
  const strips: Stroke[] = [];
  for (let strand = 0; strand < STRANDS; strand++) {
    const major = strand % 6 === 0 || strand === STRANDS - 1;
    const trace = strand === center - 1 || strand === center + 1;
    const show = Math.max(
      2,
      n - Math.floor(Math.abs(center - strand) * (1 - sweep) * 5)
    );
    for (let start = 0; start < show; start += 12) {
      const set = slices
        .slice(start, Math.min(show, start + 12) + 1)
        .map(row => row[strand]);
      const depth = set[Math.floor(set.length / 2)]?.z ?? 0;
      const face = 0.26 + clamp((depth + 0.48) * 0.81) * 0.7;
      const selected = trace && depth > -0.12;
      strips.push({
        marks: set,
        layer: selected ? "signal" : "ink",
        opacity: alpha * (selected ? 0.91 : face * (major ? 1 : 0.66)),
        weight: weightScale * (selected ? 1.35 : major ? 1.03 : 0.55),
      });
    }
  }

  for (let i = 0; i <= n; i += 2) {
    const row = slices[i];
    const face = 0.16 + clamp(((row[center].z ?? 0) + 0.54) * 0.66) * 0.62;
    const cut = section > 0.25 && i % 12 === 0;
    const mark = cut ? row.filter((_, number) => number % 2 === 0) : row;
    strips.push({
      marks: mark,
      layer: cut ? "signal" : "ink",
      opacity: alpha * sweep * face * (cut ? 1.3 : 0.62),
      weight: weightScale * (cut ? 1.42 : i % 6 === 0 ? 0.89 : 0.58),
    });
  }

  palette.push(
    ...strips.sort((a, b) => (a.marks[0]?.z ?? 0) - (b.marks[0]?.z ?? 0))
  );

  if (n > 10) {
    const seek = Math.floor(((clock * 0.183 + 0.3) % 1) * STEPS);
    const spot = slices[Math.min(seek, n - 4)][center];
    const lineScale = portrait ? 0.78 : 1;
    palette.push({
      marks: ring(spot.x, spot.y, 2.7 * lineScale, 2.7 * lineScale, 17),
      layer: "signal",
      fill: true,
      closed: true,
      weight: 0,
      opacity: 1 * alpha,
    });
    palette.push({
      marks: ring(spot.x, spot.y, 10 * lineScale, 10 * lineScale, 30),
      layer: "signal",
      weight: 1,
      opacity: 0.82 * alpha,
    });
    palette.push({
      marks: line(
        spot.x - 18 * lineScale,
        spot.y,
        spot.x - 8 * lineScale,
        spot.y
      ),
      layer: "signal",
      weight: 1,
      opacity: 0.7 * alpha,
    });
    palette.push({
      marks: line(
        spot.x + 8 * lineScale,
        spot.y,
        spot.x + 18 * lineScale,
        spot.y
      ),
      layer: "signal",
      weight: 1,
      opacity: 0.7 * alpha,
    });
    for (let i = 1; i < 14; i++) {
      if (seek - i < 0 || seek - i >= n) continue;
      const p = slices[seek - i][center];
      palette.push({
        marks: [p, slices[seek - i + 1][center]],
        layer: "signal",
        weight: (2.45 - i * 0.09) * lineScale,
        opacity: (0.72 - i * 0.042) * alpha,
      });
    }
  }

  palette.push(...oscilloscope(width, height, portrait, pose));

  for (const impulse of pose.impulses) {
    const cx = impulse.x * width,
      cy = impulse.y * height;
    for (let index = 0; index < 3; index++) {
      const t = clamp(impulse.age - index * 0.11);
      if (t === 0) continue;
      const length = 8 + radius * (1.75 * t);
      palette.push({
        marks: ring(cx, cy, length, length * (0.62 + t * 0.13), 43),
        layer: index === 0 ? "signal" : "ink",
        weight: index === 0 ? 1.25 : 0.75,
        opacity: (1 - t) ** 2 * 0.74,
        dash: index === 2 ? [2, 5] : undefined,
      });
    }
  }

  return palette;
}

export function fieldPath(stroke: Stroke) {
  const marks = stroke.marks.map(
    (p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`
  );
  return marks.join("") + (stroke.closed ? "Z" : "");
}
