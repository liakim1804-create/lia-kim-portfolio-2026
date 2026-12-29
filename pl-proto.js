/* 차량용·상황실 대시보드: 이미지 대신 실제 프로토타입을 화면 안에서 구동 (카드 근처에 올 때만 불러옴) */
(() => {
  const SRC = {
    momen: { keep: true, url: 'momen-showing-v2/prototype/index.html?embed&go=onboarding', w: 1920, settle: 800 },
    car: { settle: 0, keep: true, css: 'html,body{background:transparent!important}.stage__backing,.stage__mockup,.theme-switch{display:none!important}', url: 'proto/가장최신_ui/정리본/순찰차_통제실결/app/index.html?intro=0', w: 4670, ready: '.op__map3d.is-ready', hide: '.theme-switch' },
    ctl: {
      keep: true, rect: [0.0595, 0.0957, 0.8833, 0.806],
      url: 'proto/통제실_세화면_2026-10-30/index.html?only=d1', w: 1920,
      css: 'html,body{background:transparent!important;overflow:hidden!important}#bar,.name,#boot,#back,.seam,.mon:not(#d1){display:none!important}#stage{transform:none!important;transition:none!important}#d1{position:fixed!important;left:0!important;top:0!important;width:100vw!important;height:100vh!important;transform:none!important;padding:0!important;margin:0!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important}#d1::after{display:none!important}#d1 .scr{position:absolute!important;inset:0!important;border-radius:0!important}#f1{width:100vw!important;height:100vh!important;transform:none!important}',
      ready: d => { const m = d.getElementById('d1'); return m && m.classList.contains('shown'); }, settle: 1800,
    },
  };
  document.querySelectorAll('[data-proto]').forEach(box => {
    const cfg = SRC[box.dataset.proto];
    if (!cfg) return;
    let frame = null;
    const fit = () => {
      if (!frame) return;
      const q = cfg.rect || [0, 0, 1, 1];
      const k = box.clientWidth * q[2] / cfg.w;
      frame.style.left = q[0] * 100 + '%';
      frame.style.top = q[1] * 100 + '%';
      frame.style.width = cfg.w + 'px';
      frame.style.height = box.clientHeight * q[3] / k + 'px';
      frame.style.transform = 'scale(' + k + ')';
    };
    const show = () => box.classList.add(cfg.keep ? 'is-live-keep' : 'is-live');
    const load = () => {
      if (frame) return;
      frame = document.createElement('iframe');
      frame.className = 'proto-frame';
      frame.title = box.getAttribute('aria-label') || '';
      frame.setAttribute('allow', 'autoplay');
      frame.src = encodeURI(cfg.url);
      box.appendChild(frame);
      fit();
      frame.addEventListener('load', () => {
        try {
          const d = frame.contentDocument;
          if (cfg.css) { const st = d.createElement('style'); st.textContent = cfg.css; d.head.appendChild(st); }
          if (cfg.hide) { const st = d.createElement('style'); st.textContent = cfg.hide + '{display:none!important}'; d.head.appendChild(st); }
          if (cfg.ready) {
            const t0 = performance.now();
            const ok = () => typeof cfg.ready === 'function' ? cfg.ready(d) : d.querySelector(cfg.ready);
            const poll = () => { if (!frame) return; if (ok() || performance.now() - t0 > 20000) setTimeout(show, cfg.settle || 0); else setTimeout(poll, 300); };
            poll(); return;
          }
        } catch (e) {}
        setTimeout(show, 600);
      });
    };
    const drop = () => { if (!frame) return; frame.remove(); frame = null; box.classList.remove('is-live', 'is-live-keep'); };
    new ResizeObserver(fit).observe(box);
    new IntersectionObserver(es => { es[0].isIntersecting ? load() : drop(); }, { rootMargin: '600px 0px' }).observe(box);
  });
})();
