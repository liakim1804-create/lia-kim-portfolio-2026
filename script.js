const DESIGN_WIDTH = 1920;
/* 700px 이하는 1920 캔버스를 축소하지 않고 mobile.css의 세로 배치를 씀 */
const MOBILE = window.matchMedia('(max-width: 700px)');

function fitCanvas() {
  if (MOBILE.matches) {
    document.documentElement.style.setProperty('--site-scale', '1');
    document.querySelectorAll('.viewport').forEach((viewport) => { viewport.style.height = ''; });
    return;
  }
  const scale = Math.min(window.innerWidth / DESIGN_WIDTH, 1);
  document.documentElement.style.setProperty('--site-scale', String(scale));
  document.querySelectorAll('.viewport').forEach((viewport) => {
    const site = viewport.querySelector('.site');
    viewport.style.height = `${site.offsetHeight * scale}px`; // 내용 높이에 맞춤
  });
}

fitCanvas();
window.addEventListener('resize', fitCanvas, { passive: true });
if ('ResizeObserver' in window) {
  const canvasObserver = new ResizeObserver(fitCanvas);
  document.querySelectorAll('.site').forEach((site) => canvasObserver.observe(site));
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;

    event.preventDefault();
    // 고정 메뉴바 높이만큼 띄워서 섹션 제목이 가려지거나 잘리지 않게
    const offset = 0; // 스크롤하면 메뉴바가 숨겨지므로 가려질 일이 없음
    const top = link.getAttribute('href') === '#top' ? 0 : target.getBoundingClientRect().top + window.scrollY - offset;
    if (window.smoothTo) window.smoothTo(Math.max(0, top));
    else window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  });
});

/* ---------- 섹션별 등장 인터랙션 (모션 줄이기 설정이면 모두 끔) ---------- */
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.documentElement.classList.add('fx');
  /* 큰 제목: 글자가 선 아래에서 밀려 올라오도록 한 겹 감쌈 */
  document.querySelectorAll('.hero-title, .about-title, .works-title, .contact-title').forEach((title) => {
    title.innerHTML = `<span class="rise">${title.innerHTML}</span>`;
  });
  ['.index-row', '.about-facts > div', '.works-filter button', '.contact-list > a'].forEach((selector) => {
    document.querySelectorAll(selector).forEach((el, i) => el.style.setProperty('--i', i));
  });

  const sections = [...document.querySelectorAll('#top, #about, #works, #contact')];
  const heroTitle = document.querySelector('.hero-title');
  const heroNotes = document.querySelectorAll('.hero-thumb');
  const update = () => {
    const vh = window.innerHeight;
    sections.forEach((section) => {
      const r = section.getBoundingClientRect();
      if (r.top < vh * 0.72 && r.bottom > 0) section.classList.add('is-in');
      else if (r.top >= vh) section.classList.remove('is-in'); // 화면 아래로 벗어나면 다시 볼 때 재생
    });
    /* 히어로 제목: 내려갈수록 천천히 따라오며 옅어짐 */
    const scale = Math.min(window.innerWidth / DESIGN_WIDTH, 1);
    const y = Math.max(0, window.scrollY);
    const drift = `0 ${(Math.min(y / scale, 1300) * 0.28).toFixed(1)}px`;
    if (MOBILE.matches) { heroTitle.style.translate = ''; heroTitle.style.opacity = ''; return; }
    heroTitle.style.translate = drift;
    heroNotes.forEach((el) => { el.style.translate = drift; }); // 썸네일 사각형도 같이 움직여 제목 윗선 유지
    heroTitle.style.opacity = String(Math.max(0, 1 - y / (vh * 1.15)));
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
  requestAnimationFrame(() => requestAnimationFrame(update));
})();

/* ---------- 메뉴바: 스크롤하면 숨김, 맨 위에서만 표시 ---------- */
(() => {
  const bar = document.querySelector('.bar');
  if (!bar) return;
  let near = false; // 마우스가 화면 위쪽에 있는지
  const update = () => {
    const scrolled = window.scrollY > 40;
    document.querySelector('.to-top-fixed')?.classList.toggle('is-top', !scrolled); // 맨 위에서는 TOP 버튼 숨김
    bar.classList.toggle('is-hidden', scrolled && !near);
    bar.classList.toggle('is-peek', scrolled && near);
  };
  const track = (value) => { if (value !== near) { near = value; update(); } };
  window.addEventListener('mousemove', (e) => track(e.clientY < Math.max(96, bar.offsetHeight)), { passive: true });
  document.documentElement.addEventListener('mouseleave', (e) => { if (e.clientY > 0) track(false); });
  window.addEventListener('scroll', update, { passive: true });
  update();
})();

/* ---------- works 필터: ALL / SERVICE DESIGN / VISUAL DESIGN ---------- */
(() => {
  const buttons = [...document.querySelectorAll('.works-filter button')];
  const cards = [...document.querySelectorAll('.wcard2')];
  const order = ['project-parallax', 'project-polaroid', 'project-dipz', 'project-momen'];
  cards.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  buttons.forEach((btn) => btn.addEventListener('click', () => {
    buttons.forEach((b) => b.classList.toggle('is-active', b === btn));
    const f = btn.dataset.filter;
    const grid = document.querySelector('.works-grid');
    const show = cards.filter((c) => f === 'all' || c.dataset.cat === f);
    cards.forEach((c) => { c.hidden = !show.includes(c); });
    /* 새로고침처럼: 보이는 카드에 슬롯(크기·위치)을 처음부터 다시 배정 */
    const slots = ['slot-a', 'slot-b', 'slot-c', 'slot-d'];
    cards.forEach((c) => c.classList.remove(...slots));
    show.forEach((c, i) => c.classList.add(slots[i % slots.length]));
    grid.classList.remove('is-refresh'); void grid.offsetWidth; grid.classList.add('is-refresh');
  }));
})();

/* ---------- works 카드 스크롤 등장 (한 줄씩) ---------- */
(() => {
  const grid = document.querySelector('.works-grid');
  if (!grid) return;
  const cards = [...document.querySelectorAll('.wcard2')];
  grid.classList.add('is-armed');
  let queued = 0;
  const check = () => {
    const vh = window.innerHeight;
    const ready = cards
      .filter((c) => !c.classList.contains('in') && !c.dataset.q && !c.hidden)
      .filter((c) => { const r = c.getBoundingClientRect(); return r.top < vh * 0.88 && r.bottom > 0; })
      .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top || a.getBoundingClientRect().left - b.getBoundingClientRect().left);
    const rows = [...new Set(ready.map((c) => c.offsetTop))]; // 윗선이 같은 카드 = 같은 줄
    ready.forEach((c) => {
      c.dataset.q = '1';
      setTimeout(() => c.classList.add('in'), 120 + rows.indexOf(c.offsetTop) * 280);
    });
  };
  window.addEventListener('scroll', check, { passive: true });
  window.addEventListener('resize', check);
  window.addEventListener('load', check);
  /* 필터로 다시 보여질 때도 한 줄씩 */
  document.querySelectorAll('.works-filter button').forEach((b) => b.addEventListener('click', () => {
    cards.forEach((c) => { c.classList.remove('in'); delete c.dataset.q; });
    setTimeout(check, 30);
  }));
  check();
})();

/* 다른 페이지에서 index.html#works 처럼 들어오면 캔버스 크기를 맞춘 뒤 해당 구간으로 이동 */
window.addEventListener('load', () => {
  const target = location.hash.length > 1 && document.querySelector(location.hash);
  if (target) { fitCanvas(); target.scrollIntoView({ behavior: 'instant' }); }
});

/* ---------- works 스크롤 패럴랙스: 카드는 고정(정렬 유지), 썸네일 안 이미지만 이동 ---------- */
(() => {
  const cards = [...document.querySelectorAll('.wcard2')];
  if (!cards.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = window.innerHeight;
    cards.forEach((card) => {
      if (card.hidden) return;
      const r = card.getBoundingClientRect();
      const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh));
      const img = card.querySelector('.wthumb:not(.wthumb--mark) img');
      if (img) img.style.translate = `0 ${(p * -4).toFixed(2)}%`;
    });
  };
  const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  window.addEventListener('load', request);
  document.querySelectorAll('.works-filter button').forEach((b) => b.addEventListener('click', request));
  update();
})();

/* ---------- works 큰 카드: 스크롤하면 풀스크린, 안에서 썸네일이 순서대로 전환 ---------- */
(() => {
  const section = document.querySelector('.showcase');
  if (!section) return;
  const stage = section.querySelector('.showcase__stage');
  const frame = section.querySelector('.showcase__frame');
  const slides = [...section.querySelectorAll('.showcase__slide')];
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const toTop = document.querySelector('.to-top-fixed');
  let index = 0;
  let timer = null;

  const show = (next) => {
    slides.forEach((s, i) => s.classList.toggle('is-active', i === next)); // 전환 효과 없이 바로 교체
    index = next;
    const slide = slides[next];
    frame.href = slide.dataset.href;
    frame.setAttribute('aria-label', `${slide.dataset.name} 상세 보기`);
  };
  const play = (on) => {
    if (on && !timer && !still) timer = setInterval(() => show((index + 1) % slides.length), 1400);
    if (!on && timer) { clearInterval(timer); timer = null; }
  };

  const update = () => {
    if (section.hidden) return; // 숨긴 동안에는 TOP 버튼 상태를 건드리지 않음
    const rect = section.getBoundingClientRect();
    const vh = stage.clientHeight;
    const vw = document.documentElement.clientWidth;
    const visible = rect.top < vh * 0.85 && rect.bottom > 0;
    if (rect.top < vh * 0.85) frame.classList.add('in');
    play(visible);
    /* 큰 이미지 위에는 글자를 올리지 않음: 겹치는 동안 TOP 버튼 숨김 */
    const card = frame.getBoundingClientRect();
    toTop?.classList.toggle('is-covered', card.top < vh - 40 && card.bottom > vh - 72);
    if (still) return;
    const scale = Math.min(window.innerWidth / DESIGN_WIDTH, 1);
    const w0 = 1800 * scale; // 본문 그리드 폭(양옆 60px)
    const h0 = Math.min(w0 * 0.64, vh * 0.88);
    const t = Math.max(0, Math.min(1, -rect.top / vh)); // 화면 한 번 높이만큼 스크롤하면 풀스크린
    const p = t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2;
    frame.style.width = `${w0 + (vw - w0) * p}px`;
    frame.style.height = `${h0 + (vh - h0) * p}px`;
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
  update();
})();

/* ---------- 쫀득한 인터랙션 (Exo Ape 참고): 마우스 환경에서만, 모션 줄이기 설정이면 끔 ---------- */
(() => {
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!fine || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const root = document.documentElement;
  root.classList.add('chewy');
  root.style.scrollBehavior = 'auto';

  /* 1) 관성 스크롤: 휠 위치를 목표로 두고 부드럽게 따라감 */
  let target = window.scrollY;
  let current = target;
  let running = false;
  const limit = () => root.scrollHeight - window.innerHeight;
  const loop = () => {
    if (!running) return;
    current += (target - current) * 0.085;
    if (Math.abs(target - current) < 0.6) { current = target; running = false; }
    window.scrollTo(0, current);
    if (running) requestAnimationFrame(loop);
  };
  window.smoothTo = (y) => {
    const from = running ? current : window.scrollY;
    target = Math.max(0, Math.min(limit(), y));
    current = from;
    if (!running) { running = true; requestAnimationFrame(loop); }
  };
  window.addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; // 확대, 가로 스크롤은 그대로
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1;
    window.smoothTo((running ? target : window.scrollY) + e.deltaY * unit);
  }, { passive: false });
  ['keydown', 'mousedown'].forEach((type) => window.addEventListener(type, () => { running = false; }));

  /* 2) 썸네일 위를 따라다니는 View 커서 */
  const cursor = document.createElement('div');
  cursor.className = 'view-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML = '<span>View</span>';
  document.body.append(cursor);
  const mouse = { x: 0, y: 0 };
  const pos = { x: 0, y: 0 };
  let following = false;
  const follow = () => {
    pos.x += (mouse.x - pos.x) * 0.16;
    pos.y += (mouse.y - pos.y) * 0.16;
    cursor.style.translate = `${pos.x}px ${pos.y}px`;
    const moving = Math.abs(mouse.x - pos.x) + Math.abs(mouse.y - pos.y) > 0.5;
    if (cursor.classList.contains('on') || moving) requestAnimationFrame(follow);
    else following = false;
  };
  const hoverCheck = () => {
    const over = !!document.elementFromPoint(mouse.x, mouse.y)?.closest('.wthumb');
    if (over && !cursor.classList.contains('on')) { pos.x = mouse.x; pos.y = mouse.y; }
    cursor.classList.toggle('on', over);
    if (over && !following) { following = true; requestAnimationFrame(follow); }
  };
  window.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; hoverCheck(); }, { passive: true });
  window.addEventListener('scroll', hoverCheck, { passive: true });
  root.addEventListener('mouseleave', () => cursor.classList.remove('on'));

  /* 3) 자석 효과: TOP 버튼이 마우스 쪽으로 살짝 끌려옴 (상단 메뉴는 제자리 고정) */
  document.querySelectorAll('.to-top-fixed').forEach((el) => {
    el.classList.add('magnet');
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.translate = `${((e.clientX - r.left - r.width / 2) * 0.35).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * 0.5).toFixed(1)}px`;
    });
    el.addEventListener('mouseleave', () => { el.style.translate = '0px 0px'; });
  });
})();

/* ---------- 히어로 작은 사각형: 작업 썸네일을 순서대로 바로 전환 ---------- */
(() => {
  const images = [...document.querySelectorAll('.hero-thumb img')];
  if (images.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let current = 0;
  setInterval(() => {
    images[current].classList.remove('is-active');
    current = (current + 1) % images.length;
    images[current].classList.add('is-active');
  }, 1200);
})();

/* ---------- 히어로 썸네일 사각형 → 풀스크린 프리뷰 → About ---------- */
(() => {
  const thumb = document.querySelector('.hero-thumb');
  if (!thumb || MOBILE.matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const root = document.documentElement;
  const site = thumb.closest('.site');
  const toTop = document.querySelector('.to-top-fixed');
  const preview = document.createElement('div');
  preview.className = 'hero-preview';
  preview.setAttribute('aria-hidden', 'true');
  preview.append(...thumb.children);
  document.body.append(preview);
  root.classList.add('has-preview');

  const update = () => {
    const vw = root.clientWidth;
    const vh = window.innerHeight;
    const scale = Math.min(window.innerWidth / DESIGN_WIDTH, 1);
    let x = 0;
    let y = 0;
    for (let el = thumb; el && el !== site; el = el.offsetParent) { x += el.offsetLeft; y += el.offsetTop; }
    const box = site.getBoundingClientRect();
    const from = { left: box.left + x * scale, top: box.top + window.scrollY + y * scale, width: thumb.offsetWidth * scale, height: thumb.offsetHeight * scale };
    const t = Math.max(0, Math.min(1, window.scrollY / vh)); // 한 화면 스크롤하면 풀스크린
    const p = t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2;
    const out = Math.max(0, window.scrollY - vh * 1.6); // 잠깐 머문 뒤 About과 함께 위로 올라감
    const left = from.left * (1 - p);
    const top = from.top * (1 - p) - out;
    const width = from.width + (vw - from.width) * p;
    const height = from.height + (vh - from.height) * p;
    preview.style.transform = `translate(${left}px, ${top}px)`;
    preview.style.width = `${width}px`;
    preview.style.height = `${height}px`;
    preview.style.visibility = top + height > 0 ? 'visible' : 'hidden';
    /* 큰 이미지 위에는 글자를 올리지 않음: 겹치는 동안 TOP 버튼 숨김 */
    toTop?.classList.toggle('is-covered', top < vh - 72 && top + height > vh - 40 && left + width > vw - 120);
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('load', () => { fitCanvas(); update(); });
  if ('ResizeObserver' in window) new ResizeObserver(update).observe(site);
  fitCanvas();
  update();
  requestAnimationFrame(() => requestAnimationFrame(() => preview.classList.add('in')));
})();

/* 라이트/다크 전환: 메뉴바 오른쪽 아이콘 버튼을 누르면 바뀌고, 고른 모드는 다음 방문에도 유지 */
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
