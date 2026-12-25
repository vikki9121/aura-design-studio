/* Home page: hanging frames that change with the headline, and the welcome pop-up. */
(function () {
  "use strict";
  var A = window.AURA, U = window.AuraUtil, esc = U.esc;
  var $ = function (id) { return document.getElementById(id); };
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Hanging frames ---------- */
  var slides = A.heroSlides, wall = $("wall"), tabs = $("slide-tabs");
  var current = 0, timer = null, paused = false, stopped = still;

  wall.innerHTML = [0, 1, 2].map(function () {
    return '<a class="hang"><svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M12 40L50 2L88 40"/></svg>' +
      '<span class="nail"></span><span class="pic"><img width="600" height="800" alt=""></span></a>';
  }).join("");
  tabs.innerHTML = slides.map(function (s) { return '<button type="button">' + esc(s.title) + "</button>"; }).join("");

  var show = function (n) {
    current = n;
    var s = slides[n];
    $("hero-title").textContent = s.title;
    $("hero-text").textContent = s.text;
    Array.prototype.forEach.call(wall.children, function (link, i) {
      var f = s.frames[i], p = typeof f === "string" ? U.product(f) : null, img = link.querySelector("img");
      link.href = p ? "product.html?id=" + encodeURIComponent(p.id) : f.href;
      img.src = "assets/images/home/hang-" + (n + 1) + "-" + (i + 1) + ".jpg";
      img.alt = p ? p.name : f.alt || "Photo frame";
      if (!still && img.animate) img.animate([{ opacity: 0 }, { opacity: 1 }], 500);
    });
    Array.prototype.forEach.call(tabs.children, function (b, i) { b.setAttribute("aria-pressed", String(i === n)); });
  };
  var schedule = function () {
    clearInterval(timer);
    if (!stopped) timer = setInterval(function () { if (!paused && !document.hidden) show((current + 1) % slides.length); }, 6000);
  };
  // Choosing a slide stops the automatic change, so the visitor stays in control.
  tabs.addEventListener("click", function (e) {
    var i = Array.prototype.indexOf.call(tabs.children, e.target.closest("button"));
    if (i < 0) return;
    stopped = true;
    show(i);
    schedule();
  });
  var hero = document.querySelector(".hero");
  ["mouseenter", "focusin"].forEach(function (t) { hero.addEventListener(t, function () { paused = true; }); });
  ["mouseleave", "focusout"].forEach(function (t) { hero.addEventListener(t, function () { paused = false; }); });
  show(0);
  schedule();

  /* ---------- Welcome pop-up, once per visit ---------- */
  var P = A.popup;
  if (!P || !P.enabled || !window.bootstrap) return;
  try { if (sessionStorage.getItem("aura.popup")) return; } catch (e) { return; }

  $("popup-title").textContent = P.title;
  $("popup-text").textContent = P.text;
  $("popup-points").innerHTML = P.points.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
  if (P.offer) { $("popup-offer").textContent = P.offer; $("popup-offer").hidden = false; }
  if (P.code) {
    $("popup-code").textContent = P.code;
    $("popup-coupon").hidden = false;
    $("popup-copy").addEventListener("click", function () {
      var b = this;
      var done = function () { b.textContent = "Copied"; };
      var select = function () { window.getSelection().selectAllChildren($("popup-code")); if (document.execCommand("copy")) done(); };
      if (navigator.clipboard) navigator.clipboard.writeText(P.code).then(done, select);
      else select();
    });
  }
  setTimeout(function () {
    // Do not interrupt someone who has the menu open.
    if (document.querySelector(".offcanvas.show")) return;
    try { sessionStorage.setItem("aura.popup", "1"); } catch (e) { return; }
    window.bootstrap.Modal.getOrCreateInstance($("welcome")).show();
  }, (P.delaySeconds || 4) * 1000);
})();
