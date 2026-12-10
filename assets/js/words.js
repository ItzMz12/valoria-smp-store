/* ==========================================================================
   Ryzen SMP — page words and default colours
   The page editor (any page opened with ?edit=1) writes this file.
   Each text on a page gets a key from the page name, the first words and a
   number. The key is kept on the text node, so later runs reuse it.
   ========================================================================== */

(function () {
  "use strict";

  var cfg = window.VALORIA_WORDS || {};

  function pageName() {
    return (document.body && document.body.getAttribute("data-page")) || "home";
  }

  function fingerprint(value) {
    var clean = String(value || "").replace(/\s+/g, " ").trim();
    var hash = 5381;
    for (var i = 0; i < clean.length; i++) hash = ((hash * 33) ^ clean.charCodeAt(i)) >>> 0;
    return hash.toString(36) + "-" + clean.length;
  }

  function keyedTextNodes() {
    var root = document.querySelector("main");
    if (!root || !document.createTreeWalker) return [];

    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var out = [];
    var seen = {};
    var page = pageName();
    var node;

    while ((node = walker.nextNode())) {
      var parent = node.parentNode;
      if (!parent || !parent.closest) continue;
      if (parent.closest("[data-text], [data-ip], [data-rank-min], .product, .le-bar, .le-modal, .le-drawer, .le-text, script, style, noscript")) continue;
      if (!node.nodeValue || !node.nodeValue.trim()) continue;

      var key = node.__vlKey;
      if (!key) {
        var base = page + "|" + fingerprint(node.nodeValue);
        seen[base] = (seen[base] || 0) + 1;
        key = base + "|" + seen[base];
        node.__vlKey = key;
      }
      out.push({ node: node, key: key });
    }
    return out;
  }

  function applyWords() {
    var pages = cfg.pages || {};
    var over = pages[pageName()] || {};
    if (!Object.keys(over).length) return;
    var nodes = keyedTextNodes();
    for (var i = 0; i < nodes.length; i++) {
      var value = over[nodes[i].key];
      if (typeof value === "string") nodes[i].node.nodeValue = value;
    }
  }

  window.ValoriaWords = {
    pageName: pageName,
    keyedTextNodes: keyedTextNodes,
    fingerprint: fingerprint,
    apply: applyWords
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applyWords);
  } else {
    applyWords();
  }
})();
