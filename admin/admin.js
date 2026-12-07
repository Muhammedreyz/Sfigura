(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var LANGS = ["tr", "en", "ru", "kk"];
  var LANG_LABEL = { tr: "TR", en: "EN", ru: "RU", kk: "KK" };
  var FIELDS = [
    ["name", "Ürün adı", "text"],
    ["tagline", "Kısa slogan", "text"],
    ["description", "Açıklama", "textarea"],
    ["packaging", "Ambalaj (örn. 30 Kapsül) — boş bırakılırsa gizlenir", "text"],
    ["usage", "Kullanım önerisi — boş bırakılırsa gizlenir", "textarea"],
    ["ingredients", "İçindekiler — boş bırakılırsa gizlenir", "textarea"],
    ["storage", "Saklama koşulları", "textarea"],
    ["warnings", "Uyarılar (her satıra bir uyarı)", "list"]
  ];

  var cfg = { token: "", repo: "", branch: "main" };
  var db = null, dbSha = null;
  var cur = null, origSlug = null, curIsNew = false, curLang = "tr";
  var view = "products";

  // ---------- helpers ----------
  function toast(msg, isErr) {
    var t = $("toast");
    t.textContent = msg;
    t.className = "toast" + (isErr ? " err" : "");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.className = "toast hidden"; }, 3800);
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function b64encodeUtf8(str) {
    var bytes = new TextEncoder().encode(str), bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }
  function b64decodeUtf8(b64) {
    var bin = atob(b64.replace(/\n/g, "")), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  function emptyLang() {
    return { name: "", tagline: "", description: "", packaging: "", usage: "", ingredients: "", storage: "", warnings: [] };
  }
  function slugify(s) {
    return String(s || "").toLowerCase()
      .replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ı/g, "i").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ç/g, "c")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }

  // ---------- GitHub API ----------
  function gh(path, opts) {
    opts = opts || {};
    return fetch("https://api.github.com/repos/" + cfg.repo + path, {
      method: opts.method || "GET",
      headers: {
        "Authorization": "Bearer " + cfg.token,
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "Content-Type": "application/json"
      },
      body: opts.body ? JSON.stringify(opts.body) : undefined
    }).then(function (r) {
      if (r.status === 409) throw { status: 409, msg: "Başka bir değişiklik var. Sayfayı yenileyin." };
      if (!r.ok) return r.text().then(function (t) { throw { status: r.status, msg: t.slice(0, 200) }; });
      return r.json();
    });
  }
  function loadDb() {
    return gh("/contents/data/products.json?ref=" + encodeURIComponent(cfg.branch)).then(function (j) {
      dbSha = j.sha;
      db = JSON.parse(b64decodeUtf8(j.content));
      db.products = db.products || [];
      db.whatsapp = db.whatsapp || "";
      db.phone_display = db.phone_display || "";
    });
  }
  function saveDb(message) {
    var content = b64encodeUtf8(JSON.stringify(db, null, 2) + "\n");
    return gh("/contents/data/products.json", {
      method: "PUT",
      body: { message: message, content: content, sha: dbSha, branch: cfg.branch }
    }).then(function (res) { dbSha = res.content.sha; });
  }
  function uploadBlob(path, blob, message) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        var b64 = String(reader.result).split(",")[1];
        gh("/contents/" + path, {
          method: "PUT",
          body: { message: message, content: b64, branch: cfg.branch }
        }).then(resolve, reject);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
  function resizeImage(file, maxW) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () {
        var scale = Math.min(1, maxW / img.width);
        var c = document.createElement("canvas");
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        var ctx = c.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(function (b) { b ? resolve(b) : reject(new Error("Görsel işlenemedi")); }, "image/jpeg", 0.88);
      };
      img.onerror = function () { reject(new Error("Dosya görsel değil")); };
      img.src = URL.createObjectURL(file);
    });
  }

  // ---------- login ----------
  function readCfg() {
    try {
      cfg.token = localStorage.getItem("sf_admin_token") || "";
      cfg.repo = localStorage.getItem("sf_admin_repo") || "Muhammedreyz/Sfigura";
      cfg.branch = localStorage.getItem("sf_admin_branch") || "main";
    } catch (e) {}
  }
  function writeCfg() {
    try {
      localStorage.setItem("sf_admin_token", cfg.token);
      localStorage.setItem("sf_admin_repo", cfg.repo);
      localStorage.setItem("sf_admin_branch", cfg.branch);
    } catch (e) {}
  }
  function showApp(on) {
    $("loginView").classList.toggle("hidden", on);
    $("top").classList.toggle("hidden", !on);
    document.querySelectorAll("#productsView,#qrView,#settingsView").forEach(function (el) { el.classList.add("hidden"); });
    if (on) setView(view);
  }
  function connect() {
    cfg.token = $("token").value.trim();
    cfg.repo = $("repo").value.trim();
    cfg.branch = $("branch").value.trim() || "main";
    if (!cfg.token || cfg.repo.indexOf("/") < 1) return toast("Token ve depo adı gerekli", true);
    $("connect").disabled = true;
    loadDb().then(function () {
      writeCfg();
      $("token").value = "";
      showApp(true);
      renderAll();
    }).catch(function (e) {
      toast("Bağlanamadı: " + (e.status || "") + " " + (e.msg || ""), true);
    }).finally(function () { $("connect").disabled = false; });
  }
  function logout() {
    cfg.token = "";
    try { localStorage.removeItem("sf_admin_token"); } catch (e) {}
    db = null; cur = null;
    showApp(false);
  }

  // ---------- views ----------
  function setView(v) {
    view = v;
    document.querySelectorAll(".tab").forEach(function (t) {
      t.setAttribute("aria-selected", String(t.getAttribute("data-view") === v));
    });
    $("productsView").classList.toggle("hidden", v !== "products");
    $("qrView").classList.toggle("hidden", v !== "qr");
    $("settingsView").classList.toggle("hidden", v !== "settings");
    if (v === "qr") renderQr();
    if (v === "settings") renderSettings();
  }

  // ---------- product list & editor ----------
  function sorted() {
    return db.products.slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
  }
  function title(p) {
    return (p.i18n && p.i18n.tr && p.i18n.tr.name) || p.slug || "(adsız)";
  }
  function renderList() {
    $("list").innerHTML = sorted().map(function (p) {
      var sel = cur && !curIsNew && cur.slug === p.slug;
      return '<button type="button" data-slug="' + esc(p.slug) + '" aria-current="' + sel + '">' +
        '<span>' + esc(title(p)) + '</span>' +
        '<span class="badge ' + (p.active !== false ? "on" : "") + '">' + (p.active !== false ? "Yayında" : "Gizli") + '</span>' +
        '</button>';
    }).join("") || '<p class="muted" style="padding:12px">Henüz ürün yok.</p>';
  }
  function renderAll() {
    if (!db) return;
    renderList();
    if (view === "qr") renderQr();
    if (view === "settings") renderSettings();
  }
  function selectProduct(slug) {
    var p = db.products.filter(function (x) { return x.slug === slug; })[0];
    if (!p) return;
    cur = JSON.parse(JSON.stringify(p));
    origSlug = p.slug;
    curIsNew = false;
    curLang = "tr";
    renderList();
    renderEditor();
  }
  function newProduct() {
    var next = db.products.reduce(function (m, p) { return Math.max(m, p.order || 0); }, 0) + 1;
    cur = { slug: "", active: true, order: next, image: "", gallery: [], i18n: { tr: emptyLang(), en: emptyLang(), ru: emptyLang(), kk: emptyLang() } };
    origSlug = null;
    curIsNew = true;
    curLang = "tr";
    renderList();
    renderEditor();
  }
  function renderEditor() {
    var p = cur;
    var langBtns = LANGS.map(function (l) {
      return '<button type="button" data-lang="' + l + '" aria-pressed="' + (l === curLang) + '">' + LANG_LABEL[l] + '</button>';
    }).join("");
    var data = p.i18n[curLang] || emptyLang();
    var fields = FIELDS.map(function (f) {
      var key = f[0], label = f[1], kind = f[2];
      var val = key === "warnings" ? (data.warnings || []).join("\n") : (data[key] || "");
      var input = kind === "textarea" || kind === "list"
        ? '<textarea data-field="' + key + '">' + esc(val) + '</textarea>'
        : '<input type="text" data-field="' + key + '" value="' + esc(val) + '">';
      return '<label>' + esc(label) + '</label>' + input;
    }).join("");
    var gallery = (p.gallery || []).map(function (src, i) {
      return '<div class="item"><img src="../' + esc(src) + '" alt=""><button class="x" type="button" data-rm="' + i + '" title="Kaldır">×</button></div>';
    }).join("");

    $("editor").innerHTML =
      '<h3>' + (curIsNew ? "Yeni ürün" : esc(title(p))) + '</h3>' +
      '<p class="sub">Değişiklikler kaydedildiğinde site birkaç dakika içinde güncellenir.</p>' +
      '<div class="row">' +
        '<div><label>Sıra</label><input type="number" id="fOrder" value="' + (p.order || 0) + '"></div>' +
        '<div><label>Durum</label><label style="font-weight:400;margin:6px 0"><input type="checkbox" id="fActive" ' + (p.active !== false ? "checked" : "") + '> Sitede göster</label></div>' +
      '</div>' +
      '<label>Slug (QR adresinde kullanılır: ?p=slug)</label>' +
      '<input type="text" id="fSlug" value="' + esc(p.slug) + '" placeholder="ornek-urun">' +
      (!curIsNew ? '<p class="muted" style="margin:4px 0 0">Slug değişirse bu ürünün eski QR adresi çalışmaz.</p>' : '') +
      '<label>Görseller (ilki ana görseldir)</label>' +
      '<div class="gallery">' + gallery + '</div>' +
      '<div style="margin-top:10px"><input type="file" id="fFile" accept="image/*"> <span class="muted" id="upStatus"></span></div>' +
      '<div class="langtabs">' + langBtns + '</div>' +
      fields +
      '<div class="actions">' +
        '<div class="left">' + (curIsNew ? '' : '<button class="btn danger" type="button" id="delBtn">Ürünü sil</button>') + '</div>' +
        '<div class="right"><button class="btn primary" type="button" id="saveBtn">Kaydet</button></div>' +
      '</div>';

    bindEditor();
  }
  function bindEditor() {
    var p = cur;
    $("fOrder").addEventListener("input", function () { p.order = Number(this.value) || 0; });
    $("fActive").addEventListener("change", function () { p.active = this.checked; });
    $("fSlug").addEventListener("input", function () { p.slug = slugify(this.value); this.value = p.slug; });
    document.querySelectorAll("#editor [data-lang]").forEach(function (b) {
      b.addEventListener("click", function () { curLang = b.getAttribute("data-lang"); renderEditor(); });
    });
    document.querySelectorAll("#editor [data-field]").forEach(function (el) {
      el.addEventListener("input", function () {
        var key = el.getAttribute("data-field");
        if (!p.i18n[curLang]) p.i18n[curLang] = emptyLang();
        if (key === "warnings") {
          p.i18n[curLang].warnings = el.value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
        } else {
          p.i18n[curLang][key] = el.value;
        }
      });
    });
    document.querySelectorAll("#editor [data-rm]").forEach(function (b) {
      b.addEventListener("click", function () {
        p.gallery.splice(Number(b.getAttribute("data-rm")), 1);
        p.image = p.gallery[0] || "";
        renderEditor();
      });
    });
    $("fFile").addEventListener("change", function () {
      var file = this.files && this.files[0];
      if (!file) return;
      if (!p.slug) return toast("Önce slug girin", true);
      $("upStatus").textContent = "Yükleniyor…";
      resizeImage(file, 1400).then(function (blob) {
        var path = "assets/products/" + p.slug + "-" + Date.now() + ".jpg";
        return uploadBlob(path, blob, "Add product image " + p.slug).then(function () { return path; });
      }).then(function (path) {
        p.gallery = (p.gallery || []).concat([path]);
        p.image = p.gallery[0];
        toast("Görsel yüklendi. Kaydetmeyi unutmayın.");
        renderEditor();
      }).catch(function (e) {
        $("upStatus").textContent = "";
        toast("Yükleme hatası: " + (e.msg || e.message || e.status), true);
      });
    });
    $("saveBtn").addEventListener("click", saveProduct);
    var del = $("delBtn");
    if (del) del.addEventListener("click", deleteProduct);
  }
  function validate(p) {
    if (!p.slug) return "Slug boş olamaz";
    if (!/^[a-z0-9-]+$/.test(p.slug)) return "Slug yalnızca küçük harf, rakam ve tire içerebilir";
    var dup = db.products.some(function (x) { return x.slug === p.slug && x.slug !== origSlug; });
    if (dup) return "Bu slug başka bir üründe kullanılıyor";
    if (!p.i18n.tr || !p.i18n.tr.name) return "Türkçe ürün adı gerekli";
    if (!p.image) return "En az bir görsel ekleyin";
    return null;
  }
  function saveProduct() {
    var err = validate(cur);
    if (err) return toast(err, true);
    var idx = -1;
    db.products.forEach(function (x, i) { if (origSlug !== null && x.slug === origSlug) idx = i; });
    if (idx === -1) db.products.push(cur); else db.products[idx] = cur;
    origSlug = cur.slug;
    var msg = (curIsNew ? "Add product " : "Update product ") + cur.slug;
    $("saveBtn").disabled = true;
    saveDb(msg).then(function () {
      curIsNew = false;
      toast("Kaydedildi. Site birkaç dakika içinde güncellenecek.");
      renderList();
      selectProduct(cur.slug);
    }).catch(function (e) {
      toast("Kaydedilemedi: " + (e.msg || e.status), true);
      $("saveBtn").disabled = false;
    });
  }
  function deleteProduct() {
    if (!confirm("Bu ürün silinsin mi? Geri alınamaz.")) return;
    var slug = origSlug;
    db.products = db.products.filter(function (x) { return x.slug !== slug; });
    saveDb("Remove product " + slug).then(function () {
      toast("Ürün silindi");
      cur = null; origSlug = null;
      $("editor").innerHTML = '<p class="muted">Düzenlemek için bir ürün seçin.</p>';
      renderList();
    }).catch(function (e) { toast("Silinemedi: " + (e.msg || e.status), true); });
  }

  // ---------- settings ----------
  function renderSettings() {
    if (!db) return;
    $("waNumber").value = db.whatsapp || "";
    $("phoneDisplay").value = db.phone_display || "";
  }
  function saveSettings() {
    db.whatsapp = $("waNumber").value.replace(/\D/g, "");
    db.phone_display = $("phoneDisplay").value.trim();
    $("saveSettings").disabled = true;
    saveDb("Update contact settings").then(function () {
      toast("İletişim ayarları kaydedildi");
    }).catch(function (e) {
      toast("Kaydedilemedi: " + (e.msg || e.status), true);
    }).finally(function () { $("saveSettings").disabled = false; });
  }

  // ---------- QR ----------
  var lastQr = null;
  function qrUrl() {
    var slug = $("qrProduct").value;
    return $("qrBase").value.trim() + slug;
  }
  function buildQr(text) {
    var qr = qrcode(0, "H");
    qr.addData(text);
    qr.make();
    return qr;
  }
  function renderQr() {
    if (!db) return;
    var sel = $("qrProduct"), prev = sel.value;
    sel.innerHTML = sorted().map(function (p) {
      return '<option value="' + esc(p.slug) + '">' + esc(title(p)) + '</option>';
    }).join("");
    if (prev) sel.value = prev;
    drawQr();
  }
  function drawQr() {
    if (!db || !$("qrProduct").value) return;
    var text = qrUrl();
    var qr = buildQr(text);
    lastQr = qr;
    var canvas = $("qrCanvas"), ctx = canvas.getContext("2d");
    var n = qr.getModuleCount(), margin = 4, size = canvas.width, cell = size / (n + margin * 2);
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = "#000";
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
      if (qr.isDark(r, c)) ctx.fillRect((c + margin) * cell, (r + margin) * cell, cell + 0.5, cell + 0.5);
    }
    $("qrUrl").textContent = text;
  }
  function downloadSvg() {
    if (!lastQr) return;
    var qr = lastQr, n = qr.getModuleCount(), m = 4, d = "";
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
      if (qr.isDark(r, c)) d += "M" + (c + m) + " " + (r + m) + "h1v1h-1z";
    }
    var total = n + m * 2;
    var svg = '<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + total + ' ' + total + '" width="' + total * 10 + '" height="' + total * 10 + '">' +
      '<rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
    save(new Blob([svg], { type: "image/svg+xml" }), "qr-" + $("qrProduct").value + ".svg");
  }
  function downloadPng() {
    if (!lastQr) return;
    var qr = lastQr, n = qr.getModuleCount(), m = 4, cell = 20, size = (n + m * 2) * cell;
    var c = document.createElement("canvas");
    c.width = size; c.height = size;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = "#000";
    for (var r = 0; r < n; r++) for (var k = 0; k < n; k++) {
      if (qr.isDark(r, k)) ctx.fillRect((k + m) * cell, (r + m) * cell, cell, cell);
    }
    c.toBlob(function (b) { save(b, "qr-" + $("qrProduct").value + "-2000px.png"); }, "image/png");
  }
  function save(blob, name) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  // ---------- wire up ----------
  $("connect").addEventListener("click", connect);
  $("token").addEventListener("keydown", function (e) { if (e.key === "Enter") connect(); });
  $("logout").addEventListener("click", logout);
  document.querySelectorAll(".tab").forEach(function (t) {
    t.addEventListener("click", function () { setView(t.getAttribute("data-view")); });
  });
  $("list").addEventListener("click", function (e) {
    var b = e.target.closest("[data-slug]");
    if (b) selectProduct(b.getAttribute("data-slug"));
  });
  $("newBtn").addEventListener("click", newProduct);
  $("qrProduct").addEventListener("change", drawQr);
  $("qrBase").addEventListener("input", drawQr);
  $("dlSvg").addEventListener("click", downloadSvg);
  $("dlPng").addEventListener("click", downloadPng);
  $("saveSettings").addEventListener("click", saveSettings);

  // boot
  readCfg();
  if (cfg.token) {
    $("repo").value = cfg.repo;
    $("branch").value = cfg.branch;
    loadDb().then(function () { showApp(true); renderAll(); }).catch(function () {
      showApp(false);
      $("repo").value = cfg.repo;
      $("branch").value = cfg.branch;
    });
  } else {
    showApp(false);
  }
})();
