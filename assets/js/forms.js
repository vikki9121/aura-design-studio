/* Enquiry forms: check the fields, then put them into a WhatsApp message. */
(function () {
  "use strict";
  var A = window.AURA, U = window.AuraUtil;
  var $ = function (id) { return document.getElementById(id); };
  var form = document.querySelector("form[data-enquiry]");
  if (!form) return;

  // No past dates.
  var date = form.querySelector('input[type="date"]');
  var today = function () {
    var d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  };
  if (date) date.min = today();

  var links = [], pending = 0;
  if (form.hasAttribute("data-photos") && window.AuraUpload && window.AuraUpload.enabled()) {
    var box = document.createElement("div");
    box.className = "col-12";
    box.innerHTML = '<label class="form-label" for="f-photos">Your photos (optional)</label>' +
      '<input class="form-control" id="f-photos" type="file" accept="image/*" multiple>' +
      '<p class="small text-muted-aura mt-1 mb-0" role="status">Photos are uploaded and sent to us as links.</p>';
    form.querySelector(".row").appendChild(box);
    var note = box.querySelector("p");
    box.querySelector("input").addEventListener("change", function () {
      var files = Array.prototype.slice.call(this.files, 0, 20), failed = 0;
      this.value = "";
      pending += files.length;
      note.textContent = "Uploading...";
      files.forEach(function (file) {
        window.AuraUpload.send(file).then(function (url) { links.push(url); }, function () { failed++; }).then(function () {
          if (--pending) return;
          note.textContent = links.length + " photo(s) uploaded." + (failed ? " " + failed + " failed: attach those in WhatsApp." : "");
        });
      });
    });
  }

  var message = function () {
    var lines = Array.prototype.filter.call(form.elements, function (el) { return el.name && el.value; }).map(function (el) {
      var value = el.type === "date" ? el.value.split("-").reverse().join("-") : el.value;
      return form.querySelector('label[for="' + el.id + '"]').dataset.label + ": " + value;
    });
    return "Hello " + A.business.name + ", " + form.getAttribute("data-enquiry") + "\n\n" + lines.join("\n") + (links.length ? "\nPhotos:\n" + links.join("\n") : "");
  };

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    Array.prototype.forEach.call(form.elements, function (el) {
      if (el.name && el.type !== "date" && el.tagName !== "SELECT") el.value = el.value.trim();
    });
    var phone = form.elements.phone;
    phone.setCustomValidity(/^(\+?91[\s-]?|0)?[6-9]\d{4}[\s-]?\d{5}$/.test(phone.value) ? "" : "Invalid");
    form.classList.add("was-validated");
    if (!form.checkValidity()) {
      form.querySelector(":invalid").focus();
      return;
    }
    if (pending) return window.alert("Your photos are still uploading. Please wait a moment.");
    var text = message(), link = U.waLink(text), ready = link.indexOf("https://wa.me/") === 0;
    $("sent").hidden = false;
    $("message").value = text;
    $("sent-note").textContent = ready
      ? "WhatsApp is opening. Press send there. If it did not open, use the button below."
      : "Our WhatsApp number has not been added yet, so copy your enquiry below.";
    $("open-wa").hidden = !ready;
    if (ready) {
      $("open-wa").href = link;
      window.open(link, "_blank", "noopener");
    }
    $("copy").textContent = "Copy details";
    $("sent").scrollIntoView({ block: "center" });
  });
  form.elements.phone.addEventListener("input", function () { this.setCustomValidity(""); });
  form.addEventListener("input", function () { $("sent").hidden = true; });

  $("copy").addEventListener("click", function () {
    var box = $("message"), button = this;
    var done = function () { button.textContent = "Copied"; };
    var fallback = function () { box.select(); if (document.execCommand("copy")) done(); };
    if (navigator.clipboard) navigator.clipboard.writeText(box.value).then(done, fallback);
    else fallback();
  });
})();
