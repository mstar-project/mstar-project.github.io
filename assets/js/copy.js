/* Copy buttons: every <pre data-copy> gets one in its corner. It copies the attribute's text
   when it has one (the citation, whose lines the page wraps and indents with CSS) and the
   block's text otherwise. */
(function () {
  var COPY = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>';
  var DONE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20 6 9 17l-5-5"/></svg>';

  // The clipboard API needs a secure page; a page opened from disk falls back to a selection.
  function write(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var t = document.createElement("textarea");
      t.value = text;
      t.setAttribute("readonly", "");
      t.style.position = "fixed";
      t.style.opacity = "0";
      document.body.appendChild(t);
      t.select();
      try { if (document.execCommand("copy")) resolve(); else reject(); } catch (e) { reject(e); }
      document.body.removeChild(t);
    });
  }

  function label(b, done) {
    b.innerHTML = done ? DONE : COPY;
    b.setAttribute("aria-label", done ? "Copied" : "Copy");
    b.title = done ? "Copied" : "Copy";
    b.classList.toggle("done", done);
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("pre[data-copy]").forEach(function (pre) {
      var b = document.createElement("button");
      var timer;
      b.type = "button";
      b.className = "copy";
      label(b, false);
      b.addEventListener("click", function () {
        write(pre.getAttribute("data-copy") || pre.innerText.trim()).then(function () {
          label(b, true);
          clearTimeout(timer);
          timer = setTimeout(function () { label(b, false); }, 1500);
        });
      });
      pre.appendChild(b);
    });
  });
})();
