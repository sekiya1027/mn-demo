// トップのメインビジュアル(現行 uc-mainview-manager の mainview-slider.js / mainview-video.js と同じ動き)
// - スライダー: 9 秒ごとに次のスライドへ(フェード 1 秒)。表示中のスライドのズーム(1.2 → 1.0 倍、8 秒)は CSS が .active で始める
// - 動画: 画面幅に合う方だけ再生する(もう片方は止める)
(function () {
  var slides = Array.prototype.slice.call(document.querySelectorAll(".mv-slider > .mv-slide"));
  if (slides.length > 1) {
    var current = 0;
    setInterval(function () {
      slides[current].classList.remove("active");
      current = (current + 1) % slides.length;
      slides[current].classList.add("active");
    }, 9000);
  }

  var sp = document.querySelector(".mv-video-sp");
  var pc = document.querySelector(".mv-video-pc");
  if (sp && pc) {
    var mq = window.matchMedia("(max-width: 767px)");
    var update = function () {
      var show = mq.matches ? sp : pc;
      var hide = mq.matches ? pc : sp;
      hide.pause();
      show.play().catch(function () {});
    };
    update();
    mq.addEventListener("change", update);
  }
})();
