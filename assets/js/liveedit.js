/* ==========================================================================
   Ryzen SMP — click-to-edit mode
   Open any page with ?edit=1 (from admin.html) to change words, colours,
   pictures, ranks and items right on the page, then save to GitHub.
   This file holds the password gate, the key, the bar and the save.
   ========================================================================== */

(function () {
  "use strict";

  if (new URLSearchParams(location.search).get("edit") !== "1") return;

  var API = "https://api.github.com";
  var DATA_PATH = "assets/js/data.js";
  var WORDS_PATH = "assets/js/pagewords.js";
  var UPLOAD_DIR = "assets/img/uploads/";
  var TOKEN_KEY = "ryzen-admin-token";
  var REPO_KEY = "ryzen-admin-repo";
  var BRANCH_KEY = "ryzen-admin-branch";
  var UNLOCK_KEY = "ryzen-admin-open";
  var PASS_B64 = "VmFsb3JpYVN0b3JlQWQ=";
  var MAX_IMAGE = 2 * 1024 * 1024;

  var state = {
    token: "",
    repo: read(REPO_KEY) || "ItzMz12/valoria-smp-store",
    branch: read(BRANCH_KEY) || "main",
    sha: "",
    cfg: null,
    page: document.body.getAttribute("data-page") || "home",
    textPatch: {},
    pagePatch: {},
    themeChoice: "",
    products: {},
    fresh: {},
    removes: [],
    dirty: false,
    dataDirty: false,
    wordsDirty: false,
    focusLink: null
  };

  /* ---------------- Small helpers ---------------- */

  function $(id) { return document.getElementById(id); }

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function read(key) {
    try { return localStorage.getItem(key) || ""; } catch (err) { return ""; }
  }

  function store(key, value) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch (err) { /* storage off */ }
  }

  function sessionRead(key) {
    try { return sessionStorage.getItem(key) || ""; } catch (err) { return ""; }
  }

  function sessionStore(key, value) {
    try {
      if (value === null) sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, value);
    } catch (err) { /* storage off */ }
  }

  function b64encode(text) {
    var bytes = new TextEncoder().encode(text);
    var bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function b64decode(text) {
    var bin = atob(String(text).replace(/\s+/g, ""));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function say(msg, kind) {
    var el = $("le-status");
    if (!el) return;
    el.textContent = msg;
    el.className = "le-status" + (kind ? " is-" + kind : "");
  }

  function mark(kind) {
    state.dirty = true;
    if (kind === "words") state.wordsDirty = true;
    else state.dataDirty = true;
  }

  /* ---------------- GitHub ---------------- */

  function friendlyError(code) {
    if (code === 401) return "The GitHub key is wrong or expired. Make a new key and try again.";
    if (code === 403) return "GitHub refused the change. The key needs Contents: Read and write.";
    if (code === 404) return "GitHub cannot find this repository, branch or file.";
    if (code === 409) return "The file changed on GitHub. Press Reload, then save again.";
    return "GitHub returned an error (" + code + ").";
  }

  function api(path, options) {
    options = options || {};
    var headers = {
      "Accept": "application/vnd.github+json",
      "Authorization": "Bearer " + state.token,
      "X-GitHub-Api-Version": "2022-11-28"
    };
    if (options.body) headers["Content-Type"] = "application/json";

    return fetch(API + path, {
      method: options.method || "GET",
      headers: headers,
      body: options.body ? JSON.stringify(options.body) : undefined
    }).then(function (res) {
      return res.text().then(function (text) {
        var data = null;
        try { data = text ? JSON.parse(text) : null; } catch (err) { data = text; }
        if (!res.ok) {
          var error = new Error(friendlyError(res.status));
          error.status = res.status;
          throw error;
        }
        return data;
      });
    });
  }

  function fileUrl() {
    return "/repos/" + state.repo + "/contents/" + DATA_PATH + "?ref=" + encodeURIComponent(state.branch);
  }

  function saveUrl() {
    return "/repos/" + state.repo + "/contents/" + DATA_PATH;
  }

  function wordsUrl() {
    return "/repos/" + state.repo + "/contents/" + WORDS_PATH + "?ref=" + encodeURIComponent(state.branch);
  }

  function wordsSaveUrl() {
    return "/repos/" + state.repo + "/contents/" + WORDS_PATH;
  }

  function parseFile(text) {
    var start = text.indexOf("{");
    var end = text.lastIndexOf("}");
    if (start < 0 || end <= start) throw new Error("The data file is empty.");
    return new Function("return (" + text.slice(start, end + 1) + ")")();
  }

  function buildFile(cfg) {
    return "/* ==========================================================================\n" +
      "   Ryzen SMP — store catalogue\n" +
      "   This file is written by the admin editor (admin.html).\n" +
      "   Server details, home page words, ranks and extra items live here.\n" +
      "   ========================================================================== */\n\n" +
      "window.VALORIA = " + JSON.stringify(cfg, null, 2) + ";\n";
  }

  function buildWordsFile(data) {
    return "/* ==========================================================================\n" +
      "   Ryzen SMP — page words\n" +
      "   Written by the page editor: open any page with ?edit=1, click a word and\n" +
      "   type over it. Nothing else writes this file, so the admin editor never\n" +
      "   erases these words.\n" +
      "   ========================================================================== */\n\n" +
      "window.VALORIA_WORDS = " + JSON.stringify(data, null, 2) + ";\n";
  }

  /* ---------------- Pictures ---------------- */

  function imageExt(file) {
    var type = String(file.type || "").toLowerCase();
    if (type === "image/png") return "png";
    if (type === "image/jpeg") return "jpg";
    if (type === "image/webp") return "webp";
    if (type === "image/gif") return "gif";
    if (type === "image/svg+xml") return "svg";
    var found = /\.([a-z0-9]+)$/i.exec(String(file.name || ""));
    var ext = found ? found[1].toLowerCase() : "";
    return ["png", "jpg", "jpeg", "webp", "gif", "svg"].indexOf(ext) >= 0 ? ext.replace("jpeg", "jpg") : "";
  }

  function readAsDataUrl(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(String(reader.result || "")); };
      reader.onerror = function () { reject(new Error("The browser could not read that file.")); };
      reader.readAsDataURL(file);
    });
  }

  function uploadImage(file) {
    if (!state.token) return Promise.reject(new Error("Add your GitHub key first."));
    var ext = imageExt(file);
    if (!ext) return Promise.reject(new Error("Use a PNG, JPG, WEBP, GIF or SVG picture."));
    if (file.size > MAX_IMAGE) return Promise.reject(new Error("The picture is larger than 2 MB."));

    var base = String(file.name || "image")
      .toLowerCase()
      .replace(/\.[a-z0-9]+$/, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "image";
    var path = UPLOAD_DIR + base + "-" + Date.now() + "." + ext;
    var url = "/repos/" + state.repo + "/contents/" + path;

    return readAsDataUrl(file).then(function (dataUrl) {
      return api(url, {
        method: "PUT",
        body: {
          message: "Upload a picture from the page editor",
          content: String(dataUrl).split(",")[1] || "",
          branch: state.branch
        }
      });
    }).then(function () { return path; });
  }

  function pickImage(onDone) {
    var input = document.createElement("input");
    input.type = "file";
    input.accept = "image/png,image/jpeg,image/webp,image/gif,image/svg+xml";
    input.addEventListener("change", function () {
      if (!input.files || !input.files[0]) return;
      say("Uploading the picture…");
      uploadImage(input.files[0]).then(function (path) {
        onDone(path);
        say("Picture uploaded. Press Save to publish it.", "ok");
      }).catch(function (err) {
        say(err.message || "The upload did not work.", "bad");
      });
    });
    input.click();
  }

  /* ---------------- Edit bar ---------------- */

  function buildBar() {
    var bar = document.createElement("div");
    bar.className = "le-bar";
    bar.innerHTML =
      '<span class="le-dot" aria-hidden="true"></span>' +
      '<strong class="le-title">Edit mode</strong>' +
      '<span class="le-status" id="le-status">Click words, pictures or links to change them.</span>' +
      '<div class="le-actions">' +
        '<button type="button" class="le-btn" id="le-link-btn">Link…</button>' +
        '<button type="button" class="le-btn" id="le-theme">Theme: Blue</button>' +
        '<button type="button" class="le-btn" id="le-add-rank">+ Rank</button>' +
        '<button type="button" class="le-btn" id="le-add-item">+ Item</button>' +
        '<button type="button" class="le-btn le-primary" id="le-save">Save</button>' +
        '<button type="button" class="le-btn" id="le-reload">Reload</button>' +
        '<button type="button" class="le-btn le-quiet" id="le-exit">Exit</button>' +
      "</div>";
    document.body.appendChild(bar);

    $("le-theme").addEventListener("click", toggleTheme);
    $("le-link-btn").addEventListener("click", function () {
      if (state.focusLink) openLink(state.focusLink);
      else say("Click the words of a link first, then press Link.", "bad");
    });
    $("le-save").addEventListener("click", save);
    $("le-reload").addEventListener("click", function () {
      if (state.dirty && !window.confirm("Reload the live data and lose your changes?")) return;
      location.reload();
    });
    $("le-exit").addEventListener("click", function () {
      if (state.dirty && !window.confirm("Leave edit mode and lose your changes?")) return;
      location.href = location.pathname;
    });
    $("le-add-rank").addEventListener("click", function () { addProduct("rank"); });
    $("le-add-item").addEventListener("click", function () { addProduct("item"); });

    var theme = document.documentElement.getAttribute("data-theme") === "purple" ? "purple" : "blue";
    $("le-theme").textContent = "Theme: " + (theme === "purple" ? "Purple" : "Blue");
  }

  function addProduct(kind) {
    if (!window.ValoriaCards) { say("The editor is still loading. Try again in a second.", "bad"); return; }
    window.ValoriaCards.add(kind);
  }

  function toggleTheme() {
    var next = document.documentElement.getAttribute("data-theme") === "purple" ? "blue" : "purple";
    if (window.Valoria && window.Valoria.setTheme) window.Valoria.setTheme(next);
    state.themeChoice = next;
    mark();
    $("le-theme").textContent = "Theme: " + (next === "purple" ? "Purple" : "Blue");
    say("New visitors see the " + next + " gradient. Press Save.", "ok");
  }

  /* ---------------- Gate and key ---------------- */

  function showGate() {
    var box = document.createElement("div");
    box.className = "le-modal";
    box.id = "le-gate";
    box.innerHTML =
      '<div class="le-modal-card">' +
        "<h2>Staff password</h2>" +
        "<p>Type the staff password to open edit mode on this page.</p>" +
        '<input class="le-input" id="le-gate-pass" type="password" autocomplete="current-password" placeholder="Staff password">' +
        '<div class="le-modal-row">' +
          '<button class="le-btn le-primary" type="button" id="le-gate-btn">Unlock</button>' +
          '<span class="le-status" id="le-gate-status"></span>' +
        "</div>" +
        '<p class="le-fine">The GitHub key is the real lock. Only a correct key can save changes.</p>' +
      "</div>";
    document.body.appendChild(box);

    function tryUnlock() {
      var value = $("le-gate-pass").value;
      var ok = false;
      try { ok = !!value && btoa(value) === PASS_B64; } catch (err) { ok = false; }
      if (!ok) {
        $("le-gate-status").textContent = "Wrong password. Try again.";
        $("le-gate-status").className = "le-status is-bad";
        $("le-gate-pass").value = "";
        $("le-gate-pass").focus();
        return;
      }
      sessionStore(UNLOCK_KEY, "yes");
      box.remove();
      enterEdit();
    }

    $("le-gate-btn").addEventListener("click", tryUnlock);
    $("le-gate-pass").addEventListener("keydown", function (e) {
      if (e.key === "Enter") tryUnlock();
    });
    $("le-gate-pass").focus();
  }

  function showKey() {
    if ($("le-key")) return;
    var box = document.createElement("div");
    box.className = "le-modal";
    box.id = "le-key";
    box.innerHTML =
      '<div class="le-modal-card">' +
        "<h2>GitHub key</h2>" +
        "<p>Paste a key that can change this store repository. The browser keeps it on this device only.</p>" +
        '<input class="le-input" id="le-key-input" type="password" spellcheck="false" placeholder="github_pat_...">' +
        '<div class="le-modal-row">' +
          '<button class="le-btn le-primary" type="button" id="le-key-btn">Use this key</button>' +
          '<button class="le-btn le-quiet" type="button" id="le-key-close">Later</button>' +
          '<span class="le-status" id="le-key-status"></span>' +
        "</div>" +
        '<p class="le-fine">Make the key in GitHub: Settings → Developer settings → Fine-grained tokens. Give it Contents: Read and write on this repository only.</p>' +
      "</div>";
    document.body.appendChild(box);

    $("le-key-btn").addEventListener("click", function () {
      var value = $("le-key-input").value.trim();
      if (!value) {
        $("le-key-status").textContent = "Paste the key first.";
        $("le-key-status").className = "le-status is-bad";
        return;
      }
      state.token = value;
      store(TOKEN_KEY, value);
      store(REPO_KEY, state.repo);
      store(BRANCH_KEY, state.branch);
      box.remove();
      loadLive();
    });
    $("le-key-close").addEventListener("click", function () { box.remove(); });
    $("le-key-input").focus();
  }

  /* ---------------- Load the live data ---------------- */

  function loadLive() {
    state.token = state.token || read(TOKEN_KEY);
    if (!state.token) { say("Add your GitHub key to save changes."); return; }

    say("Loading the live data…");
    api(fileUrl()).then(function (file) {
      state.sha = file.sha;
      state.cfg = parseFile(b64decode(file.content || ""));
      say("Click words, pictures or links to change them. Click a rank to change its fields.", "ok");
    }).catch(function (err) {
      say(err.message || "The load failed.", "bad");
    });
  }

  /* ---------------- Text editing ---------------- */

  function wrapTextNode(node) {
    if (!node || !node.parentNode) return null;
    if (node.parentNode.closest && node.parentNode.closest("[contenteditable=true]")) return null;
    var span = document.createElement("span");
    span.className = "le-text";
    span.setAttribute("contenteditable", "true");
    span.setAttribute("spellcheck", "false");
    node.parentNode.insertBefore(span, node);
    span.appendChild(node);
    span.addEventListener("input", function () {
      var key = node.__vlKey;
      if (!key) return;
      state.pagePatch[key] = span.textContent;
      mark("words");
      say("Unsaved change.");
    });
    span.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); span.blur(); }
    });
    return span;
  }

  function enableText() {
    var dataText = document.querySelectorAll("main [data-text]");
    for (var i = 0; i < dataText.length; i++) {
      (function (el) {
        if (el.__vlBound) return;
        el.__vlBound = true;
        var key = el.getAttribute("data-text");
        el.setAttribute("contenteditable", "true");
        el.setAttribute("spellcheck", "false");
        el.classList.add("le-text");
        el.addEventListener("input", function () {
          state.textPatch[key] = el.textContent;
          mark();
          say("Unsaved change.");
        });
        el.addEventListener("keydown", function (e) {
          if (e.key === "Enter") { e.preventDefault(); el.blur(); }
        });
      })(dataText[i]);
    }

    var nodes = window.ValoriaWords && window.ValoriaWords.keyedTextNodes ? window.ValoriaWords.keyedTextNodes() : [];
    for (var n = 0; n < nodes.length; n++) wrapTextNode(nodes[n].node);
  }

  /* ---------------- Link addresses ---------------- */

  function enableLinks() {
    if (!window.ValoriaWords || !window.ValoriaWords.keyedLinks) return;
    var links = window.ValoriaWords.keyedLinks();
    for (var i = 0; i < links.length; i++) {
      var el = links[i].el;
      el.title = "Click to change where this link goes";
      el.classList.add("le-link");
    }
  }

  function openLink(link) {
    if ($("le-link")) $("le-link").remove();
    var key = link.__vlLinkKey || (window.ValoriaWords ? window.ValoriaWords.linkKey(link) : "");
    var box = document.createElement("div");
    box.className = "le-modal";
    box.id = "le-link";
    box.innerHTML =
      '<div class="le-modal-card">' +
        "<h2>Link address</h2>" +
        "<p>Change where this link goes. A page name like ranks.html, or a full web address.</p>" +
        '<input class="le-input" id="le-link-url" type="text" spellcheck="false" value="' + esc(link.getAttribute("href") || "") + '">' +
        '<div class="le-modal-row">' +
          '<button class="le-btn le-primary" type="button" id="le-link-save">Save link</button>' +
          '<button class="le-btn le-quiet" type="button" id="le-link-cancel">Cancel</button>' +
          '<span class="le-status" id="le-link-status"></span>' +
        "</div>" +
        '<p class="le-fine">Click the words of the link on the page to change the words. Hold Ctrl and click the link to open this box too.</p>' +
      "</div>";
    document.body.appendChild(box);

    function close() { if (box.parentNode) box.remove(); }

    function saveLink() {
      var value = $("le-link-url").value.trim();
      if (!value) {
        $("le-link-status").textContent = "Type an address first.";
        $("le-link-status").className = "le-status is-bad";
        return;
      }
      link.setAttribute("href", value);
      if (key) state.pagePatch[key] = value;
      mark("words");
      close();
      say("Link changed. Press Save to publish it.", "ok");
    }

    $("le-link-save").addEventListener("click", saveLink);
    $("le-link-cancel").addEventListener("click", close);
    box.addEventListener("click", function (e) {
      if (e.target === box) close();
    });
    $("le-link-url").addEventListener("keydown", function (e) {
      if (e.key === "Enter") saveLink();
      if (e.key === "Escape") close();
    });
    $("le-link-url").focus();
    $("le-link-url").select();
  }

  /* ---------------- Pictures anywhere ---------------- */

  function enablePictures() {
    if (!window.ValoriaWords || !window.ValoriaWords.editableImages) return;
    var images = window.ValoriaWords.editableImages();
    for (var i = 0; i < images.length; i++) {
      (function (img) {
        if (img.__vlPicBound) return;
        img.__vlPicBound = true;
        img.setAttribute("data-le-img", "1");
        img.title = "Click to change this picture";
        img.addEventListener("click", function (e) {
          e.preventDefault();
          e.stopPropagation();
          pickImage(function (path) {
            img.setAttribute("src", path);
            var key = window.ValoriaWords.imageKey(img);
            if (key) state.pagePatch[key] = path;
            mark("words");
          });
        });
      })(images[i].el);
    }
  }

  /* ---------------- Banner picture ---------------- */

  function enableBanner() {
    var wraps = document.querySelectorAll("[data-img-wrap]");
    for (var i = 0; i < wraps.length; i++) wraps[i].hidden = false;

    var imgs = document.querySelectorAll("main [data-img]");
    for (var m = 0; m < imgs.length; m++) {
      (function (img) {
        if (img.__vlBound) return;
        img.__vlBound = true;
        var key = img.getAttribute("data-img");
        if (!img.getAttribute("src")) img.classList.add("le-empty");
        img.title = "Click to change this picture";
        img.addEventListener("click", function (e) {
          e.preventDefault();
          e.stopPropagation();
          pickImage(function (path) {
            img.setAttribute("src", path);
            img.classList.remove("le-empty");
            state.textPatch[key] = path;
            mark();
          });
        });
      })(imgs[m]);
    }
  }

  /* ---------------- Save ---------------- */

  function mergeProducts(cfg) {
    var ranks = Array.isArray(cfg.ranks) ? cfg.ranks : [];
    var items = Array.isArray(cfg.items) ? cfg.items : [];

    state.removes.forEach(function (id) {
      ranks = ranks.filter(function (p) { return p.id !== id; });
      items = items.filter(function (p) { return p.id !== id; });
    });

    var taken = ranks.concat(items).map(function (p) { return p.id; });

    Object.keys(state.products).forEach(function (id) {
      var src = state.products[id];
      var kind = src.kind || "rank";
      var list = kind === "item" ? items : ranks;
      var newId = src.id;
      if (state.fresh[id]) {
        var base = (kind === "item" ? "item-" : "rank-") +
          (String(src.name || "new").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "new");
        newId = base;
        var n = 2;
        while (taken.indexOf(newId) >= 0) { newId = base + "-" + n; n += 1; }
        taken.push(newId);
      }
      var copy = {
        id: newId,
        name: String(src.name || "").trim(),
        price: src.price === "" ? 0 : Number(src.price) || 0,
        tagline: src.tagline || "",
        icon: src.icon || "star",
        img: src.img || "",
        flag: src.flag || "",
        featured: !!src.featured,
        perks: (src.perks || []).map(function (p) { return String(p).trim(); }).filter(Boolean)
      };
      var at = -1;
      for (var i = 0; i < list.length; i++) if (list[i].id === id) { at = i; break; }
      if (at >= 0) list[at] = copy;
      else list.push(copy);
    });

    cfg.ranks = ranks;
    cfg.items = items;
    return cfg;
  }

  function applyPatch(cfg) {
    if (state.themeChoice) cfg.theme = state.themeChoice;
    cfg.text = cfg.text || {};
    Object.keys(state.textPatch).forEach(function (key) { cfg.text[key] = state.textPatch[key]; });
    return mergeProducts(cfg);
  }

  function applyWordPatch(words) {
    words = words || {};
    words.pages = words.pages && typeof words.pages === "object" ? words.pages : {};
    Object.keys(state.pagePatch).forEach(function (key) {
      /* The header and the footer use the "shared" set on every page. */
      var at = key.indexOf("|");
      var scope = at > 0 ? key.slice(0, at) : state.page;
      var over = words.pages[scope] || {};
      over[key] = state.pagePatch[key];
      words.pages[scope] = over;
    });
    return words;
  }

  function clearPatches() {
    state.dirty = false;
    state.dataDirty = false;
    state.wordsDirty = false;
    state.pagePatch = {};
    state.textPatch = {};
    state.themeChoice = "";
    state.products = {};
    state.fresh = {};
    state.removes = [];
  }

  function save() {
    state.token = state.token || read(TOKEN_KEY);
    if (!state.token) { showKey(); return; }
    if (!state.dirty) { say("Nothing to save yet."); return; }

    var btn = $("le-save");
    btn.disabled = true;
    say("Saving to GitHub…");

    var work = Promise.resolve();

    if (state.dataDirty) {
      work = work.then(function () {
        return api(fileUrl()).then(function (file) {
          state.sha = file.sha;
          var live = parseFile(b64decode(file.content || ""));
          var next = applyPatch(live);
          if (!Array.isArray(next.ranks) || !next.ranks.length) throw new Error("Keep at least one rank.");
          return api(saveUrl(), {
            method: "PUT",
            body: {
              message: "Edit the site from the page editor",
              content: b64encode(buildFile(next)),
              branch: state.branch,
              sha: state.sha
            }
          });
        });
      });
    }

    if (state.wordsDirty) {
      work = work.then(function () {
        return api(wordsUrl()).then(function (file) {
          return { sha: file.sha, data: parseFile(b64decode(file.content || "")) };
        }).catch(function (err) {
          if (err.status === 404) return { sha: "", data: {} };
          throw err;
        }).then(function (found) {
          var next = applyWordPatch(found.data);
          var body = {
            message: "Edit the page words from the page editor",
            content: b64encode(buildWordsFile(next)),
            branch: state.branch
          };
          if (found.sha) body.sha = found.sha;
          return api(wordsSaveUrl(), { method: "PUT", body: body });
        });
      });
    }

    work.then(function () {
      clearPatches();
      say("Saved. GitHub publishes the new site in about one minute.", "ok");
    }).catch(function (err) {
      say(err.message || "The save did not work.", "bad");
    }).then(function () {
      btn.disabled = false;
    });
  }

  /* ---------------- Clicks ---------------- */

  function interceptClicks() {
    window.addEventListener("click", function (e) {
      if (!e.target.closest || !e.target.closest("main, #site-nav, #site-footer")) return;
      if (e.target.closest(".le-bar, .le-drawer, .le-modal, .toast, #cart-root")) return;

      var add = e.target.closest("[data-add]");
      if (add) {
        e.preventDefault();
        e.stopPropagation();
        if (window.ValoriaCards) window.ValoriaCards.open(add.getAttribute("data-add"));
        return;
      }

      var card = e.target.closest(".product");
      if (card) {
        e.preventDefault();
        e.stopPropagation();
        var btn = card.querySelector("[data-add]");
        var cardId = card.getAttribute("data-product") || (btn ? btn.getAttribute("data-add") : "");
        if (cardId && window.ValoriaCards) window.ValoriaCards.open(cardId);
        return;
      }

      /* A picture inside a link: change the picture, do not follow the link. */
      if (e.target.closest("[data-le-img]")) {
        e.preventDefault();
        return;
      }

      var link = e.target.closest("a[href]");
      if (link) {
        e.preventDefault();
        e.stopPropagation();
        /* A click on the words keeps the caret. Ctrl and click opens the box. */
        if (e.ctrlKey || e.metaKey || !e.target.closest("[contenteditable=true]")) openLink(link);
        return;
      }

      if (e.target.closest("[contenteditable=true]")) return;
    }, true);
  }

  /* ---------------- Boot ---------------- */

  function enableAll() {
    enableText();
    enableBanner();
    enableLinks();
    enablePictures();
  }

  function enterEdit() {
    document.documentElement.classList.add("le-on");
    state.cfg = window.VALORIA ? JSON.parse(JSON.stringify(window.VALORIA)) : { ranks: [], items: [] };
    enableAll();
    /* The header and footer arrive after this script on some pages. */
    document.addEventListener("valoria:rendered", function () {
      if (document.documentElement.classList.contains("le-on")) enableAll();
    });
    setTimeout(function () {
      if (document.documentElement.classList.contains("le-on")) enableAll();
    }, 500);
    interceptClicks();
    document.addEventListener("focusin", function (e) {
      var link = e.target.closest ? e.target.closest("a[href]") : null;
      if (link) state.focusLink = link;
    });
    state.token = read(TOKEN_KEY);
    if (state.token) loadLive();
    else { showKey(); say("Add your GitHub key to save changes."); }
  }

  function start() {
    buildBar();
    if (sessionRead(UNLOCK_KEY) === "yes") enterEdit();
    else showGate();
  }

  window.ValoriaEdit = {
    state: state,
    esc: esc,
    say: say,
    mark: mark,
    enableAll: enableAll,
    api: api,
    read: read,
    store: store,
    uploadImage: uploadImage,
    pickImage: pickImage
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
