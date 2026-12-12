export {};

type Theme = "dark" | "light";

let theme: Theme =
  document.documentElement.dataset.theme === "light" ? "light" : "dark";
let desired = theme;
let transition: ViewTransition | undefined;
let fadeTimer = 0;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const root = document.documentElement;

function syncTheme() {
  root.dataset.theme = theme;
  root.dataset.js = "";
  document
    .querySelector("#theme-btn")
    ?.setAttribute("aria-pressed", String(theme === "dark"));
  const background = getComputedStyle(document.body).backgroundColor;
  document
    .querySelector("meta[name='theme-color']")
    ?.setAttribute("content", background);
}

function commit() {
  theme = desired;
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // The selection still applies for this visit.
  }
  syncTheme();
}

function reveal(button: Element) {
  if (theme === desired || transition) return;
  if (
    reduced.matches ||
    document.hidden ||
    root.hasAttribute("data-astro-transition")
  ) {
    commit();
    return;
  }
  if (!document.startViewTransition) {
    root.dataset.themeFade = "";
    commit();
    window.clearTimeout(fadeTimer);
    fadeTimer = window.setTimeout(() => delete root.dataset.themeFade, 510);
    return;
  }
  const rect = button.getBoundingClientRect();
  const x = rect.x + rect.width / 2;
  const y = rect.y + rect.height / 2;
  const radius =
    Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 4;
  root.style.setProperty("--theme-origin", `${x}px ${y}px`);
  root.style.setProperty("--theme-radius", `${radius}px`);
  root.dataset.themeReveal = desired;
  const current = document.startViewTransition(async () => {
    commit();
    // Give the canvas a frame to redraw its colors before taking the snapshot.
    if (!document.hidden)
      await new Promise<void>(resolve => {
        const timeout = window.setTimeout(resolve, 100);
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            window.clearTimeout(timeout);
            resolve();
          })
        );
      });
  });
  transition = current;
  void current.ready.catch(() => {});
  void current.finished
    .catch(() => {})
    .then(() => {
      if (transition !== current) return;
      transition = undefined;
      delete root.dataset.themeReveal;
      root.style.removeProperty("--theme-origin");
      root.style.removeProperty("--theme-radius");
      const toggle = document.querySelector("#theme-btn");
      if (toggle && theme !== desired) reveal(toggle);
    });
}

document.addEventListener("click", event => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest("#theme-btn");
  if (!button) return;
  desired = desired === "dark" ? "light" : "dark";
  reveal(button);
});

document.addEventListener("astro:before-swap", event => {
  if (transition) {
    transition.skipTransition();
    commit();
  }
  const incoming = (event as { newDocument: Document }).newDocument;
  incoming.documentElement.dataset.theme = theme;
  incoming.documentElement.dataset.js = "";
});
document.addEventListener("astro:after-swap", syncTheme);
window.addEventListener("pageshow", syncTheme);
syncTheme();
