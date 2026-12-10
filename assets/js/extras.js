/* ==========================================================================
   Ryzen SMP — extra site parts
   Live server status, Copy IP feedback, Discord widget, gallery labels,
   rank table, reviews, leaderboard, news, roadmap and vote sites.
   The lists come from assets/js/content.js.
   ========================================================================== */

(function () {
  "use strict";

  var CFG = window.VALORIA || {};
  var CONTENT = window.RYZEN_CONTENT || {};

  /* Put your Discord server ID here to show the live member widget.
     Discord > Server Settings > Widget > Enable, then copy the Server ID. */
  var DISCORD_GUILD = "1516099444674658516";

  var API = "https://api.mcsrvstat.us/3/";

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }
  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function money(value) {
    return window.Valoria && window.Valoria.money
      ? window.Valoria.money(value)
      : String(value);
  }

  /* ---------------- Live status ---------------- */

  var lastStatus = null;

  function pingClass(ms) {
    if (!ms && ms !== 0) return "";
    if (ms < 140) return "is-good";
    if (ms < 320) return "is-mid";
    return "is-bad";
  }

  function drawStatus(mount) {
    var data = lastStatus;
    mount.innerHTML = "";

    var head = el("div", "status-head");
    head.appendChild(el("h3", null, "Live server status"));
    var pill = el("span", "pill pill--wait");
    pill.appendChild(el("i", "dot"));
    pill.appendChild(document.createTextNode("Checking"));
    head.appendChild(pill);
    mount.appendChild(head);

    var metrics = el("div", "status-metrics");
    var players = el("div");
    players.appendChild(el("strong", null, "—"));
    players.appendChild(el("span", null, "Players"));
    var ping = el("div");
    ping.appendChild(el("strong", null, "—"));
    ping.appendChild(el("span", null, "Ping"));
    var ver = el("div");
    ver.appendChild(el("strong", null, "—"));
    ver.appendChild(el("span", null, "Version"));
    metrics.appendChild(players);
    metrics.appendChild(ping);
    metrics.appendChild(ver);
    mount.appendChild(metrics);

    var note = el("p", "status-note", "Checking the server now…");
    mount.appendChild(note);

    if (!data) return;

    var online = !!data.online;
    var motdText = data.motd && data.motd.clean && data.motd.clean.length
      ? data.motd.clean.join(" ")
      : "";
    var maintenance = online && /maintenance|maintain|closed|coming back/i.test(motdText);
    pill.className = "pill " + (online && !maintenance ? "pill--online" : "pill--offline");
    pill.innerHTML = "";
    pill.appendChild(el("i", "dot"));
    pill.appendChild(document.createTextNode(maintenance ? "Maintenance" : online ? "Online" : "Offline"));

    var count = data.players && typeof data.players.online === "number" ? data.players.online : 0;
    var max = data.players && data.players.max ? data.players.max : 0;
    players.querySelector("strong").textContent = online ? (max ? count + " / " + max : String(count)) : "0";

    var pingMs = typeof data.__ms === "number" ? data.__ms : null;
    ping.innerHTML = "";
    var strong = el("strong");
    var bars = el("span", "ping-bars " + pingClass(pingMs));
    bars.innerHTML = "<i></i><i></i><i></i>";
    strong.appendChild(bars);
    ping.appendChild(strong);
    ping.appendChild(el("span", null, "Ping"));

    var version = data.version || (data.protocol && data.protocol.name) || "All versions";
    if (typeof version !== "string" || /maintenance|closed/i.test(version)) version = "All versions";
    ver.querySelector("strong").textContent = online ? version : "—";

    if (maintenance) {
      note.innerHTML = "The server is under maintenance: " + esc(motdText) +
        ' Check the <a href="' + esc(CFG.discord || "#") + '" target="_blank" rel="noopener">Discord</a> for the return time.';
    } else if (online) {
      note.innerHTML = "Address <strong>" + esc(CFG.ip || "sg.valoriasmp.fun") +
        "</strong> is open. Player count updates every two minutes.";
    } else {
      note.innerHTML = "The server is offline" + (motdText ? ": " + esc(motdText) : ".") +
        ' Check the <a href="' + esc(CFG.discord || "#") + '" target="_blank" rel="noopener">Discord</a> for the return time.';
    }
  }

  function loadStatus() {
    var mounts = $all("[data-server-status]");
    if (!mounts.length) return;

    function paint() { mounts.forEach(drawStatus); }

    var cache = null;
    try { cache = JSON.parse(sessionStorage.getItem("ryzen-status") || "null"); } catch (err) { cache = null; }
    if (cache && Date.now() - cache.at < 60000) {
      lastStatus = cache.data;
      paint();
      return;
    }

    paint();
    if (typeof fetch !== "function") {
      lastStatus = { online: false, motd: { clean: ["This browser cannot check the status."] } };
      paint();
      return;
    }
    var started = Date.now();
    fetch(API + encodeURIComponent(CFG.ip || "sg.valoriasmp.fun"))
      .then(function (res) { return res.json(); })
      .then(function (data) {
        data.__ms = Date.now() - started;
        lastStatus = data;
        try { sessionStorage.setItem("ryzen-status", JSON.stringify({ at: Date.now(), data: data })); } catch (err) { /* storage off */ }
        paint();
      })
      .catch(function () {
        lastStatus = { online: false, motd: { clean: ["Status check did not answer."] } };
        paint();
      });
  }

  /* ---------------- Copy IP ---------------- */

  function initCopy() {
    var ip = String(CFG.ip || "").trim();
    $all("[data-ip-copy]").forEach(function (btn) {
      if (btn.getAttribute("data-copy-ready") === "1") return;
      btn.setAttribute("data-copy-ready", "1");
      btn.addEventListener("click", function (e) {
        if (!ip) return;
        if (btn.tagName === "BUTTON") e.preventDefault();
        btn.classList.add("is-copied");
        btn.setAttribute("data-copied", "true");
        var old = btn.textContent;
        btn.textContent = "Copied!";
        setTimeout(function () {
          btn.classList.remove("is-copied");
          btn.removeAttribute("data-copied");
          btn.textContent = old;
        }, 2000);
      });
    });
  }

  /* ---------------- Discord widget ---------------- */

  function inviteCode(url) {
    var match = String(url || "").match(/(?:discord\.gg\/|discord\.com\/invite\/)([A-Za-z0-9-]+)/);
    return match ? match[1] : "";
  }

  // Member counts come from the public invite link, so they work even when
  // the widget is off. The numbers are approximate, as Discord states.
  function drawInviteCount(mount) {
    var code = inviteCode(CFG.discord || "");
    if (!code || typeof fetch !== "function") return;
    fetch("https://discord.com/api/v10/invites/" + encodeURIComponent(code) + "?with_counts=true", { cache: "no-store" })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (data) {
        if (!data || mount.querySelector("iframe")) return;
        var count = mount.querySelector("[data-discord-count]");
        var members = Number(data.approximate_member_count || data.member_count || 0);
        var online = Number(data.approximate_presence_count || 0);
        if (!count || !members) return;
        count.textContent = members.toLocaleString("en-US") + " members" +
          (online ? " · about " + online.toLocaleString("en-US") + " online now" : "");
      })
      .catch(function () { /* keep the plain card */ });
  }

  function initDiscord() {
    $all("[data-discord-widget]").forEach(function (mount) {
      // The join card always shows, so the box is never empty.
      mount.innerHTML =
        '<div class="discord-fallback">' +
          '<span class="brand-mark">R</span>' +
          '<h3>Join the Ryzen Discord</h3>' +
          '<p>Talk to staff, read the rules and find a team. Member count and live chat show on Discord.</p>' +
          '<a class="btn btn-discord btn-sm" href="' + esc(CFG.discord || "#") + '" target="_blank" rel="noopener">Open Discord</a>' +
          '<span class="discord-members" data-discord-count>Community hub · staff online every day</span>' +
        "</div>";
      drawInviteCount(mount);
      if (!DISCORD_GUILD) return;

      // Ask Discord if the widget is on. If it is off, the card stays as it is.
      fetch("https://discord.com/api/guilds/" + encodeURIComponent(DISCORD_GUILD) + "/widget.json", { cache: "no-store" })
        .then(function (res) { return res.ok ? res.json() : null; })
        .then(function (data) {
          if (!data || !data.name) return;
          var count = mount.querySelector("[data-discord-count]");
          var online = Number(data.presence_count || 0);
          if (count) count.textContent = online + " online now · " + (data.members ? data.members.length : online) + " in chat";
          var frame = document.createElement("iframe");
          frame.src = "https://discord.com/widget?id=" + encodeURIComponent(DISCORD_GUILD) + "&theme=dark";
          frame.width = "100%";
          frame.height = "420";
          frame.allowTransparency = "true";
          frame.frameBorder = "0";
          frame.setAttribute("sandbox", "allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts");
          frame.title = "Ryzen SMP Discord";
          mount.insertBefore(frame, mount.firstChild);
        })
        .catch(function () { /* keep the join card */ });
    });
  }

  /* ---------------- Reviews ---------------- */

  function starIcon() {
    return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3l2.7 5.6 6.3.9-4.5 4.4 1.1 6.1L12 17l-5.6 3 1.1-6.1L3 9.5l6.3-.9L12 3z"/></svg>';
  }

  function initReviews() {
    $all("[data-reviews]").forEach(function (mount) {
      var list = CONTENT.reviews || [];
      if (!list.length) return;
      mount.innerHTML = list.map(function (r) {
        var initials = String(r.name || "?").slice(0, 1).toUpperCase();
        return '<figure class="review">' +
          '<div class="stars" aria-label="5 out of 5 stars">' + starIcon().repeat(5) + "</div>" +
          "<p>“" + esc(r.text) + "”</p>" +
          '<figcaption class="review-by"><span class="avatar">' + esc(initials) + "</span>" +
            "<span><strong>" + esc(r.name) + "</strong> · " + esc(r.rank) + "</span></figcaption>" +
        "</figure>";
      }).join("");
    });
  }

  /* ---------------- Leaderboard ---------------- */

  function initBoard() {
    $all("[data-leaderboard]").forEach(function (mount) {
      var rows = (CONTENT.leaderboard || []).slice(0, 10);
      if (!rows.length) return;
      var head = '<div class="board-row board-head"><span>#</span><span>Player</span>' +
        '<span>Plasma mix</span><span class="num">Kills</span><span class="num">Playtime</span></div>';
      var body = rows.map(function (r, i) {
        var initials = String(r.name || "?").slice(0, 1).toUpperCase();
        return '<div class="board-row">' +
          '<span class="place' + (i < 3 ? " top" : "") + '">' + (i + 1) + "</span>" +
          '<span class="who"><span class="avatar">' + esc(initials) + "</span>" + esc(r.name) + "</span>" +
          '<span class="plasma">' + esc(r.plasma) + "</span>" +
          '<span class="num">' + esc(r.kills) + "</span>" +
          '<span class="num">' + esc(r.playtime) + "</span>" +
        "</div>";
      }).join("");
      mount.innerHTML = head + body;
    });
  }

  /* ---------------- News and roadmap ---------------- */

  function initNews() {
    $all("[data-news]").forEach(function (mount) {
      var list = CONTENT.news || [];
      if (!list.length) return;
      mount.innerHTML = list.map(function (n) {
        return '<article class="card feature reveal">' +
          '<span class="badge badge--blue">' + esc(n.tag) + "</span>" +
          '<p class="eyebrow" style="margin:12px 0 4px">' + esc(n.date) + "</p>" +
          "<h3>" + esc(n.title) + "</h3>" +
          "<p>" + esc(n.text) + "</p>" +
        "</article>";
      }).join("");
    });
  }

  function initRoadmap() {
    $all("[data-roadmap]").forEach(function (mount) {
      var list = CONTENT.roadmap || [];
      if (!list.length) return;
      mount.innerHTML = list.map(function (r) {
        var label = r.state === "done" ? "Done" : r.state === "now" ? "In progress" : "Next";
        var cls = r.state === "done" ? "badge--green" : r.state === "now" ? "badge--blue" : "";
        return '<div class="roadmap-item">' +
          '<span class="badge ' + cls + '">' + label + "</span>" +
          "<div><h3>" + esc(r.title) + "</h3><p>" + esc(r.text) + "</p></div>" +
        "</div>";
      }).join("");
    });
  }

  /* ---------------- Vote sites ---------------- */

  function initVote() {
    $all("[data-vote-sites]").forEach(function (mount) {
      var list = CONTENT.voteSites || [];
      if (!list.length) return;
      mount.innerHTML = list.map(function (v) {
        return '<div class="vote-card">' +
          "<div><h3>" + esc(v.name) + '</h3><span class="host">' + esc(v.host) + "</span></div>" +
          '<p class="vote-note">Reward: ' + esc(v.reward) + " · you can vote once every 12 hours.</p>" +
          '<a class="btn btn-primary btn-sm" href="' + esc(v.link) + '" target="_blank" rel="noopener">Vote now</a>' +
        "</div>";
      }).join("");
    });
  }

  /* ---------------- Rank comparison table ---------------- */

  function initRankTable() {
    var mount = $("[data-rank-table]");
    if (!mount) return;
    var ranks = (CFG.ranks || []);
    if (!ranks.length) return;

    var features = [
      { label: "Price", value: function (r) { return '<span class="price-cell">' + money(r.price) + "</span>"; } },
      { label: "Chat tag and name colour", has: ["rank-vip"] },
      { label: "Extra homes", value: function (r) {
        var homes = { "rank-vip": 2, "rank-vip-plus": 4, "rank-mvp": 6, "rank-mvp-plus": 10, "rank-ryzen-plus": 16, "rank-daku": 24 };
        return homes[r.id] ? String(homes[r.id]) : "—";
      } },
      { label: "/spawn and /back", has: ["rank-vip", "rank-vip-plus"] },
      { label: "/workbench on the go", has: ["rank-vip-plus"] },
      { label: "/tpahere and custom prefix", has: ["rank-mvp"] },
      { label: "/feed and queue priority", has: ["rank-mvp-plus"] },
      { label: "/nick and a private staff channel", has: ["rank-ryzen-plus"] },
      { label: "Monthly bonus keys", value: function (r) {
        var keys = { "rank-vip": "0", "rank-vip-plus": "0", "rank-mvp": "2", "rank-mvp-plus": "3", "rank-ryzen-plus": "4", "rank-daku": "4 + crate" };
        return keys[r.id] || "0";
      } },
      { label: "Experience boost", value: function (r) {
        var xp = { "rank-vip": "+10%", "rank-vip-plus": "+20%", "rank-mvp": "+30%", "rank-mvp-plus": "+45%", "rank-ryzen-plus": "+60%", "rank-daku": "+60%" };
        return xp[r.id] || "—";
      } },
      { label: "Combat advantage", value: function () { return '<span class="no">None</span>'; } }
    ];

    var head = '<thead><tr><th scope="col">Feature</th>' + ranks.map(function (r) {
      return '<th scope="col"' + (r.featured ? ' class="col-pop"' : "") + ">" +
        '<span class="tier-name">' + esc(r.name) + "</span></th>";
    }).join("") + "</tr></thead>";

    var body = features.map(function (f) {
      var cells = ranks.map(function (r) {
        var inner;
        if (f.value) inner = f.value(r);
        else if (f.has) inner = f.has.indexOf(r.id) > -1
          ? '<span class="yes" aria-label="Yes">' + (window.Valoria && window.Valoria.icons.check || "✓") + "</span>"
          : '<span class="no" aria-label="No">—</span>';
        else inner = "—";
        return "<td" + (r.featured ? ' class="col-pop"' : "") + ">" + inner + "</td>";
      }).join("");
      return '<tr><th scope="row">' + esc(f.label) + "</th>" + cells + "</tr>";
    }).join("");

    mount.innerHTML = '<div class="table-wrap"><table class="rank-table">' + head + "<tbody>" + body + "</tbody></table></div>";
  }

  /* ---------------- Boot ---------------- */

  function boot() {
    loadStatus();
    initCopy();
    initDiscord();
    initReviews();
    initBoard();
    initNews();
    initRoadmap();
    initVote();
    initRankTable();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  setInterval(loadStatus, 120000);
})();
