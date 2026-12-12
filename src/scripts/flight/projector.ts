import { lensEffects } from "./optics";
import { atmosphere } from "./sky";
import { renderer } from "./renderer";
import { direct, section, edits, length, clamp, ease } from "./cuts";

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let destroy: (() => void) | undefined;
function mount() {
  destroy?.();
  const root = document.querySelector<HTMLElement>("[data-flight]");
  if (!root) return;
  const el = <T extends HTMLElement = HTMLElement>(selector: string) =>
    root.querySelector<T>(selector)!;
  const film = el("[data-film]"),
    surface = el("[data-surface]"),
    box = el(".cinema");
  const theater = el<HTMLDialogElement>(".theater"),
    expand = el<HTMLButtonElement>(".expand");
  const sky = el<HTMLCanvasElement>(".sky");
  const controls = el(".film-controls"),
    play = el<HTMLButtonElement>(".play"),
    orbit = el<HTMLButtonElement>(".orbit");
  const label = el("[data-shot-name]"),
    counter = el(".timecode"),
    slider = el<HTMLInputElement>(".timeline input");
  const segments = Array.from(
    film.querySelectorAll<HTMLButtonElement>("[data-cut]")
  );
  const controller = new AbortController();
  const { signal } = controller;
  const landscape = atmosphere(sky);
  const optics = el<HTMLCanvasElement>(".optics");
  const layer = optics.getContext("2d");
  let current = reduced.matches ? 2 : 0,
    playing = !reduced.matches,
    free = false,
    loopWipe = false,
    visible = true;
  let last = 0,
    frame = 0,
    cut = -1,
    spin = 0,
    cameraX = 0,
    cameraY = 0,
    speed = 0;
  let pan = 0,
    tilt = 0,
    tx = 0,
    ty = 0,
    drag: { x: number; y: number; id: number; time: number } | undefined;
  const canDraw = () =>
    !document.hidden &&
    (visible || theater.open) &&
    !document.querySelector("[data-site-menu][open]");
  function request() {
    if (!frame && canDraw()) frame = requestAnimationFrame(paint);
  }
  const ship = renderer(el<HTMLCanvasElement>(".vessel"), signal, request);
  const canvas = el<HTMLCanvasElement>(".vessel");
  let compact = false;

  function resize() {
    const w = surface.clientWidth,
      h = surface.clientHeight;
    if (!w || !h) return;
    compact = w < 768;
    if (optics.width !== w || optics.height !== h) {
      optics.width = w;
      optics.height = h;
    }
    for (const layer of [sky, canvas]) {
      const density = Math.min(
        layer === sky ? 1.35 : 2,
        Math.max(1.25, devicePixelRatio),
        Math.sqrt((layer === sky ? 1550000 : 2600000) / (w * h))
      );
      const width = Math.round(w * density),
        height = Math.round(h * density);
      if (layer.width !== width || layer.height !== height) {
        layer.width = width;
        layer.height = height;
      }
    }
    request();
  }
  function update() {
    play.setAttribute("aria-label", playing ? "暂停短片" : "播放短片");
    play.title = play.ariaLabel!;
    film.toggleAttribute("data-stopped", !playing);
    film.toggleAttribute("data-orbit", free);
    orbit.setAttribute("aria-pressed", String(free));
    last = 0;
    request();
  }
  function resetCamera() {
    free = false;
    loopWipe = false;
    pan = tilt = speed = 0;
  }
  function focusShot(i: number) {
    resetCamera();
    current =
      edits[i].time +
      (playing
        ? 0.04
        : ((edits[i + 1]?.time ?? length) - edits[i].time) * 0.42);
    update();
  }
  function paint(now: number) {
    frame = 0;
    if (!canDraw()) return;
    const dt = last ? Math.min(0.11, (now - last) / 1000) : 0;
    if (
      dt > 0 &&
      dt < (drag || speed || Math.abs(tx - cameraX) > 0.05 ? 0.014 : 0.029)
    ) {
      request();
      return;
    }
    last = now;
    if (playing) {
      current += dt;
      if (current >= length) {
        current -= length;
        loopWipe = true;
      } else if (current >= 0.27) loopWipe = false;
      spin = (spin + dt * 11.8) % (Math.PI * 2);
    }
    if (!drag && Math.abs(speed) > 0.02) {
      pan += speed * dt;
      speed *= Math.exp(-6 * dt);
    } else if (!drag) speed = 0;
    const i = section(current),
      ratio = canvas.width / canvas.height;
    const shot = direct(
      free ? 2.4 : current,
      !theater.open && compact ? Math.min(1, ratio) : ratio,
      theater.open
    );
    cameraX += (tx - cameraX) * 0.14;
    cameraY += (ty - cameraY) * 0.14;
    const drift = playing && !reduced.matches ? cameraX : 0;
    const hover = playing && !reduced.matches ? cameraY : 0;
    shot.yaw += drift * 0.066 + pan;
    shot.pitch = clamp(shot.pitch - hover * 0.047 + tilt, -1.32, 1.32);
    shot.x += drift * 0.009;
    shot.y += hover * 0.015;
    if (cut !== i) {
      cut = i;
      segments.forEach((btn, k) =>
        btn.setAttribute("aria-pressed", String(i === k))
      );
      film.dataset.shot = String(i);
    }
    const name = free ? "自由观察" : edits[i].name;
    if (label.textContent !== name) label.textContent = name;
    const stamp = "00:" + String(Math.floor(current)).padStart(2, "0");
    if (counter.textContent !== stamp) counter.textContent = stamp;
    slider.value = String(current);
    const valueText = stamp + " " + edits[i].name;
    if (slider.getAttribute("aria-valuetext") !== valueText)
      slider.setAttribute("aria-valuetext", valueText);
    controls.style.setProperty(
      "--position",
      ((current / length) * 100).toFixed(3) + "%"
    );
    const q = current - edits[i].time,
      d = (edits[i + 1]?.time ?? length) - current;
    // Passing girders motivate the cut to the underside and conceal the loop.
    const wipe =
      free || !playing || reduced.matches
        ? 0
        : (i === 1 || i === 4) && d < 0.24
          ? ease(1 - d / 0.24) * 0.5
          : (i === 2 || loopWipe) && q < 0.27
            ? 0.5 + 0.5 * ease(q / 0.27)
            : 0;
    if (wipe > 0)
      film.style.setProperty("--pass", (-110 + wipe * 225).toFixed(1) + "%");
    film.toggleAttribute("data-wipe", wipe > 0);
    landscape(
      current,
      free ? 0 : i,
      shot.scan,
      drift,
      document.documentElement.dataset.theme === "light"
    );
    ship.draw(shot, spin);
    if (layer) lensEffects(layer, shot, free ? 2.4 : current);
    film.toggleAttribute("data-projected", true);
    if (playing || (!drag && speed)) request();
  }
  function toggleOrbit() {
    if (free) {
      resetCamera();
    } else free = true;
    playing = false;
    update();
  }
  orbit.addEventListener("click", toggleOrbit, { signal });
  orbit.addEventListener(
    "keydown",
    event => {
      const keys: Record<string, [number, number]> = {
        ArrowLeft: [0.16, 0],
        ArrowRight: [-0.16, 0],
        ArrowUp: [0, 0.12],
        ArrowDown: [0, -0.12],
        Home: [0, 0],
      };
      const delta = keys[event.key];
      if (!delta) return;
      event.preventDefault();
      free = true;
      playing = false;
      speed = 0;
      pan = event.key === "Home" ? 0 : pan + delta[0];
      tilt = event.key === "Home" ? 0 : clamp(tilt + delta[1], -1.45, 1.1);
      update();
    },
    { signal }
  );
  play.addEventListener(
    "click",
    () => {
      playing = !playing;
      resetCamera();
      update();
    },
    { signal }
  );
  segments.forEach((btn, i) =>
    btn.addEventListener("click", () => focusShot(i), { signal })
  );
  el(".next").addEventListener(
    "click",
    () => focusShot((section(current) + 1) % edits.length),
    { signal }
  );
  slider.addEventListener(
    "input",
    () => {
      resetCamera();
      playing = false;
      current = slider.valueAsNumber;
      update();
    },
    { signal }
  );
  surface.addEventListener(
    "pointerdown",
    e => {
      if (e.button !== 0 || !e.isPrimary) return;
      drag = { x: e.clientX, y: e.clientY, id: e.pointerId, time: e.timeStamp };
      surface.setPointerCapture(e.pointerId);
      speed = 0;
    },
    { signal }
  );
  surface.addEventListener(
    "pointermove",
    e => {
      if (drag && drag.id === e.pointerId) {
        const dx = e.clientX - drag.x,
          dy = e.clientY - drag.y;
        if (!free && Math.hypot(dx, dy) < 5) return;
        if (
          !free &&
          e.pointerType === "touch" &&
          !theater.open &&
          Math.abs(dx) < Math.abs(dy)
        )
          return;
        if (!free) toggleOrbit();
        const amount = (dx * 4.1) / surface.clientWidth;
        pan -= amount;
        tilt = clamp(tilt + dy * 0.006, -1.45, 1.1);
        speed = reduced.matches
          ? 0
          : clamp(
              (-amount * 1000) / Math.max(12, e.timeStamp - drag.time),
              -3,
              3
            );
        drag.x = e.clientX;
        drag.y = e.clientY;
        drag.time = e.timeStamp;
        request();
      } else if (!reduced.matches && e.pointerType === "mouse") {
        const rect = surface.getBoundingClientRect();
        tx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        ty = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      }
    },
    { signal }
  );
  surface.addEventListener(
    "lostpointercapture",
    e => {
      if (drag && drag.id === e.pointerId) {
        if (e.timeStamp - drag.time > 96) speed = 0;
        drag = undefined;
        request();
      }
    },
    { signal }
  );
  surface.addEventListener(
    "pointerleave",
    () => {
      tx = ty = 0;
    },
    { signal }
  );
  function zoomLabel(text: string) {
    expand.setAttribute("aria-label", text);
    expand.title = text;
    expand.focus({ preventScroll: true });
    resize();
  }
  expand.hidden = typeof theater.showModal !== "function";
  expand.addEventListener(
    "click",
    () => {
      if (theater.open) {
        theater.close();
        return;
      }
      theater.append(film);
      theater.showModal();
      zoomLabel("退出放大");
    },
    { signal }
  );
  theater.addEventListener(
    "close",
    () => {
      box.append(film);
      zoomLabel("放大画面");
    },
    { signal }
  );
  function visibility() {
    last = 0;
    if (!canDraw()) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else request();
  }
  const sizeObserver = new ResizeObserver(resize);
  sizeObserver.observe(surface);
  const presence = new IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting;
    visibility();
  });
  presence.observe(root);
  const colors = new MutationObserver(request);
  colors.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  document.addEventListener("visibilitychange", visibility, { signal });
  document
    .querySelector("[data-site-menu]")
    ?.addEventListener("toggle", visibility, { signal });
  reduced.addEventListener(
    "change",
    () => {
      playing = false;
      speed = 0;
      update();
    },
    { signal }
  );
  controls.hidden = false;
  resize();
  update();
  destroy = () => {
    controller.abort();
    cancelAnimationFrame(frame);
    sizeObserver.disconnect();
    presence.disconnect();
    colors.disconnect();
    ship.dispose();
    destroy = undefined;
  };
}
document.addEventListener("astro:page-load", mount);
document.addEventListener("astro:before-swap", () => destroy?.());
