/* Product cards, shared by the Home and Photo Frames pages. */
(function () {
  "use strict";
  var A = window.AURA, U = window.AuraUtil, esc = U.esc;

  var money = function (n) { return "₹" + Number(n).toLocaleString("en-IN"); };
  var minPrice = function (p) { return Math.min.apply(null, Object.keys(p.prices).map(function (k) { return p.prices[k]; })); };

  U.money = money;
  U.sampleTag = function (p) { return p.sample ? ' <span class="tag-sample">sample</span>' : ""; };
  U.product = function (id) { return A.frames.filter(function (p) { return p.id === id; })[0]; };
  U.card = function (p, column, heading) {
    var h = heading || "h3";
    // A card with a "size" shows that size and its price, and opens with the size chosen.
    var price = p.size ? p.prices[p.size] : null;
    var line = p.size ? esc(p.size.replace("x", " × ")) + " in · " + (price != null ? money(price) : "Price on enquiry") : "From " + money(minPrice(p));
    var link = "product.html?id=" + encodeURIComponent(p.id) + (price != null ? "&size=" + encodeURIComponent(p.size) : "");
    return '<div class="' + column + '"><a class="tile" href="' + link + '">' +
      '<img src="assets/images/frames/product-' + esc(p.id) + '.jpg" alt="' + esc(p.name) + '" width="800" height="1000" loading="lazy">' +
      '<span class="body"><' + h + ' class="h3 mb-0">' + esc(p.name) + "</" + h + ">" +
      '<span><span class="price">' + line + "</span>" + U.sampleTag(p) + "</span>" +
      '<span class="go">Customise</span></span></a></div>';
  };

  var grid = document.getElementById("frame-grid");
  if (!grid) return;

  var filters = document.getElementById("frame-filters");
  var count = document.getElementById("frame-count");
  var cats = [{ id: "all", name: "All frames" }].concat(A.frameCategories);
  var current = new URLSearchParams(location.search).get("category");
  if (!cats.some(function (c) { return c.id === current; })) current = "all";

  filters.innerHTML = cats.map(function (c) {
    return '<button type="button" class="chip" data-id="' + esc(c.id) + '">' + esc(c.name) + "</button>";
  }).join("");

  var render = function () {
    var list = A.frames.filter(function (p) { return current === "all" || p.category === current; });
    grid.innerHTML = list.map(function (p) { return U.card(p, "col-6 col-md-4 col-lg-3", "h2"); }).join("") ||
      '<p class="text-muted-aura">No frames here yet. <a href="contact.html">Ask us for a custom one</a>.</p>';
    count.textContent = list.length + (list.length === 1 ? " frame" : " frames");
    filters.querySelectorAll(".chip").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.id === current)); });
  };
  filters.addEventListener("click", function (e) {
    var b = e.target.closest(".chip");
    if (!b) return;
    current = b.dataset.id;
    render();
    try { history.replaceState(null, "", current === "all" ? location.pathname : "?category=" + current); } catch (err) { /* not allowed on some local files */ }
  });
  render();
})();
