/* Movie and series posters: pick, choose A5, A4 or A3, optionally plan a wall, order on WhatsApp. */
(function () {
  "use strict";
  var A = window.AURA, U = window.AuraUtil, esc = U.esc, S = A.posterShop;
  var $ = function (id) { return document.getElementById(id); };
  var BASE = "assets/images/posters/movies/";
  var SIZES = { A5: { w: 5.83, h: 8.27 }, A4: { w: 8.27, h: 11.69 }, A3: { w: 11.69, h: 16.54 } };
  var src = function (file) { return BASE + file.split("/").map(encodeURIComponent).join("/"); };

  var library = (window.POSTER_LIST || []).map(function (p) { return { id: p.file, name: p.name, category: p.category, url: src(p.file) }; });
  var picked = [];          // { key, id, name, url, size, custom, x, y, placed }
  var counter = 0, category = "all", shown = 12;

  var money = function (n) { return "₹" + Number(n).toLocaleString("en-IN"); };
  var find = function (id) { return library.filter(function (p) { return p.id === id; })[0]; };
  var priceText = function (size) { return S.prices[size] == null ? "Price on enquiry" : money(S.prices[size]); };
  var add = function (data) {
    if (picked.length >= S.max) { $("shop-note").textContent = "You can pick up to " + S.max + " posters in one order."; return false; }
    picked.push({ key: "k" + (++counter), id: data.id, name: data.name, url: data.url, custom: !!data.custom, size: data.size || "A4", x: 0, y: 0, placed: false });
    return true;
  };
  var save = function () {
    try {
      localStorage.setItem("aura.posters", JSON.stringify(picked.filter(function (p) { return !p.custom; }).map(function (p) { return { id: p.id, size: p.size }; })));
    } catch (e) { /* selection is kept until the page closes */ }
  };
  try {
    (JSON.parse(localStorage.getItem("aura.posters")) || []).forEach(function (s) {
      var p = find(s.id);
      if (p) add({ id: p.id, name: p.name, url: p.url, size: SIZES[s.size] ? s.size : "A4" });
    });
  } catch (e) { /* nothing saved */ }

  /* ---------- Library ---------- */
  var cats = [{ id: "all", name: "All" }].concat(S.categories);
  $("movie-filters").innerHTML = cats.map(function (c) { return '<button type="button" class="chip" data-id="' + esc(c.id) + '">' + esc(c.name) + "</button>"; }).join("");
  $("size-prices").textContent = Object.keys(SIZES).every(function (k) { return S.prices[k] == null; })
    ? "Prices on enquiry." : Object.keys(SIZES).map(function (k) { return k + ": " + priceText(k) + "."; }).join(" ");

  // Once a poster is picked, its card shows minus, the count and plus.
  var stepper = function (p, n) {
    var button = function (attr, sign, label) {
      return '<button type="button" class="btn btn-gold" ' + attr + '="' + esc(p.id) + '" aria-label="' + label + " " + esc(p.name) + '">' + sign + "</button>";
    };
    return '<div class="qty-step mt-auto">' + button("data-sub", "&minus;", "Remove one") + "<output>" + n + "</output>" + button("data-add", "+", "Add one more") + "</div>";
  };

  var drawLibrary = function () {
    var list = library.filter(function (p) { return category === "all" || p.category === category; });
    $("movie-grid").innerHTML = list.slice(0, shown).map(function (p) {
      var n = picked.filter(function (x) { return x.id === p.id; }).length;
      return '<div class="col-6 col-md-4 col-lg-3"><div class="tile static"><img class="poster-img" src="' + esc(p.url) + '" alt="' + esc(p.name) + ' poster" loading="lazy">' +
        '<div class="body"><h3>' + esc(p.name) + "</h3>" + (n ? stepper(p, n) :
          '<button type="button" class="btn btn-line mt-auto" data-add="' + esc(p.id) + '" aria-label="Add ' + esc(p.name) + '">Add</button>') +
        "</div></div></div>";
    }).join("") || '<p class="text-muted-aura">No posters in this group yet. Message us the title you want.</p>';
    $("movie-more").hidden = list.length <= shown;
    $("movie-filters").querySelectorAll(".chip").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.id === category)); });
  };

  /* ---------- Selection list ---------- */
  var drawPicked = function () {
    $("picked-empty").hidden = picked.length > 0;
    $("picked-area").hidden = picked.length === 0;
    $("picked-count").textContent = picked.length + (picked.length === 1 ? " poster" : " posters") + " selected";
    $("picked").innerHTML = picked.map(function (p, i) {
      return '<li class="picked-item" data-key="' + p.key + '"><img src="' + esc(p.url) + '" alt="">' +
        '<div><p class="mb-1 text-break">' + (i + 1) + ". " + esc(p.name) + "</p>" +
        '<div class="d-flex gap-2 flex-wrap align-items-center"><select class="form-select w-auto" data-size aria-label="Size of ' + esc(p.name) + '">' +
        Object.keys(SIZES).map(function (s) { return "<option" + (s === p.size ? " selected" : "") + ">" + s + "</option>"; }).join("") +
        '</select><span class="price">' + priceText(p.size) + '</span><button type="button" class="link-btn" data-remove>Remove</button></div></div></li>';
    }).join("");
    var priced = picked.every(function (p) { return S.prices[p.size] != null; });
    $("picked-total").textContent = priced ? money(total()) : "Price on enquiry";
  };
  var total = function () { return picked.reduce(function (t, p) { return t + (S.prices[p.size] || 0); }, 0); };
  var changed = function () {
    save();
    drawLibrary();
    drawPicked();
    if (!$("planner").hidden) drawWall();
    $("sent-posters").hidden = true;
  };

  $("movie-filters").addEventListener("click", function (e) {
    var b = e.target.closest(".chip");
    if (b) { category = b.dataset.id; shown = 12; drawLibrary(); }
  });
  $("movie-more").addEventListener("click", function () { shown += 12; drawLibrary(); });
  $("movie-grid").addEventListener("click", function (e) {
    var b = e.target.closest("[data-add], [data-sub]");
    if (!b) return;
    var p = find(b.dataset.add || b.dataset.sub), attr = b.dataset.add ? "data-add" : "data-sub";
    if (!p) return;
    if (attr === "data-sub") {
      var last = picked.filter(function (x) { return x.id === p.id; }).pop();
      if (!last) return;
      picked.splice(picked.indexOf(last), 1);
      $("shop-note").textContent = "";
    } else if (!add(p)) return;
    changed();
    var grid = $("movie-grid"), id = '="' + CSS.escape(p.id) + '"]';
    var again = grid.querySelector("[" + attr + id) || grid.querySelector("[data-add" + id);
    if (again) again.focus();
  });
  $("picked").addEventListener("change", function (e) {
    var item = pickedFrom(e.target);
    if (item && e.target.matches("[data-size]")) { item.size = e.target.value; changed(); }
  });
  $("picked").addEventListener("click", function (e) {
    var item = e.target.matches("[data-remove]") && pickedFrom(e.target);
    if (item) { picked.splice(picked.indexOf(item), 1); changed(); }
  });
  var pickedFrom = function (el) {
    var key = el.closest("[data-key]").dataset.key;
    return picked.filter(function (p) { return p.key === key; })[0];
  };

  /* ---------- Customer's own photo ---------- */
  $("own-file").addEventListener("change", function () {
    var input = this, failed = [];
    var jobs = Array.prototype.slice.call(input.files).map(function (file) {
      return new Promise(function (done) {
        if (file.type && file.type.indexOf("image/") !== 0) { failed.push(file.name); return done(); }
        var url = URL.createObjectURL(file), img = new Image();
        img.onload = function () {
          var k = Math.min(1, 900 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement("canvas");
          c.width = Math.max(1, Math.round(img.naturalWidth * k));
          c.height = Math.max(1, Math.round(img.naturalHeight * k));
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          URL.revokeObjectURL(url);
          if (add({ id: "own", name: file.name, url: c.toDataURL("image/jpeg", 0.85), custom: true }) && window.AuraUpload.enabled()) {
            var item = picked[picked.length - 1];
            item.sending = window.AuraUpload.send(file).then(function (link) { item.link = link; }, function () { /* attach by hand */ });
          }
          done();
        };
        img.onerror = function () { URL.revokeObjectURL(url); failed.push(file.name); done(); };
        img.src = url;
      });
    });
    Promise.all(jobs).then(function () {
      input.value = "";
      $("shop-note").textContent = failed.length ? "Could not open: " + failed.join(", ") + ". Use JPG, PNG or WebP." : "Added to your selection below.";
      changed();
    });
  });

  /* ---------- Wall planner (optional) ---------- */
  var wall = $("wall-plan");
  var wallSize = function () { var v = $("wall-size").value.split("x"); return { w: Number(v[0]), h: Number(v[1]) }; };
  var clamp = function (p) {
    var W = wallSize();
    p.x = Math.min(Math.max(0, p.x), W.w - SIZES[p.size].w);
    p.y = Math.min(Math.max(0, p.y), W.h - SIZES[p.size].h);
  };
  // Lays posters out in centred rows. "stagger" moves every second poster up or down.
  var arrange = function (style) {
    var W = wallSize(), gap = 2, rowGap = style === "stagger" ? 6 : 2;
    var perRow = style === "row" ? picked.length : Math.ceil(Math.sqrt(picked.length * W.w / W.h * 1.3));
    var rows = [];
    picked.forEach(function (p) {
      var row = rows[rows.length - 1];
      var width = row ? row.width + gap + SIZES[p.size].w : 0;
      if (!row || row.items.length >= perRow || width > W.w) rows.push(row = { items: [], width: SIZES[p.size].w, height: 0 });
      else row.width = width;
      row.items.push(p);
      row.height = Math.max(row.height, SIZES[p.size].h);
    });
    var all = rows.reduce(function (t, r) { return t + r.height; }, 0) + rowGap * (rows.length - 1);
    var y = Math.max(0, (W.h - all) / 2), n = 0;
    rows.forEach(function (r) {
      var x = Math.max(0, (W.w - r.width) / 2);
      r.items.forEach(function (p) {
        p.x = x;
        p.y = y + (r.height - SIZES[p.size].h) / 2 + (style === "stagger" ? (n++ % 2 ? 2.5 : -2.5) : 0);
        p.placed = true;
        clamp(p);
        x += SIZES[p.size].w + gap;
      });
      y += r.height + rowGap;
    });
    $("wall-warning").textContent = all > W.h ? "These posters do not all fit without overlapping. Choose a bigger wall or remove some." : "";
  };
  var drawWall = function () {
    var W = wallSize();
    wall.style.aspectRatio = W.w + " / " + W.h;
    if (picked.some(function (p) { return !p.placed; })) arrange("grid");
    wall.innerHTML = picked.map(function (p, i) {
      clamp(p);
      return '<button type="button" class="wall-poster" data-key="' + p.key + '" aria-label="Poster ' + (i + 1) + ", " + esc(p.name) + ", " + p.size + '. Drag or use arrow keys to move." style="' +
        "left:" + (p.x / W.w * 100) + "%;top:" + (p.y / W.h * 100) + "%;width:" + (SIZES[p.size].w / W.w * 100) + "%;height:" + (SIZES[p.size].h / W.h * 100) + '%">' +
        '<img src="' + esc(p.url) + '" alt="" draggable="false"><span>' + (i + 1) + "</span></button>";
    }).join("");
  };
  var place = function (el, p) {
    var W = wallSize();
    clamp(p);
    el.style.left = (p.x / W.w * 100) + "%";
    el.style.top = (p.y / W.h * 100) + "%";
  };
  var drag = null;
  wall.addEventListener("pointerdown", function (e) {
    var el = e.target.closest(".wall-poster");
    if (!el) return;
    drag = { el: el, item: pickedFrom(el), x: e.clientX, y: e.clientY };
    wall.appendChild(el);
    try { el.setPointerCapture(e.pointerId); } catch (err) { /* synthetic events */ }
  });
  wall.addEventListener("pointermove", function (e) {
    if (!drag) return;
    var k = wallSize().w / wall.clientWidth;
    drag.item.x += (e.clientX - drag.x) * k;
    drag.item.y += (e.clientY - drag.y) * k;
    drag.x = e.clientX;
    drag.y = e.clientY;
    place(drag.el, drag.item);
  });
  ["pointerup", "pointercancel"].forEach(function (t) { wall.addEventListener(t, function () { drag = null; }); });
  wall.addEventListener("keydown", function (e) {
    var move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    var el = e.target.closest(".wall-poster");
    if (!move || !el) return;
    e.preventDefault();
    var p = pickedFrom(el);
    p.x += move[0];
    p.y += move[1];
    place(el, p);
  });

  $("plan-toggle").addEventListener("click", function () {
    var open = $("planner").hidden;
    $("planner").hidden = !open;
    this.setAttribute("aria-expanded", String(open));
    this.textContent = open ? "Close wall planner" : "Plan my wall (optional)";
    if (open) drawWall();
  });
  $("wall-size").addEventListener("change", function () { arrange("grid"); drawWall(); });
  $("planner").addEventListener("click", function (e) {
    var b = e.target.closest("[data-layout]");
    if (b) { arrange(b.dataset.layout); drawWall(); }
  });

  // The wall as a picture. Throws when the page is opened straight from a folder.
  var wallImage = function () {
    var W = wallSize(), k = 1600 / W.w, c = document.createElement("canvas");
    c.width = 1600;
    c.height = Math.round(W.h * k);
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#d9d4cb";
    ctx.fillRect(0, 0, c.width, c.height);
    var els = Array.prototype.slice.call(wall.children);
    els.forEach(function (el, i) {
      var p = pickedFrom(el), img = el.querySelector("img"), w = SIZES[p.size].w * k, h = SIZES[p.size].h * k;
      var s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      ctx.drawImage(img, (img.naturalWidth - w / s) / 2, (img.naturalHeight - h / s) / 2, w / s, h / s, p.x * k, p.y * k, w, h);
      ctx.fillStyle = "#0b0b0b";
      ctx.fillRect(p.x * k, p.y * k, 40, 34);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 24px sans-serif";
      ctx.fillText(String(picked.indexOf(p) + 1), p.x * k + 10, p.y * k + 25);
    });
    return c.toDataURL("image/jpeg", 0.9);
  };

  $("wall-save").addEventListener("click", function () {
    try {
      var a = document.createElement("a");
      a.href = wallImage();
      a.download = "aura-wall-layout.jpg";
      document.body.appendChild(a);
      a.click();
      a.remove();
      $("wall-warning").textContent = "Layout saved.";
    } catch (err) {
      // Browsers block saving when the page is opened straight from a folder.
      $("wall-warning").textContent = "This browser cannot save the picture. Take a screenshot of the wall instead.";
    }
  });

  /* ---------- Order ---------- */
  var form = $("poster-order");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = form.elements.customer, phone = form.elements.mobile;
    name.value = name.value.trim();
    phone.setCustomValidity(/^(\+?91[\s-]?|0)?[6-9]\d{4}[\s-]?\d{5}$/.test(phone.value.trim()) ? "" : "Invalid");
    form.classList.add("was-validated");
    if (!form.checkValidity()) return form.querySelector(":invalid").focus();
    if (!picked.length) return;
    var up = window.AuraUpload, button = form.querySelector('[type="submit"]'), wantWall = $("want-wall").checked;
    var waits = picked.map(function (p) { return p.sending; });
    var layoutLink = "";
    if (up.enabled() && wantWall) {
      try {
        if ($("planner").hidden) $("plan-toggle").click();
        waits.push(up.send(wallImage()).then(function (link) { layoutLink = link; }, function () { /* attach by hand */ }));
      } catch (err) { /* picture cannot be made here */ }
    }
    // Open WhatsApp at once when nothing is uploading, so phones do not block it.
    if (!waits.some(Boolean)) return order(name, phone, wantWall, layoutLink);
    button.disabled = true;
    Promise.all(waits).then(function () {
      button.disabled = false;
      order(name, phone, wantWall, layoutLink);
    });
  });
  var order = function (name, phone, wantWall, layoutLink) {
    var priced = picked.every(function (p) { return S.prices[p.size] != null; });
    var attach = picked.some(function (p) { return p.custom && !p.link; });
    var text = "Hello " + A.business.name + ", I would like to order these posters:\n\n" +
      picked.map(function (p, i) { return (i + 1) + ". " + (p.custom ? "My own photo: " : "") + p.name + " (" + p.size + ")" + (p.link ? "\n   " + p.link : ""); }).join("\n") +
      "\n\nTotal: " + (priced ? money(total()) : "please send the price") +
      "\nName: " + name.value + "\nMobile: " + phone.value.trim() +
      "\n" + (wantWall ? "My wall layout (" + $("wall-size").selectedOptions[0].text + "): " + (layoutLink || "I will attach the picture.") : "No wall layout needed, just the posters.") +
      (attach ? "\nI will attach my own photos here." : "");
    var link = U.waLink(text), ready = link.indexOf("https://wa.me/") === 0;
    $("sent-posters").hidden = false;
    $("poster-message").value = text;
    $("poster-wa").hidden = !ready;
    if (ready) { $("poster-wa").href = link; window.open(link, "_blank", "noopener"); }
    $("sent-posters").scrollIntoView({ block: "center" });
  };
  form.elements.mobile.addEventListener("input", function () { this.setCustomValidity(""); });

  changed();
})();
