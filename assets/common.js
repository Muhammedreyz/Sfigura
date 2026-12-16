(function () {
  "use strict";
  var LANGS = ["tr", "en", "ru", "kk"];
  var WA_NUMBER = "905825510262";
  var state = { lang: "tr", data: null, onChange: null };

  function detect() {
    var q = new URLSearchParams(location.search).get("lang");
    if (LANGS.indexOf(q) !== -1) {
      try { localStorage.setItem("sf_lang", q); } catch (e) {}
      return q;
    }
    try {
      var saved = localStorage.getItem("sf_lang");
      if (LANGS.indexOf(saved) !== -1) return saved;
    } catch (e) {}
    var nav = (navigator.language || "en").slice(0, 2).toLowerCase();
    return LANGS.indexOf(nav) !== -1 ? nav : "en";
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function t(key) { return (window.SF_T[state.lang] || {})[key] || ""; }
  function text(product, key) {
    var i = product.i18n || {};
    var v = (i[state.lang] || {})[key];
    if (v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length)) v = (i.tr || {})[key];
    return v;
  }
  function waLink(product) {
    var msg = product ? t("wa_prefill").replace("{name}", text(product, "name")) : t("wa_generic");
    return "https://wa.me/" + ((state.data && state.data.whatsapp) || WA_NUMBER) + "?text=" + encodeURIComponent(msg);
  }
  function applyStatic() {
    document.documentElement.lang = state.lang;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    document.querySelectorAll("[data-lang]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === state.lang));
    });
    document.querySelectorAll("[data-wa='generic']").forEach(function (a) { a.href = waLink(null); });
    var phone = document.getElementById("phone");
    if (phone && state.data) phone.textContent = state.data.phone_display || "";
  }
  function setLang(l) {
    if (LANGS.indexOf(l) === -1) return;
    state.lang = l;
    try { localStorage.setItem("sf_lang", l); } catch (e) {}
    var url = new URL(location.href);
    url.searchParams.set("lang", l);
    history.replaceState(null, "", url);
    applyStatic();
    if (state.onChange) state.onChange();
  }
  function init(opts) {
    state.onChange = opts && opts.onChange;
    state.lang = detect();
    document.querySelectorAll("[data-lang]").forEach(function (b) {
      b.addEventListener("click", function () { setLang(b.getAttribute("data-lang")); });
    });
    applyStatic();
    return fetch("data/products.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (json) {
        state.data = json;
        applyStatic();
        if (state.onChange) state.onChange();
        return json;
      });
  }
  function activeProducts() {
    if (!state.data || !state.data.products) return [];
    return state.data.products
      .filter(function (p) { return p.active !== false; })
      .sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
  }
  window.SF = {
    t: t, text: text, esc: esc, waLink: waLink, init: init,
    activeProducts: activeProducts, state: state
  };
})();
