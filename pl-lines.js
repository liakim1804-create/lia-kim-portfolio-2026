/* 표의 가는 선: 확대·축소되는 무대 밖(배율 없는 층)에 두고 기기 픽셀 한 줄에 정확히 맞춘다 → 선마다 진하기가 같다 */
(function () {
  var items = [].slice.call(document.querySelectorAll('.pl-stage .ln')).map(function (l) {
    var w = l.closest('.pl-wrap'), s = l.style;
    var cut = parseFloat(w.style.getPropertyValue('--cut')) || 0; /* 상단 히어로로 잘라낸 만큼 위로 */
    var it = { el: l, wrap: w, cut: cut, x: parseFloat(s.left), y: parseFloat(s.top), w: parseFloat(s.width) };
    w.appendChild(l);
    l.className = 'pl-hair';
    l.style.cssText = 'position:absolute;pointer-events:none;background:var(--foreground);opacity:.3;margin:0;';
    return it;
  });
  if (!items.length) return;
  var fit = function () {
    var ps = parseFloat(document.documentElement.style.getPropertyValue('--ps')) || 1;
    var dpr = window.devicePixelRatio || 1, u = 1 / dpr;
    items.forEach(function (it) {
      var s = it.el.style;
      s.left = (Math.round(it.x * ps * dpr) * u) + 'px';
      s.width = (Math.round(it.w * ps * dpr) * u) + 'px';
      s.top = (Math.round((it.y - it.cut) * ps * dpr) * u) + 'px';
      s.height = u + 'px';
    });
  };
  fit(); addEventListener('resize', fit); addEventListener('load', fit);
})();
