/* Cart page: items, quantities, customer details and the WhatsApp order message. */
(function () {
  "use strict";
  var A = window.AURA, U = window.AuraUtil, esc = U.esc;
  var $ = function (id) { return document.getElementById(id); };

  // Prices always come from config.js, never from the saved cart.
  var items = function () {
    return U.readCart().filter(function (i) {
      var p = U.product(i.id);
      return p && p.prices[i.size] != null;
    });
  };
  // A shown message goes out of date as soon as the cart or details change.
  var stale = function () { $("sent").hidden = true; };
  var save = function (list) {
    stale();
    localStorage.setItem("aura.cart", JSON.stringify(list));
    U.updateCart();
    render();
  };

  var render = function () {
    var list = items(), sum = 0, sample = false;
    $("empty").hidden = list.length > 0;
    $("filled").hidden = list.length === 0;
    $("lines").innerHTML = list.map(function (i, n) {
      var p = U.product(i.id), line = p.prices[i.size] * i.qty;
      sum += line;
      sample = sample || p.sample;
      var label = esc(p.name) + ", item " + (n + 1);
      var thumb = /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(i.thumb) ? i.thumb : "";
      return '<li class="cart-line" data-key="' + esc(i.key) + '">' +
        '<img src="' + thumb + '" alt="Your preview of ' + label + '">' +
        "<div><h2 class=\"h3 mb-1\"><a href=\"product.html?id=" + encodeURIComponent(p.id) + "\">" + esc(p.name) + "</a></h2>" +
        '<p class="small text-muted-aura mb-1">' + esc(A.sizes[i.size].label) + ", " + esc(i.orientation) + "</p>" +
        '<p class="small text-muted-aura mb-2 text-break">Photos: ' + esc((i.files || []).join(", ")) + "</p>" +
        '<p class="price mb-2">' + U.money(line) + U.sampleTag(p) + "</p>" +
        '<div class="d-flex flex-wrap gap-2 align-items-center">' +
          '<div class="qty-step" role="group" aria-label="Quantity for ' + label + '">' +
            '<button type="button" class="btn btn-gold" data-act="less" aria-label="Decrease quantity"' + (i.qty <= 1 ? " disabled" : "") + ">−</button>" +
            "<output>" + i.qty + "</output>" +
            '<button type="button" class="btn btn-gold" data-act="more" aria-label="Increase quantity"' + (i.qty >= 20 ? " disabled" : "") + ">+</button></div>" +
          '<button type="button" class="link-btn" data-act="remove">Remove</button>' +
          (thumb ? '<a class="link-btn" href="' + thumb + '" download="aura-preview-' + (n + 1) + '.jpg">Save preview</a>' : "") +
        "</div></div></li>";
    }).join("");
    $("total").innerHTML = U.money(sum) + (sample ? ' <span class="tag-sample">sample</span>' : "");
  };

  $("lines").addEventListener("click", function (e) {
    var b = e.target.closest("[data-act]");
    if (!b) return;
    var key = b.closest("[data-key]").dataset.key, act = b.dataset.act, list = items();
    list = list.filter(function (i) { return !(act === "remove" && i.key === key); });
    list.forEach(function (i) {
      if (i.key === key) i.qty = Math.min(20, Math.max(1, i.qty + (act === "more" ? 1 : -1)));
    });
    save(list);
    var again = $("lines").querySelector('[data-key="' + key + '"] [data-act="' + act + '"]:not(:disabled)');
    if (again) again.focus();
  });

  var message = function (form) {
    var sum = 0, sample = false;
    var attach = false, up = window.AuraUpload;
    var lines = items().map(function (i, n) {
      var p = U.product(i.id), line = p.prices[i.size] * i.qty;
      sum += line;
      sample = sample || p.sample;
      var links = (i.links || []).filter(up.isLink);
      var sent = links.length === (i.files || []).length && links.length > 0;
      attach = attach || !sent;
      return (n + 1) + ". " + p.name + "\n   Size: " + A.sizes[i.size].label + ", " + i.orientation +
        "\n   Quantity: " + i.qty + ", " + U.money(line) + (up.isLink(i.preview) ? "\n   Preview: " + i.preview : "") +
        (sent ? "\n   Photo: " + links.join("\n   Photo: ") : "\n   Photos: " + (i.files || []).join(", "));
    });
    var v = function (name) { return form.elements[name].value.trim(); };
    return "Hello " + A.business.name + ", I would like to order:\n\n" + lines.join("\n") +
      "\n\nTotal: " + U.money(sum) + (sample ? " (sample prices, please confirm)" : "") +
      "\n\nName: " + v("name") + "\nPhone: " + v("phone") + "\nAddress: " + v("address") + "\nCity: " + v("city") + " - " + v("pincode") +
      (v("note") ? "\nNote: " + v("note") : "") +
      (attach ? "\n\nI will attach my photos and preview here." : "");
  };

  var form = $("checkout");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    Array.prototype.forEach.call(form.elements, function (el) {
      if (el.name) el.value = el.value.trim();
    });
    var phone = form.elements.phone;
    phone.setCustomValidity(/^(\+?91[\s-]?|0)?[6-9]\d{4}[\s-]?\d{5}$/.test(phone.value) ? "" : "Invalid");
    form.classList.add("was-validated");
    if (!form.checkValidity()) {
      form.querySelector(":invalid").focus();
      return;
    }
    if (!items().length) return render();

    var text = message(form), link = U.waLink(text), ready = link.indexOf("https://wa.me/") === 0;
    $("sent").hidden = false;
    $("message").value = text;
    $("sent-note").textContent = ready
      ? "WhatsApp is opening. " + (/I will attach/.test(text) ? "Attach your photos there and press send." : "Press send there.") + " If it did not open, use the button below."
      : "Our WhatsApp number has not been added yet, so copy the order details below.";
    $("open-wa").hidden = !ready;
    if (ready) {
      $("open-wa").href = link;
      window.open(link, "_blank", "noopener");
    }
    $("copy").textContent = "Copy details";
    $("sent").scrollIntoView({ block: "center" });
  });
  form.elements.phone.addEventListener("input", function () { this.setCustomValidity(""); });

  $("copy").addEventListener("click", function () {
    var box = $("message"), button = this;
    var done = function () { button.textContent = "Copied"; };
    var fallback = function () { box.select(); if (document.execCommand("copy")) done(); };
    if (navigator.clipboard) navigator.clipboard.writeText(box.value).then(done, fallback);
    else fallback();
  });
  $("clear").addEventListener("click", function () {
    if (window.confirm("Remove all items from your cart?")) save([]);
  });

  form.addEventListener("input", stale);
  window.addEventListener("storage", function () { stale(); render(); });
  render();
})();
