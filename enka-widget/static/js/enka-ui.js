/* [DEMO] 艶華 HP の React 製 UI を最小限だけ再現 (ハンバーガー / バナースライダー / NEWS 開閉 / 絞り込み / 日付タブ / ギャラリー) */
(function () {
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  // ハンバーガー
  var btn = document.querySelector('button[aria-label="メニュー"]'), dr = document.getElementById('mn-drawer');
  if (btn && dr) {
    btn.addEventListener('click', function () { dr.style.display = 'block'; document.body.style.overflow = 'hidden'; });
    dr.addEventListener('click', function (e) { if (e.target === dr || e.target.closest('.mn-drawer-close')) { dr.style.display = 'none'; document.body.style.overflow = ''; } });
  }
  // TOP バナースライダー
  var hero = document.querySelector('[data-mn-hero]');
  if (hero) {
    var slides = $$('a', hero.querySelector('.relative.w-full')), dots = $$('[aria-label^="バナー"]', hero), cur = 0, tm;
    var accent = 'var(--pub-accent,#d4547a)';
    function show(i) {
      cur = (i + slides.length) % slides.length;
      slides.forEach(function (a, k) { a.style.opacity = k === cur ? '1' : '0'; a.style.pointerEvents = k === cur ? 'auto' : 'none'; });
      dots.forEach(function (d, k) { d.style.backgroundColor = k === cur ? accent : 'rgba(255, 255, 255, 0.35)'; });
    }
    function auto() { clearInterval(tm); tm = setInterval(function () { show(cur + 1); }, 5000); }
    var prev = hero.querySelector('[aria-label="前のバナー"]'), next = hero.querySelector('[aria-label="次のバナー"]');
    if (prev) prev.addEventListener('click', function () { show(cur - 1); auto(); });
    if (next) next.addEventListener('click', function () { show(cur + 1); auto(); });
    dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); auto(); }); });
    show(0); auto();
  }
  // NEWS 開閉 (line-clamp-2 を外す)
  $$('article > button[aria-expanded]').forEach(function (b) {
    b.addEventListener('click', function () {
      var open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      $$('.mn-clamp', b).forEach(function (s) { s.classList.toggle('line-clamp-2', !open); });
    });
  });
  // 一覧の絞り込み (すべて / 本日出勤 / 新人)
  var fbar = document.querySelector('[data-mn-filter]');
  if (fbar) {
    var fbtns = $$('button', fbar), cards = $$('a[data-mn-card]');
    var ON = fbtns[0].className, OFF = fbtns[1].className;
    fbtns.forEach(function (b, k) {
      b.addEventListener('click', function () {
        fbtns.forEach(function (x, j) { x.className = j === k ? ON : OFF; x.setAttribute('aria-pressed', j === k ? 'true' : 'false'); });
        cards.forEach(function (c) {
          var ok = k === 0 || (k === 1 && c.hasAttribute('data-today')) || (k === 2 && c.hasAttribute('data-new'));
          c.style.display = ok ? '' : 'none';
        });
      });
    });
  }
  // 出勤表の日付タブ (デモは本日分のみ。他の日は本番 HP へ誘導)
  var dbar = document.querySelector('[data-mn-days]');
  if (dbar) {
    var days = $$('.flex.flex-1 > button', dbar), grid = document.querySelector('[data-mn-today-grid]'), other = document.getElementById('mn-other-day');
    var DON = days[0].className, DOFF = days[1].className, ink = days.map(function (b) { return $$('div', b).map(function (d) { return d.className; }); });
    days.forEach(function (b, k) {
      b.addEventListener('click', function () {
        days.forEach(function (x, j) {
          x.className = j === k ? DON : DOFF;
          $$('div', x).forEach(function (d, n) { d.className = j === k ? ink[0][n] : ink[j === 0 ? 1 : j][n]; });
        });
        grid.style.display = k === 0 ? '' : 'none';
        other.style.display = k === 0 ? 'none' : '';
        other.querySelector('b').textContent = b.querySelector('div').textContent + '日(' + b.querySelectorAll('div')[1].textContent + ')';
      });
    });
  }
  // 詳細の写真ギャラリー
  var gal = document.querySelector('[data-mn-gallery]');
  if (gal) {
    var track = gal.querySelector('.flex.h-full'), gdots = $$('.absolute.bottom-3 button', gal), thumbs = $$('[data-mn-thumbs] button'), gi = 0, n = track.children.length;
    track.style.transition = 'transform .35s ease';
    function go(i) {
      gi = (i + n) % n;
      track.style.transform = 'translate3d(' + (-100 * gi) + '%,0,0)';
      gdots.forEach(function (d, k) { d.style.background = k === gi ? 'rgb(255, 255, 255)' : 'rgba(255, 255, 255, 0.4)'; });
      thumbs.forEach(function (t, k) { t.style.borderColor = k === gi ? 'var(--pub-accent,#c6a15b)' : 'transparent'; t.style.opacity = k === gi ? '1' : '0.55'; });
    }
    gdots.forEach(function (d, k) { d.addEventListener('click', function () { go(k); }); });
    thumbs.forEach(function (t, k) { t.addEventListener('click', function () { go(k); }); });
    var sx = null;
    gal.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    gal.addEventListener('touchend', function (e) { if (sx == null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) go(gi + (dx < 0 ? 1 : -1)); sx = null; });
  }
})();
