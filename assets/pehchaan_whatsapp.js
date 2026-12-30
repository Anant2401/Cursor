/* One place for the WhatsApp number used on every tool page. */
(function () {
  var NUMBER = "919650322022";
  function url(text) { return "https://wa.me/" + NUMBER + "?text=" + encodeURIComponent(text); }
  window.PehchaanWhatsApp = { url: url };
  document.addEventListener("DOMContentLoaded", function () {
    var tool = document.title.split(" – ")[0].trim();
    document.querySelectorAll(".contact-help-card").forEach(function (card) {
      if (card.querySelector(".pc-wa")) return;
      var a = document.createElement("a");
      a.className = "pc-wa";
      a.href = url("Hello Pehchaan Careers, I was using " + tool + " and need help with ");
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = "Chat on WhatsApp";
      card.appendChild(a);
      var s = document.createElement("a");
      s.className = "pc-wa pc-wa-share";
      s.href = "https://wa.me/?text=" + encodeURIComponent(tool + ": a free tool for students. No login. " + location.origin + location.pathname);
      s.target = "_blank";
      s.rel = "noopener noreferrer";
      s.textContent = "Share this tool with a friend";
      card.appendChild(s);
    });
  });
})();
