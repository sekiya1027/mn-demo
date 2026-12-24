/* CAT's Eye. — 猫の目は、いまの時刻で開き方と瞳孔の細さが変わる。
   受付 11:00〜26:00 / 営業 12:00〜27:00（日本時間）。?t=15 のように付けると、その時刻の見え方を確認できる。 */
(function () {
  // メニュー
  var btn = document.getElementById('nav-btn'), nav = document.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var on = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', on ? 'true' : 'false');
      btn.textContent = on ? 'とじる' : 'メニュー';
    });
  }

  var eye = document.getElementById('eye');
  if (!eye) return;
  var now = document.getElementById('status-now'), sub = document.getElementById('status-sub');

  function jstHour() {
    var m = /[?&]t=(\d{1,2}(?:\.\d+)?)/.exec(location.search);
    if (m) return parseFloat(m[1]);
    var d = new Date(Date.now() + (new Date().getTimezoneOffset() + 540) * 60000);
    return d.getHours() + d.getMinutes() / 60;
  }
  var h = jstHour();
  var hh = h < 3 ? h + 24 : h; // 0〜3時は前日の24〜27時として扱う
  var open, t1, t2;
  if (hh >= 11 && hh < 26) { open = 1; t1 = 'ただいま受付中です'; t2 = '本日のご予約は 26:00 まで承ります'; }
  else if (hh >= 26 && hh < 27) { open = 0.6; t1 = '本日の受付は終了しました'; t2 = '営業は 27:00 まで。明日の受付は 11:00 からです'; }
  else { open = 0.34; t1 = 'ただいま受付時間外です'; t2 = '受付は 11:00 から。WEB予約は24時間お送りいただけます'; }
  // 猫の瞳孔：明るい昼は細く、夜は丸く
  var pupil = (h >= 20 || h < 5) ? 0.9 : h >= 18 ? 0.62 : h >= 16 ? 0.36 : h >= 11 ? 0.15 : 0.3;
  if (now) now.textContent = t1;
  if (sub) sub.textContent = t2;
  eye.style.setProperty('--pupil', pupil);

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { eye.style.setProperty('--open', open); return; }

  // ページを開いたとき、一度だけ目がひらく
  setTimeout(function () { eye.style.setProperty('--open', open); }, 350);

  // ゆっくりまばたき（猫のあいさつ）
  setInterval(function () {
    if (document.hidden) return;
    eye.classList.add('blink');
    eye.style.setProperty('--open', 0.04);
    setTimeout(function () { eye.style.setProperty('--open', open); }, 460);
    setTimeout(function () { eye.classList.remove('blink'); }, 1100);
  }, 11000);

  // 視線：PC はポインタを、スマホはスクロールを目で追う
  function look(x, y) { eye.style.setProperty('--lx', x + 'px'); eye.style.setProperty('--ly', y + 'px'); }
  if (window.matchMedia && matchMedia('(pointer: fine)').matches) {
    window.addEventListener('pointermove', function (e) {
      var r = eye.getBoundingClientRect();
      var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      look(Math.max(-22, Math.min(22, dx / 28)), Math.max(-12, Math.min(12, dy / 28)));
    }, { passive: true });
  } else {
    window.addEventListener('scroll', function () { look(0, Math.min(14, window.scrollY / 22)); }, { passive: true });
  }
})();
