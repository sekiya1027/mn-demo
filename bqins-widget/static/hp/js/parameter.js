// PARAMETER(プロフィールの 8 項目・0〜5 のレーダー図)。
// 親が {{shortcode cast_profile_scores}} で出す ul.profile__scores から SVG を描く(現行は Chart.js 1.0 の canvas)。
// 寸法は現行に合わせる: .therapist_parameter(padding 21%)の内側 203×230 の canvas に、中心から半径 96.5 で描き(現行の canvas を画素で測った値。
// Chart.js 1.0 がラベル分を引いた半径)、
// 0 番目が真上で時計回り。目盛りは 5 段で、真上の軸に 1〜4 の数字(白い下地つき)。8 語は背景の illust.png にあるので図には描かない。
// 色・線の太さは CSS(castprofile.scss の .profile__scores__*)。
(function () {
  var NS = "http://www.w3.org/2000/svg";
  var W = 203;
  var H = 230;
  var CX = W / 2;
  var CY = H / 2;
  var R = 96.5;
  function el(name, attrs) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }
  function point(i, n, r) {
    var a = (Math.PI * 2 * i) / n - Math.PI / 2;
    return [CX + r * Math.cos(a), CY + r * Math.sin(a)];
  }
  function poly(n, rOf) {
    var pts = [];
    for (var i = 0; i < n; i++) pts.push(point(i, n, rOf(i)).map(function (v) { return v.toFixed(2); }).join(","));
    return pts.join(" ");
  }
  function draw(list) {
    var items = list.querySelectorAll(".profile__scores__item");
    var n = items.length;
    if (n < 3) return;
    var max = Number(list.getAttribute("data-max")) || 5;
    var label = [];
    var values = [];
    for (var i = 0; i < n; i++) {
      var v = Number(items[i].getAttribute("data-value"));
      values.push(isFinite(v) ? Math.max(0, Math.min(max, v)) : 0);
      var name = items[i].querySelector(".profile__scores__name");
      label.push((name ? name.textContent : "") + " " + values[i]);
    }
    var svg = el("svg", { viewBox: "0 0 " + W + " " + H, class: "profile__scores__chart", role: "img", "aria-label": label.join("、") });
    for (var s = 1; s <= max; s++) svg.appendChild(el("polygon", { class: "profile__scores__grid", points: poly(n, function () { return (R * s) / max; }) }));
    for (var j = 0; j < n; j++) {
      var p = point(j, n, R);
      svg.appendChild(el("line", { class: "profile__scores__axis", x1: CX, y1: CY, x2: p[0].toFixed(2), y2: p[1].toFixed(2) }));
    }
    svg.appendChild(el("polygon", { class: "profile__scores__area", points: poly(n, function (i) { return (R * values[i]) / max; }) }));
    for (var k = 0; k < n; k++) {
      var q = point(k, n, (R * values[k]) / max);
      svg.appendChild(el("circle", { class: "profile__scores__point", cx: q[0].toFixed(2), cy: q[1].toFixed(2), r: 3 }));
    }
    // 目盛りの数字(Chart.js の scaleShowLabels。最後の段の数字は出さない)
    for (var t = 1; t < max; t++) {
      var y = CY - (R * t) / max;
      svg.appendChild(el("rect", { class: "profile__scores__tick__bg", x: CX - 5, y: (y - 7).toFixed(2), width: 10, height: 14, rx: 2 }));
      var text = el("text", { class: "profile__scores__tick", x: CX, y: y.toFixed(2), "text-anchor": "middle", "dominant-baseline": "central" });
      text.textContent = String(t);
      svg.appendChild(text);
    }
    list.parentNode.insertBefore(svg, list);
    list.classList.add("is-drawn");
  }
  function init() {
    var lists = document.querySelectorAll("ul.profile__scores");
    for (var i = 0; i < lists.length; i++) draw(lists[i]);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
