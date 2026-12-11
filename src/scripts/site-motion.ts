const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let dispose: (() => void) | undefined;

function mount() {
  dispose?.();
  if (reduced.matches || !("IntersectionObserver" in window)) return;

  const elements = [...document.querySelectorAll<HTMLElement>("[data-reveal]")];
  const readingProgress = document.querySelector<HTMLElement>(
    "[data-reading-progress]"
  );
  const floatingReturn = document.querySelector<HTMLElement>(
    "[data-float-return]"
  );
  if (!elements.length && !readingProgress) return;

  const controller = new AbortController();
  const { signal } = controller;
  // Track only elements approaching the viewport; text is fully visible without JS.
  const near = new Set<HTMLElement>();
  let frame = 0;
  function draw() {
    frame = 0;
    if (document.hidden) return;
    const h = window.innerHeight;
    if (readingProgress) {
      const root = document.documentElement;
      const distance = root.scrollHeight - root.clientHeight;
      const read =
        distance > 0 ? Math.min(1, Math.max(0, root.scrollTop / distance)) : 0;
      readingProgress.style.setProperty("--read", read.toFixed(4));
      if (floatingReturn) floatingReturn.hidden = read < 0.36 || read >= 0.96;
    }
    const span = Math.min(320, h * 0.43);
    for (const node of near) {
      // Measure the untransformed host so the visual motion cannot feed back.
      const y = node.getBoundingClientRect().top;
      const lag = Number(node.dataset.reveal ?? 0) * 0.065;
      const enter = Math.max(0, Math.min(1, (h - y) / span - lag));
      const eased = 1 - (1 - enter) ** 2.4;
      node.style.setProperty("--reveal", eased.toFixed(4));
    }
  }

  const queue = () => {
    if (!frame && (near.size || readingProgress) && !document.hidden)
      frame = requestAnimationFrame(draw);
  };
  const observer = new IntersectionObserver(
    entries => {
      for (const entry of entries) {
        const node = entry.target as HTMLElement;
        if (entry.isIntersecting) near.add(node);
        else near.delete(node);
      }
      queue();
    },
    { rootMargin: "0px 0px 80px 0px" }
  );
  for (const el of elements) observer.observe(el);
  window.addEventListener("scroll", queue, { passive: true, signal });
  window.addEventListener("resize", queue, { passive: true, signal });
  document.addEventListener("visibilitychange", queue, { signal });
  queue();
  dispose = () => {
    controller.abort();
    observer.disconnect();
    cancelAnimationFrame(frame);
    elements.forEach(el => el.style.removeProperty("--reveal"));
    readingProgress?.style.removeProperty("--read");
    if (floatingReturn) floatingReturn.hidden = true;
    dispose = undefined;
  };
}

reduced.addEventListener("change", mount);
document.addEventListener("astro:page-load", mount);
document.addEventListener("astro:before-swap", () => dispose?.());
