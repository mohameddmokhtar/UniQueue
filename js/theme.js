// theme.js - runs in <head> so the saved theme is applied before the page paints
(function () {
  try {
    const saved = localStorage.getItem("uniqueue_theme");
    if (saved === "dark") document.documentElement.setAttribute("data-theme", "dark");
  } catch (e) { /* storage blocked: stay on the light theme */ }
})();
