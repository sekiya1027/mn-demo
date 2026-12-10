// WP の記事の埋め込み(iframe.wp-embedded-content)を表示する。WP 本体の wp-embed.js と同じ動き:
// 埋め込み先のページが postMessage で送る高さに合わせ、最初の知らせで iframe を見せて引用(リンク)を隠す。
// 埋め込みは本文の中にだけあり、許可したホストの iframe(サニタイズ済み)だけが対象
(function () {
  "use strict";
  if (!document.querySelector || !window.addEventListener || typeof URL === "undefined") return;

  window.addEventListener("message", function (e) {
    var data = e.data;
    if (!data || typeof data !== "object" || !data.secret || !data.message || /[^a-zA-Z0-9]/.test(data.secret)) return;
    var iframes = document.querySelectorAll('iframe[data-secret="' + data.secret + '"]');
    var quotes = document.querySelectorAll('blockquote[data-secret="' + data.secret + '"]');
    for (var i = 0; i < iframes.length; i++) {
      var frame = iframes[i];
      if (e.source !== frame.contentWindow) continue;
      for (var q = 0; q < quotes.length; q++) quotes[q].style.display = "none";
      frame.removeAttribute("style");
      if (data.message === "height") {
        var h = parseInt(data.value, 10);
        frame.height = String(h > 1000 ? 1000 : h < 200 || isNaN(h) ? 200 : h);
      } else if (data.message === "link") {
        // 埋め込みの中のリンクは、同じホストのページだけをこのタブで開く
        var from = new URL(frame.getAttribute("src"));
        var to = new URL(data.value);
        if (/^https?:$/i.test(to.protocol) && to.host === from.host && document.activeElement === frame) window.top.location.href = data.value;
      }
    }
  });

  function ready() {
    var iframes = document.querySelectorAll("iframe.wp-embedded-content");
    for (var i = 0; i < iframes.length; i++) {
      var frame = iframes[i];
      var secret = frame.getAttribute("data-secret");
      if (!secret) {
        secret = Math.random().toString(36).substring(2, 12);
        frame.src += "#?secret=" + secret;
        frame.setAttribute("data-secret", secret);
      }
      // 読み込みが先に終わっていた iframe にも、高さを送り直してもらう
      frame.contentWindow.postMessage({ message: "ready", secret: secret }, "*");
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready);
  else ready();
})();
