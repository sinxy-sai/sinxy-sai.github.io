export {};

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const smooth = (t: number) => Math.max(0, Math.min(1, t));
type Point = { x: number; y: number };

function mount() {
  if (reduced.matches || !("IntersectionObserver" in window)) return;
  const tiles = [
    ...document.querySelectorAll<HTMLElement>("[data-paper-dots]"),
  ].flatMap(host => {
    const canvas = host.querySelector("canvas");
    const ctx = canvas?.getContext("2d");
    return canvas && ctx
      ? [
          {
            host,
            canvas,
            ctx,
            step: Number(host.dataset.paperDots) || 15,
            visible: false,
            box: null as DOMRect | null,
            old: null as [number, number, number, number] | null,
          },
        ]
      : [];
  });
  if (!tiles.length) return;

  const controller = new AbortController();
  const { signal } = controller;
  let frame = 0;
  let cursor: Point | undefined;
  let aim: Point | undefined;
  let level = 0;
  let tap: (Point & { at: number }) | undefined;
  let finger: (Point & { id: number }) | undefined;
  let activeUntil = 0;
  let last = 0;
  let inks = { signal: "#d84926", ink: "#4a463e" };

  function request() {
    if (!frame && !document.hidden && tiles.some(tile => tile.visible))
      frame = requestAnimationFrame(draw);
  }

  function clear(tile: (typeof tiles)[number]) {
    if (tile.old) tile.ctx.clearRect(...tile.old);
    tile.old = null;
  }

  function draw(now: number) {
    frame = 0;
    const dt = last ? Math.min(44, now - last) : 16;
    last = now;
    const mix = 1 - Math.exp(-dt / 56);
    level += ((aim ? 1 : 0) - level) * mix;
    if (aim) {
      cursor ??= { ...aim };
      cursor.x += (aim.x - cursor.x) * mix;
      cursor.y += (aim.y - cursor.y) * mix;
    }
    if (tap && now - tap.at > 700) tap = undefined;
    for (const tile of tiles) {
      clear(tile);
      const source = tap ?? cursor;
      const b = tile.box;
      if (!tile.visible || !source || !b || (!tap && level < 0.012)) continue;
      const x = source.x - b.left;
      const y = source.y - b.top;
      if (x < 0 || y < 0 || x > b.width || y > b.height) continue;
      const t = tap ? smooth((now - tap.at) / 700) : 0;
      const reach = tap ? 110 + 61 * t : 111;
      const radius = reach + 17;
      const strength = tap ? (1 - t) ** 1.3 : level;
      const { ctx, step } = tile;
      const stamps: { x: number; y: number; r: number; a: number }[] = [];
      for (
        let gy = Math.floor((y - reach) / step);
        gy < (y + reach) / step;
        gy++
      ) {
        for (
          let gx = Math.floor((x - reach) / step);
          gx < (x + reach) / step;
          gx++
        ) {
          const px = (gx + 0.5) * step;
          const py = (gy + 0.5) * step;
          const dx = px - x,
            dy = py - y;
          const d = Math.hypot(dx, dy);
          if (d >= reach) continue;
          const ring = tap
            ? 0.46 + 0.54 * Math.exp(-(((d - t * 145) / 31) ** 2))
            : 1;
          const force = (1 - d / reach) ** 1.45 * strength * ring;
          if (force < 0.018) continue;
          const shift = ((tap ? 13 : 9) * force) / Math.max(d, 4);
          stamps.push({
            x: px + dx * shift,
            y: py + dy * shift,
            r: 0.65 + 2.95 * force,
            a: force,
          });
        }
      }
      ctx.fillStyle = inks.signal;
      for (const { x: px, y: py, r, a } of stamps) {
        ctx.globalAlpha = a * 0.18;
        ctx.beginPath();
        ctx.arc(px, py, r * 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = a * 0.68;
        ctx.beginPath();
        ctx.arc(px, py, r * 1.18, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = inks.ink;
      for (const { x: px, y: py, r, a } of stamps) {
        ctx.globalAlpha = a * 0.76;
        ctx.beginPath();
        ctx.arc(px, py, r * 0.61, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      tile.old = [x - radius, y - radius, radius * 2, radius * 2];
    }
    if (tap || now < activeUntil || (!aim && level > 0.012)) request();
    else last = 0;
  }

  function bounds() {
    for (const tile of tiles)
      if (tile.visible) tile.box = tile.host.getBoundingClientRect();
    if (aim || tap) request();
  }

  function colors() {
    const css = getComputedStyle(document.documentElement);
    inks = {
      signal: css.getPropertyValue("--signal").trim(),
      ink: css.getPropertyValue("--mesh-ink").trim(),
    };
    if (aim || tap) request();
  }

  const resize = new ResizeObserver(entries => {
    for (const entry of entries) {
      const tile = tiles.find(item => item.host === entry.target);
      if (!tile) continue;
      const { width, height } = entry.contentRect;
      const scale = Math.min(devicePixelRatio || 1, 1.5);
      tile.canvas.width = Math.max(1, Math.round(width * scale));
      tile.canvas.height = Math.max(1, Math.round(height * scale));
      tile.ctx.setTransform(scale, 0, 0, scale, 0, 0);
      tile.old = null;
    }
    bounds();
  });
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const tile = tiles.find(item => item.host === entry.target);
      if (!tile) continue;
      tile.visible = entry.isIntersecting;
      if (!tile.visible) clear(tile);
    }
    bounds();
  });
  const palette = new MutationObserver(colors);
  palette.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  colors();
  for (const tile of tiles) {
    resize.observe(tile.host);
    observer.observe(tile.host);
  }

  addEventListener("scroll", bounds, { passive: true, signal });
  addEventListener(
    "pointermove",
    event => {
      if (
        finger?.id === event.pointerId &&
        Math.hypot(finger.x - event.clientX, finger.y - event.clientY) > 11
      )
        finger = undefined;
      if (event.pointerType !== "mouse") return;
      aim = { x: event.clientX, y: event.clientY };
      activeUntil = performance.now() + 340;
      request();
    },
    { passive: true, signal }
  );
  document.documentElement.addEventListener(
    "pointerleave",
    () => {
      aim = undefined;
      request();
    },
    { signal }
  );
  addEventListener(
    "pointerdown",
    event => {
      if (event.isPrimary && event.pointerType === "touch") {
        aim = undefined;
        finger = { x: event.clientX, y: event.clientY, id: event.pointerId };
      }
    },
    { passive: true, signal }
  );
  addEventListener(
    "pointerup",
    event => {
      if (finger?.id !== event.pointerId) return;
      tap = { x: finger.x, y: finger.y, at: performance.now() };
      finger = undefined;
      request();
    },
    { passive: true, signal }
  );
  addEventListener(
    "pointercancel",
    () => {
      finger = undefined;
    },
    { signal }
  );
  document.addEventListener("visibilitychange", request, { signal });

  return () => {
    controller.abort();
    resize.disconnect();
    observer.disconnect();
    palette.disconnect();
    cancelAnimationFrame(frame);
    tiles.forEach(clear);
  };
}

let cleanup: (() => void) | undefined;
function refresh() {
  cleanup?.();
  cleanup = mount();
}
document.addEventListener("astro:page-load", refresh);
document.addEventListener("astro:before-swap", () => {
  cleanup?.();
  cleanup = undefined;
});
reduced.addEventListener("change", refresh);
