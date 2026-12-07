(function () {
  "use strict";

  var LANGS = ["tr", "en", "ru", "kk"];

  var T = {
    tr: {
      nav_products: "Ürünler", nav_contact: "İletişim",
      hero_eyebrow: "Takviye edici gıda",
      hero_title: "Dengeli yaşam için özenle hazırlanmış formüller",
      hero_text: "S Figura Slim, bitkisel ve doğal içerikli takviye ürünlerini günlük rutininize kolayca eklemeniz için hazırlandı.",
      hero_cta: "Ürünleri incele", hero_wa: "WhatsApp ile bilgi al",
      products_title: "Ürünlerimiz", card_detail: "Detayları gör",
      contact_title: "Bize ulaşın",
      contact_text: "Ürünler hakkında sorularınız için WhatsApp üzerinden bize yazabilirsiniz.",
      contact_wa: "WhatsApp'tan yaz",
      footer_disclaimer: "Takviye edici gıdalar dengeli ve çeşitli beslenmenin ve sağlıklı yaşam tarzının yerine geçmez. Hastalığı teşhis, tedavi, iyileştirme veya önleme amacı taşımaz.",
      footer_rights: "Tüm hakları saklıdır.",
      wa_product: "WhatsApp ile bilgi al",
      wa_prefill: "Merhaba, {name} hakkında bilgi almak istiyorum.",
      wa_generic: "Merhaba, S Figura Slim hakkında bilgi almak istiyorum.",
      sec_usage: "Kullanım önerisi", sec_ingredients: "İçindekiler",
      sec_storage: "Saklama koşulları", sec_warnings: "Uyarılar",
      close: "Kapat", gallery: "Ürün görselleri"
    },
    en: {
      nav_products: "Products", nav_contact: "Contact",
      hero_eyebrow: "Food supplements",
      hero_title: "Carefully crafted formulas for a balanced life",
      hero_text: "S Figura Slim brings herbal and natural food supplements into your daily routine.",
      hero_cta: "View products", hero_wa: "Get info on WhatsApp",
      products_title: "Our products", card_detail: "View details",
      contact_title: "Contact us",
      contact_text: "Message us on WhatsApp with any questions about our products.",
      contact_wa: "Message us on WhatsApp",
      footer_disclaimer: "Food supplements are not a substitute for a varied, balanced diet and a healthy lifestyle. They are not intended to diagnose, treat, cure or prevent any disease.",
      footer_rights: "All rights reserved.",
      wa_product: "Get info on WhatsApp",
      wa_prefill: "Hello, I would like to get information about {name}.",
      wa_generic: "Hello, I would like to get information about S Figura Slim.",
      sec_usage: "How to use", sec_ingredients: "Ingredients",
      sec_storage: "Storage", sec_warnings: "Warnings",
      close: "Close", gallery: "Product images"
    },
    ru: {
      nav_products: "Продукты", nav_contact: "Контакты",
      hero_eyebrow: "Пищевые добавки",
      hero_title: "Продуманные формулы для сбалансированной жизни",
      hero_text: "S Figura Slim — растительные и натуральные пищевые добавки, которые легко включить в ежедневный рацион.",
      hero_cta: "Смотреть продукты", hero_wa: "Узнать в WhatsApp",
      products_title: "Наши продукты", card_detail: "Подробнее",
      contact_title: "Свяжитесь с нами",
      contact_text: "По любым вопросам о продуктах напишите нам в WhatsApp.",
      contact_wa: "Написать в WhatsApp",
      footer_disclaimer: "Пищевые добавки не заменяют разнообразный и сбалансированный рацион и здоровый образ жизни. Не предназначены для диагностики, лечения, излечения или профилактики заболеваний.",
      footer_rights: "Все права защищены.",
      wa_product: "Узнать в WhatsApp",
      wa_prefill: "Здравствуйте, хочу узнать подробнее о {name}.",
      wa_generic: "Здравствуйте, хочу узнать подробнее о S Figura Slim.",
      sec_usage: "Применение", sec_ingredients: "Состав",
      sec_storage: "Условия хранения", sec_warnings: "Предупреждения",
      close: "Закрыть", gallery: "Изображения продукта"
    },
    kk: {
      nav_products: "Өнімдер", nav_contact: "Байланыс",
      hero_eyebrow: "Тағамдық қоспалар",
      hero_title: "Теңгерімді өмірге арналған ойластырылған формулалар",
      hero_text: "S Figura Slim — өсімдік және табиғи құрамды тағамдық қоспалар, оларды күнделікті рационға оңай қосуға болады.",
      hero_cta: "Өнімдерді қарау", hero_wa: "WhatsApp арқылы сұрау",
      products_title: "Біздің өнімдер", card_detail: "Толығырақ",
      contact_title: "Бізбен байланысыңыз",
      contact_text: "Өнімдер туралы сұрақтарыңызды WhatsApp арқылы жазыңыз.",
      contact_wa: "WhatsApp-та жазу",
      footer_disclaimer: "Тағамдық қоспалар теңгерімді әртүрлі тамақтанудың және салауатты өмір салтының орнын баспайды. Аурудың диагностикасына, емделуіне, жазылуына немесе алдын алуға арналмаған.",
      footer_rights: "Барлық құқықтар қорғалған.",
      wa_product: "WhatsApp арқылы сұрау",
      wa_prefill: "Сәлеметсіз бе, {name} туралы толығырақ білгім келеді.",
      wa_generic: "Сәлеметсіз бе, S Figura Slim туралы толығырақ білгім келеді.",
      sec_usage: "Қолдану тәсілі", sec_ingredients: "Құрамы",
      sec_storage: "Сақтау шарттары", sec_warnings: "Ескертулер",
      close: "Жабу", gallery: "Өнім суреттері"
    }
  };

  var WA_NUMBER = "905825510262";
  var data = null;
  var lang = detectLang();
  var grid = document.getElementById("grid");
  var dialog = document.getElementById("detail");
  var detailBody = document.getElementById("detailBody");

  function detectLang() {
    var q = new URLSearchParams(location.search).get("lang");
    if (LANGS.indexOf(q) !== -1) return q;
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

  function text(product, key) {
    var i = product.i18n || {};
    var l = i[lang] || {};
    var fallback = i.tr || {};
    var v = l[key];
    if (v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length)) v = fallback[key];
    return v;
  }

  function waLink(product) {
    var msg = product
      ? T[lang].wa_prefill.replace("{name}", text(product, "name"))
      : T[lang].wa_generic;
    return "https://wa.me/" + ((data && data.whatsapp) || WA_NUMBER) + "?text=" + encodeURIComponent(msg);
  }

  function applyStatic() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = T[lang][el.getAttribute("data-i18n")] || "";
    });
    document.querySelectorAll("[data-lang]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang));
    });
    document.querySelectorAll("[data-wa='generic']").forEach(function (a) {
      a.href = waLink(null);
    });
    document.getElementById("closeBtn").setAttribute("aria-label", T[lang].close);
    if (data) document.getElementById("phone").textContent = data.phone_display || "";
  }

  function activeProducts() {
    if (!data || !data.products) return [];
    return data.products
      .filter(function (p) { return p.active !== false; })
      .sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
  }

  function renderGrid() {
    grid.innerHTML = activeProducts().map(function (p) {
      return '<article class="card">' +
        '<div class="thumb"><img src="' + esc(p.image) + '" alt="' + esc(text(p, "name")) + '" loading="lazy"></div>' +
        '<div class="card-body">' +
          '<h3>' + esc(text(p, "name")) + '</h3>' +
          '<p>' + esc(text(p, "tagline")) + '</p>' +
          '<button class="btn small" type="button" data-open="' + esc(p.slug) + '">' + esc(T[lang].card_detail) + '</button>' +
        '</div>' +
      '</article>';
    }).join("");
  }

  function section(title, body) {
    if (!body || (Array.isArray(body) && !body.length)) return "";
    var inner = Array.isArray(body)
      ? '<ul>' + body.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join("") + '</ul>'
      : '<p>' + esc(body) + '</p>';
    return '<div class="sec"><h4>' + esc(title) + '</h4>' + inner + '</div>';
  }

  function renderDetail(p) {
    var gallery = (p.gallery && p.gallery.length ? p.gallery : [p.image]).filter(Boolean);
    var thumbs = gallery.length > 1
      ? '<div class="gal-thumbs">' + gallery.map(function (src, i) {
          return '<button type="button" data-src="' + esc(src) + '" aria-current="' + (i === 0) + '" aria-label="' + esc(T[lang].gallery) + ' ' + (i + 1) + '"><img src="' + esc(src) + '" alt=""></button>';
        }).join("") + '</div>'
      : "";
    var pack = text(p, "packaging");

    detailBody.innerHTML =
      '<div class="dlg-grid">' +
        '<div class="gal">' +
          '<div class="gal-main"><img id="galMain" src="' + esc(gallery[0]) + '" alt="' + esc(text(p, "name")) + '"></div>' +
          thumbs +
        '</div>' +
        '<div class="info">' +
          '<h2 id="detailName">' + esc(text(p, "name")) + '</h2>' +
          '<p class="tag">' + esc(text(p, "tagline")) + '</p>' +
          '<p class="desc">' + esc(text(p, "description")) + '</p>' +
          (pack ? '<span class="pack">' + esc(pack) + '</span>' : '') +
          section(T[lang].sec_usage, text(p, "usage")) +
          section(T[lang].sec_ingredients, text(p, "ingredients")) +
          section(T[lang].sec_storage, text(p, "storage")) +
          section(T[lang].sec_warnings, text(p, "warnings")) +
          '<a class="btn wa" href="' + esc(waLink(p)) + '" target="_blank" rel="noopener">' +
            '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91A9.9 9.9 0 0 0 12.04 2z"/></svg>' +
            esc(T[lang].wa_product) +
          '</a>' +
        '</div>' +
      '</div>';

    detailBody.querySelectorAll("[data-src]").forEach(function (b) {
      b.addEventListener("click", function () {
        document.getElementById("galMain").src = b.getAttribute("data-src");
        detailBody.querySelectorAll("[data-src]").forEach(function (x) {
          x.setAttribute("aria-current", String(x === b));
        });
      });
    });
  }

  function openProduct(slug, push) {
    var p = activeProducts().filter(function (x) { return x.slug === slug; })[0];
    if (!p) return;
    renderDetail(p);
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    if (push) {
      var url = new URL(location.href);
      url.searchParams.set("p", slug);
      history.replaceState(null, "", url);
    }
  }

  function closeProduct() {
    if (dialog.open) dialog.close();
    var url = new URL(location.href);
    if (url.searchParams.has("p")) {
      url.searchParams.delete("p");
      history.replaceState(null, "", url);
    }
  }

  function setLang(l) {
    lang = l;
    try { localStorage.setItem("sf_lang", l); } catch (e) {}
    var url = new URL(location.href);
    url.searchParams.set("lang", l);
    history.replaceState(null, "", url);
    applyStatic();
    renderGrid();
    var open = new URLSearchParams(location.search).get("p");
    if (dialog.open && open) openProduct(open, false);
  }

  // events
  document.querySelectorAll("[data-lang]").forEach(function (b) {
    b.addEventListener("click", function () { setLang(b.getAttribute("data-lang")); });
  });
  grid.addEventListener("click", function (e) {
    var b = e.target.closest("[data-open]");
    if (b) openProduct(b.getAttribute("data-open"), true);
  });
  document.getElementById("closeBtn").addEventListener("click", closeProduct);
  dialog.addEventListener("click", function (e) {
    if (e.target === dialog) closeProduct();
  });
  dialog.addEventListener("close", closeProduct);

  // boot
  applyStatic();
  fetch("data/products.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (json) {
      data = json;
      applyStatic();
      renderGrid();
      var slug = new URLSearchParams(location.search).get("p");
      if (slug) openProduct(slug, false);
    })
    .catch(function () {
      grid.innerHTML = "";
    });
})();
