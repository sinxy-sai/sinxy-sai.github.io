type Theme = "dark" | "light";

let theme: Theme =
  document.documentElement.dataset.theme === "light" ? "light" : "dark";

function syncTheme() {
  const root = document.documentElement;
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

document.addEventListener("click", event => {
  if (!(event.target instanceof Element) || !event.target.closest("#theme-btn"))
    return;
  theme = theme === "dark" ? "light" : "dark";
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // The selection still applies for this visit.
  }
  syncTheme();
});

document.addEventListener("astro:before-swap", event => {
  const incoming = (event as { newDocument: Document }).newDocument;
  incoming.documentElement.dataset.theme = theme;
  incoming.documentElement.dataset.js = "";
});
document.addEventListener("astro:after-swap", syncTheme);
window.addEventListener("pageshow", syncTheme);
syncTheme();
