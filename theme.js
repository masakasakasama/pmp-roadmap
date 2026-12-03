"use strict";

(() => {
  const key = "pmp-roadmap-theme";
  const system = matchMedia("(prefers-color-scheme: dark)");
  const root = document.documentElement;
  const statusBar = document.querySelector('meta[name="theme-color"]');
  let preference = null;

  try {
    const stored = localStorage.getItem(key);
    if (stored === "light" || stored === "dark") preference = stored;
  } catch {
    // The button still works for this session when storage is unavailable.
  }

  function applyTheme() {
    const mode = preference ?? (system.matches ? "dark" : "light");
    root.dataset.theme = mode;
    statusBar.content = mode === "dark" ? "#1a211e" : "#f7f6f0";
  }

  applyTheme();
  system.addEventListener("change", applyTheme);
  document.addEventListener("click", event => {
    if (!event.target.closest("[data-theme-toggle]")) return;
    preference = root.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem(key, preference); } catch {}
    applyTheme();
  });
})();
