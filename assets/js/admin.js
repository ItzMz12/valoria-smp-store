/* ==========================================================================
   Ryzen SMP — admin editor
   Opens with a staff password, then reads assets/js/data.js from GitHub,
   lets staff change it (and upload pictures), and writes it back as a commit.
   The site itself is static, so a save is a normal GitHub commit.
   ========================================================================== */

(function () {
  "use strict";

  var API = "https://api.github.com";
  var DATA_PATH = "assets/js/data.js";
  var UPLOAD_DIR = "assets/img/uploads/";
  var TOKEN_KEY = "ryzen-admin-token";
  var REPO_KEY = "ryzen-admin-repo";
  var BRANCH_KEY = "ryzen-admin-branch";
  var UNLOCK_KEY = "ryzen-admin-open";
  var PASS_B64 = "VmFsb3JpYVN0b3JlQWQ=";
  var MAX_IMAGE = 2 * 1024 * 1024;
  var ICONS = ["shield", "sword", "castle", "crown", "gem", "star", "key"];

  var state = {
    token: "",
    repo: "ItzMz12/valoria-smp-store",
    branch: "main",
    login: "",
    sha: "",
    dirty: false,
    opened: false
  };

  /* ---------------- Small helpers ---------------- */

  function $(id) { return document.getElementById(id); }

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function fieldValue(id) {
    var el = $(id);
    return el ? el.value.trim() : "";
  }

  function say(msg, kind) {
    var el = $("admin-status");
    if (!el) return;
    el.textContent = msg;
    el.className = "admin-status" + (kind ? " is-" + kind : "");
  }

  function connectSay(msg, kind) {
    var el = $("connect-status");
    if (!el) return;
    el.textContent = msg;
    el.className = "admin-status" + (kind ? " is-" + kind : "");
  }

  function gateSay(msg, kind) {
    var el = $("gate-status");
    if (!el) return;
    el.textContent = msg;
    el.className = "admin-status" + (kind ? " is-" + kind : "");
  }

  function store(key, value) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch (err) { /* storage off */ }
  }

  function read(key) {
    try { return localStorage.getItem(key) || ""; } catch (err) { return ""; }
  }

  function sessionStore(key, value) {
    try {
      if (value === null) sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, value);
    } catch (err) { /* storage off */ }
  }

  function sessionRead(key) {
    try { return sessionStorage.getItem(key) || ""; } catch (err) { return ""; }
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

  /* ---------------- Password gate ---------------- */

  function passwordOk(value) {
    var text = String(value == null ? "" : value);
    if (!text) return false;
    try { return btoa(text) === PASS_B64; } catch (err) { return false; }
  }

  function openStaff() {
    $("gate-panel").hidden = true;
    $("staff-area").hidden = false;
    state.opened = true;

    if (state.token) return;
    var savedToken = read(TOKEN_KEY);
    if (savedToken) {
      $("token").value = savedToken;
      connect();
    }
  }

  function tryUnlock() {
    var pass = $("gate-pass") ? $("gate-pass").value : "";
    if (!passwordOk(pass)) {
      gateSay("Wrong password. Try again.", "bad");
      if ($("gate-pass")) {
        $("gate-pass").value = "";
        $("gate-pass").focus();
      }
      return;
    }
    sessionStore(UNLOCK_KEY, "yes");
    gateSay("");
    openStaff();
  }

  function lock() {
    if (state.dirty && !window.confirm("Lock the editor and lose your changes?")) return;
    sessionStore(UNLOCK_KEY, null);
    state.token = "";
    state.dirty = false;
    store(TOKEN_KEY, null);
    $("editor").hidden = true;
    $("connect-panel").hidden = false;
    $("staff-area").hidden = true;
    $("gate-panel").hidden = false;
    if ($("token")) $("token").value = "";
    if ($("gate-pass")) $("gate-pass").value = "";
    connectSay("");
    gateSay("The editor is locked.", "ok");
    if ($("gate-pass")) $("gate-pass").focus();
  }

  /* ---------------- GitHub ---------------- */

  function friendlyError(code) {
    if (code === 401) return "The GitHub key is wrong or expired. Make a new key and try again.";
    if (code === 403) return "GitHub refused the change. The key needs Contents: Read and write on this repository.";
    if (code === 404) return "GitHub cannot find this repository, branch or file.";
    if (code === 409) return "The file changed on GitHub. Press Reload from website, then save again.";
    if (code === 422) return "GitHub refused the data. Check the fields and try again.";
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

  function contentsPath(path) {
    return "/repos/" + state.repo + "/contents/" + path;
  }

  function repoPath(suffix) {
    return contentsPath(DATA_PATH) + (suffix || "");
  }

  function dataUrl() {
    return repoPath("?ref=" + encodeURIComponent(state.branch));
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
    if (!state.token) return Promise.reject(new Error("Connect to GitHub before you upload pictures."));
    var ext = imageExt(file);
    if (!ext) return Promise.reject(new Error("Use a PNG, JPG, WEBP, GIF or SVG picture."));
    if (file.size > MAX_IMAGE) return Promise.reject(new Error("The picture is larger than 2 MB. Make it smaller and try again."));

    var base = String(file.name || "image")
      .toLowerCase()
      .replace(/\.[a-z0-9]+$/, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "image";
    var path = UPLOAD_DIR + base + "-" + Date.now() + "." + ext;

    return readAsDataUrl(file).then(function (dataUrl) {
      var content = String(dataUrl).split(",")[1] || "";
      return api(contentsPath(path), {
        method: "PUT",
        body: {
          message: "Upload a picture from the admin editor",
          content: content,
          branch: state.branch
        }
      });
    }).then(function () {
      return path;
    });
  }

  function setThumb(box, src) {
    var thumb = box ? box.querySelector("[data-thumb]") : null;
    if (!thumb) return;
    if (src) {
      thumb.innerHTML = '<img src="' + esc(src) + '" alt="">';
      thumb.classList.add("has-img");
    } else {
      thumb.innerHTML = "<span>No picture</span>";
      thumb.classList.remove("has-img");
    }
  }

  /* ---------------- Model <-> file ---------------- */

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

  function slug(prefix, name) {
    var clean = String(name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    return prefix + "-" + (clean || "new");
  }

  /* ---------------- Form ---------------- */

  function input(value, field, extra) {
    return '<input class="input" data-field="' + field + '" value="' + esc(value) + '"' + (extra || "") + ">";
  }

  function imageField(p) {
    return '<div class="img-field">' +
      '<span class="admin-label">Picture (optional — it replaces the icon)</span>' +
      '<div class="img-row">' +
        '<span class="img-thumb' + (p.img ? " has-img" : "") + '" data-thumb>' +
          (p.img ? '<img src="' + esc(p.img) + '" alt="">' : "<span>No picture</span>") +
        "</span>" +
        '<div class="img-tools">' +
          '<label class="btn btn-ghost btn-sm upload-btn">Upload picture' +
            '<input type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml" data-upload hidden>' +
          "</label>" +
          '<button class="mini-btn" type="button" data-img-clear>Clear picture</button>' +
        "</div>" +
      "</div>" +
      '<input class="input" data-field="img" value="' + esc(p.img) + '" spellcheck="false" placeholder="assets/img/uploads/... or a web link">' +
    "</div>";
  }

  function productCard(p, kind) {
    var options = ICONS.map(function (name) {
      return '<option value="' + name + '"' + (p.icon === name ? " selected" : "") + ">" +
        name.charAt(0).toUpperCase() + name.slice(1) + "</option>";
    }).join("");

    return '<article class="rank-edit" data-prod data-kind="' + kind + '">' +
      '<div class="rank-edit-head">' +
        '<strong data-rank-title>' + esc(p.name || "New " + kind) + "</strong>" +
        '<span class="rank-tools">' +
          '<button class="mini-btn" type="button" data-rank-up aria-label="Move this up">↑</button>' +
          '<button class="mini-btn" type="button" data-rank-down aria-label="Move this down">↓</button>' +
          '<button class="rank-del" type="button" data-rank-remove>Remove</button>' +
        "</span>" +
      "</div>" +
      '<input type="hidden" data-field="id" value="' + esc(p.id || "") + '">' +
      '<div class="admin-grid">' +
        '<div class="field"><span class="admin-label">Name</span>' + input(p.name, "name") + "</div>" +
        '<div class="field"><span class="admin-label">Price</span>' +
          input(p.price === "" || p.price == null ? "" : p.price, "price", ' type="number" min="0" step="1"') + "</div>" +
        '<div class="field"><span class="admin-label">Short line</span>' + input(p.tagline, "tagline") + "</div>" +
        '<div class="field"><span class="admin-label">Tag (optional)</span>' + input(p.flag, "flag") + "</div>" +
        '<div class="field"><span class="admin-label">Icon</span>' +
          '<select class="input" data-field="icon">' + options + "</select></div>" +
        '<div class="field"><span class="admin-label">Highlight</span>' +
          '<label class="admin-check"><input type="checkbox" data-field="featured"' + (p.featured ? " checked" : "") + "> Show this one in colour</label></div>" +
      "</div>" +
      imageField(p) +
      '<div class="field" style="margin-top:14px"><span class="admin-label">Perks (one per line)</span>' +
        '<textarea class="input" rows="5" data-field="perks">' + esc((p.perks || []).join("\n")) + "</textarea></div>" +
    "</article>";
  }

  function renderList(targetId, list, kind) {
    var mount = $(targetId);
    if (!mount) return;
    mount.innerHTML = (list || []).map(function (p) { return productCard(p, kind); }).join("");
    if (kind === "item") {
      var hint = $("no-items-hint");
      if (hint) hint.hidden = !!(list && list.length);
    }
  }

  function collectList(kind) {
    var out = [];
    var cards = document.querySelectorAll('[data-prod][data-kind="' + kind + '"]');
    for (var i = 0; i < cards.length; i++) {
      (function (card) {
        function get(name) {
          var el = card.querySelector('[data-field="' + name + '"]');
          return el ? String(el.value).trim() : "";
        }
        var priceText = get("price");
        var featured = card.querySelector('[data-field="featured"]');
        out.push({
          id: get("id"),
          name: get("name"),
          price: priceText === "" ? "" : Number(priceText),
          tagline: get("tagline"),
          icon: get("icon") || "star",
          img: get("img"),
          flag: get("flag"),
          featured: featured ? featured.checked : false,
          perks: get("perks").split(/\r?\n/).map(function (line) { return line.trim(); }).filter(Boolean)
        });
      })(cards[i]);
    }
    return out;
  }

  function collect() {
    return {
      name: fieldValue("f-name"),
      season: fieldValue("f-season"),
      ip: fieldValue("f-ip"),
      currency: fieldValue("f-currency"),
      discord: fieldValue("f-discord"),
      text: {
        heroLead: fieldValue("t-hero-lead"),
        heroAccent: fieldValue("t-hero-accent"),
        heroSub: fieldValue("t-hero-sub"),
        heroImage: fieldValue("t-hero-image"),
        aboutTitle: fieldValue("t-about-title"),
        aboutSub: fieldValue("t-about-sub"),
        ranksTitle: fieldValue("t-ranks-title")
      },
      ranks: collectList("rank"),
      items: collectList("item")
    };
  }

  function fill(cfg) {
    cfg = cfg || {};
    var text = cfg.text || {};
    $("f-name").value = cfg.name || "";
    $("f-season").value = cfg.season || "";
    $("f-ip").value = cfg.ip || "";
    $("f-currency").value = cfg.currency || "";
    $("f-discord").value = cfg.discord || "";

    $("t-hero-lead").value = text.heroLead || "";
    $("t-hero-accent").value = text.heroAccent || "";
    $("t-hero-sub").value = text.heroSub || "";
    $("t-hero-image").value = text.heroImage || "";
    $("t-about-title").value = text.aboutTitle || "";
    $("t-about-sub").value = text.aboutSub || "";
    $("t-ranks-title").value = text.ranksTitle || "";

    var heroBox = $("t-hero-image").closest(".img-field");
    setThumb(heroBox, text.heroImage || "");

    renderList("ranks-editor", cfg.ranks || [], "rank");
    renderList("items-editor", cfg.items || [], "item");
    state.dirty = false;
  }

  function cleanProduct(list, label, errors, seen) {
    list.forEach(function (p, index) {
      var name = p.name || label + " " + (index + 1);
      if (!p.name) errors.push(label + " " + (index + 1) + " needs a name.");
      if (p.price === "" || isNaN(p.price) || p.price < 0) {
        errors.push(name + ": the price must be a number. Use 0 or more.");
      }
      var base = p.id || slug(label === "Item" ? "item" : "rank", p.name);
      var id = base;
      var n = 2;
      while (seen[id]) { id = base + "-" + n; n += 1; }
      p.id = id;
      seen[id] = true;
    });
  }

  function clean(cfg) {
    var errors = [];
    if (!cfg.name) errors.push("The server name is empty.");
    if (!cfg.ranks.length) errors.push("Add at least one rank.");

    var seen = {};
    cleanProduct(cfg.ranks, "Rank", errors, seen);
    cleanProduct(cfg.items, "Item", errors, seen);
    return errors;
  }

  /* ---------------- Load and save ---------------- */

  function load() {
    return api(dataUrl()).then(function (file) {
      state.sha = file.sha;
      var cfg = parseFile(b64decode(file.content || ""));
      fill(cfg);
      return cfg;
    });
  }

  function save() {
    var cfg = collect();
    var errors = clean(cfg);
    if (errors.length) {
      say(errors[0] + (errors.length > 1 ? " (" + errors.length + " problems in total.)" : ""), "bad");
      return;
    }

    var file = buildFile(cfg);
    var btn = $("save-btn");
    btn.disabled = true;
    say("Saving to GitHub…");

    api(dataUrl())
      .then(function (latest) {
        state.sha = latest.sha;
        return latest;
      })
      .catch(function (err) {
        if (err.status === 404) return null;
        throw err;
      })
      .then(function () {
        var body = {
          message: "Update the store from the admin editor",
          content: b64encode(file),
          branch: state.branch
        };
        if (state.sha) body.sha = state.sha;
        return api(repoPath(""), { method: "PUT", body: body });
      })
      .then(function (res) {
        if (res && res.content && res.content.sha) state.sha = res.content.sha;
        state.dirty = false;
        say("Saved. GitHub publishes the new site in about one minute.", "ok");

        var link = $("last-commit");
        if (link && res && res.commit && res.commit.html_url) {
          link.href = res.commit.html_url;
          link.hidden = false;
        }

        renderList("ranks-editor", cfg.ranks, "rank");
        renderList("items-editor", cfg.items, "item");
        state.dirty = false;
      })
      .catch(function (err) {
        say(err.message || "The save did not work.", "bad");
      })
      .then(function () {
        btn.disabled = false;
      });
  }

  /* ---------------- Connect / disconnect ---------------- */

  function remember() {
    store(TOKEN_KEY, state.token);
    store(REPO_KEY, state.repo);
    store(BRANCH_KEY, state.branch);
  }

  function connect() {
    var token = fieldValue("token") || state.token;
    var repo = fieldValue("repo") || state.repo;
    var branch = fieldValue("branch") || "main";

    if (!token) { connectSay("Paste your GitHub key first.", "bad"); return; }
    if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) { connectSay("The repository must look like owner/name.", "bad"); return; }

    state.token = token;
    state.repo = repo;
    state.branch = branch;
    remember();

    var btn = $("connect-btn");
    btn.disabled = true;
    connectSay("Checking the key…");

    api("/user")
      .then(function (user) {
        state.login = user.login || "";
        return load();
      })
      .then(function () {
        $("editor").hidden = false;
        $("connect-panel").hidden = true;
        connectSay("Connected as " + state.login + ".", "ok");
        say("Loaded the live data. Change what you need, then press Save to website.", "ok");
      })
      .catch(function (err) {
        state.token = "";
        store(TOKEN_KEY, null);
        connectSay(err.message || "The connection failed.", "bad");
      })
      .then(function () {
        btn.disabled = false;
      });
  }

  function forget() {
    state.token = "";
    store(TOKEN_KEY, null);
    var token = $("token");
    if (token) token.value = "";
    $("editor").hidden = true;
    $("connect-panel").hidden = false;
    connectSay("The key is gone from this device.", "ok");
  }

  /* ---------------- Lists ---------------- */

  function startList(kind) {
    return {
      id: "",
      name: kind === "item" ? "New item" : "New rank",
      price: 0,
      tagline: "",
      icon: "star",
      img: "",
      flag: "",
      featured: false,
      perks: []
    };
  }

  function listAction(target) {
    var card = target.closest("[data-prod]");
    if (!card) return false;
    var kind = card.getAttribute("data-kind") === "item" ? "item" : "rank";
    var cards = [].slice.call(document.querySelectorAll('[data-prod][data-kind="' + kind + '"]'));
    var index = cards.indexOf(card);
    if (index < 0) return false;

    var cfg = collect();
    var list = kind === "item" ? cfg.items : cfg.ranks;

    if (target.closest("[data-rank-remove]")) {
      if (kind === "rank" && list.length === 1) { say("Keep at least one rank.", "bad"); return true; }
      list.splice(index, 1);
    } else if (target.closest("[data-rank-up]")) {
      if (index === 0) return true;
      var up = list.splice(index, 1)[0];
      list.splice(index - 1, 0, up);
    } else if (target.closest("[data-rank-down]")) {
      if (index === list.length - 1) return true;
      var down = list.splice(index, 1)[0];
      list.splice(index + 1, 0, down);
    } else {
      return false;
    }

    renderList(kind === "item" ? "items-editor" : "ranks-editor", list, kind);
    state.dirty = true;
    return true;
  }

  function addOne(kind) {
    var cfg = collect();
    var list = kind === "item" ? cfg.items : cfg.ranks;
    list.push(startList(kind));
    var targetId = kind === "item" ? "items-editor" : "ranks-editor";
    renderList(targetId, list, kind);
    state.dirty = true;

    var cards = document.querySelectorAll('[data-prod][data-kind="' + kind + '"]');
    var last = cards[cards.length - 1];
    if (!last) return;
    var nameInput = last.querySelector('[data-field="name"]');
    if (nameInput) {
      nameInput.focus();
      nameInput.select();
    }
    last.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  /* ---------------- Wiring ---------------- */

  function wireUploads() {
    document.addEventListener("change", function (e) {
      var input = e.target.closest ? e.target.closest("[data-upload]") : null;
      if (!input || !input.files || !input.files[0]) return;
      var file = input.files[0];
      var box = input.closest(".img-field");
      var field = box ? box.querySelector('[data-field="img"]') : null;

      say("Uploading the picture…");
      uploadImage(file)
        .then(function (path) {
          if (field) {
            field.value = path;
            field.dispatchEvent(new Event("input", { bubbles: true }));
          }
          setThumb(box, path);
          state.dirty = true;
          say("Picture uploaded. Press Save to website to publish it.", "ok");
        })
        .catch(function (err) {
          say(err.message || "The upload did not work.", "bad");
        })
        .then(function () {
          input.value = "";
        });
    });

    document.addEventListener("click", function (e) {
      var clear = e.target.closest ? e.target.closest("[data-img-clear]") : null;
      if (!clear) return;
      var box = clear.closest(".img-field");
      var field = box ? box.querySelector('[data-field="img"]') : null;
      if (field) {
        field.value = "";
        field.dispatchEvent(new Event("input", { bubbles: true }));
      }
      setThumb(box, "");
      state.dirty = true;
    });

    document.addEventListener("input", function (e) {
      var field = e.target.getAttribute ? e.target.getAttribute("data-field") : null;
      if (field !== "img") return;
      var box = e.target.closest(".img-field");
      setThumb(box, String(e.target.value || "").trim());
      state.dirty = true;
    });
  }

  function start() {
    if (!$("gate-btn")) return;

    var savedRepo = read(REPO_KEY);
    var savedBranch = read(BRANCH_KEY);
    if (savedRepo) $("repo").value = savedRepo;
    if (savedBranch) $("branch").value = savedBranch;

    $("gate-btn").addEventListener("click", tryUnlock);
    $("gate-pass").addEventListener("keydown", function (e) {
      if (e.key === "Enter") tryUnlock();
    });

    $("connect-btn").addEventListener("click", connect);
    $("forget-btn").addEventListener("click", forget);
    $("change-key").addEventListener("click", function () {
      $("editor").hidden = true;
      $("connect-panel").hidden = false;
      $("token").value = "";
      $("token").focus();
    });
    $("lock-btn").addEventListener("click", lock);

    $("save-btn").addEventListener("click", save);

    $("reload-btn").addEventListener("click", function () {
      if (state.dirty && !window.confirm("Reload the live data and lose your changes?")) return;
      say("Loading the live data…");
      load()
        .then(function () { say("Loaded the live data. Your changes were cleared.", "ok"); })
        .catch(function (err) { say(err.message || "The load failed.", "bad"); });
    });

    $("add-rank").addEventListener("click", function () { addOne("rank"); });
    $("add-item").addEventListener("click", function () { addOne("item"); });

    var ranks = $("ranks-editor");
    ranks.addEventListener("click", function (e) {
      var target = e.target.closest("button");
      if (!target) return;
      if (listAction(target)) e.preventDefault();
    });

    var items = $("items-editor");
    items.addEventListener("click", function (e) {
      var target = e.target.closest("button");
      if (!target) return;
      if (listAction(target)) e.preventDefault();
    });

    document.addEventListener("input", function (e) {
      if (e.target.getAttribute && e.target.getAttribute("data-field") === "name") {
        var card = e.target.closest("[data-prod]");
        var title = card ? card.querySelector("[data-rank-title]") : null;
        if (title) title.textContent = e.target.value || "New";
      }
    });

    $("editor").addEventListener("input", function () { state.dirty = true; });

    wireUploads();

    window.addEventListener("beforeunload", function (e) {
      if (!state.dirty) return;
      e.preventDefault();
      e.returnValue = "";
    });

    if (sessionRead(UNLOCK_KEY) === "yes") openStaff();
    else $("gate-pass").focus();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
