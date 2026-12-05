/* Theme: follows the device (prefers-color-scheme) until the reader picks one with the toggle. A pick is
   stored only when it differs from the device theme. The inline script in <head> sets the first theme. */
(function () {
  var KEY = "mstar-theme-choice";
  var media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function device() { return media && media.matches ? "bold" : "minimal"; }
  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function apply(t) {
    document.documentElement.setAttribute("data-theme", t);
    document.querySelectorAll("[data-theme-toggle]").forEach(function (b) {
      b.setAttribute("aria-label", t === "bold" ? "Switch to light theme" : "Switch to dark theme");
    });
  }

  document.addEventListener("click", function (e) {
    if (!e.target.closest("[data-theme-toggle]")) return;
    var t = document.documentElement.getAttribute("data-theme") === "bold" ? "minimal" : "bold";
    try {
      if (t === device()) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, t);
    } catch (err) {}
    apply(t);
  });

  if (media) {
    var follow = function () { if (!stored()) apply(device()); };
    if (media.addEventListener) media.addEventListener("change", follow);
    else if (media.addListener) media.addListener(follow);
  }

  document.addEventListener("DOMContentLoaded", function () { apply(stored() || device()); });
})();
