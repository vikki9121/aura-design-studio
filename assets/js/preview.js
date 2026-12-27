/* Product page: photo upload, crop, zoom, rotate, live frame preview, add to cart. */
(function () {
  "use strict";
  var A = window.AURA, U = window.AuraUtil, esc = U.esc;
  var $ = function (id) { return document.getElementById(id); };

  var product = U.product(new URLSearchParams(location.search).get("id"));
  if (!product) {
    $("product").hidden = true;
    $("missing").hidden = false;
    var robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex";
    document.head.appendChild(robots);
    return;
  }
  $("missing").remove();

  var MAX_SIDE = 2400;       // larger photos are scaled down to keep phones responsive
  var LOW_DPI = 150;
  var sizeKeys = Object.keys(product.prices);
  var wanted = new URLSearchParams(location.search).get("size");
  var state = { size: sizeKeys.indexOf(wanted) > -1 ? wanted : sizeKeys[0], orientation: "portrait", slot: 0, slots: [] };
  var total = product.grid[0] * product.grid[1];
  for (var i = 0; i < total; i++) state.slots.push(null);

  var canvas = $("preview"), ctx = canvas.getContext("2d");
  var rects = [], ppi = 60;

  /* ---------- Page text ---------- */
  document.title = product.name + " | " + A.business.name;
  document.querySelector('meta[name="description"]').content = product.name + ": " + product.text + " Add your photo, preview it and order on WhatsApp.";
  $("crumb").textContent = product.name;
  $("name").textContent = product.name;
  $("text").textContent = product.text;
  // Links to the other designs, so a customer who came straight here can switch.
  $("text").insertAdjacentHTML("afterend", '<nav class="design-switch" aria-label="Frame design">' + A.frames.map(function (f) {
    return '<a class="chip" href="product.html?id=' + encodeURIComponent(f.id) + '"' + (f.id === product.id ? ' aria-current="page"' : "") + ">" + window.AuraUtil.esc(f.name) + "</a>";
  }).join("") + "</nav>");
  // Slide the row so the design being customised is in view.
  var sw = document.querySelector(".design-switch"), on = sw.querySelector("[aria-current]");
  sw.scrollLeft += on.getBoundingClientRect().left - sw.getBoundingClientRect().left;
  $("file").multiple = total > 1;
  $("upload-label").textContent = total > 1 ? "Add " + total + " photos" : "Add your photo";

  $("sizes").innerHTML = sizeKeys.map(function (k, n) {
    return '<input type="radio" class="choice-input" name="size" id="size-' + esc(k) + '" value="' + esc(k) + '"' + (k === state.size ? " checked" : "") + ">" +
      '<label class="choice" for="size-' + esc(k) + '"><span>' + esc(A.sizes[k].label) + "</span><strong>" + U.money(product.prices[k]) + "</strong></label>";
  }).join("");

  /* ---------- Geometry ---------- */
  var layout = function () {
    var s = A.sizes[state.size], land = state.orientation === "landscape";
    var wIn = land ? s.h : s.w, hIn = land ? s.w : s.h;
    ppi = 900 / Math.max(wIn, hIn);
    canvas.width = Math.round(wIn * ppi);
    canvas.height = Math.round(hIn * ppi);
    var cols = land ? product.grid[1] : product.grid[0];
    var rows = land ? product.grid[0] : product.grid[1];
    var edge = (0.75 + product.mat) * ppi, gap = total > 1 ? 0.25 * ppi : 0;
    var w = (canvas.width - 2 * edge - gap * (cols - 1)) / cols;
    var h = (canvas.height - 2 * edge - gap * (rows - 1)) / rows;
    rects = [];
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) rects.push({ x: edge + c * (w + gap), y: edge + r * (h + gap), w: w, h: h });
    }
  };

  // Scale that covers the slot at the chosen angle, and keeps the photo from leaving gaps.
  var fit = function (p, r) {
    var t = (p.turn + p.tilt) * Math.PI / 180, cos = Math.cos(t), sin = Math.sin(t);
    var needW = r.w * Math.abs(cos) + r.h * Math.abs(sin);
    var needH = r.w * Math.abs(sin) + r.h * Math.abs(cos);
    var scale = Math.max(needW / p.img.width, needH / p.img.height) * p.zoom;
    var maxU = Math.max(0, (p.img.width * scale - needW) / 2);
    var maxV = Math.max(0, (p.img.height * scale - needH) / 2);
    // Pan is stored as a fraction of the slot so it survives size changes.
    var dx = p.x * r.w, dy = p.y * r.h;
    var u = Math.min(maxU, Math.max(-maxU, dx * cos + dy * sin));
    var v = Math.min(maxV, Math.max(-maxV, -dx * sin + dy * cos));
    p.x = (u * cos - v * sin) / r.w;
    p.y = (u * sin + v * cos) / r.h;
    return { scale: scale, angle: t };
  };

  /* ---------- Drawing ---------- */
  var draw = function (forExport) {
    var W = canvas.width, H = canvas.height, f = 0.75 * ppi;
    ctx.fillStyle = product.frame;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = product.mat || total > 1 ? "#f7f4ee" : "#222222";
    ctx.fillRect(f, f, W - 2 * f, H - 2 * f);
    // light and shade on the frame edge
    ctx.lineWidth = Math.max(2, f * 0.12);
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.strokeRect(ctx.lineWidth / 2, ctx.lineWidth / 2, W - ctx.lineWidth, H - ctx.lineWidth);
    ctx.strokeStyle = "rgba(0,0,0,0.35)";
    ctx.strokeRect(f, f, W - 2 * f, H - 2 * f);

    rects.forEach(function (r, n) {
      var p = state.slots[n];
      ctx.save();
      ctx.beginPath();
      ctx.rect(r.x, r.y, r.w, r.h);
      ctx.clip();
      if (p) {
        var g = fit(p, r);
        ctx.translate(r.x + r.w / 2 + p.x * r.w, r.y + r.h / 2 + p.y * r.h);
        ctx.rotate(g.angle);
        ctx.scale(g.scale, g.scale);
        ctx.drawImage(p.img, -p.img.width / 2, -p.img.height / 2);
      } else {
        ctx.fillStyle = "#3a3732";
        ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.fillStyle = "#ffffff";
        ctx.font = "600 " + Math.round(Math.min(r.w, r.h) * 0.09) + "px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(total > 1 ? "Photo " + (n + 1) : "Your photo", r.x + r.w / 2, r.y + r.h / 2);
      }
      ctx.restore();
      if (!forExport && total > 1 && n === state.slot) {
        ctx.strokeStyle = "#f5b700";
        ctx.lineWidth = 8;
        ctx.strokeRect(r.x + 4, r.y + 4, r.w - 8, r.h - 8);
      }
    });
  };

  var lowResolution = function () {
    return state.slots.map(function (p, n) {
      if (!p) return 0;
      var r = rects[n], g = fit(p, r);
      return (ppi / g.scale) * p.shrink < LOW_DPI ? n + 1 : 0;
    }).filter(Boolean);
  };

  var refresh = function () {
    draw();
    var p = state.slots[state.slot];
    canvas.classList.toggle("has-photo", !!p);
    $("tools").disabled = !p;
    $("upload-label").textContent = total === 1 ? (p ? "Change photo" : "Add your photo")
      : p ? "Change photo " + (state.slot + 1) : "Add " + (state.slots.some(Boolean) ? "more photos" : total + " photos");
    $("zoom").value = p ? p.zoom : 1;
    $("tilt").value = p ? p.tilt : 0;
    var price = product.prices[state.size];
    document.querySelectorAll("[data-price]").forEach(function (el) { el.innerHTML = U.money(price) + U.sampleTag(product); });
    var low = lowResolution();
    $("warning").hidden = !low.length;
    $("warning").textContent = low.length ? (total > 1 ? "Photo " + low.join(", ") + ": may" : "This photo may") +
      " look soft at this size. Use the original file, zoom out, or choose a smaller size." : "";
    var added = state.slots.filter(Boolean).length;
    canvas.setAttribute("aria-label", "Frame preview, " + state.orientation + ", " + A.sizes[state.size].label + ", " + added + " of " + total + " photos added. Arrow keys move the photo, plus and minus zoom.");
    $("slot-picker").querySelectorAll("button").forEach(function (b, n) {
      b.setAttribute("aria-pressed", String(n === state.slot));
      b.textContent = "Photo " + (n + 1) + (state.slots[n] ? " ✓" : "");
    });
  };

  /* ---------- Loading photos ---------- */
  var readPhoto = function (file) {
    return new Promise(function (resolve, reject) {
      if (file.type && file.type.indexOf("image/") !== 0) return reject(new Error(file.name + " is not a photo. Choose a JPG, PNG or WebP image."));
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var shrink = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
        var c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(img.naturalWidth * shrink));
        c.height = Math.max(1, Math.round(img.naturalHeight * shrink));
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        // shrink: original pixels are 1/shrink times the working copy
        resolve({ img: c, file: file, name: file.name, shrink: 1 / shrink, x: 0, y: 0, zoom: 1, turn: 0, tilt: 0 });
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error("Could not open " + file.name + ". Choose a JPG, PNG or WebP image."));
      };
      img.src = url;
    });
  };

  var showError = function (message) {
    $("error").textContent = message;
    $("error").hidden = !message;
  };

  $("file").addEventListener("change", function () {
    var files = Array.prototype.slice.call(this.files, 0, total);
    var input = this;
    if (!files.length) return;
    showError(this.files.length > total && total > 1 ? "This frame holds " + total + " photos. Only the first " + total + " were used." : "");
    var target = state.slot;
    var queue = Promise.resolve();
    files.forEach(function (file) {
      queue = queue.then(function () {
        return readPhoto(file).then(function (photo) {
          state.slots[target] = photo;
          state.slot = target;
          var empty = state.slots.indexOf(null);
          target = empty > -1 ? empty : (target + 1) % total;
        }).catch(function (err) { showError(err.message); });
      });
    });
    queue.then(function () {
      var empty = state.slots.indexOf(null);
      if (empty > -1) state.slot = empty;
      $("added").hidden = true;
      input.value = "";
      refresh();
    });
  });

  /* ---------- Controls ---------- */
  if (total > 1) {
    $("slot-picker").hidden = false;
    $("slot-picker").innerHTML = state.slots.map(function () { return '<button type="button" class="chip"></button>'; }).join("");
    $("slot-picker").addEventListener("click", function (e) {
      var n = Array.prototype.indexOf.call(this.children, e.target.closest("button"));
      if (n > -1) { state.slot = n; refresh(); }
    });
  }

  var edit = function (change) {
    var p = state.slots[state.slot];
    if (!p) return;
    change(p);
    p.zoom = Math.min(4, Math.max(1, p.zoom));
    refresh();
  };
  $("zoom").addEventListener("input", function () { var v = Number(this.value); edit(function (p) { p.zoom = v; }); });
  $("tilt").addEventListener("input", function () { var v = Number(this.value); edit(function (p) { p.tilt = v; }); });
  $("rotate").addEventListener("click", function () { edit(function (p) { p.turn = (p.turn + 90) % 360; }); });
  $("reset").addEventListener("click", function () { edit(function (p) { p.x = p.y = p.turn = p.tilt = 0; p.zoom = 1; }); });

  $("sizes").addEventListener("change", function (e) { state.size = e.target.value; layout(); refresh(); });
  $("orientation").addEventListener("change", function (e) { state.orientation = e.target.value; layout(); refresh(); });

  // Drag to move, pinch to zoom.
  var pointers = new Map(), pinch = 0;
  var point = function (e) {
    var b = canvas.getBoundingClientRect(), k = canvas.width / b.width;
    return { x: (e.clientX - b.left) * k, y: (e.clientY - b.top) * k };
  };
  var spread = function () {
    var a = Array.from(pointers.values());
    return Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y);
  };
  canvas.addEventListener("pointerdown", function (e) {
    var at = point(e);
    pointers.set(e.pointerId, at);
    if (pointers.size === 2) pinch = spread();
    rects.forEach(function (r, n) {
      if (pointers.size === 1 && at.x >= r.x && at.x <= r.x + r.w && at.y >= r.y && at.y <= r.y + r.h) state.slot = n;
    });
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* synthetic events */ }
    refresh();
  });
  canvas.addEventListener("pointermove", function (e) {
    var last = pointers.get(e.pointerId);
    if (!last) return;
    var now = point(e);
    pointers.set(e.pointerId, now);
    edit(function (p) {
      var r = rects[state.slot];
      if (pointers.size === 2) {
        var d = spread();
        if (pinch) p.zoom *= d / pinch;
        pinch = d;
      } else {
        p.x += (now.x - last.x) / r.w;
        p.y += (now.y - last.y) / r.h;
      }
    });
  });
  ["pointerup", "pointercancel"].forEach(function (type) {
    canvas.addEventListener(type, function (e) { pointers.delete(e.pointerId); pinch = 0; });
  });
  canvas.addEventListener("keydown", function (e) {
    var move = { ArrowLeft: [-0.03, 0], ArrowRight: [0.03, 0], ArrowUp: [0, -0.03], ArrowDown: [0, 0.03] }[e.key];
    var zoom = { "+": 0.1, "=": 0.1, "-": -0.1 }[e.key];
    if (!state.slots[state.slot] || (!move && !zoom)) return;
    e.preventDefault();
    edit(function (p) {
      if (move) { p.x += move[0]; p.y += move[1]; } else { p.zoom += zoom; }
    });
  });

  /* ---------- Quantity ---------- */
  document.querySelectorAll("[data-step]").forEach(function (b) {
    b.addEventListener("click", function () {
      var now = parseInt($("qty").value, 10) || 1;
      $("qty").value = Math.min(20, Math.max(1, now + Number(b.dataset.step)));
    });
  });

  /* ---------- Save preview and add to cart ---------- */
  var snapshot = function (side, quality) {
    draw(true);
    var k = side / Math.max(canvas.width, canvas.height);
    var c = document.createElement("canvas");
    c.width = Math.round(canvas.width * k);
    c.height = Math.round(canvas.height * k);
    c.getContext("2d").drawImage(canvas, 0, 0, c.width, c.height);
    draw();
    return c.toDataURL("image/jpeg", quality);
  };

  $("download").addEventListener("click", function () {
    if (!state.slots.some(Boolean)) return showError("Add your photo first, then download the preview.");
    var a = document.createElement("a");
    a.href = snapshot(900, 0.9);
    a.download = "aura-preview-" + product.id + ".jpg";
    document.body.appendChild(a);
    a.click();
    a.remove();
  });

  $("add").addEventListener("click", function () {
    var missing = state.slots.filter(function (p) { return !p; }).length;
    if (missing) {
      showError(total > 1 ? "Add " + missing + " more photo" + (missing > 1 ? "s" : "") + " to fill the frame." : "Add your photo before adding to cart.");
      $("error").scrollIntoView({ block: "center" });
      return;
    }
    var qty = Math.min(20, Math.max(1, parseInt($("qty").value, 10) || 1));
    $("qty").value = qty;
    var item = {
      key: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      id: product.id, size: state.size, orientation: state.orientation, qty: qty,
      files: state.slots.map(function (p) { return p.name; }),
      thumb: snapshot(360, 0.75)
    };
    var up = window.AuraUpload;
    if (!up.enabled()) return keep(item);
    var button = this, label = button.textContent;
    button.disabled = true;
    button.textContent = "Adding to cart...";
    showError("");
    var photos = state.slots.map(function (p) { return p.sent || (p.sent = up.send(p.file).catch(function (err) { p.sent = null; throw err; })); });
    photos.push(up.send(snapshot(1000, 0.82)));
    Promise.all(photos).then(function (links) {
      item.preview = links.pop();
      item.links = links;
      keep(item);
    }, function () {
      keep(item);
      showError("Your photo could not be uploaded. It is in your cart: please attach the photo in WhatsApp.");
    }).then(function () {
      button.disabled = false;
      button.textContent = label;
    });
  });

  var keep = function (item) {
    try {
      var cart = U.readCart();
      cart.push(item);
      localStorage.setItem("aura.cart", JSON.stringify(cart));
    } catch (err) {
      return showError("Your browser could not save the cart. Remove some cart items, or turn off private browsing.");
    }
    showError("");
    U.updateCart();
    $("added").hidden = false;
    $("added").scrollIntoView({ block: "center" });
  };

  layout();
  refresh();
})();
