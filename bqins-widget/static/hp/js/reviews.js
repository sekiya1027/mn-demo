// 口コミの投稿フォーム(現行 uc-cast-manager の js/krc-reviews.js と同じ星評価)。
// あわせて、表示してから送信までの時間(ミリ秒)を krc_elapsed に入れる(3 秒未満の送信はサーバーが断る)
(function () {
  "use strict";
  var shownAt = Date.now();

  function updateGroupVisual(group) {
    var hidden = group && group.parentNode && group.parentNode.querySelector('input[type="hidden"]');
    var value = hidden ? parseInt(hidden.value || "0", 10) : 0;
    group.querySelectorAll(".krc-star").forEach(function (s) {
      var v = parseInt(s.getAttribute("data-value"), 10) || 0;
      s.classList.toggle("active", v <= value);
      s.setAttribute("aria-pressed", v <= value ? "true" : "false");
    });
  }

  document.addEventListener("click", function (e) {
    var btn = e.target && e.target.closest && e.target.closest(".krc-star");
    if (!btn) return;
    var group = btn.closest(".krc-stars");
    var hidden = group && group.parentNode && group.parentNode.querySelector('input[type="hidden"]');
    if (!hidden) return;
    e.preventDefault();
    hidden.value = parseInt(btn.getAttribute("data-value"), 10) || 0;
    updateGroupVisual(group);
  });

  document.addEventListener("submit", function (e) {
    var form = e.target;
    if (!form || !form.classList || !form.classList.contains("krc-review-form")) return;
    var elapsed = form.querySelector('input[name="krc_elapsed"]');
    if (elapsed) elapsed.value = String(Date.now() - shownAt);
    // 星が付いていない評価があれば送らない(hidden の required はブラウザが検査しないため)
    var missing = Array.prototype.slice.call(form.querySelectorAll('.krc-rating-field input[type="hidden"]')).filter(function (i) {
      return !i.value;
    });
    if (missing.length) {
      e.preventDefault();
      alert("星の評価を選んでください。");
    }
  });

  document.querySelectorAll(".krc-rating-field .krc-stars").forEach(updateGroupVisual);
})();
