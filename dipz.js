document.documentElement.classList.add('js');

const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-visible');
      io.unobserve(e.target);
    });
  },
  { threshold: 0.08, rootMargin: '0px 0px -6% 0px' },
);
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const id = link.getAttribute('href');
    event.preventDefault();
    if (id === '#top') return window.scrollTo({ top: 0, behavior: 'smooth' });
    document.querySelector(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

/* ---------- DipZ web design: 1280 고정 스테이지를 그리드 폭에 맞춰 비례 축소 ---------- */
(() => {
  const stage = document.getElementById('dz-stage');
  if (!stage) return;
  const fit = stage.parentElement;
  const DESIGN = 1280;
  const apply = () => {
    const s = fit.clientWidth / DESIGN;
    stage.style.transform = `scale(${s})`;
    fit.style.height = `${stage.offsetHeight * s}px`;
  };
  apply();
  window.addEventListener('resize', apply, { passive: true });
  window.addEventListener('load', apply);
  if ('ResizeObserver' in window) new ResizeObserver(apply).observe(stage);
})();

/* 상단 로고: 스크롤하면 숨김, 맨 위에서만 표시 (TOP 버튼이 대신함) */
(() => {
  const bar = document.querySelector('.bar');
  if (!bar) return;
  let near = false; // 마우스가 화면 위쪽에 있는지
  const update = () => {
    const scrolled = window.scrollY > 40;
    bar.classList.toggle('is-hidden', scrolled && !near);
    bar.classList.toggle('is-peek', scrolled && near);
  };
  const track = (value) => { if (value !== near) { near = value; update(); } };
  window.addEventListener('mousemove', (e) => track(e.clientY < Math.max(96, bar.offsetHeight)), { passive: true });
  // 마우스가 창 밖으로 나가면(위쪽 가장자리로 나가도) 항상 '가까이 없음'으로 — 남아 있으면 스크롤할 때 메뉴바가 검은 배경으로 튀어나옴
  document.documentElement.addEventListener('mouseleave', () => track(false));
  window.addEventListener('blur', () => track(false));
  document.addEventListener('visibilitychange', () => track(false));
  window.addEventListener('scroll', update, { passive: true });
  update();
})();

/* 라이트/다크 전환: 메뉴바 오른쪽 아이콘 버튼을 누르면 바뀌고, 고른 모드는 메인 페이지와 함께 유지 */
(() => {
  const root = document.documentElement, button = document.querySelector('.theme-toggle');
  if (!button) return;
  const label = () => {
    const light = root.dataset.theme === 'light';
    button.title = light ? 'Dark mode' : 'Light mode';
    button.setAttribute('aria-label', light ? '다크 모드로 전환' : '라이트 모드로 전환');
  };
  const flip = () => {
    if (root.dataset.theme === 'light') delete root.dataset.theme; else root.dataset.theme = 'light';
    try { localStorage.setItem('lia:theme', root.dataset.theme === 'light' ? 'light' : 'dark'); } catch (x) {}
    label();
  };
  button.addEventListener('click', () => {
    // 점 버튼 자리에서 새 화면이 원형으로 퍼져나감 (지원하지 않는 브라우저는 바로 전환)
    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { flip(); return; }
    const box = button.getBoundingClientRect();
    const x = box.left + box.width / 2, y = box.top + box.height / 2;
    const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    root.classList.add('theme-wave');
    const transition = document.startViewTransition(flip);
    transition.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
        { duration: 900, easing: 'cubic-bezier(0.65, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(() => {});
    transition.finished.finally(() => root.classList.remove('theme-wave'));
  });
  label();
})();
