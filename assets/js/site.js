/* ==========================================================================
   Ryzen SMP — shared site script
   Builds the nav, footer, cart and product cards on every page.
   ========================================================================== */

(function () {
  "use strict";

  var CFG = window.VALORIA || {};
  var CART_KEY = "valoria-cart-v1";
  var THEME_KEY = "ryzen-theme";
  var CURRENCY = CFG.currency || "";

  var ICONS = {
    crown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 7l4 4 6-7 6 7 4-4-2 12H4L2 7z"/><path d="M5 19h14"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/></svg>',
    sword: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 3.5L21 3l-.5 6.5L9 21l-3-3L17.5 6.5"/><path d="M5 19l-2 2"/><path d="M13 8l3 3"/></svg>',
    castle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21V9l3-2 3 2 3-3 3 3 3-2 3 2v12"/><path d="M3 21h18"/><path d="M9 21v-6h6v6"/></svg>',
    key: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="4"/><path d="M11 11l9 9"/><path d="M17 17l2-2"/><path d="M20 20l2-2"/></svg>',
    gem: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12l4 6-10 12L2 9l4-6z"/><path d="M2 9h20"/><path d="M9 3l3 18 3-18"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.7 5.6 6.3.9-4.5 4.4 1.1 6.1L12 17l-5.6 3 1.1-6.1L3 9.5l6.3-.9L12 3z"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.6 12h11L21 7H6"/></svg>',
    discord: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.6 5.3A17 17 0 0015.4 4l-.3.6a12.7 12.7 0 013.7 1.8 12.3 12.3 0 00-10.6 0 12.7 12.7 0 013.7-1.8L11.6 4a17 17 0 00-4.2 1.3C4.6 8.9 3.8 12.5 4.2 16a16.5 16.5 0 005 2.5l.8-1.3a10.6 10.6 0 01-1.7-.8l.4-.3a11.8 11.8 0 0010.1 0l.4.3c-.5.3-1.1.6-1.7.8l.8 1.3a16.5 16.5 0 005-2.5c.4-4.2-.8-7.8-3.7-10.7zM9.5 13.8c-.8 0-1.5-.8-1.5-1.7s.7-1.7 1.5-1.7c.9 0 1.6.8 1.5 1.7 0 1-.6 1.7-1.5 1.7zm5 0c-.8 0-1.5-.8-1.5-1.7s.7-1.7 1.5-1.7c.9 0 1.6.8 1.5 1.7 0 1-.6 1.7-1.5 1.7z"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>'
  };

  function icon(name, cls) {
    return '<span class="' + (cls || "") + '" aria-hidden="true">' + (ICONS[name] || ICONS.star) + "</span>";
  }

  function money(value) {
    var n = Math.round((Number(value) || 0) * 100) / 100;
    var text = n % 1 === 0 ? n.toLocaleString("en-US") : n.toFixed(2);
    return CURRENCY + text;
  }

  /* ---------------- Theme (blue or purple) ---------------- */

  function currentTheme() {
    var t = document.documentElement.getAttribute("data-theme");
    return t === "purple" ? "purple" : "blue";
  }

  function applyTheme(name) {
    var theme = name === "purple" ? "purple" : "blue";
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (err) { /* storage off */ }
    var buttons = document.querySelectorAll("[data-theme-set]");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute("aria-checked", String(buttons[i].getAttribute("data-theme-set") === theme));
    }
  }

  function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (err) { saved = null; }
    applyTheme(saved || currentTheme());

    var toggle = document.getElementById("theme-toggle");
    var menu = document.getElementById("theme-menu");
    if (!toggle || !menu) return;

    toggle.addEventListener("click", function () {
      var open = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });

    menu.addEventListener("click", function (e) {
      var choice = e.target.closest("[data-theme-set]");
      if (!choice) return;
      applyTheme(choice.getAttribute("data-theme-set"));
      menu.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      showToast("Theme changed to " + (choice.getAttribute("data-theme-set") === "purple" ? "purple" : "blue") + " gradient.");
    });

    document.addEventListener("click", function (e) {
      if (!e.target.closest(".theme-switch")) {
        menu.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        menu.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  function findProduct(id) {
    var list = (CFG.ranks || []).concat(CFG.items || []);
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function isItem(product) {
    return !!(CFG.items || []).some(function (i) { return product && i.id === product.id; });
  }

  function attr(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  /* ---------------- Cart store ---------------- */

  function readCart() {
    try {
      var raw = localStorage.getItem(CART_KEY);
      var data = raw ? JSON.parse(raw) : [];
      return Array.isArray(data) ? data.filter(function (i) { return i && findProduct(i.id); }) : [];
    } catch (err) {
      return [];
    }
  }

  function writeCart(cart) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (err) { /* storage off */ }
  }

  var cart = readCart();
  var initials = null;

  function cartCount() {
    return cart.reduce(function (sum, i) { return sum + i.qty; }, 0);
  }

  function cartTotal() {
    return cart.reduce(function (sum, i) { return sum + i.qty * (findProduct(i.id) || {}).price; }, 0);
  }

  function addToCart(id, qty) {
    var product = findProduct(id);
    if (!product) return;
    var step = qty || 1;
    var existing = cart.find(function (i) { return i.id === id; });
    if (existing) existing.qty = Math.min(existing.qty + step, 99);
    else cart.push({ id: id, qty: step });
    writeCart(cart);
    renderCart();
    showToast(product.name + " added to your cart.");
  }

  function setQty(id, qty) {
    var item = cart.find(function (i) { return i.id === id; });
    if (!item) return;
    item.qty = qty;
    if (item.qty <= 0) cart = cart.filter(function (i) { return i.id !== id; });
    writeCart(cart);
    renderCart();
  }

  function removeFromCart(id) {
    cart = cart.filter(function (i) { return i.id !== id; });
    writeCart(cart);
    renderCart();
  }

  /* ---------------- Toast ---------------- */

  var toastTimer;

  function showToast(message, isWarn) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.innerHTML = icon(isWarn ? "info" : "check") + "<span></span>";
    el.querySelector("span:last-child").textContent = message;
    el.classList.toggle("toast--warn", !!isWarn);
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("is-visible"); }, 4200);
  }

  /* ---------------- Nav / footer ---------------- */

  var NAV_LINKS = [
    { key: "home", label: "Home", href: "index.html" },
    { key: "concept", label: "Plasma", href: "concept.html" },
    { key: "altar", label: "Altar", href: "altar.html" },
    { key: "ranks", label: "Ranks", href: "ranks.html" },
    { key: "rules", label: "Rules", href: "rules.html" },
    { key: "news", label: "News", href: "news.html" },
    { key: "vote", label: "Vote", href: "vote.html" }
  ];

  function themeSwitch() {
    var theme = currentTheme();
    return '<div class="theme-switch">' +
      '<button class="theme-btn" type="button" id="theme-toggle" aria-haspopup="true" aria-expanded="false" aria-label="Change the site colours">' +
        '<span class="theme-dots" aria-hidden="true"><i></i><i></i></span>' +
        '<span class="label">Theme</span>' +
      "</button>" +
      '<div class="theme-menu" id="theme-menu" role="menu" aria-label="Theme colours">' +
        '<button type="button" role="menuitemradio" data-theme-set="blue" aria-checked="' + (theme === "blue") + '"><span class="swatch swatch--blue" aria-hidden="true"></span>Blue gradient</button>' +
        '<button type="button" role="menuitemradio" data-theme-set="purple" aria-checked="' + (theme === "purple") + '"><span class="swatch swatch--purple" aria-hidden="true"></span>Purple gradient</button>' +
      "</div>" +
    "</div>";
  }

  /* ---------------- Account (saved on this device) ---------------- */

  var USER_KEY = "valoria-user-v1";

  function readUser() {
    try {
      var raw = localStorage.getItem(USER_KEY);
      var data = raw ? JSON.parse(raw) : null;
      if (!data || !data.name) return null;
      return data;
    } catch (err) {
      return null;
    }
  }

  function signIn(name) {
    var clean = String(name || "").trim();
    if (!/^[A-Za-z0-9_]{3,16}$/.test(clean)) return null;
    var user = { name: clean, since: new Date().toISOString() };
    try { localStorage.setItem(USER_KEY, JSON.stringify(user)); } catch (err) { /* storage off */ }
    return user;
  }

  function signOut() {
    try { localStorage.removeItem(USER_KEY); } catch (err) { /* storage off */ }
  }

  function renderNav() {
    var mount = document.getElementById("site-nav");
    if (!mount) return;
    var page = document.body.getAttribute("data-page") || "home";
    var links = NAV_LINKS.map(function (l) {
      return '<a class="nav-link' + (l.key === page ? " is-active" : "") + '" href="' + l.href + '">' + l.label + "</a>";
    }).join("");

    mount.innerHTML =
      '<header class="nav">' +
        '<div class="container nav-inner">' +
          '<a class="brand" href="index.html" aria-label="Ryzen SMP home">' +
            '<span class="brand-mark">R</span>' +
            '<span class="brand-text"><span class="brand-name">RYZEN</span><span class="brand-sub">Survival SMP</span></span>' +
          "</a>" +
          '<nav class="nav-links" id="nav-links" aria-label="Main">' + links + "</nav>" +
          '<div class="nav-actions">' +
            themeSwitch() +
            accountLink() +
            '<button class="cart-btn" type="button" data-cart-open aria-label="Open cart">' +
              ICONS.cart +
              '<span class="label">Cart</span>' +
              '<span class="cart-count" id="cart-count" data-empty="true">0</span>' +
            "</button>" +
            '<button class="nav-toggle" type="button" id="nav-toggle" aria-label="Open menu" aria-expanded="false" aria-controls="nav-links"><span></span></button>' +
          "</div>" +
        "</div>" +
      "</header>";
  }

  function accountLink() {
    var user = readUser();
    var label = user ? user.name : "Login";
    return '<a class="btn btn-ghost btn-sm nav-account' + (user ? " is-signed" : "") + '" href="login.html">' +
      (user ? '<span class="dot"></span>' : "") + label + "</a>";
  }

  function refreshAccount() {
    var link = document.querySelector(".nav-account");
    if (!link) return;
    var temp = document.createElement("div");
    temp.innerHTML = accountLink();
    link.replaceWith(temp.firstChild);
  }

  function renderFooter() {
    var mount = document.getElementById("site-footer");
    if (!mount) return;
    mount.innerHTML =
      '<footer class="footer">' +
        '<div class="container">' +
          '<div class="footer-grid">' +
            "<div>" +
              '<a class="brand" href="index.html">' +
                '<span class="brand-mark">R</span>' +
                '<span class="brand-text"><span class="brand-name">RYZEN</span><span class="brand-sub">Survival SMP</span></span>' +
              "</a>" +
              '<p style="margin-top:16px">Ryzen SMP is a survival server with two concepts: Plasma SMP powers and Altar SMP custom gear. Fair play for every player.</p>' +
              '<a class="btn btn-discord btn-sm" style="margin-top:6px" href="' + CFG.discord + '" target="_blank" rel="noopener">' +
                ICONS.discord + " Join our Discord</a>" +
            "</div>" +
            '<div><h4>Store</h4><ul>' +
              '<li><a href="ranks.html">Ranks</a></li>' +
              '<li><a href="ranks.html#items-section">Extra items</a></li>' +
              '<li><a href="#" data-cart-open>Your cart</a></li>' +
              '<li><a href="login.html">Account login</a></li>' +
            "</ul></div>" +
            '<div><h4>Server</h4><ul>' +
              '<li><a href="concept.html">Plasma concept</a></li>' +
              '<li><a href="altar.html">Altar concept</a></li>' +
              '<li><a href="rules.html">Rules and FAQ</a></li>' +
              '<li><a href="news.html">Season 1 news</a></li>' +
              '<li><a href="leaderboard.html">Leaderboard</a></li>' +
              '<li><a href="vote.html">Vote for us</a></li>' +
            "</ul></div>" +
            '<div><h4>Community</h4><ul>' +
              '<li><a href="' + CFG.discord + '" target="_blank" rel="noopener">Discord</a></li>' +
              '<li><button class="footer-ip" type="button" data-ip-copy title="Copy the server IP">IP: ' + (CFG.ip || "sg.valoriasmp.fun") + "</button></li>" +
              '<li><a href="suggestions.html">Suggestions</a></li>' +
              '<li><a href="' + CFG.discord + '" target="_blank" rel="noopener">Contact staff</a></li>' +
            "</ul></div>" +
          "</div>" +
          '<div class="footer-bottom">' +
            "<span>© " + new Date().getFullYear() + " " + (CFG.name || "Ryzen SMP") + ". Not affiliated with Mojang or Microsoft.</span>" +
            '<span class="legal"><a href="rules.html">Rules</a><a href="legal.html#privacy">Privacy</a><a href="legal.html#terms">Terms</a><a href="' + CFG.discord + '" target="_blank" rel="noopener">Contact</a><a href="admin.html">Admin</a></span>' +
          "</div>" +
        "</div>" +
      "</footer>";
  }

  /* ---------------- Cart drawer ---------------- */

  function renderCartDrawer() {
    var mount = document.getElementById("cart-root");
    if (!mount || document.getElementById("cart-panel")) return;
    mount.innerHTML =
      '<div class="cart-backdrop" id="cart-backdrop" data-cart-close></div>' +
      '<aside class="cart-panel" id="cart-panel" role="dialog" aria-modal="true" aria-labelledby="cart-title" aria-hidden="true">' +
        '<div class="cart-head">' +
          "<div>" +
            '<p class="eyebrow">Order</p>' +
            '<h2 id="cart-title">Your cart</h2>' +
          "</div>" +
          '<button class="icon-btn" type="button" data-cart-close aria-label="Close cart">' + ICONS.x + "</button>" +
        "</div>" +
        '<div class="cart-body" id="cart-items"></div>' +
        '<div class="cart-foot" id="cart-foot"></div>' +
      "</aside>";
  }

  function renderCart() {
    renderCartDrawer();
    var badge = document.getElementById("cart-count");
    var count = cartCount();
    if (badge) {
      badge.textContent = count;
      badge.setAttribute("data-empty", count === 0 ? "true" : "false");
    }

    var body = document.getElementById("cart-items");
    var foot = document.getElementById("cart-foot");
    if (!body || !foot) return;

    if (!cart.length) {
      body.innerHTML =
        '<div class="cart-empty">' + ICONS.cart +
          "<h3>Your cart is empty</h3>" +
          "<p>Add a rank to start your order.</p>" +
          '<a class="btn btn-ghost btn-sm" href="ranks.html">Browse ranks</a>' +
        "</div>";
      foot.innerHTML = "";
      return;
    }

    body.innerHTML = cart.map(function (item) {
      var p = findProduct(item.id);
      return (
        '<div class="cart-item">' +
          '<div class="cart-item-icon">' + (ICONS[p.icon] || ICONS.star) + "</div>" +
          '<div><div class="cart-item-name">' + p.name + "</div>" +
            '<div class="cart-item-meta">' + (isItem(p) ? "Item" : "Rank") + " · " + money(p.price) + " · OneTime Purchase</div></div>" +
          '<div class="cart-item-ctrl">' +
            '<div class="qty">' +
              '<button type="button" data-dec="' + p.id + '" aria-label="Decrease quantity">−</button>' +
              "<span>" + item.qty + "</span>" +
              '<button type="button" data-inc="' + p.id + '" aria-label="Increase quantity">+</button>' +
            "</div>" +
            '<div class="cart-item-price">' + money(p.price * item.qty) + "</div>" +
          "</div>" +
        "</div>" +
        '<div class="cart-remove-row"><button type="button" class="cart-remove" data-remove="' + p.id + '">Remove</button></div>'
      );
    }).join("");

    var account = readUser();
    var nameVal = (initials || (account ? account.name : "")).replace(/"/g, "&quot;");
    foot.innerHTML =
      '<div class="cart-total"><span>Total</span><strong>' + money(cartTotal()) + "</strong></div>" +
      '<p class="hint">Checkout is handled on Discord. We copy your order and open our server so staff can deliver your rank.</p>' +
      '<div class="field"><label for="mc-name">Minecraft username</label>' +
        '<input class="input" id="mc-name" type="text" maxlength="32" placeholder="Your in-game name" value="' + nameVal + '" autocomplete="username"></div>' +
      '<button class="btn btn-primary btn-block" type="button" id="checkout-btn">' + ICONS.discord + " Checkout on Discord</button>";

    var input = document.getElementById("mc-name");
    if (input) input.addEventListener("input", function () { initials = input.value; });

    var checkout = document.getElementById("checkout-btn");
    if (checkout) checkout.addEventListener("click", doCheckout);
  }

  function openCart() {
    renderCart();
    var panel = document.getElementById("cart-panel");
    var backdrop = document.getElementById("cart-backdrop");
    if (!panel) return;
    panel.classList.add("is-open");
    panel.setAttribute("aria-hidden", "false");
    backdrop.classList.add("is-open");
    document.body.classList.add("no-scroll");
    var closeBtn = panel.querySelector("[data-cart-close]");
    if (closeBtn) closeBtn.focus();
  }

  function closeCart() {
    var panel = document.getElementById("cart-panel");
    var backdrop = document.getElementById("cart-backdrop");
    if (!panel) return;
    panel.classList.remove("is-open");
    panel.setAttribute("aria-hidden", "true");
    backdrop.classList.remove("is-open");
    document.body.classList.remove("no-scroll");
  }

  function doCheckout() {
    if (!cart.length) return;
    var input = document.getElementById("mc-name");
    var mcName = input ? input.value.trim() : "";
    if (!mcName) {
      showToast("Enter your Minecraft username first.", true);
      if (input) input.focus();
      return;
    }

    var lines = cart.map(function (item) {
      var p = findProduct(item.id);
      return "• " + item.qty + "x " + p.name + " — " + money(p.price * item.qty);
    });

    var order =
      "RYZEN SMP — NEW STORE ORDER\n" +
      "Minecraft username: " + mcName + "\n\n" +
      lines.join("\n") + "\n\n" +
      "Total: " + money(cartTotal()) + "\n" +
      "Payment: to be confirmed by staff\n" +
      "Sent from the Ryzen store site.";

    writePendingOrder(order);
    copyText(order).then(function () {
      showToast("Order copied. Paste it in a Discord ticket.");
    }).catch(function () {
      showToast("Your order is ready. Paste it in a Discord ticket.", true);
    });

    window.open(CFG.discord, "_blank", "noopener");
    cart = [];
    writeCart(cart);
    renderCart();
    closeCart();
  }

  function writePendingOrder(text) {
    try { localStorage.setItem("valoria-last-order", text); } catch (err) { /* ignore */ }
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var box = document.createElement("textarea");
        box.value = text;
        box.setAttribute("readonly", "");
        box.style.position = "fixed";
        box.style.opacity = "0";
        document.body.appendChild(box);
        box.select();
        var ok = typeof document.execCommand === "function" ? document.execCommand("copy") : false;
        document.body.removeChild(box);
        ok ? resolve() : reject();
      } catch (err) {
        reject(err);
      }
    });
  }

  /* ---------------- Product rendering ---------------- */

  function cardHTML(p) {
    var price = '<div class="price">' + money(p.price) +
      '<small>OneTime Purchase</small></div>';
    var art = p.img
      ? '<img class="product-img" src="' + attr(p.img) + '" alt="' + attr(p.name) + '" loading="lazy">'
      : '<div class="product-icon">' + (ICONS[p.icon] || ICONS.star) + "</div>";
    return (
      '<article class="product reveal' + (p.featured ? " product--featured" : "") + '">' +
        '<div class="product-top' + (p.img ? " product-top--img" : "") + '">' +
          (p.flag ? '<span class="product-flag">' + p.flag + "</span>" : "") +
          art +
          "<h3>" + p.name + "</h3>" +
          '<p class="tagline">' + p.tagline + "</p>" +
        "</div>" +
        '<div class="product-body">' +
          '<ul class="perks">' + p.perks.map(function (perk) { return "<li>" + perk + "</li>"; }).join("") + "</ul>" +
          '<div class="product-foot">' + price +
            '<button class="btn btn-primary btn-sm" type="button" data-add="' + p.id + '">Add to cart</button>' +
          "</div>" +
        "</div>" +
      "</article>"
    );
  }

  function renderProducts(targetId, only) {
    var target = document.getElementById(targetId);
    if (!target) return;
    var list = CFG.ranks || [];
    if (only && only.length) {
      list = list.filter(function (r) { return only.indexOf(r.id) > -1; });
    }
    target.innerHTML = list.map(cardHTML).join("");
  }

  function renderItems() {
    var target = document.getElementById("items-grid");
    if (!target) return;
    var list = CFG.items || [];
    target.innerHTML = list.map(cardHTML).join("");
    var section = document.getElementById("items-section");
    if (section) section.style.display = list.length ? "" : "none";
  }

  /* ---------------- Page helpers ---------------- */

  function applyText() {
    var text = CFG.text || {};
    var nodes = document.querySelectorAll("[data-text]");
    for (var i = 0; i < nodes.length; i++) {
      var key = nodes[i].getAttribute("data-text");
      if (text[key]) nodes[i].textContent = text[key];
    }

    var wraps = document.querySelectorAll("[data-img-wrap]");
    for (var w = 0; w < wraps.length; w++) wraps[w].hidden = true;

    var imgs = document.querySelectorAll("[data-img]");
    for (var m = 0; m < imgs.length; m++) {
      var imgKey = imgs[m].getAttribute("data-img");
      var src = text[imgKey];
      if (!src) continue;
      imgs[m].setAttribute("src", src);
      var wrap = imgs[m].closest("[data-img-wrap]");
      if (wrap) wrap.hidden = false;
    }

    var mins = document.querySelectorAll("[data-rank-min]");
    if (!mins.length) return;
    var prices = (CFG.ranks || []).map(function (r) { return Number(r.price) || 0; });
    var low = prices.length ? Math.min.apply(null, prices) : 0;
    for (var j = 0; j < mins.length; j++) {
      mins[j].textContent = "Ranks from " + money(low) + ", one time only";
    }
  }

  function initIp() {
    var ip = (CFG.ip || "").trim();
    var displays = document.querySelectorAll("[data-ip]");
    for (var i = 0; i < displays.length; i++) {
      var el = displays[i];
      if (el.hasAttribute("data-ip-copy")) continue;
      el.innerHTML = ip
        ? '<span class="dot" style="color:#34d399"></span> ' + ip
        : '<span class="dot"></span> Coming Soon';
    }
    var copies = document.querySelectorAll("[data-ip-copy]");
    for (var j = 0; j < copies.length; j++) {
      copies[j].addEventListener("click", function () {
        if (!ip) {
          showToast("The server IP is not public yet. Join Discord for the announcement.", true);
          return;
        }
        copyText(ip).then(function () { showToast("Server IP copied: " + ip); }).catch(function () {
          showToast("Copy failed. Select the address and copy it by hand.", true);
        });
      });
    }
  }

  function initReveal() {
    var items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      for (var i = 0; i < items.length; i++) items[i].classList.add("is-in");
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -40px 0px", threshold: 0.06 });
    for (var k = 0; k < items.length; k++) io.observe(items[k]);
  }

  function initNavToggle() {
    var toggle = document.getElementById("nav-toggle");
    var links = document.getElementById("nav-links");
    if (!toggle || !links) return;
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    function closeMenu() {
      links.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
    }

    links.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeMenu();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });

    document.addEventListener("click", function (e) {
      if (!links.classList.contains("is-open")) return;
      if (e.target.closest(".nav")) return;
      closeMenu();
    });
  }

  /* ---------------- Page chrome ---------------- */

  function initChrome() {
    var progress = document.createElement("div");
    progress.className = "scroll-progress";
    progress.setAttribute("aria-hidden", "true");
    document.body.appendChild(progress);

    var top = document.createElement("button");
    top.type = "button";
    top.className = "to-top";
    top.setAttribute("aria-label", "Back to top");
    top.innerHTML = ICONS.arrow;
    top.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    document.body.appendChild(top);

    var nav = null;

    function onScroll() {
      if (!nav) nav = document.querySelector(".nav");
      var doc = document.documentElement;
      var y = window.pageYOffset || doc.scrollTop || 0;
      var room = doc.scrollHeight - window.innerHeight;
      progress.style.width = (room > 0 ? Math.min(y / room, 1) * 100 : 0) + "%";
      if (nav) nav.classList.toggle("is-scrolled", y > 8);
      top.classList.toggle("is-on", y > 620);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();
  }

  /* Numbers in the hero count up once they come into view. */
  function initCounters() {
    var nodes = document.querySelectorAll("[data-count]");
    if (!nodes.length) return;
    var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm || !("IntersectionObserver" in window) || typeof requestAnimationFrame !== "function") return;

    function run(node) {
      var target = Number(node.getAttribute("data-count")) || 0;
      var started = null;
      function tick(now) {
        if (started === null) started = now;
        var part = Math.min((now - started) / 850, 1);
        node.textContent = String(Math.round(target * (1 - Math.pow(1 - part, 3))));
        if (part < 1) requestAnimationFrame(tick);
      }
      node.textContent = "0";
      requestAnimationFrame(tick);
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        run(entry.target);
      });
    }, { threshold: 0.5 });

    for (var i = 0; i < nodes.length; i++) io.observe(nodes[i]);
  }

  /* ---------------- Events ---------------- */

  document.addEventListener("click", function (e) {
    var open = e.target.closest("[data-cart-open]");
    if (open) {
      e.preventDefault();
      openCart();
      return;
    }
    if (e.target.closest("[data-cart-close]")) {
      closeCart();
      return;
    }
    var add = e.target.closest("[data-add]");
    if (add) {
      addToCart(add.getAttribute("data-add"));
      return;
    }
    var inc = e.target.closest("[data-inc]");
    if (inc) {
      var item = cart.find(function (i) { return i.id === inc.getAttribute("data-inc"); });
      if (item) setQty(item.id, item.qty + 1);
      return;
    }
    var dec = e.target.closest("[data-dec]");
    if (dec) {
      var found = cart.find(function (i) { return i.id === dec.getAttribute("data-dec"); });
      if (found) setQty(found.id, found.qty - 1);
      return;
    }
    var remove = e.target.closest("[data-remove]");
    if (remove) {
      removeFromCart(remove.getAttribute("data-remove"));
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeCart();
  });

  /* ---------------- Boot ---------------- */

  function boot() {
    // Every page gets the polish styles, even pages without the extra CSS link.
    if (!document.querySelector('link[href="assets/css/polish.css"]')) {
      var polish = document.createElement("link");
      polish.rel = "stylesheet";
      polish.href = "assets/css/polish.css";
      document.head.appendChild(polish);
    }

    document.body.insertAdjacentHTML("beforeend",
      '<div id="cart-root"></div>' +
      '<div class="toast" id="toast" role="status" aria-live="polite"></div>');

    renderNav();
    renderFooter();
    initTheme();
    renderCartDrawer();
    renderCart();
    renderProducts("ranks-grid");
    renderProducts("home-ranks", ["rank-vip-plus", "rank-mvp-plus", "rank-ryzen-plus"]);
    renderItems();
    initIp();
    applyText();
    initNavToggle();
    initChrome();
    initCounters();
    initReveal();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  window.Valoria = {
    addToCart: addToCart,
    openCart: openCart,
    closeCart: closeCart,
    showToast: showToast,
    copyText: copyText,
    money: money,
    icons: ICONS,
    getUser: readUser,
    refreshNav: refreshAccount,
    signIn: signIn,
    signOut: signOut,
    setTheme: applyTheme,
    getTheme: currentTheme,
    cartSummary: function () { return { count: cartCount(), total: cartTotal() }; }
  };
})();
