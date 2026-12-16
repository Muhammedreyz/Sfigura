(function () {
  "use strict";
  var SF = window.SF;
  var grid = document.getElementById("grid");

  // Old QR links (?p=slug) now open the product page.
  var p = new URLSearchParams(location.search).get("p");
  if (p) {
    location.replace("urun.html?p=" + encodeURIComponent(p));
    return;
  }

  function render() {
    grid.innerHTML = SF.activeProducts().map(function (prod) {
      var name = SF.esc(SF.text(prod, "name"));
      return '<article class="card">' +
        '<a class="thumb" href="urun.html?p=' + SF.esc(prod.slug) + '"><img src="' + SF.esc(prod.image) + '" alt="' + name + '" loading="lazy"></a>' +
        '<div class="card-body">' +
          '<h3>' + name + '</h3>' +
          '<p>' + SF.esc(SF.text(prod, "tagline")) + '</p>' +
          '<a class="btn small" href="urun.html?p=' + SF.esc(prod.slug) + '">' + SF.esc(SF.t("card_detail")) + '</a>' +
        '</div>' +
      '</article>';
    }).join("");
  }

  SF.init({ onChange: render });
})();
