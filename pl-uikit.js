/* PARALLAX UI 킷 — 프로젝트 원본 부품(kit.js)을 그림자 DOM으로 불러와 한 카드에 모아 놓는다 */
(() => {
  const roots = document.querySelectorAll('.pl-uikit');
  if (!roots.length) return;
  const BASE = 'assets/parallax-case/uikit/';
  const d = window.PLX_KIT;
  const AI = 0.62;
  const w = (n) => d[n].w * (n === 63 ? AI : 1);
  const h = (n) => d[n].h * (n === 63 ? AI : 1);
  const it = (n, x, y, z) => ({ n, x, y, z });
  const map = () => {
    const xb = w(63) + 16 + w(32) + 32;
    return [it(63, 0, 0), it(32, w(63) + 16, 0), it(14, xb, h(63) - h(33) - 16 - h(14)), it(33, xb, h(63) - h(33))];
  };
  const records = () => {
    const fy = h(45) + 16, bottom = Math.max(fy + h(51), fy + 168 + h(60)) + 16;
    return [it(51, 0, fy), it(45, 0, 0), it(60, 240, fy + 168, 2), it(42, 0, bottom), it(43, w(42) + 8, bottom)];
  };
  const cases = () => [it(23, 0, 0), it(12, 264, 216, 2), it(37, 264 + w(12) + 32, 216 + h(12) - h(37))];
  // 한 카드에 모두 — 윗줄 지도 · 기록, 아랫줄 사건 카드(가운데)
  const move = (list, dx, dy) => list.map((i) => ({ ...i, x: i.x + dx, y: i.y + dy }));
  const right = (list) => Math.max(...list.map((i) => i.x + w(i.n)));
  const bottomOf = (list) => Math.max(...list.map((i) => i.y + h(i.n)));
  const m = map(), r = records(), c = cases();
  const top = Math.max(bottomOf(m), bottomOf(r)), full = right(m) + 96 + right(r);
  const scenes = { all: [...move(m, 0, (top - bottomOf(m)) / 2), ...move(r, right(m) + 96, (top - bottomOf(r)) / 2), ...move(c, (full - right(c)) / 2, top + 80)] };

  roots.forEach((root) => root.querySelectorAll('[data-scene]').forEach((card) => {
    const items = scenes[card.dataset.scene];
    const W = Math.max(...items.map((i) => i.x + w(i.n)));
    const H = Math.max(...items.map((i) => i.y + h(i.n)));
    const board = document.createElement('div');
    board.className = 'pl-uikit__board';
    board.inert = true;
    board.style.width = W + 'px';
    board.style.height = H + 'px';
    items.forEach(({ n, x, y, z }) => {
      const p = d[n], k = n === 63 ? AI : 1;
      const host = document.createElement('div');
      Object.assign(host.style, { position: 'absolute', left: x + 'px', top: y + 'px', width: p.w + 'px', height: p.h + 'px', zIndex: z || '', transform: k === 1 ? '' : `scale(${k})`, transformOrigin: '0 0' });
      let html0 = p.html;
      if (card.dataset.vw) html0 = html0.replace(/(-?\d*\.?\d+)(vw|vh)\b/g, (m, n, u) => (+n * (u === 'vw' ? +card.dataset.vw : +card.dataset.vh) / 100) + 'px');
      const html = html0.split('src="assets/').join(`src="${BASE}assets/`).split('url(assets/').join(`url(${BASE}assets/`);
      host.attachShadow({ mode: 'open' }).innerHTML = '<style>:host{color-scheme:light;display:block;color:#16171D;line-height:normal;letter-spacing:normal;text-align:left;-webkit-font-smoothing:antialiased}button{color:inherit}</style>' + html;
      board.append(host);
    });
    card.append(board);
    new ResizeObserver(() => {
      const cw = +card.dataset.w || card.clientWidth;
      if (!cw) return;
      const pad = card.dataset.pad ? +card.dataset.pad : Math.min(64, cw * 0.05);
      const s = (cw - pad * 2) / W;
      card.style.height = H * s + pad * 2 + 'px';
      board.style.transform = `translate(-50%, -50%) scale(${s})`;
    }).observe(card);
  }));
})();
