import { lensEffects } from "./optics";
import { atmosphere } from "./sky";
import { renderer } from "./renderer";
import {
  direct,
  locationName,
  section,
  edits,
  shots,
  approach,
  squareStart,
  parkStart,
  eyeStart,
  exterior,
  streetRate,
  catchTime,
  departure,
  length,
  clamp,
  ease,
} from "./cuts";
import { passage, alongside } from "./passage";
import { falconPose, birdScale, eyeRadius } from "./falcon";
import { makeEye, reflectionWidth, reflectionHeight } from "./iris";
import { flock } from "./flock";

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let destroy: (() => void) | undefined;
function mount() {
  destroy?.();
  const root = document.querySelector<HTMLElement>("[data-flight]");
  if (!root) return;
  // Submit the opening to the compositor before building the city and its
  // textures. A single rAF would still do that work before the first paint.
  let pending = requestAnimationFrame(() => {
    pending = requestAnimationFrame(() => {
      project(root).catch(error => {
        // A failed canvas setup must still leave a usable static homepage.
        root.querySelector<HTMLElement>("[data-opening]")!.hidden = true;
        window.reportError(error);
      });
    });
  });
  destroy = () => cancelAnimationFrame(pending);
}

async function project(root: HTMLElement) {
  const el = <T extends HTMLElement = HTMLElement>(selector: string) =>
    root.querySelector<T>(selector)!;
  const opening = el("[data-opening]"),
    film = el("[data-film]"),
    surface = el("[data-surface]"),
    streetShade = el(".street-shade"),
    box = el(".cinema");
  const theater = el<HTMLDialogElement>(".theater"),
    expand = el<HTMLButtonElement>(".expand");
  const sky = el<HTMLCanvasElement>(".sky");
  const controls = el(".film-controls"),
    play = el<HTMLButtonElement>(".play"),
    orbitLabel = el(".orbit span"),
    orbit = el<HTMLButtonElement>(".orbit");
  const callSign = el("[data-callsign]"),
    label = el("[data-shot-name]"),
    counter = el(".timecode"),
    slider = el<HTMLInputElement>(".timeline input");
  const segments = Array.from(
    film.querySelectorAll<HTMLButtonElement>("[data-cut]")
  );
  const controller = new AbortController();
  const { signal } = controller;
  const landscape = atmosphere(sky);
  const reflection = document.createElement("canvas");
  const reflectionView = passage(
    catchTime,
    reflectionWidth / reflectionHeight,
    true,
    false,
    0,
    0
  );
  const eye = makeEye(reflection);
  let captured = false;
  const optics = el<HTMLCanvasElement>(".optics");
  const layer = optics.getContext("2d");
  let current = 0,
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
    lookX = 0,
    lookY = 0,
    tx = 0,
    ty = 0,
    drag:
      | { x: number; y: number; id: number; time: number; city: boolean }
      | undefined;
  const canDraw = () =>
    !document.hidden &&
    (visible || theater.open || !opening.hidden) &&
    !document.querySelector("[data-site-menu][open]");
  function request() {
    if (!frame && canDraw()) frame = requestAnimationFrame(paint);
  }
  destroy = () => controller.abort();
  const ship = await renderer(
    el<HTMLCanvasElement>(".vessel"),
    signal,
    request
  );
  if (!ship) return;
  let playing = !reduced.matches;
  const canvas = el<HTMLCanvasElement>(".vessel");
  let compact = false;

  function resize() {
    const w = surface.clientWidth,
      h = surface.clientHeight;
    if (!w || !h) return;
    compact = w < 768;
    // Use the same pixel grid for the entire shot, including scrubbing.
    // Extra samples on 1x screens keep thin cables and railings legible.
    const density = Math.max(1.5, window.devicePixelRatio || 1);
    const width = Math.round(w * density),
      height = Math.round(h * density);
    for (const layer of [sky, canvas, optics]) {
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
    lookX = lookY = 0;
  }
  function focusShot(i: number) {
    resetCamera();
    current =
      i === 0
        ? 0
        : edits[i].time +
          (playing
            ? 0.04
            : ((edits[i + 1]?.time ?? length) - edits[i].time) * 0.42);
    if (!playing) {
      if (edits[i].time === squareStart) current = squareStart + 1.8;
      if (edits[i].time === parkStart) current = parkStart + 1.53;
      if (edits[i].time === eyeStart) current = exterior - 0.05;
    }
    update();
  }
  async function unveil() {
    // The ident can finish before the renderer, or vice versa. Wait for
    // both, including a paint of the complete, unobstructed canvas stack.
    const motion = (node: HTMLElement) =>
      Promise.allSettled(
        node.getAnimations().map(animation => animation.finished)
      );
    await Promise.all([
      motion(el(".plate")),
      new Promise(requestAnimationFrame),
    ]);
    if (signal.aborted) return;
    opening.setAttribute("data-launch", "");
    await Promise.all(
      Array.from(opening.querySelectorAll<HTMLElement>(".shutter"), motion)
    );
    if (signal.aborted) return;
    // Release the text only after both halves have cleared the frame.
    opening.hidden = true;
    last = 0;
    if (playing) request();
    await motion(controls);
    opening.removeAttribute("data-launch");
  }
  const paint = (now: number) => {
    frame = 0;
    if (!canDraw()) return;
    // Back pressure is for playback only. Seeks and pauses stay immediate.
    // Preserve the timestamp so the whole scene continues on one clock.
    if (
      playing &&
      last &&
      current < eyeStart &&
      now - last < 90 &&
      ship.ready?.() === false
    ) {
      request();
      return;
    }
    const dt = last && opening.hidden ? clamp((now - last) / 1000, 0, 0.11) : 0;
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
    const shipTime = free ? 2.4 : Math.max(0, current - approach);
    const scene = section(shipTime, shots);
    const shot = direct(
      shipTime,
      !theater.open && compact ? Math.min(1, ratio) : ratio,
      theater.open
    );
    cameraX += (tx - cameraX) * 0.14;
    cameraY += (ty - cameraY) * 0.14;
    const inputWeight = playing && !reduced.matches ? ease(current / 0.65) : 0;
    const drift = cameraX * inputWeight;
    const hover = cameraY * inputWeight;
    if (!drag && playing) {
      lookX *= Math.exp(-dt * 4.6);
      lookY *= Math.exp(-dt * 4.6);
    }
    const travel = 1 - ease((current - eyeStart + 1.75) / 1.75);
    shot.yaw += drift * 0.066 + pan;
    shot.pitch = clamp(shot.pitch - hover * 0.047 + tilt, -1.32, 1.32);
    shot.x += drift * 0.009;
    shot.y += hover * 0.015;
    // Brake in world space while pulling the whole projection into the
    // pupil. The outgoing city and the incoming reflection share a lens.
    const macro = Math.max(0, current - eyeStart);
    const remaining = catchTime - eyeStart * streetRate;
    const cityTime = macro
      ? catchTime - remaining * Math.exp((-macro * streetRate) / remaining)
      : current * streetRate;
    const lens =
      !free && macro && current < exterior
        ? {
            focal:
              (reflectionView.focal *
                reflectionWidth *
                eyeRadius *
                birdScale(macro, ratio, 1)) /
              ratio,
            weight: ease((macro - (ratio < 1.03 ? 0.42 : 0.68)) / 0.47),
          }
        : undefined;
    const view =
      !free && current < exterior
        ? passage(
            cityTime,
            ratio,
            theater.open,
            !theater.open && compact,
            (drift + lookX) * travel,
            (hover + lookY) * travel,
            lens
          )
        : undefined;
    if (!free && !view && current < approach + 5)
      alongside(current, shot, ratio);
    film.toggleAttribute("data-city", !!view);
    surface.style.setProperty("--river", (view?.river ?? 0).toFixed(3));
    // In the theatre there is no title covering the west bank. Ease its
    // shade back in as the second tower passes, also on a direct seek.
    streetShade.style.opacity =
      theater.open && current < 7
        ? (0.28 + 0.72 * ease((current - 4.5) / 2.5)).toFixed(3)
        : "";
    film.toggleAttribute(
      "data-bird",
      !free && current >= eyeStart && current < departure + 2
    );
    const code = free || current >= departure ? "SX–01" : "NYC";
    if (callSign.textContent !== code) callSign.textContent = code;
    const control = free
      ? "返回短片"
      : code === "NYC"
        ? "查看飞艇"
        : "自由观察";
    if (orbitLabel.textContent !== control) {
      orbitLabel.textContent = control;
      orbit.setAttribute(
        "aria-label",
        control === "自由观察" ? "自由观察飞艇" : control
      );
      orbit.title = free
        ? "返回原来的飞行位置"
        : code === "NYC"
          ? "进入飞艇自由观察"
          : "拖动飞艇或使用方向键转动，Home 复位";
    }
    if (cut !== i) {
      cut = i;
      segments.forEach((btn, k) =>
        btn.setAttribute("aria-pressed", String(i === k))
      );
    }
    if (film.dataset.shot !== String(scene)) film.dataset.shot = String(scene);
    const name = free
      ? "自由观察"
      : current < eyeStart
        ? locationName(current)
        : edits[i].name;
    if (label.textContent !== name) label.textContent = name;
    const stamp = "00:" + String(Math.floor(current)).padStart(2, "0");
    if (counter.textContent !== stamp) counter.textContent = stamp;
    slider.value = String(current);
    const valueText = stamp + " " + name;
    if (slider.getAttribute("aria-valuetext") !== valueText)
      slider.setAttribute("aria-valuetext", valueText);
    controls.style.setProperty(
      "--position",
      ((current / length) * 100).toFixed(3) + "%"
    );
    const q = shipTime - shots[scene].time,
      d = (shots[scene + 1]?.time ?? length - approach) - shipTime;
    // Passing girders motivate the cut to the underside and conceal the loop.
    const wipe =
      free || !playing || reduced.matches
        ? 0
        : (scene === 1 || scene === 4) && d < 0.24
          ? ease(1 - d / 0.24) * 0.5
          : (scene === 2 || loopWipe) && q < 0.27
            ? 0.5 + 0.5 * ease((loopWipe ? current : q) / 0.27)
            : 0;
    if (wipe > 0)
      film.style.setProperty("--pass", (-110 + wipe * 225).toFixed(1) + "%");
    film.toggleAttribute("data-wipe", wipe > 0);
    const day = document.documentElement.dataset.theme === "light";
    landscape(
      free ? 2.4 : current - approach,
      scene,
      shot.scan,
      drift,
      day,
      view
    );
    // Render a single, fixed view of Midtown into the corneal reflection.
    // It must also be available after a direct seek into the close-up.
    if (
      !captured &&
      !free &&
      current >= eyeStart - 0.6 &&
      current < departure + 2
    ) {
      reflection.width = 864;
      reflection.height = 468;
      const copy = reflection.getContext("2d");
      if (copy) {
        ship.draw(undefined, 0, reflectionView, false);
        copy.drawImage(canvas, 0, 0, 864, 468);
        // The fade ends inside all four edges of the reflection plate.
        const falloff = copy.createRadialGradient(432, 234, 128, 432, 234, 234);
        falloff.addColorStop(0, "black");
        falloff.addColorStop(1, "transparent");
        copy.globalCompositeOperation = "destination-in";
        copy.fillStyle = falloff;
        copy.fillRect(0, 0, 864, 468);
      }
      captured = true;
    }
    ship.draw(view ? undefined : shot, spin, view, day);
    if (layer) {
      if (!view) lensEffects(layer, shot, shipTime);
      else layer.clearRect(0, 0, optics.width, optics.height);
      if (view && current < eyeStart) flock(layer, view);
      const pose =
        !free &&
        falconPose(
          current,
          optics.width,
          optics.height,
          theater.open,
          !theater.open && compact
        );
      if (pose) {
        // Ship lamps belong behind the entire bird. Only the cornea and
        // its reflection stay on the foreground canvas during the pass.
        ship.bird(pose, view ? undefined : optics);
        if (!view) layer.clearRect(0, 0, optics.width, optics.height);
        eye(
          layer,
          pose.x0,
          pose.y0,
          pose.radius,
          current,
          pose.roll,
          pose.angle
        );
      }
    }
    if (!film.hasAttribute("data-projected")) {
      film.setAttribute("data-projected", "");
      controls.hidden = false;
      void unveil();
    }
    if (opening.hidden && (playing || (!drag && speed))) request();
  };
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
      drag = {
        x: e.clientX,
        y: e.clientY,
        id: e.pointerId,
        time: e.timeStamp,
        city: !free && current < departure,
      };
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
        if (drag.city) {
          lookX = clamp(lookX - (dx * 14) / surface.clientWidth, -6, 6);
          lookY = clamp(lookY - (dy * 16) / surface.clientHeight, -6, 6);
          drag.x = e.clientX;
          drag.y = e.clientY;
          request();
          return;
        }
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
