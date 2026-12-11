/* ==========================================================================
   Ryzen SMP — extra page files
   Loaded by data.js on every page. Adds the page words, and the click-to-edit
   tools when the address has ?edit=1.
   ========================================================================== */

(function () {
  "use strict";

  var head = document.head;

  /* The colours new visitors see first. A visitor who picked a theme keeps it. */
  var theme = (window.VALORIA && window.VALORIA.theme) || "";
  if (!document.documentElement.getAttribute("data-theme") && (theme === "blue" || theme === "purple")) {
    document.documentElement.setAttribute("data-theme", theme);
  }

  function script(name) {
    var el = document.createElement("script");
    el.src = "assets/js/" + name;
    el.async = false;
    head.appendChild(el);
    return el;
  }

  var extraCss = document.createElement("link");
  extraCss.rel = "stylesheet";
  extraCss.href = "assets/css/extras.css";
  head.appendChild(extraCss);

  var polishCss = document.createElement("link");
  polishCss.rel = "stylesheet";
  polishCss.href = "assets/css/polish.css";
  head.appendChild(polishCss);

  script("pagewords.js");
  script("words.js");
  script("content.js");
  script("extras.js");

  var edit = false;
  try { edit = new URLSearchParams(location.search).get("edit") === "1"; } catch (err) { edit = false; }
  if (!edit) return;


  var css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = "assets/css/liveedit.css";
  head.appendChild(css);

  script("liveedit.js");
  script("liveedit-cards.js");
  script("liveedit-pages.js");
})();
