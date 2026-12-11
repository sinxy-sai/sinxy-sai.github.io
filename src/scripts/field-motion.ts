import {
  clamp,
  ease,
  fieldRest,
  isPortrait,
  type FieldPose,
  type Layer,
} from "./field-geometry";
import { fieldScenes, frameFor, type SceneId } from "./field-scenes";
import { limitTilt, stationHomeView, wrapHeading } from "./field-station";

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const ENTRANCE = 1.48;
const DWELL = 8.8;
const STATION_TURN_SPEED = 15;
const STATION_TURN_RAMP = 0.9;
const STATION_INPUT_HOLD = 2.4;
let unmount: (() => void) | undefined;

function mount() {
  unmount?.();
  const stage = document.querySelector<HTMLElement>("[data-field-stage]");
  const viewport = stage?.querySelector<HTMLElement>("[data-field-viewport]");
  const canvas = viewport?.querySelector<HTMLCanvasElement>(
    "[data-field-canvas]"
  );
  const ctx = canvas?.getContext("2d", { alpha: true });
  if (!stage || !viewport || !canvas || !ctx) return;

  const controls = stage.querySelector<HTMLElement>("[data-field-controls]");
  const readout = stage.querySelector<HTMLElement>("[data-field-readout]");
  const indexLabel = stage.querySelector<HTMLElement>("[data-field-index]");
  const buttons = [
    ...stage.querySelectorAll<HTMLButtonElement>("[data-field-select]"),
  ];
  const pause = stage.querySelector<HTMLButtonElement>("[data-field-pause]");
  const orbitTools = stage.querySelector<HTMLElement>("[data-station-orbit]");
  const orbitPad = stage.querySelector<HTMLElement>("[data-station-pad]");
  const orbitReset = stage.querySelector<HTMLButtonElement>(
    "[data-station-reset]"
  );
  const controller = new AbortController();
  const { signal } = controller;
  const past = document.createElement("canvas");
  const pastCtx = past.getContext("2d");
  const pose: FieldPose = { ...fieldRest };
  const pointer = { x: 0.5, y: 0.5, pull: 0 };
  const view = { ...stationHomeView };
  let orbitFocus = false;
  // Time below zero holds a manually chosen view before the idle turn ramps in.
  let orbitTime = 0;
  let drag:
    | {
        id: number;
        target: HTMLElement;
        x: number;
        y: number;
        yawOnly: boolean;
        moved: boolean;
      }
    | undefined;
  let active: SceneId = fieldScenes[0].id;
  let width = 0,
    height = 0,
    scale = 1;
  let frame = 0,
    frameAt = 0;
  let age = reduced.matches ? ENTRANCE : 0;
  let idle = 0;
  let scroll = 0;
  let paused = false,
    visible = true;
  let hoverHold = false,
    focusHold = false;
  let hasPast = false,
    drawn = false;
  let palette: Record<Layer, string> = {
    ink: "#393c34",
    guide: "#8a857a",
    signal: "#d84926",
  };

  const moving = () => !paused && !reduced.matches;
  const sceneIndex = () => fieldScenes.findIndex(scene => scene.id === active);

  function request() {
    if (!visible || document.hidden || frame) return;
    frame = requestAnimationFrame(paint);
  }

  function syncButtons() {
    if (!stage) return;
    stage.dataset.fieldScene = active;
    if (orbitTools) orbitTools.hidden = active !== "station";
    buttons.forEach(button =>
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.fieldSelect === active)
      )
    );
    if (indexLabel)
      indexLabel.textContent = `${String(sceneIndex() + 1).padStart(2, "0")} / ${String(fieldScenes.length).padStart(2, "0")}`;
    if (pause) {
      pause.hidden = reduced.matches;
      pause.setAttribute("aria-pressed", String(paused));
      pause.setAttribute(
        "aria-label",
        paused ? "继续开屏动效" : "暂停开屏动效"
      );
    }
  }

  function select(id: SceneId, scheduled = false) {
    if (
      !canvas ||
      !stage ||
      !fieldScenes.some(scene => scene.id === id) ||
      active === id
    )
      return;
    if (drawn && moving() && pastCtx) {
      past.width = canvas.width;
      past.height = canvas.height;
      pastCtx.drawImage(canvas, 0, 0);
      hasPast = true;
    } else hasPast = false;
    stopOrbit();
    orbitFocus = false;
    active = id;
    if (id === "station") {
      Object.assign(view, stationHomeView);
      orbitTime = 0;
    }
    age = moving() ? 0 : ENTRANCE;
    stage.dataset.fieldBoot = "pending";
    idle = 0;
    pose.impulses = [];
    // On an event-driven change, don't advance the new shot by the old frame's delay.
    if (!scheduled) frameAt = 0;
    syncButtons();
    request();
  }

  function paint(now: number) {
    frame = 0;
    if (
      !stage ||
      !ctx ||
      !canvas ||
      !visible ||
      document.hidden ||
      width < 2 ||
      height < 2
    )
      return;
    const live = moving();
    const busy =
      age < ENTRANCE ||
      pose.impulses.length > 0 ||
      pointer.pull > 0.45 ||
      Math.abs(scroll - pose.scroll) > 0.014;
    const duration = frameAt ? now - frameAt : 0;
    if (live && frameAt && duration < (busy && active === "weave" ? 21 : 29)) {
      request();
      return;
    }
    const dt = live ? Math.min(0.066, duration / 1000) : 0;
    frameAt = live ? now : 0;
    age += dt;
    if (
      live &&
      !hoverHold &&
      !focusHold &&
      !orbitFocus &&
      !drag &&
      age >= ENTRANCE
    ) {
      idle += dt;
      if (idle >= DWELL)
        select(fieldScenes[(sceneIndex() + 1) % fieldScenes.length].id, true);
    }
    // A hovered scene button holds the slideshow, not the camera. The scan
    // still assembles at a fixed angle before the idle turn starts.
    if (
      live &&
      active === "station" &&
      !drag &&
      !orbitFocus &&
      age > ENTRANCE
    ) {
      const settledDt = Math.min(dt, age - ENTRANCE);
      orbitTime = Math.min(STATION_TURN_RAMP, orbitTime + settledDt);
      if (orbitTime > 0) {
        const rate = STATION_TURN_SPEED * ease(orbitTime / STATION_TURN_RAMP);
        view.heading = wrapHeading(view.heading + rate * settledDt);
      }
    }
    pose.clock += dt;
    pose.scroll += (scroll - pose.scroll) * (live ? 0.2 : 1);
    pose.x += (pointer.x - pose.x) * 0.24;
    pose.y += (pointer.y - pose.y) * 0.24;
    pose.pull += (pointer.pull - pose.pull) * (live ? 0.23 : 1);
    pose.impulses = pose.impulses
      .map(impulse => ({ ...impulse, age: impulse.age + dt }))
      .filter(impulse => impulse.age < 1);
    const boot = clamp(age / ENTRANCE);
    pose.assembly = 0.17 + 0.83 * ease(boot);
    const portrait = isPortrait(width);
    const shot = frameFor(active, width, height, portrait, pose, age, view);

    ctx.clearRect(0, 0, width, height);
    if (hasPast && age < 0.36) {
      ctx.globalAlpha = 0.82 * (1 - ease(age / 0.36));
      ctx.drawImage(past, 0, 0, width, height);
    } else if (hasPast) {
      hasPast = false;
      past.width = past.height = 1;
    }
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    for (const stroke of shot.strokes) {
      if (
        stroke.opacity < 0.014 ||
        !stroke.marks.length ||
        (!stroke.dots && stroke.marks.length < 2)
      )
        continue;
      ctx.beginPath();
      ctx.globalAlpha = clamp(stroke.opacity);
      if (stroke.dots) {
        const half = stroke.weight / 2;
        for (const p of stroke.marks)
          ctx.rect(p.x - half, p.y - half, stroke.weight, stroke.weight);
        ctx.fillStyle = palette[stroke.layer];
        ctx.fill();
      } else {
        ctx.moveTo(stroke.marks[0].x, stroke.marks[0].y);
        for (let i = 1; i < stroke.marks.length; i++)
          ctx.lineTo(stroke.marks[i].x, stroke.marks[i].y);
        if (stroke.closed) ctx.closePath();
        if (stroke.fill) {
          ctx.fillStyle = palette[stroke.layer];
          ctx.fill();
        } else {
          ctx.strokeStyle = palette[stroke.layer];
          ctx.lineWidth = stroke.weight;
          ctx.setLineDash(stroke.dash ? [...stroke.dash] : []);
          ctx.stroke();
        }
      }
    }
    ctx.font = `${portrait ? 9 : 10}px ui-monospace, Consolas, monospace`;
    for (const label of shot.annotations ?? []) {
      ctx.fillStyle = palette[label.layer ?? "ink"];
      ctx.globalAlpha = label.opacity ?? 1;
      ctx.textAlign = label.align ?? "left";
      ctx.fillText(label.text, label.x, label.y);
    }
    ctx.globalAlpha = 1;
    drawn = true;
    stage.dataset.fieldReady = "";
    stage.dataset.fieldLayout = portrait ? "portrait" : "landscape";
    stage.dataset.fieldBoot = boot < 1 ? "assembling" : "ready";
    stage.toggleAttribute("data-field-pulsing", pose.impulses.length > 0);
    stage.style.setProperty("--field-boot", boot.toFixed(3));
    stage.style.setProperty("--field-travel", pose.scroll.toFixed(3));
    stage.style.setProperty("--field-cycle", clamp(idle / DWELL).toFixed(3));
    if (active === "station")
      stage.style.setProperty(
        "--station-heading",
        `${view.heading.toFixed(1)}deg`
      );
    if (readout) {
      const value =
        active !== "station" && pose.pull > 0.19
          ? `X ${pose.x.toFixed(2)} / Y ${pose.y.toFixed(2)}`
          : shot.readout;
      if (readout.textContent !== value) readout.textContent = value;
    }
    if (live) request();
  }

  function resize() {
    if (!viewport || !canvas || !ctx) return;
    const b = viewport.getBoundingClientRect();
    const next = Math.min(
      devicePixelRatio || 1,
      1.75,
      Math.sqrt(2400000 / Math.max(1, b.width * b.height))
    );
    if (
      Math.abs(width - b.width) < 0.5 &&
      Math.abs(height - b.height) < 0.5 &&
      scale === next
    )
      return;
    width = b.width;
    height = b.height;
    scale = next;
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    hasPast = false;
    frameAt = 0;
    request();
  }

  function material() {
    if (!stage) return;
    const css = getComputedStyle(stage);
    const value = (layer: Layer) =>
      css.getPropertyValue(`--field-${layer}`).trim() || palette[layer];
    palette = {
      ink: value("ink"),
      guide: value("guide"),
      signal: value("signal"),
    };
    hasPast = false;
    request();
  }

  function syncScroll() {
    if (!stage || !moving()) return;
    const b = stage.getBoundingClientRect();
    scroll = clamp(-b.top / (b.height * 0.91));
    request();
  }

  function position(event: PointerEvent, kick: boolean) {
    if (!viewport || !moving()) return;
    const b = viewport.getBoundingClientRect();
    pointer.x = clamp((event.clientX - b.left) / Math.max(1, b.width));
    pointer.y = clamp((event.clientY - b.top) / Math.max(1, b.height));
    if (kick)
      pose.impulses = [
        ...pose.impulses.slice(-2),
        { x: pointer.x, y: pointer.y, age: 0.008, power: 1 },
      ];
    else pointer.pull = event.buttons ? 0.92 : 0.62;
    request();
  }

  function holdOrbit() {
    orbitTime = -STATION_INPUT_HOLD;
    idle = 0;
    request();
  }

  function orbitInput(heading: number, tilt: number) {
    view.heading = wrapHeading(heading);
    view.tilt = limitTilt(tilt);
    holdOrbit();
  }

  function beginOrbit(
    event: PointerEvent,
    target: HTMLElement,
    yawOnly: boolean
  ) {
    if (active !== "station" || !event.isPrimary || event.button !== 0 || drag)
      return;
    // Suppress desktop selection and native dragging before pointer capture.
    // Touch keeps its default pan-y behavior in the main viewport.
    if (event.pointerType === "mouse") event.preventDefault();
    drag = {
      id: event.pointerId,
      target,
      x: event.clientX,
      y: event.clientY,
      yawOnly,
      moved: false,
    };
    pointer.pull = 0;
    target.setPointerCapture(event.pointerId);
    holdOrbit();
  }

  function moveOrbit(event: PointerEvent) {
    if (!drag || drag.id !== event.pointerId || active !== "station") return;
    if (event.pointerType === "mouse" && !(event.buttons & 1)) {
      stopOrbit(event);
      return;
    }
    const dx = event.clientX - drag.x,
      dy = event.clientY - drag.y;
    if (!drag.moved) {
      // A vertical touch swipe above the controls remains ordinary page scrolling.
      if (
        drag.yawOnly
          ? Math.abs(dx) < 5 || Math.abs(dx) < Math.abs(dy) * 0.79
          : Math.hypot(dx, dy) < 3
      )
        return;
      drag.moved = true;
      stage?.setAttribute("data-station-dragging", "");
    }
    drag.x = event.clientX;
    drag.y = event.clientY;
    const speed = isPortrait(width) ? 0.67 : 0.46;
    orbitInput(
      view.heading - dx * speed,
      view.tilt + (drag.yawOnly ? 0 : dy * 0.39)
    );
  }

  function stopOrbit(event?: PointerEvent) {
    if (!drag || (event && event.pointerId !== drag.id)) return;
    const previous = drag;
    drag = undefined;
    if (previous.target.hasPointerCapture(previous.id))
      previous.target.releasePointerCapture(previous.id);
    stage?.removeAttribute("data-station-dragging");
    holdOrbit();
  }

  function installOrbit(target: HTMLElement, pad = false) {
    target.addEventListener(
      "pointerdown",
      event => {
        beginOrbit(event, target, !pad && event.pointerType === "touch");
      },
      { signal }
    );
    target.addEventListener(
      "lostpointercapture",
      event => {
        // Some mouse sequences lose capture while the primary button is still
        // down. Keep tracking them on the window until release or cancellation.
        if (event.pointerType !== "mouse" || !(event.buttons & 1))
          stopOrbit(event);
      },
      { signal }
    );
  }

  installOrbit(viewport);
  if (orbitPad) installOrbit(orbitPad, true);
  addEventListener("pointermove", moveOrbit, { passive: true, signal });
  addEventListener("pointerup", stopOrbit, { signal });
  addEventListener("pointercancel", stopOrbit, { signal });
  addEventListener("blur", () => stopOrbit(), { signal });
  orbitTools?.addEventListener(
    "focusin",
    event => {
      orbitFocus =
        event.target instanceof Element &&
        event.target.matches(":focus-visible");
      if (orbitFocus) holdOrbit();
    },
    { signal }
  );
  orbitTools?.addEventListener(
    "focusout",
    event => {
      if (
        event.relatedTarget instanceof Node &&
        orbitTools.contains(event.relatedTarget)
      )
        return;
      orbitFocus = false;
      holdOrbit();
    },
    { signal }
  );
  orbitPad?.addEventListener(
    "keydown",
    event => {
      const increment = event.shiftKey ? 22.5 : 7.5;
      const direction: Record<string, [number, number]> = {
        ArrowLeft: [increment, 0],
        ArrowRight: [-increment, 0],
        ArrowUp: [0, -increment],
        ArrowDown: [0, increment],
      };
      const step = direction[event.key];
      if (event.key !== "Home" && !step) return;
      event.preventDefault();
      if (step) orbitInput(view.heading + step[0], view.tilt + step[1]);
      else orbitInput(stationHomeView.heading, stationHomeView.tilt);
    },
    { signal }
  );
  orbitReset?.addEventListener(
    "click",
    () => orbitInput(stationHomeView.heading, stationHomeView.tilt),
    { signal }
  );

  function applyPreference() {
    frameAt = 0;
    if (reduced.matches) {
      age = Math.max(age, ENTRANCE);
      hasPast = false;
      scroll = 0;
      pointer.pull = 0;
      pose.impulses = [];
    } else syncScroll();
    syncButtons();
    request();
  }

  function releaseHold() {
    if (!hoverHold && !focusHold) idle = 0;
    request();
  }

  buttons.forEach(button => {
    const id = button.dataset.fieldSelect as SceneId;
    button.addEventListener(
      "pointerenter",
      event => {
        if (event.pointerType === "touch") return;
        hoverHold = true;
        select(id);
      },
      { signal }
    );
    button.addEventListener(
      "focus",
      () => {
        if (!button.matches(":focus-visible")) return;
        focusHold = true;
        select(id);
      },
      { signal }
    );
    button.addEventListener("click", () => select(id), { signal });
  });
  controls?.addEventListener(
    "pointerleave",
    event => {
      if (event.pointerType === "touch") return;
      hoverHold = false;
      releaseHold();
    },
    { signal }
  );
  controls?.addEventListener(
    "focusout",
    event => {
      if (
        event.relatedTarget instanceof Node &&
        controls.contains(event.relatedTarget)
      )
        return;
      focusHold = false;
      releaseHold();
    },
    { signal }
  );

  pause?.addEventListener(
    "click",
    () => {
      paused = !paused;
      if (paused) {
        age = Math.max(age, ENTRANCE);
        pointer.pull = pose.pull;
        hasPast = false;
      } else {
        pointer.pull = 0;
        syncScroll();
      }
      frameAt = 0;
      syncButtons();
      request();
    },
    { signal }
  );
  viewport.addEventListener(
    "pointermove",
    event => {
      if (active !== "station" && event.pointerType === "mouse")
        position(event, false);
    },
    { passive: true, signal }
  );
  viewport.addEventListener(
    "pointerdown",
    event => {
      if (active !== "station") position(event, true);
    },
    {
      passive: true,
      signal,
    }
  );
  const releasePointer = () => {
    pointer.pull = 0;
    request();
  };
  viewport.addEventListener("pointerleave", releasePointer, {
    passive: true,
    signal,
  });
  viewport.addEventListener("pointercancel", releasePointer, { signal });
  addEventListener("scroll", syncScroll, { passive: true, signal });
  addEventListener("resize", resize, { passive: true, signal });
  document.addEventListener(
    "visibilitychange",
    () => {
      frameAt = 0;
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else request();
    },
    { signal }
  );
  reduced.addEventListener("change", applyPreference, { signal });

  const viewportObserver = new ResizeObserver(resize);
  viewportObserver.observe(viewport);
  const paletteObserver = new MutationObserver(material);
  paletteObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    frameAt = 0;
    if (visible) {
      resize();
      syncScroll();
      request();
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  });
  visibilityObserver.observe(viewport);
  if (controls) controls.hidden = false;
  if (indexLabel) indexLabel.hidden = false;
  material();
  resize();
  applyPreference();

  unmount = () => {
    stopOrbit();
    controller.abort();
    viewportObserver.disconnect();
    paletteObserver.disconnect();
    visibilityObserver.disconnect();
    cancelAnimationFrame(frame);
    unmount = undefined;
  };
}

document.addEventListener("astro:page-load", mount);
document.addEventListener("astro:before-swap", () => unmount?.());
