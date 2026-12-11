/* ==========================================================================
   Ryzen SMP — page words and default colours
   The page editor (any page opened with ?edit=1) writes this file.
   Each text on a page gets a key from the page name, the first words and a
   number. The key is kept on the text node, so later runs reuse it.
   Links get a key from their address. Pictures get a key from their file.
   The header and the footer share one set of keys, so a change there shows
   on every page.
   ========================================================================== */

(function () {
  "use strict";

  var cfg = window.VALORIA_WORDS || {};
  var SHARED = "shared";

  /* Text inside these parts is not edited as plain words. */
  var SKIP = "[data-text], [data-ip], [data-rank-min], .product, .le-bar, .le-modal," +
    " .le-drawer, .cart-panel, .cart-backdrop, .toast, script, style, noscript," +
    " input, textarea, select, option, canvas, iframe, [data-no-edit]";

  function pageName() {
    return (document.body && document.body.getAttribute("data-page")) || "home";
  }

  function fingerprint(value) {
    var clean = String(value || "").replace(/\s+/g, " ").trim();
    var hash = 5381;
    for (var i = 0; i < clean.length; i++) hash = ((hash * 33) ^ clean.charCodeAt(i)) >>> 0;
    return hash.toString(36) + "-" + clean.length;
  }

  function scopeFor(el) {
    if (el && el.closest && el.closest("#site-nav, #site-footer, .nav, .footer")) return SHARED;
    return pageName();
  }

  function scopeOf(key) {
    var at = String(key || "").indexOf("|");
    return at > 0 ? key.slice(0, at) : pageName();
  }

  function skipped(el) {
    return !el || !el.closest || !!el.closest(SKIP);
  }

  function keyedTextNodes() {
    var root = document.body;
    if (!root || !document.createTreeWalker) return [];

    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var out = [];
    var seen = {};
    var node;

    while ((node = walker.nextNode())) {
      var parent = node.parentNode;
      if (!parent || skipped(parent)) continue;
      if (!node.nodeValue || !node.nodeValue.trim()) continue;

      var key = node.__vlKey;
      if (!key) {
        var base = scopeFor(parent) + "|" + fingerprint(node.nodeValue);
        seen[base] = (seen[base] || 0) + 1;
        key = base + "|" + seen[base];
        node.__vlKey = key;
      }
      out.push({ node: node, key: key });
    }
    return out;
  }

  function keyedLinks() {
    var root = document.body;
    if (!root) return [];
    var list = root.querySelectorAll("a[href]");
    var out = [];
    var seen = {};

    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (skipped(el)) continue;

      var key = el.__vlLinkKey;
      if (!key) {
        var base = scopeFor(el) + "|@href|" + fingerprint(el.getAttribute("href") || "");
        seen[base] = (seen[base] || 0) + 1;
        key = base + "|" + seen[base];
        el.__vlLinkKey = key;
      }
      out.push({ el: el, key: key });
    }
    return out;
  }

  function imageKey(img) {
    if (!img) return "";
    if (img.__vlImgKey) return img.__vlImgKey;
    var src = String(img.getAttribute("src") || "").replace(/^\.\//, "");
    img.__vlImgKey = scopeFor(img) + "|@img|" + src;
    return img.__vlImgKey;
  }

  function editableImages() {
    var root = document.body;
    if (!root) return [];
    var list = root.querySelectorAll("img");
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var img = list[i];
      if (skipped(img)) continue;
      if (img.closest("[data-img-wrap]")) continue;
      out.push({ el: img, key: imageKey(img) });
    }
    return out;
  }

  function linkKeyFor(el) {
    if (!el) return "";
    if (el.__vlLinkKey) return el.__vlLinkKey;
    keyedLinks();
    return el.__vlLinkKey || "";
  }

  function applyWords() {
    var pages = cfg.pages || {};
    var over = {};

    function mapFor(scope) {
      if (!over[scope]) over[scope] = pages[scope] || {};
      return over[scope];
    }

    var nodes = keyedTextNodes();
    for (var i = 0; i < nodes.length; i++) {
      var value = mapFor(scopeOf(nodes[i].key))[nodes[i].key];
      if (typeof value === "string") nodes[i].node.nodeValue = value;
    }

    var links = keyedLinks();
    for (var l = 0; l < links.length; l++) {
      var href = mapFor(scopeOf(links[l].key))[links[l].key];
      if (typeof href === "string" && href) links[l].el.setAttribute("href", href);
    }

    var images = editableImages();
    for (var g = 0; g < images.length; g++) {
      var src = mapFor(scopeOf(images[g].key))[images[g].key];
      if (typeof src === "string" && src) {
        images[g].el.setAttribute("src", src);
        images[g].el.classList.remove("le-empty");
      }
    }
  }

  window.ValoriaWords = {
    pageName: pageName,
    fingerprint: fingerprint,
    keyedTextNodes: keyedTextNodes,
    keyedLinks: keyedLinks,
    editableImages: editableImages,
    imageKey: imageKey,
    linkKey: linkKeyFor,
    apply: applyWords
  };

  /* Apply the saved words, then tell the page editor that it can make the
     header and the footer editable too. Run again shortly after the first
     pass, because the header and the footer are drawn by site.js. */
  function applyAndNotify() {
    applyWords();
    document.dispatchEvent(new CustomEvent("valoria:rendered"));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      applyAndNotify();
      setTimeout(applyAndNotify, 450);
    });
  } else {
    applyAndNotify();
    setTimeout(applyAndNotify, 450);
  }
})();
