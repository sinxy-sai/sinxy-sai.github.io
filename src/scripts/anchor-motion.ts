export {};

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const root = document.documentElement;
let target: HTMLElement | undefined;
let requestedHash = "";
let landed: HTMLElement | undefined;
let settle = 0;
let erase = 0;

function stop(mark = false) {
  window.clearTimeout(settle);
  delete root.dataset.anchorJourney;
  if (mark && target?.isConnected) {
    landed?.removeAttribute("data-anchor-landed");
    window.clearTimeout(erase);
    landed = target;
    const destination = landed;
    destination.dataset.anchorLanded = "";
    erase = window.setTimeout(
      () => destination.removeAttribute("data-anchor-landed"),
      850
    );
  }
  target = undefined;
  requestedHash = "";
}

// Let the browser own fragment focus, history, and scroll margin. Only the
// explicitly activated journey is smooth; reloads and history restore normally.
document.addEventListener(
  "click",
  event => {
    if (
      reduced.matches ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      !(event.target instanceof Element)
    )
      return;
    const link = event.target.closest<HTMLAnchorElement>(
      'a[href^="#"]:not([download], .site-skip, .toc-skip)'
    );
    if (!link?.hash || (link.target && link.target !== "_self")) return;
    let id: string;
    try {
      id = decodeURIComponent(link.hash.slice(1));
    } catch {
      return;
    }
    const anchor = document.getElementById(id);
    if (!anchor) return;
    stop();
    target = anchor;
    requestedHash = link.hash;
    root.dataset.anchorJourney =
      anchor.getBoundingClientRect().top > 0 ? "down" : "up";
    settle = window.setTimeout(() => stop(true), 560);
  },
  { capture: true }
);

addEventListener(
  "scroll",
  () => {
    if (!target) return;
    window.clearTimeout(settle);
    settle = window.setTimeout(() => stop(true), 135);
  },
  { passive: true }
);
addEventListener("scrollend", () => {
  if (target) stop(true);
});
for (const action of ["wheel", "touchstart"] as const)
  addEventListener(
    action,
    () => {
      if (target) stop();
    },
    { passive: true }
  );
addEventListener("popstate", () => {
  if (target && location.hash !== requestedHash) stop();
});
reduced.addEventListener("change", () => {
  if (reduced.matches) stop();
});
document.addEventListener("astro:before-swap", () => {
  stop();
  window.clearTimeout(erase);
  landed?.removeAttribute("data-anchor-landed");
  landed = undefined;
});
