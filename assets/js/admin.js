/* ==========================================================================
   Ryzen SMP — admin editor
   Reads assets/js/data.js from GitHub, lets staff change it, and writes it back
   as a commit. The site itself is static, so a save is a normal GitHub commit.
   ========================================================================== */

(function () {
  "use strict";

  var API = "https://api.github.com";
  var DATA_PATH = "assets/js/data.js";
  var TOKEN_KEY = "ryzen-admin-token";
  var REPO_KEY = "ryzen-admin-repo";
  var BRANCH_KEY = "ryzen-admin-branch";
  var ICONS = ["shield", "sword", "castle", "crown", "gem", "star", "key"];

  var state = {
    token: "",
    repo: "ItzMz12/valoria-smp-store",
    branch: "main",
    login: "",
    sha: "",
    dirty: false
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

  function store(key, value) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch (err) { /* storage off */ }
  }

  function read(key) {
    try { return localStorage.getItem(key) || ""; } catch (err) { return ""; }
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

  function repoPath(suffix) {
    return "/repos/" + state.repo + "/contents/" + DATA_PATH + (suffix || "");
  }

  function dataUrl() {
    return repoPath("?ref=" + encodeURIComponent(state.branch));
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
      "   Server details, home page words and ranks live here.\n" +
      "   ========================================================================== */\n\n" +
      "window.VALORIA = " + JSON.stringify(cfg, null, 2) + ";\n";
  }

  function slug(name) {
    var clean = String(name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    return "rank-" + (clean || "new");
  }

  /* ---------------- Form ---------------- */

  function input(value, field, extra) {
    return '<input class="input" data-field="' + field + '" value="' + esc(value) + '"' + (extra || "") + ">";
  }

  function rankCard(rank) {
    var options = ICONS.map(function (name) {
      return '<option value="' + name + '"' + (rank.icon === name ? " selected" : "") + ">" +
        name.charAt(0).toUpperCase() + name.slice(1) + "</option>";
    }).join("");

    return '<article class="rank-edit" data-rank>' +
      '<div class="rank-edit-head">' +
        '<strong data-rank-title>' + esc(rank.name || "New rank") + "</strong>" +
        '<span class="rank-tools">' +
          '<button class="mini-btn" type="button" data-rank-up aria-label="Move this rank up">↑</button>' +
          '<button class="mini-btn" type="button" data-rank-down aria-label="Move this rank down">↓</button>' +
          '<button class="rank-del" type="button" data-rank-remove>Remove</button>' +
        "</span>" +
      "</div>" +
      '<input type="hidden" data-field="id" value="' + esc(rank.id || "") + '">' +
      '<div class="admin-grid">' +
        '<div class="field"><span class="admin-label">Name</span>' + input(rank.name, "name") + "</div>" +
        '<div class="field"><span class="admin-label">Price</span>' +
          input(rank.price === "" || rank.price == null ? "" : rank.price, "price", ' type="number" min="0" step="1"') + "</div>" +
        '<div class="field"><span class="admin-label">Short line</span>' + input(rank.tagline, "tagline") + "</div>" +
        '<div class="field"><span class="admin-label">Tag (optional)</span>' + input(rank.flag, "flag") + "</div>" +
        '<div class="field"><span class="admin-label">Icon</span>' +
          '<select class="input" data-field="icon">' + options + "</select></div>" +
        '<div class="field"><span class="admin-label">Highlight</span>' +
          '<label class="admin-check"><input type="checkbox" data-field="featured"' + (rank.featured ? " checked" : "") + "> Show this rank in colour</label></div>" +
      "</div>" +
      '<div class="field" style="margin-top:14px"><span class="admin-label">Perks (one per line)</span>' +
        '<textarea class="input" rows="5" data-field="perks">' + esc((rank.perks || []).join("\n")) + "</textarea></div>" +
    "</article>";
  }

  function renderRanks(list) {
    var mount = $("ranks-editor");
    if (!mount) return;
    mount.innerHTML = list.map(rankCard).join("");
  }

  function collect() {
    var cfg = {
      name: fieldValue("f-name"),
      season: fieldValue("f-season"),
      ip: fieldValue("f-ip"),
      currency: fieldValue("f-currency"),
      discord: fieldValue("f-discord"),
      text: {
        heroLead: fieldValue("t-hero-lead"),
        heroAccent: fieldValue("t-hero-accent"),
        heroSub: fieldValue("t-hero-sub"),
        aboutTitle: fieldValue("t-about-title"),
        aboutSub: fieldValue("t-about-sub"),
        ranksTitle: fieldValue("t-ranks-title")
      },
      ranks: []
    };

    var cards = document.querySelectorAll("[data-rank]");
    for (var i = 0; i < cards.length; i++) {
      (function (card) {
        function get(name) {
          var el = card.querySelector('[data-field="' + name + '"]');
          return el ? String(el.value).trim() : "";
        }
        var priceText = get("price");
        var featured = card.querySelector('[data-field="featured"]');
        cfg.ranks.push({
          id: get("id"),
          name: get("name"),
          price: priceText === "" ? "" : Number(priceText),
          tagline: get("tagline"),
          icon: get("icon") || "star",
          flag: get("flag"),
          featured: featured ? featured.checked : false,
          perks: get("perks").split(/\r?\n/).map(function (line) { return line.trim(); }).filter(Boolean)
        });
      })(cards[i]);
    }

    return cfg;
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
    $("t-about-title").value = text.aboutTitle || "";
    $("t-about-sub").value = text.aboutSub || "";
    $("t-ranks-title").value = text.ranksTitle || "";

    renderRanks(cfg.ranks || []);
    state.dirty = false;
  }

  function clean(cfg) {
    var errors = [];
    if (!cfg.name) errors.push("The server name is empty.");
    if (!cfg.ranks.length) errors.push("Add at least one rank.");

    var seen = {};
    cfg.ranks.forEach(function (rank, index) {
      var label = rank.name || "Rank " + (index + 1);
      if (!rank.name) errors.push("Rank " + (index + 1) + " needs a name.");
      if (rank.price === "" || isNaN(rank.price) || rank.price < 0) {
        errors.push(label + ": the price must be a number. Use 0 or more.");
      }
      var base = rank.id || slug(rank.name);
      var id = base;
      var n = 2;
      while (seen[id]) { id = base + "-" + n; n += 1; }
      rank.id = id;
      seen[id] = true;
    });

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

        renderRanks(cfg.ranks);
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

  /* ---------------- Wiring ---------------- */

  function rankAction(target) {
    var card = target.closest("[data-rank]");
    if (!card) return false;
    var cards = [].slice.call(document.querySelectorAll("[data-rank]"));
    var index = cards.indexOf(card);
    if (index < 0) return false;

    var cfg = collect();

    if (target.closest("[data-rank-remove]")) {
      if (cfg.ranks.length === 1) { say("Keep at least one rank.", "bad"); return true; }
      cfg.ranks.splice(index, 1);
    } else if (target.closest("[data-rank-up]")) {
      if (index === 0) return true;
      var up = cfg.ranks.splice(index, 1)[0];
      cfg.ranks.splice(index - 1, 0, up);
    } else if (target.closest("[data-rank-down]")) {
      if (index === cfg.ranks.length - 1) return true;
      var down = cfg.ranks.splice(index, 1)[0];
      cfg.ranks.splice(index + 1, 0, down);
    } else {
      return false;
    }

    renderRanks(cfg.ranks);
    state.dirty = true;
    return true;
  }

  function start() {
    if (!$("connect-btn")) return;

    var savedToken = read(TOKEN_KEY);
    var savedRepo = read(REPO_KEY);
    var savedBranch = read(BRANCH_KEY);
    if (savedRepo) $("repo").value = savedRepo;
    if (savedBranch) $("branch").value = savedBranch;
    if (savedToken) {
      $("token").value = savedToken;
      connect();
    }

    $("connect-btn").addEventListener("click", connect);
    $("forget-btn").addEventListener("click", forget);
    $("change-key").addEventListener("click", function () {
      $("editor").hidden = true;
      $("connect-panel").hidden = false;
      $("token").value = "";
      $("token").focus();
    });

    $("save-btn").addEventListener("click", save);

    $("reload-btn").addEventListener("click", function () {
      if (state.dirty && !window.confirm("Reload the live data and lose your changes?")) return;
      say("Loading the live data…");
      load()
        .then(function () { say("Loaded the live data. Your changes were cleared.", "ok"); })
        .catch(function (err) { say(err.message || "The load failed.", "bad"); });
    });

    $("add-rank").addEventListener("click", function () {
      var cfg = collect();
      cfg.ranks.push({
        id: "",
        name: "New rank",
        price: 0,
        tagline: "",
        icon: "star",
        flag: "",
        featured: false,
        perks: []
      });
      renderRanks(cfg.ranks);
      state.dirty = true;
      var cards = document.querySelectorAll("[data-rank]");
      var last = cards[cards.length - 1];
      if (last) {
        var nameInput = last.querySelector('[data-field="name"]');
        if (nameInput) {
          nameInput.focus();
          nameInput.select();
        }
        last.scrollIntoView({ block: "center", behavior: "smooth" });
      }
    });

    var ranks = $("ranks-editor");
    ranks.addEventListener("click", function (e) {
      var target = e.target.closest("button");
      if (!target) return;
      if (rankAction(target)) e.preventDefault();
    });

    ranks.addEventListener("input", function (e) {
      state.dirty = true;
      if (e.target.getAttribute("data-field") !== "name") return;
      var card = e.target.closest("[data-rank]");
      var title = card ? card.querySelector("[data-rank-title]") : null;
      if (title) title.textContent = e.target.value || "New rank";
    });

    $("editor").addEventListener("input", function () { state.dirty = true; });

    window.addEventListener("beforeunload", function (e) {
      if (!state.dirty) return;
      e.preventDefault();
      e.returnValue = "";
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
