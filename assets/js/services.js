/* Events, Video Editing and Posters pages: content from config.js. */
(function () {
  "use strict";
  var A = window.AURA, U = window.AuraUtil, esc = U.esc;
  var $ = function (id) { return document.getElementById(id); };
  var fill = function (id, list, render) { var el = $(id); if (el) el.innerHTML = list.map(render).join(""); };
  var options = function (id, names) {
    var el = $(id);
    if (el) el.insertAdjacentHTML("beforeend", names.map(function (n) { return "<option>" + esc(n) + "</option>"; }).join(""));
  };
  var price = function (p) {
    return p.price == null ? '<span class="price">Price on enquiry</span>'
      : '<span><span class="price">' + (p.items ? "₹" : "From ₹") + Number(p.price).toLocaleString("en-IN") + "</span>" +
        (p.sample ? ' <span class="tag-sample">sample</span>' : "") + "</span>";
  };
  // A button that pre-selects an option in the enquiry form and takes the visitor there.
  var pick = function (field, value, label, about) {
    return '<button type="button" class="btn btn-line mt-2" data-pick="' + field + '" data-value="' + esc(value) +
      '" aria-label="' + esc(label + ": " + about) + '">' + esc(label) + "</button>";
  };
  var filterable = function (barId, categories, draw) {
    var bar = $(barId);
    if (!bar) return;
    var current = "all";
    var list = [{ id: "all", name: "All" }].concat(categories);
    bar.innerHTML = list.map(function (c) { return '<button type="button" class="chip" data-id="' + esc(c.id) + '">' + esc(c.name) + "</button>"; }).join("");
    var run = function () {
      bar.querySelectorAll(".chip").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.id === current)); });
      draw(current);
    };
    bar.addEventListener("click", function (e) {
      var b = e.target.closest(".chip");
      if (b) { current = b.dataset.id; run(); }
    });
    run();
  };
  var typeName = function (id) { return (A.eventTypes.filter(function (t) { return t.id === id; })[0] || {}).name || ""; };

  /* ---------- Events ---------- */
  fill("event-types", A.eventTypes, function (t) {
    return '<div class="col-6 col-lg-4"><div class="tile static"><span class="body"><h3 class="mb-0">' + esc(t.name) + "</h3><p>" + esc(t.text) + "</p></span></div></div>";
  });
  fill("event-packages", A.eventPackages, function (p) {
    return '<div class="col-md-4"><div class="tile static"><div class="body"><h3>' + esc(p.name) +
      "</h3>" + price(p) +
      '<ul class="ticks">' + p.items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>" +
      '<div class="mt-auto d-grid">' + pick("package", p.name, "Ask about this", p.name + " package") + "</div></div></div></div>";
  });
  filterable("gallery-filters", A.eventTypes.filter(function (t) {
    return A.eventGallery.some(function (g) { return g.type === t.id; });
  }), function (current) {
    fill("gallery", A.eventGallery.filter(function (g) { return current === "all" || g.type === current; }), function (g) {
      var label = typeName(g.type) + " photo " + g.n;
      return '<div class="col-6 col-md-4 col-lg-3"><button type="button" class="shot" data-src="assets/images/events/gallery-' + g.n + '.jpg" data-label="' + esc(label) + '">' +
        '<img src="assets/images/events/gallery-' + g.n + '.jpg" alt="' + esc(label) + '" width="800" height="600" loading="lazy"></button></div>';
    });
  });
  options("f-event", A.eventTypes.map(function (t) { return t.name; }));
  fill("event-services", A.eventServices, function (p) {
    return '<div class="col-md-4"><div class="tile static"><div class="body"><h3>' + esc(p.name) + "</h3>" + price(p) +
      '<ul class="ticks">' + p.items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>" +
      '<div class="mt-auto d-grid">' + pick("package", p.name, "Ask about this", p.name) + "</div></div></div></div>";
  });
  options("f-package", A.eventPackages.concat(A.eventServices).map(function (p) { return p.name; }));

  /* ---------- Video editing ---------- */
  fill("edit-services", A.editingServices, function (s) {
    return '<div class="col-sm-6 col-lg-4"><div class="tile static"><div class="body"><h3>' + esc(s.name) + "</h3><p>" + esc(s.text) + "</p>" + price(s) +
      '<div class="mt-auto d-grid">' + pick("service", s.name, "Enquire", s.name) + "</div></div></div></div>";
  });
  fill("edit-samples", A.editingSamples, function (s) {
    var inner = '<img src="assets/images/editing/sample-' + s.n + '.jpg" alt="' + esc(s.title) + ' sample" width="720" height="1280" loading="lazy">' +
      '<span class="body"><h3 class="mb-0">' + esc(s.title) + "</h3>" +
      (/^https:\/\//.test(s.link) ? '<span class="go">Watch</span>' : '<p class="small">Sample coming soon</p>') + "</span>";
    return '<div class="col-6 col-lg-3">' + (/^https:\/\//.test(s.link)
      ? '<a class="tile" href="' + esc(s.link) + '" target="_blank" rel="noopener">' + inner + "</a>"
      : '<div class="tile static">' + inner + "</div>") + "</div>";
  });
  options("f-service", A.editingServices.map(function (s) { return s.name; }));

  /* ---------- Posters ---------- */
  filterable("poster-filters", A.posterCategories, function (current) {
    var list = A.posters.filter(function (p) { return current === "all" || p.category === current; });
    fill("poster-grid", list, function (p) {
      return '<div class="col-6 col-md-4"><div class="tile static"><img src="assets/images/posters/poster-' + esc(p.id) + '.jpg" alt="' + esc(p.name) + '" width="800" height="1000" loading="lazy">' +
        '<div class="body"><h3>' + esc(p.name) + "</h3>" + price(p) + '<div class="mt-auto d-grid">' + pick("poster", p.name, "Order", p.name) + "</div></div></div></div>";
    });
    $("poster-count").textContent = list.length + (list.length === 1 ? " poster" : " posters");
  });
  options("f-poster", A.posters.map(function (p) { return p.name; }).concat("Something else"));

  /* ---------- Photo gifts ---------- */
  fill("gift-grid", A.gifts, function (g) {
    var amount = "₹" + Number(g.price).toLocaleString("en-IN");
    return '<div class="col-6 col-md-4 col-lg-3"><div class="tile static"><img src="assets/images/gifts/' + esc(g.id) + '.jpg" alt="' + esc(g.name) + '" width="600" height="600" loading="lazy">' +
      '<div class="body"><h3>' + esc(g.name) + "</h3><span><span class=\"price\">" + (g.upTo ? amount + " to ₹" + esc(g.upTo) : "From " + amount) + "</span>" +
      (g.sample ? ' <span class="tag-sample">sample</span>' : "") + '</span><div class="mt-auto d-grid">' + pick("gift", g.name, "Order", g.name) + "</div></div></div></div>";
  });
  fill("polaroid-prices", A.polaroid, function (r) {
    return "<tr><th scope=\"row\">" + esc(r.qty) + "</th><td class=\"price text-end\">₹" + Number(r.each) + " / photo</td></tr>";
  });
  options("f-gift", A.gifts.map(function (g) { return g.name; }).concat("Polaroid prints", "Something else"));

  /* ---------- Shared behaviour ---------- */
  document.addEventListener("click", function (e) {
    var p = e.target.closest("[data-pick]");
    if (p) {
      var field = document.querySelector('#enquiry [name="' + p.dataset.pick + '"]');
      field.value = p.dataset.value;
      field.dispatchEvent(new Event("input", { bubbles: true })); // hides an older "sent" panel
      var note = $("picked");
      if (!note) {
        $("enquiry-title").parentNode.insertAdjacentHTML("beforeend", '<p class="picked" id="picked" role="status"></p>');
        note = $("picked");
      }
      note.textContent = "Selected: " + p.dataset.value;
      field.addEventListener("change", function () { note.textContent = ""; }, { once: true });
      $("enquiry").scrollIntoView();
      // focus a field that is on screen: the first required one still empty
      var next = Array.prototype.filter.call(field.form.elements, function (el) { return el.required && !el.value; })[0];
      (next || field).focus({ preventScroll: !!next });
      return;
    }
    var shot = e.target.closest(".shot");
    if (shot && window.bootstrap) {
      $("viewer-img").src = shot.dataset.src;
      $("viewer-img").alt = shot.dataset.label;
      $("viewer-title").textContent = shot.dataset.label;
      // Bootstrap does not return focus when the dialog is opened from script
      $("viewer").addEventListener("hidden.bs.modal", function () { shot.focus(); }, { once: true });
      window.bootstrap.Modal.getOrCreateInstance($("viewer")).show();
    }
  });
})();
