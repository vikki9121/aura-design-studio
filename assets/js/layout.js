/* Shared header, footer, WhatsApp links and cart count. */
(function () {
  "use strict";
  var B = window.AURA.business;

  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var isSet = function (v) { return !!v && v.charAt(0) !== "["; };

  // Returns a WhatsApp link, or the Contact page while no number is configured.
  var waLink = function (message) {
    var digits = isSet(B.whatsapp) ? B.whatsapp.replace(/\D/g, "") : "";
    return digits ? "https://wa.me/" + digits + "?text=" + encodeURIComponent(message) : "contact.html";
  };
  window.AuraUtil = { esc: esc, isSet: isSet, waLink: waLink };

  var NAV = [
    ["index.html", "Home"], ["photo-frames.html", "Photo Frames"], ["events.html", "Events"],
    ["editing.html", "Video Editing"], ["posters.html", "Posters"], ["gifts.html", "Photo Gifts"], ["price-list.html", "Price List"], ["testimonials.html", "Reviews"], ["about.html", "About"], ["contact.html", "Contact"]
  ];
  var HELP = [["faq.html", "FAQ"], ["shipping.html", "Shipping"], ["returns.html", "Returns"], ["privacy.html", "Privacy"], ["terms.html", "Terms"]];
  var page = location.pathname.split("/").pop() || "index.html";

  var ICON = {
    bag: '<path d="M6 8h12l1 12H5L6 8z"/><path d="M9 8a3 3 0 016 0"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    frame: '<path d="M4 4h16v16H4z"/><path d="M8 8h8v8H8z"/>',
    calendar: '<path d="M4 6h16v14H4z"/><path d="M4 10h16M8 3v5M16 3v5"/>',
    chat: '<path d="M4 20l1.5-4A8 8 0 1112 20a8 8 0 01-3.500-.8L4 20z"/>'
  };
  var icon = function (n) {
    return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[n] + "</svg>";
  };
  var links = function (list) {
    return list.map(function (l) {
      return '<a href="' + l[0] + '"' + (l[0] === page ? ' aria-current="page"' : "") + ">" + l[1] + "</a>";
    }).join("");
  };
  var items = function (list) {
    return "<ul>" + list.map(function (l) { return '<li><a href="' + l[0] + '">' + l[1] + "</a></li>"; }).join("") + "</ul>";
  };
  var badge = '<span class="badge-count" data-cart-count hidden></span>';

  var header = document.getElementById("site-header");
  header.className = "site-header";
  header.innerHTML =
    '<div class="container bar">' +
      '<a class="brand" href="index.html"><img src="assets/images/brand/logo-mark.png" alt="" width="40" height="40"><span>' + esc(B.name) + "</span></a>" +
      '<nav class="nav-main" aria-label="Main">' + links(NAV.slice(1)) + "</nav>" +
      '<a class="icon-btn" href="cart.html" data-cart-link aria-label="Cart">' + icon("bag") + badge + "</a>" +
      '<button class="icon-btn menu-toggle" type="button" data-bs-toggle="offcanvas" data-bs-target="#menu" aria-controls="menu" aria-label="Open menu">' + icon("menu") + "</button>" +
    "</div>";

  var T = window.AURA.banner;
  if (T && T.enabled && T.messages.length) {
    var list = T.messages.map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("");
    // The phone number travels with the announcements, and can be tapped to call.
    var call = function (hidden) {
      return isSet(B.phone) ? '<li><a href="tel:' + esc(String(B.phone).replace(/[^\d+]/g, "")) + '"' + (hidden ? ' tabindex="-1"' : "") + ">Contact us: " + esc(B.phone) + "</a></li>" : "";
    };
    var strip = document.createElement("div");
    strip.className = "ticker";
    strip.setAttribute("role", "region");
    strip.setAttribute("aria-label", "Announcements");
    // The second copy makes the loop seamless and is hidden from screen readers.
    strip.innerHTML = '<div class="ticker-window"><div class="ticker-track"><ul>' + call() + list + '</ul><ul aria-hidden="true">' + call(true) + list + "</ul></div></div>" +
      '<button type="button" class="ticker-pause" aria-label="Pause announcements" aria-pressed="false"></button>';
    header.parentNode.insertBefore(strip, header);
    strip.querySelector("button").addEventListener("click", function () {
      var paused = strip.classList.toggle("paused");
      this.setAttribute("aria-pressed", String(paused));
    });
  }

  var drawer = document.createElement("div");
  drawer.className = "offcanvas offcanvas-end";
  drawer.id = "menu";
  drawer.tabIndex = -1;
  drawer.setAttribute("aria-labelledby", "menu-title");
  drawer.innerHTML =
    '<div class="offcanvas-header"><p class="offcanvas-title h5 mb-0" id="menu-title">Menu</p>' +
    '<button type="button" class="btn-close btn-close-white" data-bs-dismiss="offcanvas" aria-label="Close menu"></button></div>' +
    '<nav class="offcanvas-body pt-0" aria-label="Mobile">' + links(NAV.concat(HELP)) + "</nav>";
  document.body.appendChild(drawer);

  var contact = [
    ["Phone", B.phone, "tel:" + String(B.phone).replace(/[^\d+]/g, "")],
    ["WhatsApp", B.whatsapp, waLink("Hello " + B.name)],
  ].concat([].concat(B.email).map(function (m) { return ["Email", m, "mailto:" + m]; }),
    [].concat(B.instagram).map(function (h) { return ["Instagram", h, "https://www.instagram.com/" + encodeURIComponent(h) + "/"]; }), [
    ["Address", B.address, ""]
  ].filter(function (c) { return c[0] !== "Address" || isSet(c[1]); })).map(function (c) {
    var text = esc(c[0] + ": " + c[1]);
    return "<li>" + (isSet(c[1]) && c[2] ? '<a href="' + esc(c[2]) + '">' + text + "</a>" : '<span class="d-inline-block py-2">' + text + "</span>") + "</li>";
  }).join("");

  var footerContact = contact.replace(/<li><span[^>]*>[^<]*<\/span><\/li>/g, "");

  var footer = document.getElementById("site-footer");
  footer.className = "site-footer";
  footer.innerHTML =
    '<div class="container"><div class="row g-4">' +
      '<div class="col-12 col-lg-4"><p class="brand mb-2"><img src="assets/images/brand/logo-mark.png" alt="" width="40" height="40">' + esc(B.name) + '</p><p class="text-gold mb-1">' + esc(B.slogan) + "</p><p>" + esc(B.tagline) + ".</p></div>" +
      '<div class="col-6 col-lg-2"><h2>Services</h2>' + items(NAV.slice(1, 6)) + "</div>" +
      '<div class="col-6 col-lg-2"><h2>Help</h2>' + items([["about.html", "About"], ["price-list.html", "Price List"], ["testimonials.html", "Reviews"], ["contact.html", "Contact"]].concat(HELP)) + "</div>" +
      '<div class="col-12 col-lg-4"><h2>Contact</h2><ul class="text-break">' + footerContact + "</ul></div>" +
    '</div><p class="mt-4 mb-0 small">&copy; ' + new Date().getFullYear() + " " + esc(B.name) + "</p></div>";

  var bar = document.createElement("nav");
  bar.className = "bottom-bar";
  bar.setAttribute("aria-label", "Quick links");
  var cur = function (f) { return f === page ? ' aria-current="page"' : ""; };
  bar.innerHTML =
    '<a href="photo-frames.html"' + cur("photo-frames.html") + ">" + icon("frame") + "Frames</a>" +
    '<a href="events.html"' + cur("events.html") + ">" + icon("calendar") + "Events</a>" +
    '<a href="' + esc(waLink("Hello " + B.name + ", I have a question.")) + '">' + icon("chat") + "WhatsApp</a>" +
    '<a href="cart.html" data-cart-link' + cur("cart.html") + ">" + icon("bag") + "Cart" + badge + "</a>";
  document.body.appendChild(bar);

  // <span data-policy="dispatchTime"> shows the value from config.js.
  document.querySelectorAll("[data-policy]").forEach(function (el) {
    var value = (window.AURA.policy || {})[el.getAttribute("data-policy")];
    if (value) el.textContent = value;
  });

  // <ul data-contact> lists the business contact details.
  document.querySelectorAll("[data-contact]").forEach(function (el) { el.innerHTML = contact; });

  // Page buttons marked data-wa="message" become WhatsApp links.
  document.querySelectorAll("[data-wa]").forEach(function (a) { a.href = waLink(a.getAttribute("data-wa")); });

  var readCart = function () {
    try {
      var list = JSON.parse(localStorage.getItem("aura.cart"));
      return Array.isArray(list) ? list.filter(Boolean) : [];
    } catch (e) { return []; }
  };
  window.AuraUtil.readCart = readCart;

  var updateCart = function () {
    var n = 0;
    readCart().forEach(function (i) {
      // skip items whose product or size is no longer in config.js
      var known = window.AURA.frames.some(function (p) { return p.id === i.id && p.prices[i.size] != null; });
      if (known) n += Number(i.qty) || 0;
    });
    document.querySelectorAll("[data-cart-count]").forEach(function (el) { el.textContent = n; el.hidden = n === 0; });
    document.querySelectorAll("[data-cart-link]").forEach(function (el) { el.setAttribute("aria-label", "Cart, " + n + " items"); });
  };
  updateCart();
  window.addEventListener("storage", updateCart);
  window.AuraUtil.updateCart = updateCart;

  // Search engine details, added only from real (non-placeholder) values.
  if (isSet(B.siteUrl)) {
    var canonical = document.createElement("link");
    canonical.rel = "canonical";
    canonical.href = B.siteUrl.replace(/\/$/, "") + "/" + (page === "index.html" ? "" : page) +
      (page === "product.html" ? "?id=" + encodeURIComponent(new URLSearchParams(location.search).get("id") || "") : "");
    document.head.appendChild(canonical);
  }
  if (page === "index.html") {
    var data = { "@context": "https://schema.org", "@type": "LocalBusiness", name: B.name, description: B.tagline };
    if (isSet(B.phone)) data.telephone = B.phone;
    if (isSet([].concat(B.email)[0])) data.email = [].concat(B.email)[0];
    if (isSet(B.address)) data.address = B.address;
    if (isSet(B.siteUrl)) data.url = B.siteUrl;
    if (isSet([].concat(B.instagram)[0])) data.sameAs = [].concat(B.instagram).map(function (h) { return "https://www.instagram.com/" + h + "/"; });
    var ld = document.createElement("script");
    ld.type = "application/ld+json";
    ld.textContent = JSON.stringify(data);
    document.head.appendChild(ld);
  }
})();
