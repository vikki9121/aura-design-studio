/* Price list page. Everything comes from config.js, so prices are changed in one place. */
(function () {
  "use strict";
  var A = window.AURA, esc = window.AuraUtil.esc;
  var money = function (n) { return "₹" + Number(n).toLocaleString("en-IN"); };
  var cm = function (n) { return Math.round(n * 2.54); };
  var keys = Object.keys(A.sizes);

  // One row per size: the lowest price among single-photo frames.
  document.getElementById("price-rows").innerHTML = keys.map(function (k) {
    var s = A.sizes[k];
    var prices = A.frames.map(function (f) { return f.prices[k]; }).filter(function (p) { return p != null; });
    if (!prices.length) return "";
    return "<tr><th scope=\"row\">" + esc(s.label) + "</th><td>" + cm(s.w) + " × " + cm(s.h) + " cm</td><td class=\"text-end price\">" + money(Math.min.apply(null, prices)) + "</td></tr>";
  }).join("");

  document.getElementById("price-designs").innerHTML = A.frames.map(function (f) {
    var photos = f.grid[0] * f.grid[1];
    var link = "product.html?id=" + encodeURIComponent(f.id);
    return '<div class="col-md-6 col-lg-4"><div class="design"><img src="assets/images/frames/product-' + esc(f.id) + '.jpg" alt="" width="72" height="90" loading="lazy">' +
      '<div><h3><a href="' + link + '">' + esc(f.name) + "</a></h3><p>" + photos + (photos > 1 ? " photos" : " photo") + "</p></div>" +
      "<ul>" + keys.filter(function (k) { return f.prices[k] != null; }).map(function (k) {
        return '<li><a href="' + link + "&size=" + encodeURIComponent(k) + '"><span>' + esc(A.sizes[k].label) + "</span><strong>" + money(f.prices[k]) + "</strong></a></li>";
      }).join("") + "</ul></div></div>";
  }).join("");
})();
