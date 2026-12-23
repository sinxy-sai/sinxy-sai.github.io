const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let dispose: (() => void) | undefined;

const clamp = (p: number) => Math.max(0, Math.min(1, p));
const contactTarget =
  ".site-nav-link, .site-icon-control, .tag-pill, .field-story-heading, .read-ticket, .story-primary, .editorial-link, .archive-timeline a, .search-board button, [data-lab-action], .toc-disclosure summary, .adjacent-post, .empty-links a";

// Named snapshots sit above even the opening's shutters. Decide before the
// browser captures the outgoing page, once Astro has loaded the destination.
document.addEventListener("astro:before-preparation", event => {
  if (reduced.matches) return;
  const { loader, signal } = event;
  event.loader = async () => {
    await loader();
    if (signal.aborted || event.defaultPrevented) return;
    const { newDocument, navigationType, to } = event;
    // The film fills the first screen. Use the midpoint so a restored index
    // with a sliver of the film above it still gets its title transition.
    const midpoint = innerHeight / 2;
    const film = document.querySelector("[data-flight]");
    const fromFilm = film && film.getBoundingClientRect().bottom > midpoint;
    const toIndex =
      navigationType === "traverse"
        ? history.state?.scrollY >= midpoint
        : to.hash === "#articles";
    const toFilm = !toIndex && newDocument.querySelector("[data-flight]");
    for (const page of [document, newDocument]) {
      page.body.toggleAttribute("data-film-cut", Boolean(fromFilm || toFilm));
    }
  };
});

function mount() {
  dispose?.();
  if (reduced.matches || !("IntersectionObserver" in window)) return;

  const elements = [...document.querySelectorAll<HTMLElement>("[data-reveal]")];
  // Older mobile browsers can share the reveal observer and animation frame.
  const flight = CSS.supports("animation-timeline: view()")
    ? null
    : document.querySelector<HTMLElement>("[data-flight]");
  if (flight) elements.push(flight);
  const readingProgress = document.querySelector<HTMLElement>(
    "[data-reading-progress]"
  );
  const floatingReturn = document.querySelector<HTMLElement>(
    "[data-float-return]"
  );
  const backdrop = document.querySelector<HTMLElement>(".edition-backdrop");
  const reading = document.querySelector<HTMLElement>("[data-reading-field]");

  const controller = new AbortController();
  const { signal } = controller;
  // Track only elements approaching the viewport; text is fully visible without JS.
  const near = new Set<HTMLElement>();
  let frame = 0;
  let inPlate = false;
  let plateReset = 0;
  let plateX = 0;
  let plateY = 0;
  let reticle: HTMLElement | undefined;
  let flash: Animation | undefined;
  let touch: { id: number; x: number; y: number; plate: boolean } | undefined;

  function draw() {
    frame = 0;
    if (document.hidden) return;
    const h = window.innerHeight;
    const root = document.documentElement;
    const distance = Math.max(0, root.scrollHeight - root.clientHeight);
    const remaining = Math.max(0, distance - root.scrollTop);
    const span = Math.min(315, h * 0.43);
    const passes = [...near].map(node => {
      // Measure before writing any of the presentation variables. Short pages
      // must reach a fully drawn state even if the footer can't scroll further.
      const { top, height } = node.getBoundingClientRect();
      if (node === flight) {
        return { node, enter: clamp(-top / Math.max(1, height)) };
      }
      const available = h + 8 - top;
      const kind = node.dataset.reveal;
      const home = kind === "story" || kind === "issue";
      const range = home ? h : span;
      const runway = Math.min(range, Math.max(1, available + remaining));
      const enter = clamp(available / runway);
      // Trigger at a third of the actual viewport, even on tall phones.
      // A very short page may reach its end before that point.
      const unfold = available >= h / 3 || enter === 1;
      return { node, enter, home, story: kind === "story", unfold };
    });
    const travel =
      backdrop && inPlate
        ? clamp(
            Math.max(0, -backdrop.getBoundingClientRect().top) /
              Math.max(1, Math.min(h * 0.7, backdrop.clientHeight))
          )
        : 0;
    if (readingProgress) {
      const read = distance > 0 ? clamp(root.scrollTop / distance) : 0;
      readingProgress.style.setProperty("--read", read.toFixed(4));
      reading?.style.setProperty("--read", read.toFixed(4));
      if (floatingReturn) floatingReturn.hidden = read < 0.36 || read >= 0.96;
    }
    for (const { node, enter, home, story, unfold } of passes) {
      node.style.setProperty("--reveal", enter.toFixed(4));
      if (home) {
        // Start the rise before the diagram opens. Re-arm only offscreen,
        // so a small reversal doesn't restart the transition.
        if (enter >= 0.18) node.toggleAttribute("data-rising", true);
        else if (enter === 0) node.removeAttribute("data-rising");
      }
      if (story) {
        // Let the diagram finish even after a fast swipe or an anchor jump.
        // Re-arm it only after it has returned below the viewport.
        const stage =
          unfold || (enter > 0 && node.dataset.stage === "open")
            ? "open"
            : "waiting";
        if (node.dataset.stage !== stage) node.dataset.stage = stage;
      }
    }
    if (backdrop && inPlate) {
      backdrop.style.setProperty("--plate-fall", travel.toFixed(3));
      backdrop.style.setProperty("--plate-x", `${plateX.toFixed(1)}px`);
      backdrop.style.setProperty("--plate-y", `${plateY.toFixed(1)}px`);
    }
  }

  const queue = () => {
    if (!frame && (near.size || readingProgress || inPlate) && !document.hidden)
      frame = requestAnimationFrame(draw);
  };
  const observer = new IntersectionObserver(
    entries => {
      for (const entry of entries) {
        const node = entry.target as HTMLElement;
        if (entry.isIntersecting) near.add(node);
        else {
          near.delete(node);
          if (entry.boundingClientRect.top > 0 && node.dataset.reveal) {
            node.style.setProperty("--reveal", "0");
            node.removeAttribute("data-rising");
            if (node.dataset.reveal === "story") node.dataset.stage = "waiting";
          }
        }
      }
      queue();
    },
    { rootMargin: "0px 0px 80px 0px" }
  );
  for (const el of elements) {
    // Establish a start position even for a jump straight to the index.
    if (el.dataset.reveal === "story" || el.dataset.reveal === "issue")
      el.style.setProperty("--reveal", "0");
    observer.observe(el);
  }
  const plateObserver = new IntersectionObserver(([entry]) => {
    inPlate = entry.isIntersecting;
    syncPlate();
  });
  if (backdrop) plateObserver.observe(backdrop);

  function syncPlate() {
    backdrop?.toggleAttribute("data-plate-active", inPlate && !document.hidden);
    queue();
  }

  function setDrift(x: number, y: number) {
    if (!backdrop || !inPlate || backdrop.dataset.imprint === "reading") return;
    const bounds = backdrop.getBoundingClientRect();
    const horizontal = clamp(x / Math.max(window.innerWidth, 1)) - 0.5;
    const vertical = clamp((y - bounds.top) / Math.max(bounds.height, 1)) - 0.4;
    plateX = horizontal * 19;
    plateY = vertical * 13;
    queue();
  }

  function clearDrift() {
    plateX = plateY = 0;
    queue();
  }

  function printContact(x: number, y: number, plate = false) {
    if (!reticle) {
      reticle = document.createElement("span");
      reticle.className = "paper-contact";
      reticle.setAttribute("aria-hidden", "true");
      document.body.append(reticle);
    }
    flash?.cancel();
    reticle.style.left = `${x}px`;
    reticle.style.top = `${y}px`;
    reticle.toggleAttribute("data-contact-plate", plate);
    flash = reticle.animate(
      [
        { scale: 0.4, opacity: 0.85 },
        { scale: 1, opacity: 0.7, offset: 0.36 },
        { scale: plate ? 2.4 : 1.58, opacity: 0 },
      ],
      { duration: plate ? 540 : 390, easing: "cubic-bezier(.19,.62,.28,1)" }
    );
  }

  document.addEventListener(
    "pointerdown",
    event => {
      if (
        event.pointerType !== "touch" ||
        !event.isPrimary ||
        !(event.target instanceof Element)
      )
        return;
      const target = event.target;
      const control = target.closest(contactTarget);
      const plate =
        inPlate &&
        !target.closest("a, button, input") &&
        Boolean(target.closest(".page-head, .empty-message"));
      if (!control && !plate) return;
      touch = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        plate,
      };
      if (control) printContact(touch.x, touch.y);
    },
    { signal, passive: true }
  );
  document.addEventListener(
    "pointermove",
    event => {
      if (
        touch?.id === event.pointerId &&
        Math.hypot(event.clientX - touch.x, event.clientY - touch.y) > 9
      ) {
        touch = undefined;
        flash?.cancel();
      }
      if (event.pointerType === "mouse" && inPlate && backdrop) {
        const top = backdrop.getBoundingClientRect().top;
        if (event.clientY < top || event.clientY > top + backdrop.clientHeight)
          clearDrift();
        else setDrift(event.clientX, event.clientY);
      }
    },
    { signal, passive: true }
  );
  document.addEventListener(
    "pointerup",
    event => {
      if (!touch || touch.id !== event.pointerId) return;
      if (touch.plate) {
        printContact(touch.x, touch.y, true);
        setDrift(touch.x, touch.y);
        window.clearTimeout(plateReset);
        plateReset = window.setTimeout(clearDrift, 640);
      }
      touch = undefined;
    },
    { signal, passive: true }
  );
  document.addEventListener(
    "pointercancel",
    event => {
      if (touch?.id !== event.pointerId) return;
      touch = undefined;
      flash?.cancel();
    },
    { signal, passive: true }
  );
  document.documentElement.addEventListener("pointerleave", clearDrift, {
    signal,
  });
  window.addEventListener("scroll", queue, { passive: true, signal });
  window.addEventListener("resize", queue, { passive: true, signal });
  document.addEventListener("visibilitychange", syncPlate, { signal });
  queue();
  dispose = () => {
    controller.abort();
    observer.disconnect();
    plateObserver.disconnect();
    cancelAnimationFrame(frame);
    window.clearTimeout(plateReset);
    backdrop?.removeAttribute("data-plate-active");
    for (const name of ["--plate-fall", "--plate-x", "--plate-y"])
      backdrop?.style.removeProperty(name);
    flash?.cancel();
    reticle?.remove();
    for (const el of elements) {
      el.style.removeProperty("--reveal");
      el.removeAttribute("data-rising");
      delete el.dataset.stage;
    }
    readingProgress?.style.removeProperty("--read");
    reading?.style.removeProperty("--read");
    if (floatingReturn) floatingReturn.hidden = true;
    dispose = undefined;
  };
}

reduced.addEventListener("change", mount);
document.addEventListener("astro:page-load", mount);
document.addEventListener("astro:before-swap", () => dispose?.());
