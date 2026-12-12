// A closed ribbon is sampled as a sequence of sections. The same sample
// index exists on every surface, so the lines can change shape continuously.
const tau = 2 * Math.PI;
const { sin, cos } = Math;
type Point = [number, number, number];
const rings = 148,
  segments = 54;
function form(id: number) {
  const m = id % 6;
  const cloud: Point[] = [];
  for (let i = 0; i < rings; i++) {
    const a = (tau * i) / rings;
    const turns = [3, 5, 2, 4, 3, 6][m];
    const lobe = sin(a * turns);
    const twist = a * turns * 0.5;
    for (let j = 0; j < segments; j++) {
      const b = (j * tau) / segments;
      const dx = cos(b) * (0.34 + 0.055 * lobe),
        dy = sin(b) * (0.13 + 0.05 * cos(a * turns));
      const r =
        0.66 + 0.115 * cos(turns * a) + dx * cos(twist) - dy * sin(twist);
      const y = 0.22 * lobe + dx * sin(twist) + dy * cos(twist);
      cloud.push([r * cos(a), y, r * sin(a)]);
    }
  }
  return cloud;
}
export function mountTopics(index: HTMLElement) {
  const canvas = index.querySelector("canvas")!;
  const ctx = canvas.getContext("2d");
  const items = Array.from(
    index.querySelectorAll<HTMLDetailsElement>("[data-topic]")
  );
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const controller = new AbortController(),
    { signal } = controller;
  const restore = () => {
    const target = items.find(item => "#" + item.id === location.hash);
    if (target) target.open = true;
  };
  restore();
  let pinned = items.findIndex(item => item.open) + 1;
  let selected = pinned;
  const points = form(selected);
  let dest = points;
  // Reuse projection storage across frames, including when the form changes.
  const camera: Point[] = points.map(() => [0, 0, 0]);
  const order = Array.from({ length: rings }, (_, i) => i);
  const poster = canvas.previousElementSibling;
  let frame = 0,
    last = 0,
    clock = 0,
    visible = false,
    impulse = 0;
  let ink = "",
    accent = "";
  const request = () => {
    if (
      ctx &&
      visible &&
      !document.hidden &&
      !frame &&
      !document.querySelector("[data-site-menu][open]")
    )
      frame = requestAnimationFrame(draw);
  };
  const choose = (id: number) => {
    if (selected === id) return;
    selected = id;
    dest = form(id);
    impulse = 1;
    request();
  };
  function colors() {
    const css = getComputedStyle(index);
    ink = css.getPropertyValue("--foreground");
    accent = css.getPropertyValue("--accent");
    request();
  }
  function draw(now: number) {
    frame = 0;
    if (!ctx) return;
    if (!reduced.matches && now - last < 32) {
      request();
      return;
    }
    const dt = reduced.matches ? 0 : Math.min(0.06, (now - last) * 0.001);
    clock += dt;
    last = now;
    const dim = canvas.width;
    ctx.clearRect(0, 0, dim, dim);
    const pitch = -0.85 + 0.35 * sin(clock * 0.47);
    const yaw = clock * 0.24 + selected * 0.09;
    const roll = 0.33 + 0.18 * sin(clock * 0.21);
    const t = reduced.matches ? 1 : 1 - Math.exp(-dt * 8);
    impulse *= 1 - t;
    const cy = cos(yaw),
      sy = sin(yaw);
    const cp = cos(pitch),
      sp = sin(pitch);
    const cr = cos(roll),
      sr = sin(roll);
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      for (let k = 0; k < 3; k++) p[k] += (dest[i][k] - p[k]) * t;
      const x = p[0] * cy + p[2] * sy;
      const z = p[2] * cy - p[0] * sy;
      const y = p[1] * cp - z * sp;
      const depth = p[1] * sp + z * cp;
      const scale = ((dim * 0.418) / (1 - depth * 0.16)) * (1 - 0.2 * impulse);
      camera[i][0] = dim * 0.5 + scale * (x * cr - y * sr);
      camera[i][1] = dim * 0.5 + scale * (x * sr + y * cr);
      camera[i][2] = depth;
    }
    order.sort((a, b) => camera[a * segments][2] - camera[b * segments][2]);
    for (const i of order) {
      ctx.beginPath();
      for (let j = 0; j < segments; j++) {
        const p = camera[i * segments + j];
        ctx.lineTo(p[0], p[1]);
      }
      ctx.closePath();
      const phase = ((i / rings) * 3 - clock * 0.14 + 10000) % 1;
      ctx.strokeStyle = phase < 0.37 ? accent : ink;
      const z = camera[i * segments][2];
      ctx.globalAlpha = Math.max(0.09, 0.5 + z * 0.53);
      ctx.lineWidth = dim * (phase < 0.37 ? 0.0027 : 0.00155);
      ctx.stroke();
    }
    ctx.fillStyle = accent;
    ctx.globalAlpha = 1;
    for (let j = 0; j < segments; j += 6) {
      const i = Math.floor((j * 7 + clock * 26) % rings);
      const [x, y] = camera[segments * i + j];
      const d = dim * 0.009;
      ctx.fillRect(x - d * 0.5, y - d * 0.5, d, d);
    }
    if (poster && !poster.hasAttribute("hidden"))
      poster.setAttribute("hidden", "");
    if (!reduced.matches) request();
  }
  function resize() {
    const size = Math.ceil(canvas.clientWidth * Math.min(2, devicePixelRatio));
    if (size > 0) canvas.width = canvas.height = size;
    request();
  }
  items.forEach((item, i) => {
    item.addEventListener(
      "pointerenter",
      e => {
        if (e.pointerType === "mouse") choose(i + 1);
      },
      { signal }
    );
    item.addEventListener("pointerleave", () => choose(pinned), { signal });
    item.addEventListener("focusin", () => choose(i + 1), { signal });
    item.addEventListener(
      "toggle",
      () => {
        const open = items.findIndex(row => row.open);
        pinned = open + 1;
        choose(pinned);
        const hash = items[open] ? "#" + items[open].id : "";
        if (location.hash !== hash)
          history.replaceState(
            history.state,
            "",
            location.pathname + location.search + hash
          );
        remember();
      },
      { signal }
    );
  });
  function remember() {
    try {
      sessionStorage.setItem(
        "backUrl",
        location.pathname + location.search + location.hash
      );
    } catch {
      /* Keep the ordinary back link. */
    }
  }
  remember();
  const observer = new IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting;
    request();
  });
  observer.observe(canvas);
  const watch = new ResizeObserver(resize);
  watch.observe(canvas);
  const theme = new MutationObserver(colors);
  theme.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  reduced.addEventListener("change", request, { signal });
  document.addEventListener("visibilitychange", request, { signal });
  document
    .querySelector("[data-site-menu]")
    ?.addEventListener("toggle", request, { signal });
  resize();
  colors();
  return () => {
    cancelAnimationFrame(frame);
    controller.abort();
    observer.disconnect();
    watch.disconnect();
    theme.disconnect();
  };
}
