/* Home page: categories and featured frames from config.js, plus scroll reveal. */
(function () {
  "use strict";
  var A = window.AURA, esc = window.AuraUtil.esc;

  document.getElementById("home-categories").innerHTML = A.frameCategories.map(function (c) {
    return '<div class="col-6 col-md-4 col-lg-2"><a class="tile" href="photo-frames.html?category=' + encodeURIComponent(c.id) + '">' +
      '<img src="assets/images/frames/category-' + esc(c.id) + '.jpg" alt="' + esc(c.name) + ' photo frames" width="600" height="600" loading="lazy">' +
      '<span class="body"><h3 class="mb-0">' + esc(c.name) + "</h3></span></a></div>";
  }).join("");

  document.getElementById("home-featured").innerHTML = A.frames.filter(function (p) { return p.featured; })
    .map(function (p) { return window.AuraUtil.card(p, "col-6 col-lg-3"); }).join("");

  document.getElementById("home-testimonials").innerHTML = A.testimonials.map(function (t) {
    return '<div class="col-6 col-lg-4"><figure class="tile static mb-0"><img src="' + esc(t.image) + '" alt="' + esc(t.caption) + '" width="800" height="1000" loading="lazy">' +
      '<figcaption class="body">' + (t.quote ? '<blockquote class="mb-1">“' + esc(t.quote) + '”</blockquote>' + (t.name ? "<p>" + esc(t.name) + "</p>" : "") : "") +
      "<p>" + esc(t.caption) + "</p></figcaption></figure></div>";
  }).join("");

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    });
    document.documentElement.classList.add("reveal-ready");
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
  }
})();
