// 現行 bqins.jp の common.js(jQuery)を、jQuery なしで移したもの。
// SP のメニュー(.bq_drawer。2026-11-20 クレガと同じ形に作り替え)・タブ(.tab と .tab_content。アクセスは ?tab=tabN で開くタブを選ぶ)・
// プロフィールの先頭の帯と写真の切り替え(.bq_prohead)・ページ内リンクのスクロール
(function () {
  var SP = 768;
  // SP のメニュー(2026-11-20 クレガと同じ動き): 右上のボタンを押すと白い面が上から降りてくる(見た目は scss/parts/_common.scss の .bq_drawer)。
  // ボタンは×に変わる。項目を押したとき・Esc・PC の幅になったときは閉じる
  var drawer = document.getElementById("bq-drawer");
  var burger = document.getElementById("bq-burger");
  function setDrawer(open) {
    if (!drawer || !burger) return;
    drawer.classList.toggle("is__open", open);
    burger.classList.toggle("is__open", open);
    drawer.setAttribute("aria-hidden", open ? "false" : "true");
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.classList.toggle("bq_lock", open);
  }
  if (drawer && burger) {
    burger.addEventListener("click", function () {
      setDrawer(!drawer.classList.contains("is__open"));
    });
    drawer.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest("a")) setDrawer(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setDrawer(false);
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth >= SP) setDrawer(false);
    });
  }

  // アクセス(現行の ul.tab と section.tab_content: 店舗情報の表 → 地図 → 道のり)。親の [display_maps layout=room](ルームごとの .map__content:
  // 名前・案内(表と道のり)・地図)から組み直す。タブの番号は main の data-tab-keys(現行の ?tab=tab1 の番号。ルームの順)
  (function () {
    var wrap = document.querySelector(".bq_access_rooms");
    if (!wrap) return;
    var keys = (wrap.closest("main").getAttribute("data-tab-keys") || "").split(",");
    var contents = wrap.querySelectorAll(".map__content");
    if (!contents.length) return;
    var tab = document.createElement("ul");
    tab.className = "tab mgb-20";
    var frag = document.createDocumentFragment();
    for (var i = 0; i < contents.length; i++) {
      var c = contents[i];
      var n = (/(\d+)$/.exec(keys[i] || "") || [])[1] || String(i + 1);
      var li = document.createElement("li");
      li.setAttribute("data-tab", n);
      li.textContent = c.querySelector("h3") ? c.querySelector("h3").textContent : "";
      if (i === 0) li.className = "active";
      tab.appendChild(li);
      var sec = document.createElement("section");
      sec.className = "tab_content" + (i === 0 ? " active" : "");
      sec.setAttribute("data-tab_content", n);
      var table = c.querySelector("table");
      if (table) sec.appendChild(table);
      var iframe = c.querySelector("iframe");
      if (iframe) {
        var map = document.createElement("div");
        map.className = "googlemap mgb-40";
        map.appendChild(iframe);
        sec.appendChild(map);
      }
      var rest = c.querySelectorAll(":scope > h2, :scope > ol");
      for (var r = 0; r < rest.length; r++) sec.appendChild(rest[r]);
      frag.appendChild(sec);
    }
    wrap.innerHTML = "";
    wrap.appendChild(tab);
    wrap.appendChild(frag);
  })();

  // タブ(現行と同じく、同じ section の中の .tab_content を data-tab で切り替える)
  function activate(li) {
    var key = li.getAttribute("data-tab");
    var scope = li.closest("section") || li.closest("main") || document;
    var contents = scope.querySelectorAll(".tab_content");
    var target = null;
    for (var i = 0; i < contents.length; i++) {
      if (contents[i].getAttribute("data-tab_content") === key && !contents[i].classList.contains("t_store_1")) target = contents[i];
    }
    if (!target) return;
    for (var j = 0; j < contents.length; j++) if (!contents[j].classList.contains("t_store_1")) contents[j].classList.remove("active");
    var tabs = li.parentNode.children;
    for (var k = 0; k < tabs.length; k++) tabs[k].classList.remove("active");
    li.classList.add("active");
    target.classList.add("active");
  }
  var tabs = document.querySelectorAll(".tab > li");
  for (var t = 0; t < tabs.length; t++) {
    tabs[t].addEventListener("click", function (e) {
      e.preventDefault();
      activate(this);
    });
  }
  // アクセスの ?tab=tab3 → data-tab="3" のタブを開く(現行の URL のまま)
  var m = /[?&]tab=tab(\d+)/.exec(location.search);
  if (m) {
    var li = document.querySelector('.tab > li[data-tab="' + m[1] + '"]');
    if (li) activate(li);
  }

  // 週間の出勤の土日の色(現行の th.saturday / th.sunday)
  var dates = document.querySelectorAll(".weekly__schedule .schedule__date");
  for (var d = 0; d < dates.length; d++) {
    if (/\(土\)/.test(dates[d].textContent)) dates[d].classList.add("saturday");
    else if (/\(日\)/.test(dates[d].textContent)) dates[d].classList.add("sunday");
  }

  // トップのメインビジュアル(2026-11-20 SPA bee spabee-esthe.net と同じ切り替え: 1 枚ずつ、2.3 秒かけてゆっくり重ねて替え、2.3 秒見せて次へ)。
  // 親の mainview のスライダー(.mv-slide の画像)から作り直す。PC は元の形(中央に 1 枚 750×500、左右に前と次の画像がのぞく)で、3 か所とも同時にフェードで替わる
  (function () {
    var root = document.getElementById("bq-mv");
    if (!root) return;
    var srcs = [];
    var imgs = root.querySelectorAll(".mv-slide img, .mv-fixed-image-container img");
    for (var i = 0; i < imgs.length; i++) srcs.push(imgs[i].getAttribute("src"));
    var n = srcs.length;
    if (!n) return;
    var box = document.createElement("div");
    box.className = "bq_mv";
    var sidePrev = document.createElement("ul");
    sidePrev.className = "bq_mv_side bq_mv_side_prev";
    sidePrev.setAttribute("aria-hidden", "true");
    var sideNext = document.createElement("ul");
    sideNext.className = "bq_mv_side bq_mv_side_next";
    sideNext.setAttribute("aria-hidden", "true");
    var track = document.createElement("ul");
    track.className = "bq_mv_track";
    for (var j = 0; j < n; j++) {
      var li = document.createElement("li");
      var img = document.createElement("img");
      img.src = srcs[j];
      img.alt = "";
      img.width = 750;
      img.height = 500;
      if (j !== 0) img.loading = "lazy";
      li.appendChild(img);
      track.appendChild(li);
      [sidePrev, sideNext].forEach(function (side) {
        var sli = document.createElement("li");
        var simg = document.createElement("img");
        simg.src = srcs[j];
        simg.alt = "";
        simg.loading = "lazy";
        sli.appendChild(simg);
        side.appendChild(sli);
      });
    }
    box.appendChild(sidePrev);
    box.appendChild(track);
    box.appendChild(sideNext);
    var dots = document.createElement("ul");
    dots.className = "bq_mv_dots";
    for (var d = 0; d < n; d++) {
      var b = document.createElement("li");
      b.innerHTML = '<button type="button" aria-label="' + (d + 1) + ' 枚目"></button>';
      dots.appendChild(b);
    }
    var inner = root.querySelector(".mv_inner");
    if (inner) inner.remove();
    root.insertBefore(box, root.firstChild);
    var idx = 0;
    function show(to) {
      idx = ((to % n) + n) % n;
      for (var k = 0; k < n; k++) {
        track.children[k].classList.toggle("is-active", k === idx);
        sidePrev.children[k].classList.toggle("is-active", k === (idx - 1 + n) % n);
        sideNext.children[k].classList.toggle("is-active", k === (idx + 1) % n);
      }
      var buttons = dots.querySelectorAll("button");
      for (var m = 0; m < buttons.length; m++) buttons[m].classList.toggle("is-active", m === idx);
    }
    show(0);
    if (n < 2) return;
    root.appendChild(dots);
    var prev = root.querySelector(".bq_mv_prev");
    var next = root.querySelector(".bq_mv_next");
    if (prev) prev.hidden = false;
    if (next) next.hidden = false;
    // 重ねて替える 2.3 秒(CSS の transition)+ 見せる 2.3 秒 = 4.6 秒ごと
    var timer = null;
    function start() {
      stop();
      timer = setInterval(function () { show(idx + 1); }, 4600);
    }
    function stop() {
      if (timer) clearInterval(timer);
    }
    if (prev) prev.addEventListener("click", function () { show(idx - 1); start(); });
    if (next) next.addEventListener("click", function () { show(idx + 1); start(); });
    dots.addEventListener("click", function (e) {
      var btn = e.target.closest("button");
      if (!btn) return;
      var list = dots.querySelectorAll("button");
      for (var k = 0; k < list.length; k++) if (list[k] === btn) show(k);
      start();
    });
    start();
  })();

  // 出勤のカードのルームの色(現行の btn_c3 = 自由が丘。2026-11-18 に店舗が自由が丘・学芸大学の 2 つになり、学芸大学は空いていた btn_c1)
  var ROOM_CLASS = { "自由が丘店": "btn_c3", "学芸大学店": "btn_c1" };
  var rooms = document.querySelectorAll(".shop_name .btn_01[data-room]");
  for (var r = 0; r < rooms.length; r++) {
    var cls = ROOM_CLASS[rooms[r].getAttribute("data-room")];
    if (cls) rooms[r].classList.add(cls);
  }

  // プロフィールの週間の出勤のルームの札(parts.weeklyScheduleFormat = tagged の .tag[data-room])。現行と同じく tag shop_N の色(名前は「自由が丘店」のまま)
  var TAG_CLASS = { "自由が丘店": "shop_3", "学芸大学店": "shop_1" };
  var tags = document.querySelectorAll(".weekly__schedule .tag[data-room]");
  for (var g = 0; g < tags.length; g++) {
    var tcls = TAG_CLASS[tags[g].getAttribute("data-room")];
    if (tcls) tags[g].classList.add(tcls);
  }

  // 点数(PARAMETER)の位置を元のサイト(bqins.jp のプロフィール)と同じに(2026-11-21 店舗様のご依頼):
  // 写真の右の列の、名前と項目の下・セラピストのコメントの上。お店からのメッセージは、写真と右の列の下に横幅いっぱいで出す
  (function () {
    var detail = document.querySelector(".bq_profile_main > .therapist_img_detail");
    var prof = document.querySelector(".cast__profile");
    var cont = document.querySelector(".cast__profile__container");
    if (!prof || !cont) return;
    if (detail) {
      var tc = prof.querySelector(".therapist__comment__wrapper");
      var items = prof.querySelector(".cast__profile__item__container");
      if (tc) prof.insertBefore(detail, tc);
      else if (items) items.parentNode.insertBefore(detail, items.nextSibling);
      else prof.appendChild(detail);
    }
    var msg = prof.querySelector(".shop__comment__wrapper");
    if (msg) cont.parentNode.insertBefore(msg, cont.nextSibling);
  })();

  // プロフィールの先頭の帯(2026-11-20 クレガと同じ形。templates/single-cast.html の .bq_prohead と .bq_prostats)に、ページの下の欄から中身を入れる。
  // ・帯の背景: 本人の 1 枚目の写真 ・次の出勤: 週間の出勤で最初に時間が入っている日(今日なら「本日出勤」)
  // ・年齢の右の項目: プロフィールの項目の表から、身長と、スリーサイズ(バスト / ウエスト・ヒップに分ける)
  // ・名前に付いている「※割引対象外」のような文言は、大きな名前から外して名前の上に小さな札で添える(店のデータは変えない。表示だけ)
  // ・小さい写真を押すと大きい写真が切り替わり、今の写真に印(is__active)を付ける(小さい写真の列は CSS で縦に並べ直している)
  (function () {
    var head = document.getElementById("bq-prohead");
    if (!head) return;
    var bg = document.getElementById("bq-prohead-bg");
    var first = document.querySelector(".cast__profile__image .main-swiper img");
    if (bg && first) {
      var src = first.getAttribute("src");
      if (src) bg.style.backgroundImage = 'url("' + src.replace(/"/g, "%22") + '")';
    }

    var title = head.querySelector(".bq_prohead_title");
    if (title) {
      var notes = [];
      var plain = title.textContent.replace(/[※＊]\s*([^※＊\s][^※＊]*?)\s*(?:[※＊]|$)/g, function (m, note) {
        notes.push(note.replace(/\s+/g, ""));
        return " ";
      }).replace(/\s+/g, " ").trim();
      if (notes.length && plain) {
        title.textContent = plain;
        for (var n = 0; n < notes.length; n++) {
          var tag = document.createElement("p");
          tag.className = "bq_prohead_tag";
          tag.textContent = notes[n];
          title.parentNode.insertBefore(tag, title);
        }
      }
    }

    // 週間の出勤: 時間が入っている日に印(is__on)。時間の文字は札(.tag)と予約のボタンを除いた部分
    function timeOf(el) {
      var c = el.cloneNode(true);
      c.querySelectorAll(".tag, a, .schedule__room").forEach(function (x) { x.remove(); });
      return c.textContent.replace(/\s+/g, "").replace(/：/g, ":");
    }
    var rows = document.querySelectorAll(".bq_weekly .weekly__schedule .schedule__date");
    var found = false;
    for (var i = 0; i < rows.length; i++) {
      var timeEl = rows[i].nextElementSibling;
      if (!timeEl || !timeEl.classList.contains("schedule__time")) continue;
      var time = timeOf(timeEl);
      if (!/\d{1,2}:\d{2}/.test(time)) continue;
      timeEl.classList.add("is__on");
      // 親が出すその人の予約ページへのリンク(a.grow__schedule__btn「予約」)は、クレガと同じく「予約する」にそろえる
      var own = timeEl.querySelector("a.grow__schedule__btn");
      if (own) own.textContent = "予約する";
      if (found) continue;
      found = true;
      var dayEl = document.getElementById("bq-next-day");
      var nextTimeEl = document.getElementById("bq-next-time");
      if (dayEl) dayEl.textContent = i === 0 ? "本日出勤" : "次回 " + rows[i].textContent.replace(/\s+/g, "") + " 出勤";
      if (nextTimeEl) {
        nextTimeEl.textContent = time.replace(/[~〜～\-ー－]/, "〜");
        nextTimeEl.classList.add("is__time");
      }
    }

    var stats = document.getElementById("bq-prostats");
    var items = document.querySelectorAll(".cast__profile__item__container .profile__item");
    function add(label, value, unit) {
      if (!stats || !value) return;
      var row = document.createElement("div");
      row.className = "bq_prostats_item";
      var dt = document.createElement("dt");
      dt.textContent = label;
      var dd = document.createElement("dd");
      dd.textContent = value;
      if (unit) {
        var small = document.createElement("small");
        small.textContent = unit;
        dd.appendChild(small);
      }
      row.appendChild(dt);
      row.appendChild(dd);
      stats.appendChild(row);
    }
    for (var k = 0; k < items.length && stats && stats.children.length < 4; k++) {
      var label = items[k].textContent.replace(/\s+/g, "");
      var detail = items[k].nextElementSibling;
      if (!detail) continue;
      var text = detail.textContent.replace(/\s+/g, " ").trim();
      if (label === "身長") {
        add("身長", text.replace(/cm$/i, ""), /cm$/i.test(text) ? "cm" : "");
      } else if (label === "スリーサイズ") {
        var b = /B:?\s*([0-9]+)\s*(\([A-Z]+\))?/.exec(text);
        var w = /W:?\s*([0-9]+)/.exec(text);
        var hp = /H:?\s*([0-9]+)/.exec(text);
        if (b) add("バスト", b[1], b[2] ? b[2].replace(/[()]/g, "") + "カップ" : "cm");
        if (w && hp) add("ウエスト / ヒップ", w[1] + " / " + hp[1], "");
        else if (!b) add(label, text, "");
      } else if (text.length <= 12) {
        add(label, text, "");
      }
    }

    // SNS の欄(.bq_profile_sns): プロフィールの中にある SNS のリンク(親の .x__wrapper など。非表示)から、SNS ごとのボタンを作る
    var snsBox = document.getElementById("bq-sns-buttons");
    if (snsBox) {
      var SNS_NAME = { x: "X", twitter: "X", bluesky: "Bluesky", litlink: "lit.link", instagram: "Instagram", threads: "Threads", line: "LINE", tiktok: "TikTok", zerotwo: "ゼロツー", relaxy: "リラクシィ", menesu_now: "メンエスなう" };
      var feeds = document.querySelectorAll('.cast__profile > [class$="__wrapper"] a[href]');
      var made = [];
      for (var f = 0; f < feeds.length; f++) {
        var wrap = feeds[f].closest('[class$="__wrapper"]');
        var key = wrap ? wrap.className.split(" ")[0].replace(/__wrapper$/, "") : "";
        if (!SNS_NAME[key] || made.indexOf(feeds[f].href) !== -1) continue;
        made.push(feeds[f].href);
        var icon = feeds[f].querySelector("img");
        var btn = document.createElement("a");
        btn.className = "bq_sns_btn bq_sns_btn_" + key;
        btn.href = feeds[f].href;
        btn.target = "_blank";
        btn.rel = "noopener";
        btn.innerHTML = (icon ? '<span class="bq_sns_btn_icon"><img src="' + icon.getAttribute("src") + '" alt=""></span>' : "") +
          '<span class="bq_sns_btn_name">' + SNS_NAME[key] + "<small>" + (key === "litlink" ? "LINKS" : "FOLLOW") + "</small></span>";
        if (made.length === 1) snsBox.innerHTML = "";
        snsBox.appendChild(btn);
      }
    }

    // 週間の出勤: その人の予約ボタン(親の a.grow__schedule__btn)が無い出勤の日は、店の予約ページ(OOIRI)への「予約する」を足す。
    // bi-bi-bi.jp のリンクなので、OOIRI の埋め込み(booking.js)が押したのを拾ってページ内で開く
    var RESERVE_URL = (document.querySelector('.mn-book-btn') || { href: "widget/book/c7rdlRFg/" }).href;
    var onDays = document.querySelectorAll(".bq_weekly .schedule__time.is__on");
    for (var od = 0; od < onDays.length; od++) {
      if (onDays[od].querySelector("a.grow__schedule__btn")) continue;
      var rv = document.createElement("a");
      rv.className = "grow__schedule__btn";
      rv.href = RESERVE_URL;
      rv.textContent = "予約する";
      onDays[od].appendChild(rv);
    }

    var mainEl = document.getElementById("therapist-image");
    var thumbsEl = document.getElementById("therapist-thumbs");
    if (!mainEl || !thumbsEl) return;
    var thumbs = thumbsEl.querySelectorAll(".swiper-slide");
    function mark(index) {
      for (var t = 0; t < thumbs.length; t++) thumbs[t].classList.toggle("is__active", t === index);
    }
    function bind() {
      var sw = mainEl.swiper;
      if (!sw) return false;
      sw.on("slideChange", function () { mark(sw.activeIndex); });
      mark(sw.activeIndex || 0);
      return true;
    }
    if (!bind()) window.addEventListener("load", bind);
    thumbsEl.addEventListener("click", function (e) {
      var slide = e.target.closest(".swiper-slide");
      if (!slide) return;
      var index = Array.prototype.indexOf.call(thumbs, slide);
      if (mainEl.swiper) mainEl.swiper.slideTo(index);
      mark(index);
    });
    mark(0);
  })();

  // スケジュールの日付(現行の #week_slider: PC は 7 日ずつ見せて矢印で 1 日ずつ送る。SP は「今週」「来週」のタブで 7 日ずつ 2 列)。
  // 親の .schedule__nav #nav(日付のリンク)を .bq_week_view で包んで作り直す
  (function () {
    var snav = document.querySelector(".bq_schedule .schedule__nav");
    var ul = snav && snav.querySelector("#nav");
    if (!ul) return;
    var n = ul.children.length;
    snav.classList.add("en");
    var view = document.createElement("div");
    view.className = "bq_week_view";
    ul.parentNode.insertBefore(view, ul);
    view.appendChild(ul);
    var current = 0;
    for (var i = 0; i < n; i++) if (ul.children[i].classList.contains("active__date")) current = i;
    var offset = Math.max(0, Math.min(current, n - 7));
    var prev = document.createElement("button");
    prev.type = "button";
    prev.className = "slick-prev";
    prev.setAttribute("aria-label", "前の日");
    var next = document.createElement("button");
    next.type = "button";
    next.className = "slick-next";
    next.setAttribute("aria-label", "次の日");
    snav.insertBefore(prev, view);
    snav.appendChild(next);
    function place() {
      if (window.innerWidth < SP) {
        ul.style.transform = "";
        return;
      }
      var li = ul.children[0];
      var step = li ? li.getBoundingClientRect().width + (parseFloat(getComputedStyle(ul).columnGap) || 0) : 0;
      ul.style.transform = "translateX(" + -offset * step + "px)";
    }
    prev.addEventListener("click", function () { offset = Math.max(0, offset - 1); place(); });
    next.addEventListener("click", function () { offset = Math.min(Math.max(0, n - 7), offset + 1); place(); });
    window.addEventListener("resize", place);
    place();
    if (n > 7) {
      var tab = document.createElement("ul");
      tab.className = "tab";
      tab.innerHTML = '<li data-week="1">今週</li><li data-week="2">来週</li>';
      snav.parentNode.insertBefore(tab, snav);
      var week = current >= 7 ? 2 : 1;
      function show() {
        snav.classList.toggle("is-week2", week === 2);
        for (var k = 0; k < tab.children.length; k++) tab.children[k].classList.toggle("active", k === week - 1);
      }
      tab.addEventListener("click", function (e) {
        var li = e.target.closest("li");
        if (!li) return;
        week = Number(li.getAttribute("data-week"));
        show();
      });
      show();
    }
  })();

  // 料金(現行 price の ul.course・section.option_info・dl.ban_list)。親の料金表(コースごとの .course__items・.option__items)と
  // 禁止事項(ul.common__lists)から組み直す。英字の名前は現行の表記(料金表には和名だけを持つ。無い名前は和名だけ)
  (function () {
    var box = document.querySelector(".bq_price");
    // 料金表の無い店(料金を固定ページの本文で出す Ann)も、下の禁止事項は組み直す
    if (box) bqPrice(box);
    bqTerms();
  })();
  function bqPrice(box) {
    var EN = { "ショートコース": "SHORT COURSE", "スタンダードコース": "STANDARD COURSE", "プレミアコース": "PREMIER COURSE", "プラチナコース": "PLATINUM COURSE", "VIPコース": "VIP COURSE", "オプション": "OPTION" };
    var arrow = box.getAttribute("data-arrow");
    function esc(t) {
      return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }
    function cells(item) {
      var out = [];
      var spans = item.querySelectorAll(".price__list li:not(.header-row) span");
      for (var i = 0; i < spans.length; i++) out.push(spans[i].textContent.trim());
      return out;
    }
    // 見出し(h3)と表(ul)の間の説明
    function desc(item) {
      var html = "";
      for (var el = item.querySelector("h3").nextElementSibling; el && !el.classList.contains("price__list"); el = el.nextElementSibling) html += el.tagName === "P" ? el.innerHTML : el.outerHTML;
      return html;
    }
    function yen(v, cls) {
      return esc(v.replace(/円$/, "")) + (/円$/.test(v) ? '<span class="' + cls + '">円</span>' : "");
    }
    var out = "";
    var courses = box.querySelectorAll(".course__items");
    if (courses.length) {
      out += '<ul class="course">';
      for (var i = 0; i < courses.length; i++) {
        var name = courses[i].querySelector("h3").textContent.trim();
        var c = cells(courses[i]);
        var time = (c[0] || "").replace(/分$/, "");
        var price = time ? esc(time) + (/分$/.test(c[0]) ? '<span class="xs_fz">分</span>' : "") : "";
        if (c.length >= 3) price += '<span class="through">' + yen(c[1], "xs_fz") + '</span><span class="arrow">' + (arrow ? '<img src="' + arrow + '" alt="">' : "") + '</span><span class="special">' + yen(c[2], "s_fz") + "</span>";
        else if (c.length === 2) price += '<span class="special">' + yen(c[1], "s_fz") + "</span>";
        out += '<li><dl><dt class="ttl en">' + (EN[name] ? "<span>" + EN[name] + "</span>" : "") + esc(name) + '</dt><dd class="body"><p class="desc">' + desc(courses[i]) + '</p><div class="price en">' + price + "</div></dd></dl></li>";
      }
      out += "</ul>";
    }
    var options = box.querySelectorAll(".option__items");
    for (var j = 0; j < options.length; j++) {
      var oname = options[j].querySelector("h3").textContent.trim();
      var oc = cells(options[j]);
      out += '<section class="option_info"><h3 class="en">' + (EN[oname] ? "<span>" + EN[oname] + "</span>" : "") + esc(oname) + '</h3><ul class="en">';
      for (var k = 0; k + 1 < oc.length; k += 2) out += '<li><span class="name">' + esc(oc[k]) + '</span><span class="price">' + yen(oc[k + 1], "s_fz") + "</span></li>";
      out += "</ul></section>" + desc(options[j]).replace('class="caution_list"', 'class="caution_list mgb-30"');
    }
    box.innerHTML = out;
  }
  function bqTerms() {
    function esc(t) {
      return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }
    var terms = document.querySelector(".bq_terms .common__lists");
    if (!terms) return;
    var items = terms.children;
    var html = "";
    for (var t = 0; t < items.length; t++) {
      var head = items[t].querySelector(".common__heading");
      var body = items[t].querySelector(".common__item");
      var title = head ? head.textContent.trim() : "";
      if (t === 0) html += '<dl class="ban_list"><dt class="ttl03 en"><span>禁止事項</span></dt><dd class="en">' + esc(title) + (body ? body.innerHTML : "") + "</dd></dl>";
      else html += (title ? '<p class="mgb-20">' + esc(title) + "</p>" : "") + (body ? body.innerHTML.replace(/^\s*<p>/, '<p class="mgb-20">') : "");
    }
    terms.outerHTML = html;
  }

  // 求人の募集情報(現行の table.table01)。親の [recruitments_output](ul.recruitment__list の見出しと中身の組)から組み直す
  (function () {
    var list = document.querySelector(".table_recruit .recruitment__list");
    if (!list) return;
    var table = document.createElement("table");
    table.className = "table01";
    var titles = list.querySelectorAll(".recruitment__title");
    for (var i = 0; i < titles.length; i++) {
      var body = titles[i].nextElementSibling;
      var tr = document.createElement("tr");
      var th = document.createElement("th");
      th.textContent = titles[i].textContent.trim();
      var td = document.createElement("td");
      td.innerHTML = body && body.classList.contains("recruitment__content") ? body.firstElementChild ? body.firstElementChild.innerHTML : body.innerHTML : "";
      tr.appendChild(th);
      tr.appendChild(td);
      table.appendChild(tr);
    }
    list.parentNode.replaceChild(table, list);
  })();

    // 求人の店舗紹介(現行 slide.js の .content_slider: 1 枚ずつ・自動で送る・矢印)
  (function () {
    var box = document.getElementById("slide-container");
    var ul = box && box.querySelector(".content_slider");
    if (!ul || ul.children.length < 2) return;
    var n = ul.children.length;
    var view = document.createElement("div");
    view.className = "bq_slide_view";
    ul.parentNode.insertBefore(view, ul);
    view.appendChild(ul);
    var idx = 0;
    function go(i) {
      idx = (i + n) % n;
      ul.style.transform = "translateX(" + -idx * 100 + "%)";
    }
    var timer = null;
    function start() {
      if (timer) clearInterval(timer);
      timer = setInterval(function () { go(idx + 1); }, 3000);
    }
    ["slick-prev", "slick-next"].forEach(function (cls, k) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = cls;
      b.setAttribute("aria-label", k ? "次の写真" : "前の写真");
      b.addEventListener("click", function () { go(idx + (k ? 1 : -1)); start(); });
      box.appendChild(b);
    });
    start();
  })();

  // お知らせ・写メ日記の一覧のページ送り: 親の div.pagination(1 2 … 492 次へ »)を、現行の ul.pagination_nav に組み替える。
  // 現行(CodeIgniter)は前後 1 ページの番号と「＜ 前へ」「次へ ＞」、3 ページ目からは「最初」、最後の 2 ページより前では「最後」
  (function () {
    var boxes = document.querySelectorAll("div.pagination");
    Array.prototype.forEach.call(boxes, function (box) {
      var curEl = box.querySelector(".page-numbers.current");
      if (!curEl) return;
      var cur = parseInt(curEl.textContent, 10);
      var last = cur;
      var base = null;
      var links = box.querySelectorAll("a.page-numbers");
      for (var i = 0; i < links.length; i++) {
        var href = links[i].getAttribute("href") || "";
        var m = /^(.*\/)page\/(\d+)\/?(\?.*)?$/.exec(href);
        if (m) {
          base = { head: m[1], tail: m[3] || "" };
          last = Math.max(last, parseInt(m[2], 10));
        } else if (!base && /\/$/.test(href)) {
          base = { head: href, tail: "" };
        }
      }
      if (!base) return;
      function url(p) {
        return p === 1 ? base.head + base.tail : base.head + "page/" + p + "/" + base.tail;
      }
      function li(cls, p, label, rel) {
        return "<li" + (cls ? ' class="' + cls + '"' : "") + '><a href="' + url(p) + '"' + (rel ? ' rel="' + rel + '"' : "") + ">" + label + "</a></li>";
      }
      var html = "";
      if (cur - 1 > 1) html += li("page_first", 1, "最初", "start");
      if (cur > 1) html += li("prev_link", cur - 1, "&lt; 前へ", "prev");
      for (var p = Math.max(1, cur - 1); p <= Math.min(last, cur + 1); p++) {
        html += p === cur ? '<li class="active">' + p + "</li>" : li("", p, String(p));
      }
      if (cur < last) html += li("next_link", cur + 1, "次へ &gt;", "next");
      if (cur + 1 < last) html += li("page_last", last, "最後");
      var ul = document.createElement("ul");
      ul.className = "pagination_nav";
      ul.innerHTML = html;
      box.parentNode.replaceChild(ul, box);
    });
  })();

  // 在籍一覧(/casts/): 現行の /therapist/list/N と同じく 48 人ずつに分け、下にページ送り(ul.pagination_nav)を出す。?page=N で開く
  (function () {
    var PER = 48;
    var sec = document.querySelector("main.bq_castlist .sec2");
    if (!sec) return;
    var items = sec.querySelectorAll(".cast__list__container > .cast__item");
    var pages = Math.ceil(items.length / PER);
    if (pages < 2) return;
    var m = /[?&]page=(\d+)/.exec(location.search);
    var cur = Math.min(Math.max(m ? parseInt(m[1], 10) : 1, 1), pages);
    for (var i = 0; i < items.length; i++) {
      if (i < (cur - 1) * PER || i >= cur * PER) items[i].style.display = "none";
    }
    function url(p) {
      return p === 1 ? location.pathname : location.pathname + "?page=" + p;
    }
    var html = "";
    if (cur > 1) html += '<li><a href="' + url(cur - 1) + '" rel="prev">&lt; 前へ</a></li>';
    for (var p = 1; p <= pages; p++) {
      html += p === cur ? '<li class="active">' + p + "</li>" : '<li><a href="' + url(p) + '">' + p + "</a></li>";
    }
    if (cur < pages) html += '<li><a href="' + url(cur + 1) + '" rel="next">次へ &gt;</a></li>';
    var ul = document.createElement("ul");
    ul.className = "pagination_nav";
    ul.innerHTML = html;
    sec.appendChild(ul);
  })();

  // 出勤のカード: 現行と同じく、今日(営業日。朝 6 時までは前の日)の出勤で終わりの時刻を過ぎた人は「予約満了」にする。
  // トップの本日の出勤と、スケジュールで今日の日付を開いているとき
  (function () {
    var jst = new Date(Date.now() + 9 * 3600 * 1000);
    var nowMin = jst.getUTCHours() * 60 + jst.getUTCMinutes();
    if (jst.getUTCHours() < 6) {
      jst = new Date(jst.getTime() - 24 * 3600 * 1000);
      nowMin += 1440;
    }
    var today = jst.toISOString().slice(0, 10);
    var onToday = !!document.querySelector("main.bq_top");
    var act = document.querySelector(".bq_schedule .active__date a");
    if (act) {
      var dm = /works=(\d{4}-\d{2}-\d{2})/.exec(act.getAttribute("href") || "");
      onToday = dm ? dm[1] === today : act.parentNode === act.parentNode.parentNode.firstElementChild;
    }
    if (!onToday) return;
    var times = document.querySelectorAll(".bq_schedule_cards .shop_name .time");
    Array.prototype.forEach.call(times, function (t) {
      var m = /(\d{1,2}):(\d{2})\D+(\d{1,2}):(\d{2})/.exec(t.textContent);
      if (!m) return;
      var s = +m[1] * 60 + +m[2];
      var e = +m[3] * 60 + +m[4];
      if (e <= s) e += 1440;
      if (nowMin < e) return;
      t.textContent = "予約満了";
      t.classList.add("end", "end_rev");
    });
  })();

  // 出勤のカード: 時間の決まっている人を先に、「予約満了」を後ろに(現行の並び)
  (function () {
    var boxes = document.querySelectorAll(".bq_schedule_cards .cast__list__container");
    Array.prototype.forEach.call(boxes, function (box) {
      var closed = Array.prototype.filter.call(box.children, function (c) {
        var t = c.querySelector(".time");
        return t && /予約満了/.test(t.textContent);
      });
      closed.forEach(function (c) { box.appendChild(c); });
    });
  })();

  // もう一方のビークインズへのカード(templates/front-page.html の template#bq-sister-card)を、本日の出勤のカードの一番最初に固定で入れる
  (function () {
    var tpl = document.getElementById("bq-sister-card");
    var box = document.querySelector(".bq_top .bq_schedule_cards .cast__list__container");
    if (!tpl || !box || !tpl.content) return;
    box.insertBefore(tpl.content.cloneNode(true), box.firstChild);
  })();

  // Bluesky のタイムライン(現行はウィジェット。公開の API から直近の投稿を読み、文章と写真を出す)
  (function () {
    var boxes = document.querySelectorAll(".bq_bsky[data-handle]");
    if (!boxes.length) return;
    var handle = boxes[0].getAttribute("data-handle");
    fetch("https://public.api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed?filter=posts_no_replies&limit=8&actor=" + encodeURIComponent(handle))
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data || !data.feed) return;
        Array.prototype.forEach.call(boxes, function (box) {
          var list = document.createElement("ul");
          list.className = "bq_bsky_list";
          data.feed.forEach(function (item) {
            var post = item.post;
            var li = document.createElement("li");
            var a = document.createElement("a");
            a.href = "https://bsky.app/profile/" + handle + "/post/" + post.uri.split("/").pop();
            a.target = "_blank";
            a.rel = "noopener";
            var time = document.createElement("time");
            time.textContent = new Date(post.indexedAt).toLocaleDateString("ja-JP");
            var text = document.createElement("p");
            text.textContent = post.record && post.record.text ? post.record.text : "";
            a.appendChild(time);
            a.appendChild(text);
            var images = post.embed && post.embed.images;
            if (images && images[0]) {
              var img = document.createElement("img");
              img.src = images[0].thumb;
              img.alt = "";
              img.loading = "lazy";
              a.appendChild(img);
            }
            li.appendChild(a);
            list.appendChild(li);
          });
          box.appendChild(list);
        });
      })
      .catch(function () {});
  })();

  // 口コミ: 共通の部品(.review__card)を、現行のアンケートの形(.interview_box。名前・項目ごとの点数と絵・コメント)に組み替える
  (function () {
    var cards = document.querySelectorAll(".cast__reviews .review__card");
    Array.prototype.forEach.call(cards, function (card) {
      var author = card.querySelector(".review__card__author");
      var name = author ? author.textContent.replace(/^投稿者：/, "").replace(/\s+様$/, "") : "";
      var comment = card.querySelector(".review__card__content .review__card__extra__value");
      var box = document.createElement("div");
      box.className = "interview_area";
      var head = document.createElement("div");
      head.className = "interview_name";
      head.textContent = (name || "名無し") + "様";
      box.appendChild(head);
      var extras = card.querySelectorAll(".review__card__extras");
      if (extras.length) {
        var ul = document.createElement("ul");
        ul.className = "interview_point_list";
        Array.prototype.forEach.call(extras, function (x, i) {
          var label = x.querySelector(".review__card__extra__label");
          var value = x.querySelector(".review__card__extra__value");
          var point = (value ? value.textContent.match(/★/g) || [] : []).length;
          var li = document.createElement("li");
          li.className = "interview_point_type" + ((i % 3) + 1);
          var t = document.createElement("span");
          t.className = "interview_title";
          t.textContent = label ? label.textContent : "";
          var p = document.createElement("span");
          p.className = "interview_point";
          p.textContent = point + "点";
          var r = document.createElement("span");
          r.className = "interview_rate";
          r.setAttribute("aria-hidden", "true");
          for (var k = 0; k < 5; k++) {
            var b = document.createElement("i");
            b.className = k < point ? "interview_rate__on" : "interview_rate__off";
            r.appendChild(b);
          }
          li.appendChild(t);
          li.appendChild(p);
          li.appendChild(r);
          ul.appendChild(li);
        });
        box.appendChild(ul);
      }
      if (comment) {
        var c = document.createElement("div");
        c.className = "interview_comment";
        c.innerHTML = comment.innerHTML;
        box.appendChild(c);
      }
      card.className = "interview_box";
      card.textContent = "";
      card.appendChild(box);
    });
  })();

  // SP のヘッダー(2026-11-20 SPA bee と同じ動き): 普段のヘッダーを通り過ぎるまでスクロールしたら、body に bq_head_fixed を付けて
  // 半透明の白いヘッダーを上に残す(見た目は scss/parts/_common.scss)。ヘッダーが抜けた分は body の上の余白で埋めて、本文が跳ねないようにする
  (function () {
    var head = document.querySelector("header.bq_header");
    if (!head) return;
    var fixed = false;
    var homeH = 0;
    function update() {
      var sp = window.innerWidth < SP;
      if (!fixed) homeH = head.offsetHeight;
      var want = sp && window.scrollY > homeH;
      if (want === fixed) return;
      fixed = want;
      document.body.classList.toggle("bq_head_fixed", fixed);
      document.body.style.paddingTop = fixed ? homeH + "px" : "";
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  })();

  // 演出(2026-11-20): 見出し・カード・バナーなどが画面に入ると下からふわっと現れる(.bq_reveal → .is-inview)。
  // コンセプトの図(.bq_concept_chart)も画面に入ったら .is-inview で円が広がる。指定は scss/parts/_motion.scss と _top.scss。
  // 「視差効果を減らす」の端末と IntersectionObserver の無いブラウザでは何もしない(最初から全部見える)
  (function () {
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var targets = [];
    function add(selector, stagger) {
      document.querySelectorAll(selector).forEach(function (el, i) {
        if (el.classList.contains("bq_reveal")) return;
        el.classList.add("bq_reveal");
        if (stagger) el.style.setProperty("--bq-delay", (i % stagger) * 0.12 + "s");
        targets.push(el);
      });
    }
    add("main .ttl01, main .lower_main h1, .sec3.news > h3");
    add(".cast__list__container .bq_li", window.innerWidth < SP ? 2 : 4);
    add("main .event_list > *, main .credit_banner, main .btn-area, main .bq_concept_lead, main .bq_concept_text");
    add("aside .bnr_list01 li, aside .pickup_therapist, aside .shop_info", 1);
    var charts = document.querySelectorAll(".bq_concept_chart, .therapist_parameter");
    if (!targets.length && !charts.length) return;
    document.documentElement.classList.add("bq_motion");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("is-inview");
        io.unobserve(en.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    targets.forEach(function (el) { io.observe(el); });
    charts.forEach(function (el) { io.observe(el); });
  })();

    // ページ内リンク(SP は上に残るヘッダーの分 90px 上で止める)
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a || a.getAttribute("href") === "#") return;
    var target = document.querySelector(a.getAttribute("href"));
    if (!target) return;
    e.preventDefault();
    var y = target.getBoundingClientRect().top + window.scrollY - (window.innerWidth < SP ? 90 : 0);
    window.scrollTo({ top: y, behavior: "smooth" });
  });
})();
