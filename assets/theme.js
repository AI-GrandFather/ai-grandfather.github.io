// Light or dark: follows the system until the visitor picks one, then remembers it on every page of this site.
(function () {
  var root = document.documentElement, system = matchMedia("(prefers-color-scheme: dark)"), button;
  var bar = document.querySelector("meta[name=theme-color]"), light = bar && bar.content; // the browser's own top bar
  function saved() { try { return localStorage.getItem("theme"); } catch (e) { return null; } }
  function set(theme) {
    root.setAttribute("data-theme", theme);
    if (bar) bar.content = theme === "dark" ? "#0f0f10" : light;
    if (!button) return;
    var next = theme === "dark" ? "light" : "dark";
    button.setAttribute("aria-label", "Switch to " + next + " mode"); button.title = "Switch to " + next + " mode";
  }
  function current() { return saved() || (system.matches ? "dark" : "light"); }
  set(current());
  system.addEventListener("change", function () { set(current()); });
  addEventListener("storage", function () { set(current()); });
  document.addEventListener("DOMContentLoaded", function () {
    button = document.createElement("button");
    button.type = "button"; button.className = "theme-switch";
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="moon" d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500Z"/><g class="sun"><circle cx="12" cy="12" r="4.200"/><path d="M12 2.500v2.200M12 19.300v2.200M2.500 12h2.200M19.300 12h2.200M5.300 5.300l1.500 1.500M17.200 17.200l1.500 1.500M18.700 5.300l-1.500 1.500M6.800 17.200l-1.500 1.500"/></g></svg>';
    button.onclick = function () { var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark"; try { localStorage.setItem("theme", next); } catch (e) {} set(next); };
    document.body.appendChild(button); set(current());
  });
})();
