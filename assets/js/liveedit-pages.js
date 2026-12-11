/* ==========================================================================
   Ryzen SMP — page menu for the edit bar
   Adds a Page menu to the click-to-edit bar, so staff can open any page in
   edit mode without typing an address. Loaded only when ?edit=1 is in the
   address, after liveedit.js builds the bar.
   ========================================================================== */

(function () {
  "use strict";

  var search = "";
  try { search = new URLSearchParams(location.search).get("edit") || ""; } catch (err) { search = ""; }
  if (search !== "1") return;

  var PAGES = [
    ["index.html", "Home"],
    ["ranks.html", "Ranks"],
    ["news.html", "News"],
    ["rules.html", "Rules"],
    ["vote.html", "Vote"],
    ["concept.html", "Plasma SMP"],
    ["altar.html", "Altar SMP"],
    ["suggestions.html", "Suggestions"],
    ["leaderboard.html", "Leaderboard"],
    ["legal.html", "Legal"],
    ["login.html", "Login"]
  ];

  function currentFile() {
    var name = String(location.pathname).split("/").pop();
    return name && name.indexOf(".") > 0 ? name : "index.html";
  }

  function addStyle() {
    if (document.getElementById("le-page-css")) return;
    var css = document.createElement("style");
    css.id = "le-page-css";
    css.textContent =
      ".le-pick{display:inline-flex;align-items:center;gap:6px;color:var(--le-muted);" +
      'font:600 .75rem/1 "Inter",system-ui,sans-serif;letter-spacing:.04em;text-transform:uppercase}' +
      ".le-select{padding:7px 10px;border-radius:10px;border:1px solid var(--le-line);" +
      'background:rgba(8,7,20,.9);color:var(--le-text);font:600 .8rem/1 "Inter",system-ui,sans-serif;' +
      "text-transform:none;letter-spacing:0;cursor:pointer}" +
      ".le-select:focus{outline:none;border-color:var(--le-accent);box-shadow:0 0 0 3px rgba(124,108,255,.25)}";
    document.head.appendChild(css);
  }

  function build() {
    var bar = document.querySelector(".le-bar");
    if (!bar) return false;
    if (document.getElementById("le-page")) return true;

    addStyle();

    var label = document.createElement("label");
    label.className = "le-pick";
    label.title = "Open another page in edit mode";

    var caption = document.createElement("span");
    caption.textContent = "Page";
    label.appendChild(caption);

    var select = document.createElement("select");
    select.className = "le-select";
    select.id = "le-page";
    for (var i = 0; i < PAGES.length; i++) {
      var option = document.createElement("option");
      option.value = PAGES[i][0];
      option.textContent = PAGES[i][1];
      option.selected = PAGES[i][0] === currentFile();
      select.appendChild(option);
    }
    label.appendChild(select);

    select.addEventListener("change", function () {
      var next = select.value;
      if (!next) return;
      var edit = window.ValoriaEdit;
      var dirty = !!(edit && edit.state && edit.state.dirty);
      if (dirty && !window.confirm("Leave this page and lose your changes?")) {
        select.value = currentFile();
        return;
      }
      location.href = next + "?edit=1";
    });

    var title = bar.querySelector(".le-title");
    if (title && title.parentNode === bar) bar.insertBefore(label, title.nextSibling);
    else bar.appendChild(label);
    return true;
  }

  var tries = 0;
  var timer = setInterval(function () {
    tries += 1;
    if (build() || tries > 50) clearInterval(timer);
  }, 100);
})();
