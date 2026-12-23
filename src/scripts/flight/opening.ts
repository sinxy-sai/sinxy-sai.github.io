// A visit to #articles (including Back from a post) should not have to
// download the projector or build the city to use the index.
function mountFlight() {
  const root = document.querySelector<HTMLElement>("[data-flight]");
  if (!root) return;
  const opening = root.querySelector<HTMLElement>("[data-opening]")!;
  const projection = new AbortController();
  const { signal } = projection;
  let started = false;
  let visible = false;
  let setVisible: ((visible: boolean) => void) | undefined;
  async function start(canvasRoot: HTMLElement) {
    try {
      const { project } = await import("./projector");
      if (signal.aborted) return;
      setVisible = await project(canvasRoot, signal);
      if (!signal.aborted) setVisible?.(visible);
    } catch (error) {
      if (signal.aborted) return;
      // Only a failed renderer should fall back to the static poster.
      opening.hidden = true;
      window.reportError(error);
    }
  }

  // Scrolling controls playback, never the shutters. Keep a pending city
  // build alive so returning to the film doesn't have to start over.
  const presence = new IntersectionObserver(
    entries => {
      visible = entries[entries.length - 1].intersectionRatio >= 0.01;
      if (visible && !started) {
        started = true;
        void start(root);
      } else {
        setVisible?.(visible);
      }
    },
    { threshold: 0.01 }
  );
  presence.observe(root);
  document.addEventListener(
    "astro:before-swap",
    () => {
      presence.disconnect();
      projection.abort();
    },
    { once: true }
  );
}

document.addEventListener("astro:page-load", mountFlight);
