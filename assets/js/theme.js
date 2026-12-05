/* Theme: Light, Dark or Match device. Light and Dark are stored. Match device, the default, stores nothing,
   so the page follows the device's setting, including a change while the page is open. The inline script
   in <head> sets the first theme. */
(function () {
  var KEY = "mstar-theme-choice";
  var media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function device() { return media && media.matches ? "bold" : "minimal"; }
  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function apply() {
    var choice = stored() || "device";
    document.documentElement.setAttribute("data-theme", choice === "device" ? device() : choice);
    document.querySelectorAll("[data-theme-set]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-theme-set") === choice));
    });
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-theme-set]");
    if (!b) return;
    var t = b.getAttribute("data-theme-set");
    try {
      if (t === "device") localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, t);
    } catch (err) {}
    apply();
  });

  if (media) {
    if (media.addEventListener) media.addEventListener("change", apply);
    else if (media.addListener) media.addListener(apply);
  }

  document.addEventListener("DOMContentLoaded", apply);
})();
