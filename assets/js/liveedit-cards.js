/* ==========================================================================
   Ryzen SMP — click-to-edit: ranks and items
   Click a rank or an item card to change its fields, its picture, or to
   remove it. The buttons in the edit bar add a new one.
   ========================================================================== */

(function () {
  "use strict";

  var E = window.ValoriaEdit;
  if (!E) return;

  var ICONS = ["shield", "sword", "castle", "crown", "gem", "star", "key"];

  function $(id) { return document.getElementById(id); }

  function lists() {
    var cfg = E.state.cfg;
    if (!cfg) { cfg = { ranks: [], items: [] }; E.state.cfg = cfg; }
    if (!Array.isArray(cfg.ranks)) cfg.ranks = [];
    if (!Array.isArray(cfg.items)) cfg.items = [];
    return cfg;
  }

  function productById(id) {
    var cfg = lists();
    var all = cfg.ranks.concat(cfg.items);
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }

  function kindOf(product) {
    if (product && product.kind) return product.kind;
    var cfg = lists();
    for (var i = 0; i < cfg.items.length; i++) if (cfg.items[i].id === product.id) return "item";
    return "rank";
  }

  function cardHTML(p) {
    var icons = (window.Valoria && window.Valoria.icons) || {};
    var money = window.Valoria ? window.Valoria.money : function (v) { return String(v); };
    var art = p.img
      ? '<img class="product-img" src="' + E.esc(p.img) + '" alt="' + E.esc(p.name) + '" loading="lazy">'
      : '<div class="product-icon">' + (icons[p.icon] || icons.star || "") + "</div>";
    var perks = (p.perks || []).map(function (perk) { return "<li>" + E.esc(perk) + "</li>"; }).join("");
    return '<article class="product reveal is-in' + (p.featured ? " product--featured" : "") + '" data-product="' + E.esc(p.id) + '">' +
        '<div class="product-top' + (p.img ? " product-top--img" : "") + '">' +
          (p.flag ? '<span class="product-flag">' + E.esc(p.flag) + "</span>" : "") +
          art +
          "<h3>" + E.esc(p.name) + "</h3>" +
          '<p class="tagline">' + E.esc(p.tagline) + "</p>" +
        "</div>" +
        '<div class="product-body">' +
          '<ul class="perks">' + perks + "</ul>" +
          '<div class="product-foot">' +
            '<div class="price">' + money(p.price) + "<small>OneTime Purchase</small></div>" +
            '<button class="btn btn-primary btn-sm" type="button" data-add="' + E.esc(p.id) + '">Add to cart</button>' +
          "</div>" +
        "</div>" +
      "</article>";
  }

  function gridFor(kind) {
    return kind === "item" ? $("items-grid") : $("ranks-grid");
  }

  function refreshCard(product) {
    var kind = kindOf(product);
    var grid = gridFor(kind);
    if (!grid) return;
    var node = grid.querySelector('[data-product="' + product.id + '"], [data-add="' + product.id + '"]');
    var card = node ? node.closest(".product") : null;
    var html = cardHTML(product);
    if (card) card.outerHTML = html;
    else grid.insertAdjacentHTML("beforeend", html);
    var section = $("items-section");
    if (section && kind === "item") section.style.display = "";
  }

  function nextId(kind, name) {
    var cfg = lists();
    var base = (kind === "item" ? "item-" : "rank-") +
      (String(name || "new").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "new");
    var all = cfg.ranks.concat(cfg.items).map(function (p) { return p.id; });
    var id = base;
    var n = 2;
    while (all.indexOf(id) >= 0) { id = base + "-" + n; n += 1; }
    return id;
  }

  function addProduct(kind) {
    var grid = gridFor(kind);
    if (!grid) {
      E.say("Open the Ranks page to add " + (kind === "item" ? "items" : "ranks") + ".", "bad");
      return;
    }
    var cfg = lists();
    var product = {
      id: "",
      kind: kind,
      name: kind === "item" ? "New item" : "New rank",
      price: 0,
      tagline: "",
      icon: "star",
      img: "",
      flag: "",
      featured: false,
      perks: []
    };
    product.id = nextId(kind, product.name);
    (kind === "item" ? cfg.items : cfg.ranks).push(product);
    E.state.products[product.id] = product;
    E.state.fresh[product.id] = true;
    refreshCard(product);
    E.mark();
    openDrawer(product);
  }

  function removeProduct(product) {
    var cfg = lists();
    cfg.ranks = cfg.ranks.filter(function (p) { return p.id !== product.id; });
    cfg.items = cfg.items.filter(function (p) { return p.id !== product.id; });
    E.state.removes.push(product.id);
    delete E.state.products[product.id];
    delete E.state.fresh[product.id];

    var node = document.querySelector('[data-add="' + product.id + '"], [data-product="' + product.id + '"]');
    if (node) {
      var box = node.closest(".product");
      if (box) box.remove();
    }
    var section = $("items-section");
    if (section && cfg.items.length === 0) section.style.display = "none";
    closeDrawer();
    E.mark();
    E.say("Removed. Press Save to publish it.", "ok");
  }

  function fieldOptions(product) {
    return ICONS.map(function (name) {
      return '<option value="' + name + '"' + (product.icon === name ? " selected" : "") + ">" +
        name.charAt(0).toUpperCase() + name.slice(1) + "</option>";
    }).join("");
  }

  function drawerHTML(product, kind) {
    return '<div class="le-drawer-backdrop" data-le-close></div>' +
      '<aside class="le-drawer" role="dialog" aria-modal="true" aria-label="Edit ' + kind + '">' +
        '<div class="le-drawer-head">' +
          '<div><p class="le-eyebrow">' + (kind === "item" ? "Extra item" : "Rank") + "</p>" +
          "<h3>" + E.esc(product.name || "New " + kind) + "</h3></div>" +
          '<button type="button" class="le-x" data-le-close aria-label="Close">×</button>' +
        "</div>" +
        '<div class="le-drawer-body">' +
          '<label class="le-field"><span>Name</span><input class="le-input" data-p="name" value="' + E.esc(product.name) + '"></label>' +
          '<div class="le-two">' +
            '<label class="le-field"><span>Price</span><input class="le-input" data-p="price" type="number" min="0" step="1" value="' + E.esc(product.price) + '"></label>' +
            '<label class="le-field"><span>Tag (optional)</span><input class="le-input" data-p="flag" value="' + E.esc(product.flag) + '"></label>' +
          "</div>" +
          '<label class="le-field"><span>Short line</span><input class="le-input" data-p="tagline" value="' + E.esc(product.tagline) + '"></label>' +
          '<div class="le-two">' +
            '<label class="le-field"><span>Icon</span><select class="le-input" data-p="icon">' + fieldOptions(product) + "</select></label>" +
            '<label class="le-field"><span>Highlight</span><label class="le-check"><input type="checkbox" data-p="featured"' + (product.featured ? " checked" : "") + "> Show this one in colour</label></label>" +
          "</div>" +
          '<label class="le-field"><span>Perks (one per line)</span><textarea class="le-input" rows="5" data-p="perks">' + E.esc((product.perks || []).join("\n")) + "</textarea></label>" +
          '<div class="le-field"><span>Picture (replaces the icon)</span>' +
            '<div class="le-thumb-row">' +
              '<span class="le-thumb' + (product.img ? " has-img" : "") + '" data-le-thumb>' +
                (product.img ? '<img src="' + E.esc(product.img) + '" alt="">' : "<span>No picture</span>") +
              "</span>" +
              '<label class="le-btn le-upload">Upload picture<input type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml" data-le-upload hidden></label>' +
              '<button type="button" class="le-btn le-quiet" data-le-clear>Clear</button>' +
            "</div>" +
          "</div>" +
        "</div>" +
        '<div class="le-drawer-foot">' +
          '<button type="button" class="le-btn le-primary" data-le-close>Done</button>' +
          '<button type="button" class="le-btn le-danger" data-le-remove>Remove ' + kind + "</button>" +
        "</div>" +
      "</aside>";
  }

  function openDrawer(product) {
    closeDrawer();
    var kind = kindOf(product);
    var box = document.createElement("div");
    box.id = "le-drawer-wrap";
    box.innerHTML = drawerHTML(product, kind);
    document.body.appendChild(box);

    var drawer = box.querySelector(".le-drawer");

    drawer.addEventListener("input", function (e) {
      var field = e.target.getAttribute && e.target.getAttribute("data-p");
      if (!field) return;
      if (field === "price") product.price = e.target.value === "" ? "" : Number(e.target.value);
      else if (field === "featured") product.featured = e.target.checked;
      else if (field === "perks") product.perks = e.target.value.split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
      else product[field] = e.target.value;

      if (field === "name") {
        var title = drawer.querySelector(".le-drawer-head h3");
        if (title) title.textContent = product.name || "New " + kind;
      }
      E.state.products[product.id] = product;
      E.mark();
      refreshCard(product);
      E.say("Unsaved change.");
    });

    box.addEventListener("click", function (e) {
      if (e.target.closest("[data-le-close]")) { closeDrawer(); return; }
      if (e.target.closest("[data-le-remove]")) { removeProduct(product); return; }
      if (e.target.closest("[data-le-clear]")) {
        product.img = "";
        var thumb = drawer.querySelector("[data-le-thumb]");
        if (thumb) { thumb.innerHTML = "<span>No picture</span>"; thumb.classList.remove("has-img"); }
        E.state.products[product.id] = product;
        E.mark();
        refreshCard(product);
      }
    });

    drawer.addEventListener("change", function (e) {
      var input = e.target.closest("[data-le-upload]");
      if (!input || !input.files || !input.files[0]) return;
      E.say("Uploading the picture…");
      E.uploadImage(input.files[0]).then(function (path) {
        product.img = path;
        E.state.products[product.id] = product;
        var thumb = drawer.querySelector("[data-le-thumb]");
        if (thumb) { thumb.innerHTML = '<img src="' + E.esc(path) + '" alt="">'; thumb.classList.add("has-img"); }
        E.mark();
        refreshCard(product);
        E.say("Picture uploaded. Press Save to publish it.", "ok");
      }).catch(function (err) {
        E.say(err.message || "The upload did not work.", "bad");
      }).then(function () {
        input.value = "";
      });
    });
  }

  function closeDrawer() {
    var box = $("le-drawer-wrap");
    if (box) box.remove();
  }

  window.ValoriaCards = {
    open: function (id) {
      var product = productById(id);
      if (product) openDrawer(product);
    },
    add: addProduct,
    close: closeDrawer
  };
})();
