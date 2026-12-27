/* 폴더블 업무폰: 실제 3D 모델(three.js)을 스크롤에 맞춰 접힌 상태에서 펼친다 */
document.querySelectorAll('[data-fold3d]').forEach(box => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const poster = box.querySelector('img');
  const inner = document.createElement('div');
  inner.className = 'f3d-host';
  box.appendChild(inner);
  let fold = null, mounting = false, failed = false;
  const pinned = box.hasAttribute('data-pin');
  const sec = box.closest('.pl-pin');
  const APP = 'proto/웹쇼잉_2026-10-11/앱_폴더블/index.html?dock=right&status=1&pace=show&to=' + encodeURIComponent('순찰차 31호');
  const progress = () => {
    if (pinned) {
      // 접힌 화면에서 한 번 머물렀다가(0~0.28) 펼쳐지고(0.28~0.8) 펼친 채로 만져 볼 수 있다(0.8~1)
      const r = sec.getBoundingClientRect();
      const inner = sec.firstElementChild, st = parseFloat(getComputedStyle(inner).top) || 0;
      const p = Math.min(1, Math.max(0, (st - r.top) / Math.max(1, r.height - inner.offsetHeight)));
      return Math.min(1, Math.max(0, (p - 0.1) / 0.78));
    }
    const r = box.getBoundingClientRect(), vh = innerHeight;
    const start = vh * 0.92, end = Math.min((vh - r.height) / 2, vh * 0.1);
    return Math.min(1, Math.max(0, (start - r.top) / Math.max(1, start - end)));
  };
  // 스크롤 값을 그대로 쓰지 않고 부드럽게 따라가게 한다(관성) + 펼침 구간에 이징
  let cur = null, raf = 0;
  const ease = x => x * x * (3 - 2 * x);
  const step = () => {
    raf = 0;
    if (!fold || !box.offsetParent) return;
    const target = reduce ? 1 : (pinned ? ease(progress()) : progress());
    if (cur === null) cur = target;
    cur += (target - cur) * 0.1;
    if (Math.abs(target - cur) < 0.0008) cur = target;
    fold.set(cur);
    if (cur !== target) raf = requestAnimationFrame(step);
  };
  const apply = () => { if (!raf) raf = requestAnimationFrame(step); };
  const mount = async () => {
    if (fold || mounting || failed) return;
    mounting = true;
    try {
      const { mountFold } = await import('./fold3d/js/fold3d.js');
      fold = await mountFold(inner, pinned ? { light: true, lblur: 1, live: APP, views: ['home'] } : { light: true, lblur: 1 });
      box.classList.add('is-3d');
      apply();
    } catch (e) { failed = true; console.warn('폴더블 3D', e); }
    mounting = false;
  };
  const near = () => {
    if (!box.offsetParent) return;
    const r = (sec || box).getBoundingClientRect();
    const on = r.top < innerHeight * 2 && r.bottom > -innerHeight;
    if (on) { mount(); if (fold && fold.sleep) fold.sleep(false); }
    else if (fold && fold.sleep && (r.top > innerHeight * 3 || r.bottom < -innerHeight * 2)) fold.sleep(true);
  };
  let t = 0;
  const tick = () => { if (!t) t = requestAnimationFrame(() => { t = 0; near(); apply(); }); };
  addEventListener('scroll', tick, { passive: true });
  addEventListener('resize', tick);
  near();
});
