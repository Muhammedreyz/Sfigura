(function () {
  "use strict";
  var SF = window.SF;
  var slug = new URLSearchParams(location.search).get("p") || "";
  var root = document.getElementById("product");

  function section(title, body) {
    if (!body || (Array.isArray(body) && !body.length)) return "";
    var inner = Array.isArray(body)
      ? "<ul>" + body.map(function (b) { return "<li>" + SF.esc(b) + "</li>"; }).join("") + "</ul>"
      : "<p>" + SF.esc(body) + "</p>";
    return '<section class="sec"><h2>' + SF.esc(title) + "</h2>" + inner + "</section>";
  }

  function render() {
    var prod = SF.activeProducts().filter(function (x) { return x.slug === slug; })[0];
    if (!prod) {
      root.innerHTML = '<p class="pp-empty">' + SF.esc(SF.t("not_found")) + ' <a href="index.html#urunler">' + SF.esc(SF.t("back")) + '</a></p>';
      document.title = "S Figura Slim";
      return;
    }
    var name = SF.text(prod, "name");
    document.title = name + " · S Figura Slim";
    var gallery = (prod.gallery && prod.gallery.length ? prod.gallery : [prod.image]).filter(Boolean);
    var thumbs = gallery.length > 1
      ? '<div class="pp-thumbs">' + gallery.map(function (src, i) {
          return '<button type="button" data-src="' + SF.esc(src) + '" aria-current="' + (i === 0) + '" aria-label="' + (i + 1) + '"><img src="' + SF.esc(src) + '" alt=""></button>';
        }).join("") + "</div>"
      : "";
    var pack = SF.text(prod, "packaging");

    root.innerHTML =
      '<div class="pp-grid">' +
        '<div class="pp-gal">' +
          '<div class="pp-main"><img id="ppMain" src="' + SF.esc(gallery[0]) + '" alt="' + SF.esc(name) + '"></div>' +
          thumbs +
        "</div>" +
        '<div class="pp-info">' +
          '<h1>' + SF.esc(name) + "</h1>" +
          '<p class="tag">' + SF.esc(SF.text(prod, "tagline")) + "</p>" +
          '<p class="desc">' + SF.esc(SF.text(prod, "description")) + "</p>" +
          (pack ? '<span class="pack">' + SF.esc(pack) + "</span>" : "") +
          section(SF.t("sec_usage"), SF.text(prod, "usage")) +
          section(SF.t("sec_ingredients"), SF.text(prod, "ingredients")) +
          section(SF.t("sec_storage"), SF.text(prod, "storage")) +
          section(SF.t("sec_warnings"), SF.text(prod, "warnings")) +
          '<a class="btn wa big" href="' + SF.esc(SF.waLink(prod)) + '" target="_blank" rel="noopener">' +
            '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91A9.9 9.9 0 0 0 12.04 2z"/></svg>' +
            SF.esc(SF.t("wa_product")) +
          "</a>" +
        "</div>" +
      "</div>";

    root.querySelectorAll("[data-src]").forEach(function (b) {
      b.addEventListener("click", function () {
        document.getElementById("ppMain").src = b.getAttribute("data-src");
        root.querySelectorAll("[data-src]").forEach(function (x) {
          x.setAttribute("aria-current", String(x === b));
        });
      });
    });
  }

  SF.init({ onChange: render });
})();
