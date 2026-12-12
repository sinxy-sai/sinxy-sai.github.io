import {
  clamp,
  ease,
  fieldRest,
  isPortrait,
  type FieldPose,
  type Layer,
} from "./field-geometry";
import { setupFieldDial } from "./field-dial";
import { coreHome, drawCore } from "./field-core";
import { cityLayer, cityProgress } from "./field-city";
import { createFieldHandoff } from "./field-handoff";
import { fieldScenes, frameFor, type SceneId } from "./field-scenes";
import { limitTilt, stationHomeView, wrapHeading } from "./field-station";

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const ENTRANCE = 1.48;
const DWELL = 10;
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
  const viewer = stage.querySelector<HTMLDialogElement>(".field-viewer");
  const inspect = stage.querySelector<HTMLButtonElement>(".field-inspect");
  const instrumentPanel = stage.querySelector<HTMLElement>(".field-instrument");
  const toolbar = stage.querySelector<HTMLElement>(".field-bottom");
  const readout = stage.querySelector<HTMLElement>("[data-field-readout]");
  const indexLabel = stage.querySelector<HTMLElement>("[data-field-index]");
  const sceneLabel = stage.querySelector<HTMLElement>("[data-field-label]");
  const gesture = stage.querySelector<HTMLElement>("[data-field-gesture]");
  const explode = stage.querySelector<HTMLButtonElement>("[data-core-toggle]");
  const pause = stage.querySelector<HTMLButtonElement>("[data-field-pause]");
  const cityTools = stage.querySelector<HTMLElement>("[data-city-tools]");
  const citySlider = cityTools?.querySelector<HTMLInputElement>("input");
  const orbitTools = stage.querySelector<HTMLElement>("[data-station-orbit]");
  const orbitPad = stage.querySelector<HTMLElement>("[data-station-pad]");
  const orbitReset = stage.querySelector<HTMLButtonElement>(
    "[data-station-reset]"
  );
  const controller = new AbortController();
  const { signal } = controller;
  const handoff = createFieldHandoff(canvas);
  const pose: FieldPose = { ...fieldRest };
  const pointer = { x: 0.5, y: 0.5, pull: 0 };
  const view = { ...stationHomeView };
  const core = { ...coreHome };
  let expanded = false;
  let velocity = 0;
  let spin = 0;
  let cityControl: number | undefined;
  let cityFocus = false;
  let orbitFocus = false;
  // Time below zero holds a manually chosen view before the idle turn ramps in.
  let orbitTime = 0;
  let drag:
    | {
        id: number;
        target: HTMLElement;
        x: number;
        y: number;
        when: number;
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
  let drawn = false;
  let palette: Record<Layer, string> = {
    ink: "#393c34",
    guide: "#8a857a",
    signal: "#d84926",
    paper: "#f2efe7",
  };

  const moving = () => !paused && !reduced.matches;
  const onScreen = () => !document.hidden && (visible || viewer?.open);
  const dwell = () => (active === "core" ? 26 : DWELL);
  const sceneIndex = () => fieldScenes.findIndex(scene => scene.id === active);
  const currentCity = () => cityControl ?? cityProgress(age);
  const dial = controls
    ? setupFieldDial(
        controls,
        signal,
        index => select(fieldScenes[index].id),
        () => {
          idle = 0;
          request();
        }
      )
    : undefined;

  function request() {
    if (!onScreen() || frame) return;
    frame = requestAnimationFrame(paint);
  }

  function syncButtons() {
    if (!stage) return;
    stage.dataset.fieldScene = active;
    if (orbitTools) orbitTools.hidden = active !== "station";
    if (cityTools) cityTools.hidden = active !== "map";
    if (gesture) gesture.hidden = active !== "station" && active !== "core";
    if (explode) {
      explode.hidden = active !== "core";
      explode.setAttribute("aria-pressed", String(expanded));
      explode.setAttribute(
        "aria-label",
        expanded ? "合拢体素核心" : "拆解体素核心"
      );
      const name = explode.querySelector("span");
      if (name) name.textContent = expanded ? "合拢" : "拆解";
    }
    dial?.sync(sceneIndex());
    if (indexLabel)
      indexLabel.textContent = String(sceneIndex() + 1).padStart(2, "0");
    if (sceneLabel) sceneLabel.textContent = fieldScenes[sceneIndex()].label;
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
    if (drawn && moving()) {
      const distance =
        (fieldScenes.findIndex(scene => scene.id === id) -
          sceneIndex() +
          fieldScenes.length) %
        fieldScenes.length;
      handoff.capture(distance === fieldScenes.length - 1 ? -1 : 1);
      stage.dataset.fieldEnter = "handoff";
      indexLabel?.getAnimations().forEach(animation => animation.cancel());
      indexLabel?.animate(
        [
          { opacity: 0.38, translate: "0 4px" },
          { opacity: 1, translate: "0 0" },
        ],
        { duration: 470, easing: "cubic-bezier(.2,.7,.22,1)" }
      );
    } else handoff.clear();
    stopOrbit();
    orbitFocus = false;
    cityFocus = false;
    active = id;
    if (id === "core") {
      Object.assign(core, coreHome);
      expanded = false;
      velocity = spin = 0;
    }
    cityControl = moving() ? undefined : 1;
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
    if (!stage || !ctx || !canvas || !onScreen() || width < 2 || height < 2)
      return;
    const live = moving();
    const busy =
      age < ENTRANCE ||
      pose.impulses.length > 0 ||
      (pointer.pull > 0.45 &&
        Math.abs(pointer.x - pose.x) + Math.abs(pointer.y - pose.y) > 0.004) ||
      Math.abs(scroll - pose.scroll) > 0.014;
    const duration = frameAt ? now - frameAt : 0;
    const manipulating =
      drag ||
      (active === "core" &&
        (busy || Math.abs(velocity) > 0.01 || Math.abs(spin) > 0.1));
    if (
      live &&
      frameAt &&
      duration < (manipulating ? 14 : busy && active === "weave" ? 21 : 29)
    ) {
      request();
      return;
    }
    const dt = live ? Math.min(0.066, duration / 1000) : 0;
    frameAt = live ? now : 0;
    age += dt;
    if (
      live &&
      !dial?.held() &&
      !orbitFocus &&
      !cityFocus &&
      !explode?.matches(":focus-visible") &&
      !drag &&
      age >= ENTRANCE
    ) {
      idle += dt;
      if (idle >= dwell())
        select(fieldScenes[(sceneIndex() + 1) % fieldScenes.length].id, true);
    }
    // The station scan assembles at a fixed angle before its own turn starts.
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
    const survey = currentCity();
    ctx.clearRect(0, 0, width, height);
    const incoming = handoff.begin(age, scale);
    const ink = incoming ?? ctx;
    if (incoming) ink.clearRect(0, 0, width, height);
    ink.lineJoin = "round";
    ink.lineCap = "round";
    let instrument: string;
    if (active === "core") {
      if (live) {
        // Integrate in small steps so a missed frame doesn't destabilize the spring.
        for (let remain = dt; remain > 0; remain -= 1 / 120) {
          const step = Math.min(remain, 1 / 120);
          velocity +=
            (155 * (Number(expanded) - core.spread) - 19 * velocity) * step;
          core.spread += velocity * step;
        }
        if (!drag && Math.abs(spin) > 0.1) {
          core.heading = wrapHeading(core.heading + spin * dt);
          spin *= Math.exp(-6.5 * dt);
        }
      } else {
        core.spread = Number(expanded);
        velocity = spin = 0;
      }
      instrument = drawCore(ink, width, height, pose, core, palette.guide);
    } else {
      const shot = frameFor(
        active,
        width,
        height,
        portrait,
        pose,
        age,
        view,
        survey
      );
      instrument = shot.readout;
      for (const stroke of shot.strokes) {
        if (
          stroke.opacity < 0.014 ||
          !stroke.marks.length ||
          (!stroke.dots && stroke.marks.length < 2)
        )
          continue;
        ink.beginPath();
        ink.globalAlpha = clamp(stroke.opacity);
        if (stroke.dots) {
          const half = stroke.weight / 2;
          for (const p of stroke.marks)
            ink.rect(p.x - half, p.y - half, stroke.weight, stroke.weight);
          ink.fillStyle = palette[stroke.layer];
          ink.fill();
        } else {
          ink.moveTo(stroke.marks[0].x, stroke.marks[0].y);
          for (let i = 1; i < stroke.marks.length; i++)
            ink.lineTo(stroke.marks[i].x, stroke.marks[i].y);
          if (stroke.closed) ink.closePath();
          if (stroke.fill) {
            ink.fillStyle = palette[stroke.layer];
            ink.fill();
          } else {
            ink.strokeStyle = palette[stroke.layer];
            ink.lineWidth = stroke.weight;
            ink.setLineDash(stroke.dash ? [...stroke.dash] : []);
            ink.stroke();
          }
        }
      }
      ink.font = `${portrait ? 9 : 10}px ui-monospace, Consolas, monospace`;
      for (const label of shot.annotations ?? []) {
        ink.fillStyle = palette[label.layer ?? "ink"];
        ink.globalAlpha = label.opacity ?? 1;
        ink.textAlign = label.align ?? "left";
        ink.fillText(label.text, label.x, label.y);
      }
      ink.globalAlpha = 1;
    }
    if (incoming) handoff.composite(ctx, width, height, age);
    stage.toggleAttribute("data-field-handoff", Boolean(incoming));
    drawn = true;
    stage.dataset.fieldReady = "";
    stage.dataset.fieldLayout = portrait ? "portrait" : "landscape";
    stage.dataset.fieldBoot = boot < 1 ? "assembling" : "ready";
    stage.toggleAttribute("data-field-pulsing", pose.impulses.length > 0);
    stage.style.setProperty("--field-boot", boot.toFixed(3));
    stage.style.setProperty("--field-travel", pose.scroll.toFixed(3));
    stage.style.setProperty("--field-cycle", clamp(idle / dwell()).toFixed(3));
    if (active === "station")
      stage.style.setProperty(
        "--station-heading",
        `${view.heading.toFixed(1)}deg`
      );
    if (readout) {
      const value =
        (active === "wave" || active === "weave") && pose.pull > 0.19
          ? `X ${pose.x.toFixed(2)} / Y ${pose.y.toFixed(2)}`
          : instrument;
      if (readout.textContent !== value) readout.textContent = value;
    }
    if (active === "map" && citySlider && cityTools) {
      const position = String(Math.round(survey * 100));
      if (citySlider.value !== position) citySlider.value = position;
      const label = cityLayer(survey);
      if (citySlider.getAttribute("aria-valuetext") !== label)
        citySlider.setAttribute("aria-valuetext", label);
      cityTools.style.setProperty("--city-progress", `${position}%`);
    }
    if (live) request();
  }

  function resize() {
    if (!viewport || !canvas || !ctx) return;
    const b = { width: viewport.clientWidth, height: viewport.clientHeight };
    const next = Math.min(
      Math.max(1.5, devicePixelRatio || 1),
      2,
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
    handoff.clear();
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
      paper: value("paper"),
    };
    handoff.clear();
    request();
  }

  function syncScroll() {
    if (!stage || !moving()) return;
    const b = stage.getBoundingClientRect();
    scroll = viewer?.open ? 0 : clamp(-b.top / (b.height * 0.91));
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
    if (active === "core") {
      core.heading = wrapHeading(heading);
      core.tilt = Math.max(10, Math.min(51, tilt));
      holdOrbit();
      return;
    }
    view.heading = wrapHeading(heading);
    view.tilt = limitTilt(tilt);
    holdOrbit();
  }

  function scrubCity(value: number) {
    cityControl = clamp(value);
    idle = 0;
    request();
  }

  function beginOrbit(
    event: PointerEvent,
    target: HTMLElement,
    yawOnly: boolean
  ) {
    if (
      (active !== "station" && active !== "core" && active !== "map") ||
      !event.isPrimary ||
      event.button !== 0 ||
      drag
    )
      return;
    // Suppress desktop selection and native dragging before pointer capture.
    // Touch keeps its default pan-y behavior in the main viewport.
    if (event.pointerType === "mouse") event.preventDefault();
    drag = {
      id: event.pointerId,
      target,
      x: event.clientX,
      y: event.clientY,
      when: event.timeStamp,
      yawOnly: yawOnly || active === "map",
      moved: false,
    };
    pointer.pull = 0;
    spin = 0;
    target.setPointerCapture(event.pointerId);
    holdOrbit();
  }

  function moveOrbit(event: PointerEvent) {
    if (!drag || drag.id !== event.pointerId) return;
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
      stage?.setAttribute("data-field-dragging", "");
    }
    const duration = Math.max(8, event.timeStamp - drag.when);
    drag.when = event.timeStamp;
    drag.x = event.clientX;
    drag.y = event.clientY;
    if (active === "map") {
      scrubCity(currentCity() + dx / Math.min(width * 0.62, 580));
      return;
    }
    const speed = isPortrait(width) ? 0.67 : 0.46;
    if (active === "core") {
      orbitInput(
        core.heading - dx * speed,
        core.tilt + (drag.yawOnly ? 0 : dy * 0.36)
      );
      const speedPerSecond = (-dx * speed * 1000) / duration;
      spin = 0.55 * spin + 0.45 * Math.max(-175, Math.min(175, speedPerSecond));
      return;
    }
    orbitInput(
      view.heading - dx * speed,
      view.tilt + (drag.yawOnly ? 0 : dy * 0.39)
    );
  }

  function stopOrbit(event?: PointerEvent) {
    if (!drag || (event && event.pointerId !== drag.id)) return;
    const previous = drag;
    drag = undefined;
    if (
      !event ||
      event.type !== "pointerup" ||
      event.timeStamp - previous.when > 85
    )
      spin = 0;
    if (previous.target.hasPointerCapture(previous.id))
      previous.target.releasePointerCapture(previous.id);
    stage?.removeAttribute("data-field-dragging");
    if (
      active === "core" &&
      event?.type === "pointerup" &&
      !previous.moved &&
      Math.hypot(previous.x - event.clientX, previous.y - event.clientY) < 6
    ) {
      toggleCore();
    }
    holdOrbit();
  }

  function toggleCore() {
    expanded = !expanded;
    syncButtons();
    holdOrbit();
  }

  function installOrbit(target: HTMLElement, pad = false) {
    target.addEventListener(
      "pointerdown",
      event => {
        beginOrbit(
          event,
          target,
          !pad && !viewer?.open && event.pointerType === "touch"
        );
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
  // Move the live drawing and its controls together. A second renderer would
  // lose the selected shot, camera pose and pause position on every close.
  if (viewer?.showModal && inspect && instrumentPanel && toolbar) {
    inspect.hidden = false;
    const label = (text: string) => {
      inspect.title = text;
      inspect.setAttribute("aria-label", text);
    };
    inspect.addEventListener(
      "click",
      () => {
        if (viewer.open) {
          viewer.close();
          return;
        }
        stopOrbit();
        stage.style.minHeight = stage.offsetHeight + "px";
        viewer.append(viewport, instrumentPanel, toolbar);
        label("退出放大");
        viewer.showModal();
        holdOrbit();
        syncScroll();
        resize();
      },
      { signal }
    );
    viewer.addEventListener(
      "close",
      () => {
        stopOrbit();
        viewer.before(viewport, instrumentPanel, toolbar);
        stage.style.removeProperty("min-height");
        label("放大场景");
        inspect.focus({ preventScroll: true });
        syncScroll();
        resize();
      },
      { signal }
    );
  }
  explode?.addEventListener("click", toggleCore, { signal });
  explode?.addEventListener(
    "keydown",
    event => {
      const step = event.shiftKey ? 20 : 8;
      const { heading, tilt } = core;
      spin = 0;
      if (event.key === "ArrowLeft") orbitInput(heading + step, tilt);
      else if (event.key === "ArrowRight") orbitInput(heading - step, tilt);
      else if (event.key === "ArrowDown") orbitInput(heading, tilt + step);
      else if (event.key === "ArrowUp") orbitInput(heading, tilt - step);
      else if (event.key === "Home")
        orbitInput(coreHome.heading, coreHome.tilt);
      else return;
      event.preventDefault();
    },
    { signal }
  );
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
  citySlider?.addEventListener(
    "input",
    () => scrubCity(citySlider.valueAsNumber / 100),
    { signal }
  );
  citySlider?.addEventListener(
    "focus",
    () => {
      cityFocus = citySlider.matches(":focus-visible");
      if (cityFocus) scrubCity(currentCity());
    },
    { signal }
  );
  citySlider?.addEventListener(
    "blur",
    () => {
      cityFocus = false;
      idle = 0;
    },
    { signal }
  );

  function applyPreference() {
    frameAt = 0;
    if (reduced.matches) {
      age = Math.max(age, ENTRANCE);
      cityControl ??= 1;
      handoff.clear();
      scroll = 0;
      pointer.pull = 0;
      pose.impulses = [];
    } else syncScroll();
    syncButtons();
    request();
  }

  pause?.addEventListener(
    "click",
    () => {
      paused = !paused;
      if (paused) {
        if (active === "map") cityControl = currentCity();
        age = Math.max(age, ENTRANCE);
        pointer.pull = pose.pull;
        handoff.clear();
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
      if (active !== "station" && !drag && event.pointerType === "mouse")
        position(event, false);
    },
    { passive: true, signal }
  );
  viewport.addEventListener(
    "pointerdown",
    event => {
      if (active === "wave" || active === "weave") position(event, true);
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
  // The canvas moves in and out of the dialog. Its original stage stays in
  // the document and provides a stable visibility signal across both moves.
  const visibilityObserver = new IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting;
    frameAt = 0;
    if (onScreen()) {
      resize();
      syncScroll();
      request();
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  });
  visibilityObserver.observe(stage);
  if (controls) controls.hidden = false;
  if (indexLabel) indexLabel.hidden = false;
  material();
  resize();
  applyPreference();

  unmount = () => {
    stopOrbit();
    handoff.clear();
    dial?.cancel();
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
