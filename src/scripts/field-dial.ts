import { fieldScenes } from "./field-scenes";

const count = fieldScenes.length;
const step = 360 / count;
const wrap = (n: number) => ((n % count) + count) % count;
const nearest = (angle: number, to: number) =>
  angle + 360 * Math.round((to - angle) / 360);
const sector = (angle: number) => wrap(Math.round(angle / step));

export function setupFieldDial(
  controls: HTMLElement,
  signal: AbortSignal,
  onSelect: (index: number) => void,
  onInteract: () => void
) {
  const dial = controls.querySelector<HTMLElement>("[data-field-dial]");
  const rotor = dial?.querySelector<SVGGElement>(".field-dial-rotor");
  if (!dial || !rotor) return;
  const detents = [...dial.querySelectorAll("[data-field-detent]")];
  let active = 0;
  let marked = 0;
  let angle = 0;
  let focusHeld = false;
  let drag:
    | {
        id: number;
        startX: number;
        startY: number;
        x: number;
        y: number;
        radius: number;
        bearing: number | null;
        moved: boolean;
        linear: boolean;
        startAngle: number;
      }
    | undefined;

  function paint(a: number, index: number) {
    angle = a;
    dial?.style.setProperty("--dial-angle", `${a.toFixed(2)}deg`);
    if (marked === index) return;
    marked = index;
    detents.forEach((glyph, i) =>
      glyph.toggleAttribute("data-current", i === index)
    );
  }

  function sync(index: number) {
    active = index;
    paint(nearest(-index * step, angle), index);
    dial?.setAttribute("aria-valuenow", String(index + 1));
    dial?.setAttribute("aria-valuetext", fieldScenes[index].detail);
  }

  function choose(index: number) {
    sync(wrap(index));
    onSelect(active);
    onInteract();
  }

  function bearing(dx: number, dy: number) {
    return (Math.atan2(dx, -dy) * 180) / Math.PI;
  }

  function start(event: PointerEvent) {
    if (!dial || !rotor || drag || !event.isPrimary || event.button !== 0)
      return;
    const box = dial.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + (box.height * 49) / 96;
    const dx = event.clientX - x;
    const dy = event.clientY - y;
    const radius = box.width / 2;

    // Pick up the face where it is, even if the previous click is still settling.
    const matrix = new DOMMatrixReadOnly(getComputedStyle(rotor).transform);
    const rendered = (Math.atan2(matrix.b, matrix.a) * 180) / Math.PI;
    const startAngle = nearest(rendered, angle);
    drag = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      x,
      y,
      radius,
      bearing: bearing(dx, dy),
      moved: false,
      linear: Math.hypot(dx, dy) < radius * 0.39,
      startAngle,
    };
    if (event.pointerType === "mouse") event.preventDefault();
    dial.setPointerCapture(event.pointerId);
    dial.dataset.dialGrip = "";
    paint(startAngle, sector(-startAngle));
    onInteract();
  }

  function track(event: PointerEvent) {
    if (!drag || drag.id !== event.pointerId) return;
    if (event.pointerType === "mouse" && !(event.buttons & 1)) {
      finish(event, false);
      return;
    }
    const x = event.clientX - drag.startX;
    const y = event.clientY - drag.startY;
    if (!drag.moved && Math.hypot(x, y) < 5) return;
    drag.moved = true;
    let a = angle;
    if (drag.linear) {
      a = drag.startAngle + ((x - y * 0.52) / drag.radius) * step;
    } else {
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      // Passing through the hub must not introduce a half-turn discontinuity.
      if (Math.hypot(dx, dy) < drag.radius * 0.27) {
        drag.bearing = null;
        return;
      }
      const pose = bearing(dx, dy);
      if (drag.bearing !== null)
        a += nearest(pose, drag.bearing) - drag.bearing;
      drag.bearing = pose;
    }
    paint(a, sector(-a));
  }

  function finish(event?: PointerEvent, commit = false) {
    if (!dial || !drag || (event && event.pointerId !== drag.id)) return;
    const last = drag;
    drag = undefined;
    delete dial.dataset.dialGrip;
    if (dial.hasPointerCapture(last.id)) dial.releasePointerCapture(last.id);
    if (!commit || !event) {
      sync(active);
      onInteract();
      return;
    }
    const dx = event.clientX - last.x;
    const dy = event.clientY - last.y;
    if (last.moved) choose(sector(-angle));
    else if (Math.hypot(dx, dy) < last.radius * 0.39) choose(active + 1);
    else choose(sector(bearing(dx, dy) - angle));
  }

  controls
    .querySelectorAll<HTMLButtonElement>("[data-field-step]")
    .forEach(button => {
      button.addEventListener(
        "click",
        () => choose(active + Number(button.dataset.fieldStep)),
        { signal }
      );
    });
  dial.addEventListener("pointerdown", start, { signal });
  addEventListener("pointermove", track, { signal, passive: true });
  addEventListener("pointerup", event => finish(event, true), { signal });
  addEventListener("pointercancel", event => finish(event), { signal });
  addEventListener("blur", () => finish(), { signal });
  dial.addEventListener(
    "lostpointercapture",
    event => {
      if (event.pointerType !== "mouse" || !(event.buttons & 1)) finish(event);
    },
    { signal }
  );
  dial.addEventListener(
    "keydown",
    event => {
      let index: number;
      switch (event.key) {
        case "ArrowUp":
        case "ArrowRight":
          index = Math.min(count - 1, active + 1);
          break;
        case "ArrowDown":
        case "ArrowLeft":
          index = Math.max(0, active - 1);
          break;
        case "Home":
          index = 0;
          break;
        case "End":
          index = count - 1;
          break;
        default:
          return;
      }
      event.preventDefault();
      choose(index);
    },
    { signal }
  );
  controls.addEventListener(
    "focusin",
    event => {
      focusHeld =
        event.target instanceof Element &&
        event.target.matches(":focus-visible");
      if (focusHeld) onInteract();
    },
    { signal }
  );
  controls.addEventListener(
    "focusout",
    event => {
      if (
        event.relatedTarget instanceof Node &&
        controls.contains(event.relatedTarget)
      )
        return;
      if (focusHeld) onInteract();
      focusHeld = false;
    },
    { signal }
  );

  return {
    sync,
    held: () => Boolean(drag) || focusHeld,
    cancel: () => finish(),
  };
}
