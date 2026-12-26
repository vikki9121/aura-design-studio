/* Testimonials page: a small round photo, the name and the customer's words. */
(function () {
  "use strict";
  var esc = window.AuraUtil.esc;
  document.getElementById("reviews").innerHTML = window.AURA.reviews.map(function (r) {
    return '<figure class="review"><figcaption><img src="' + esc(r.image) + '" alt="" width="56" height="56" loading="lazy">' +
      '<span><strong>' + esc(r.name) + "</strong>" + (r.service ? "<small>" + esc(r.service) + "</small>" : "") +
      (r.stars ? '<span class="stars" role="img" aria-label="' + Number(r.stars) + ' out of 5 stars">' + "★".repeat(r.stars) + "</span>" : "") +
      "</span></figcaption><blockquote>" + esc(r.quote) + "</blockquote></figure>";
  }).join("");
})();
