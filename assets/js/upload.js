/* Sends customer photos to Cloudinary so the WhatsApp message can carry links.
   Off until upload.cloudName and upload.preset are filled in config.js. */
(function () {
  "use strict";
  var LIMIT = 10 * 1024 * 1024;   // Cloudinary free plan: largest image
  var cfg = function () { return window.AURA.upload || {}; };
  var enabled = function () { return !!(cfg().cloudName && cfg().preset); };

  // Only photos over the limit are re-saved smaller. Others go up untouched.
  var shrink = function (file) {
    if (file.size <= LIMIT) return Promise.resolve(file);
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error("unreadable")); };
      img.onload = function () {
        URL.revokeObjectURL(url);
        var attempt = function (side) {
          var k = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement("canvas");
          c.width = Math.round(img.naturalWidth * k);
          c.height = Math.round(img.naturalHeight * k);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          c.toBlob(function (blob) {
            if (!blob) return reject(new Error("unreadable"));
            if (blob.size <= LIMIT) return resolve(blob);
            attempt(Math.round(side * 0.85));
          }, "image/jpeg", 0.92);
        };
        attempt(6000);
      };
      img.src = url;
    });
  };

  var isLink = function (url) { return typeof url === "string" && url.indexOf("https://res.cloudinary.com/") === 0; };

  // Accepts a File, Blob or data: URL. Resolves to the photo's web address.
  var send = function (file) {
    var ready = typeof file === "string" ? Promise.resolve(file) : shrink(file);
    return ready.then(function (body) {
      var data = new FormData();
      data.append("file", body);
      data.append("upload_preset", cfg().preset);
      return fetch("https://api.cloudinary.com/v1_1/" + encodeURIComponent(cfg().cloudName) + "/image/upload", { method: "POST", body: data });
    }).then(function (res) {
      if (!res.ok) throw new Error("upload failed");
      return res.json();
    }).then(function (json) {
      if (!isLink(json.secure_url)) throw new Error("upload failed");
      return json.secure_url;
    });
  };

  // Pages say "your photo stays on your device" until uploads are on.
  if (enabled()) {
    document.querySelectorAll("[data-upload-text]").forEach(function (el) { el.textContent = el.getAttribute("data-upload-text"); });
  }

  window.AuraUpload = { enabled: enabled, send: send, isLink: isLink };
})();
