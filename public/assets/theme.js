/* Theme: the saved choice, or the system one. Runs before first paint
   (external file: the CSP forbids inline scripts). */
(function () {
  var KEY = "homelab-site:theme", root = document.documentElement;
  var light = window.matchMedia("(prefers-color-scheme: light)"), saved = null;
  try { saved = window.localStorage.getItem(KEY); } catch (e) { /* storage unavailable: follow the system */ }
  if (saved !== "light" && saved !== "dark") saved = null;

  var theme = window.homelabTheme = {
    current: null,
    onchange: null,
    toggle: function () {
      saved = theme.current === "dark" ? "light" : "dark";
      try { window.localStorage.setItem(KEY, saved); } catch (e) { /* lasts until reload */ }
      apply();
    }
  };
  function apply() {
    theme.current = saved || (light.matches ? "light" : "dark");
    root.setAttribute("data-theme", theme.current);
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue("--bg").trim();
    if (theme.onchange) theme.onchange();
  }
  light.addEventListener("change", apply);
  apply();
})();
