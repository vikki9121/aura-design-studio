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

  var message = function () {
    var lines = Array.prototype.filter.call(form.elements, function (el) { return el.name && el.value; }).map(function (el) {
      var value = el.type === "date" ? el.value.split("-").reverse().join("-") : el.value;
      return form.querySelector('label[for="' + el.id + '"]').dataset.label + ": " + value;
    });
    return "Hello " + A.business.name + ", " + form.getAttribute("data-enquiry") + "\n\n" + lines.join("\n");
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
