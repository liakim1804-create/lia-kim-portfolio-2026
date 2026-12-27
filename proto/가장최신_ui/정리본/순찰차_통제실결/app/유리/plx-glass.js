/*! PARALLAX 유리 키트 v3 — 2026-11-07 팀이 처음부터 다시 짠 판(v2.x 의 외부 코드는 쓰지 않는다)
 *  쓰는 법: HTML 에 script 태그로 plx-glass.js 를 한 번 부르고(src="plx-glass.js") → 클래스만 붙인다. 클래스 · 조절 변수 이름은 v2.1 과 같다.
 *    plx-glass            떠 있는 흰 유리(버튼 · 알약 · 동그라미). 모서리는 --plx-radius (기본 999px)
 *    plx-glass is-blue    파란 유리(주 동작 · PARALLAX 키 컬러 #1647FA). 흰 글자
 *    plx-seg              여러 칸 단추 통. 안의 <button aria-pressed="true"> 가 고른 칸 — 고른 칸 유리가 미끄러진다
 *    plx-glass-panel      글을 읽는 판(메뉴 · 시트). 흐림을 세게, 휘기는 안 건다
 *    plx-pop              나타날 때 유리가 맺히듯 등장
 *    is-clear (+ plx-dim) 맑은 유리 — 사진 · 영상 위 / is-destructive 위험한 동작 / aria-busy="true" 처리 중
 *    plx-knob             스위치 · 슬라이더 손잡이 — 잡는 동안만 넓어지며 유리가 된다
 *    plx-seg is-vertical · is-free   세로 칸 · 칸 폭 자유
 *    data-plx-theme="dark" 를 html(또는 감싸는 요소)에 달면 다크
 *    조절 변수: --plx-face 면 진하기(12%) · --plx-edge 테 · 그림자 세기(1) · --plx-blur 흐림(8px) · --plx-sat 채도(150%) · --plx-panel-a 읽는 판 진하기(.72)
 *    휘기 세기: PLXGlass.lens(0.42)
 *  v3 의 세 가지(팀 설계):
 *    ① 휘기 지도 — 그림 파일 없이 그 자리에서 계산한다. 둥근 알약 모양의 가장자리에서 안쪽으로 비탈(bevel)을 두고, 비탈이 가파를수록 뒤를 안쪽으로 당긴다
 *       (변위 = 비탈 기울기 × 세기 · 방향 = 테에 수직). R/G 에 담아 SVG feDisplacementMap 하나로 건다
 *    ② 테 · 그림자 — 디자인 시스템 그림자 토큰(--shadow: 1px 2px · 18px 44px)을 유리 크기로 줄인 여섯 겹: 테 · 윗입술 빛 · 아랫면 그늘 · 안쪽 빛 · 바닥 그림자 둘
 *    ③ 움직임 — PARALLAX 이징 cubic-bezier(.22,1,.36,1). 고른 칸은 미끄러지는 거리에 맞춰 가로로 조금 늘었다 돌아온다
 *  🔴 휘기(backdrop-filter:url)는 크롬 계열만 — 사파리(WebKit 245510) · 파이어폭스는 흐림만.
 *  🔴 유리 요소의 부모에 opacity · filter · backdrop-filter 가 있으면 유리가 죽는다.
 */(function(){if(window.PLXGlass)return;var ua=navigator.userAgent;var safari=/Safari/.test(ua)&&!/Chrome|Chromium|Edg|OPR/.test(ua);var lens=/Chrome|Chromium|Edg/.test(ua)&&!/Firefox/.test(ua)&&!safari;var root=document.documentElement;root.setAttribute("data-plx-glass",lens?"lens":"blur");var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;var EASE="cubic-bezier(.22,1,.36,1)";var css=`
@property --plx-la{syntax:'<number>';inherits:false;initial-value:0}
@property --plx-lx{syntax:'<percentage>';inherits:false;initial-value:50%}
@property --plx-ly{syntax:'<percentage>';inherits:false;initial-value:50%}
:root,[data-plx-theme="light"]{
  --plx-glass:#C4D2E0; --plx-light:#fff; --plx-dark:#0D1826; --plx-rd:1; --plx-rl:1; --plx-sat:150%;
  --plx-blue:#1647FA; --plx-panel:rgb(255 255 255 / var(--plx-panel-a, .72));
  --plx-move:${EASE};
  
  --plx-smooth:linear(0, 0.024, 0.084, 0.162, 0.249, 0.336, 0.421, 0.499, 0.57, 0.634, 0.69, 0.739, 0.781, 0.817, 0.848, 0.873, 0.895, 0.913, 0.929, 0.941, 0.952, 0.96, 0.968, 0.974, 0.978, 0.982, 0.986, 0.988, 0.991, 0.992, 0.994, 0.995, 0.996, 0.997, 0.997, 0.998, 1);
  --plx-snappy:linear(0, 0.022, 0.078, 0.155, 0.242, 0.334, 0.424, 0.509, 0.588, 0.659, 0.722, 0.776, 0.823, 0.862, 0.895, 0.921, 0.943, 0.96, 0.973, 0.983, 0.991, 0.996, 1, 1.003, 1.005, 1.006, 1.006, 1.006, 1.006, 1.006, 1.005, 1.005, 1.004, 1.003, 1.003, 1.002, 1);
  --plx-bouncy:linear(0, 0.029, 0.104, 0.205, 0.32, 0.437, 0.55, 0.654, 0.746, 0.824, 0.888, 0.939, 0.978, 1.006, 1.025, 1.038, 1.044, 1.046, 1.045, 1.042, 1.037, 1.032, 1.026, 1.021, 1.016, 1.012, 1.008, 1.005, 1.003, 1.001, 1, 0.999, 0.998, 0.998, 0.998, 0.998, 1);
  --plx-spring:var(--plx-snappy);
}
[data-plx-theme="dark"]{ --plx-rd:2; --plx-rl:.35; --plx-panel:rgb(22 28 36 / var(--plx-panel-a, .74)) }

.plx-glass,.plx-seg,.plx-glass-panel,.plx-thumb{
  --plx-k:calc(var(--plx-edge, 1));
  --plx-body:
    inset 0 0 0 1px color-mix(in srgb, var(--plx-light) calc(var(--plx-rl) * var(--plx-k) * 26%), transparent),
    inset 0 1px 0 0 color-mix(in srgb, var(--plx-light) calc(var(--plx-rl) * var(--plx-k) * 72%), transparent),
    inset 0 -1px 0 0 color-mix(in srgb, var(--plx-dark) calc(var(--plx-rd) * var(--plx-k) * 7%), transparent),
    inset 0 10px 18px -14px color-mix(in srgb, var(--plx-light) calc(var(--plx-rl) * var(--plx-k) * 55%), transparent),
    0 1px 2px 0 color-mix(in srgb, var(--plx-dark) calc(var(--plx-rd) * var(--plx-k) * 7%), transparent),
    0 12px 30px -12px color-mix(in srgb, var(--plx-dark) calc(var(--plx-rd) * var(--plx-k) * 22%), transparent);
}
.plx-glass,.plx-seg{
  border:0; color:inherit; font:inherit;
  background:radial-gradient(circle at var(--plx-lx) var(--plx-ly), rgb(255 255 255 / calc(.5 * var(--plx-la))) 0%, rgb(255 255 255 / 0) 58%),
             color-mix(in srgb, var(--plx-glass) var(--plx-face, 12%), transparent);
  -webkit-backdrop-filter:blur(var(--plx-blur, 8px)) saturate(var(--plx-sat));
  backdrop-filter:blur(var(--plx-blur, 8px)) saturate(var(--plx-sat));
  box-shadow:var(--plx-body);
  transition:background-color 360ms var(--plx-move), box-shadow 360ms var(--plx-move),
             --plx-la .3s ease, --plx-lx .12s linear, --plx-ly .12s linear, scale .45s var(--plx-snappy);
}
.plx-glass{border-radius:var(--plx-radius, 999px)}
html[data-plx-glass="lens"] :is(.plx-glass,.plx-seg){backdrop-filter:blur(var(--plx-blur, 8px)) url(#plx-switcher) saturate(var(--plx-sat))}
.plx-glass.is-blue{
  --plx-glass:var(--plx-blue); --plx-light:#B1C4FD; --plx-dark:#04102F; --plx-rd:2; --plx-rl:.7; --plx-sat:180%;
  color:#fff;
  background:radial-gradient(circle at var(--plx-lx) var(--plx-ly), rgb(177 196 253 / calc(.55 * var(--plx-la))) 0%, rgb(177 196 253 / 0) 58%),
             color-mix(in srgb, var(--plx-glass) 86%, transparent);
}
.plx-glass.plx-press{
  scale:1.035;
  box-shadow:var(--plx-body), inset 0 0 0 1.5px color-mix(in srgb, var(--plx-light) 40%, transparent);
  transition:--plx-la .1s ease, box-shadow .12s ease, scale .2s ${EASE};
}
.plx-seg{display:inline-grid; grid-auto-flow:column; grid-auto-columns:1fr; position:relative; isolation:isolate; padding:4px; gap:2px; border-radius:999px}
.plx-seg.is-vertical{grid-auto-flow:row; grid-auto-rows:1fr; border-radius:22px}
.plx-seg.is-free{grid-auto-columns:auto}
.plx-seg > button{
  display:inline-flex; align-items:center; justify-content:center; gap:6px; white-space:nowrap;
  position:relative; z-index:1; border:0; background:transparent; color:inherit; font:inherit;
  padding:10px 18px; border-radius:999px; cursor:pointer; -webkit-tap-highlight-color:transparent;
}
.plx-seg > button:is([aria-pressed="true"],.is-on){font-weight:600}
.plx-thumb{
  position:absolute; left:0; top:0; z-index:0; pointer-events:none; border-radius:999px;
  background:color-mix(in srgb, #fff 62%, transparent);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--plx-light) calc(var(--plx-rl) * var(--plx-edge, 1) * 40%), transparent),
    inset 0 1px 0 0 color-mix(in srgb, var(--plx-light) calc(var(--plx-rl) * var(--plx-edge, 1) * 85%), transparent),
    0 1px 2px 0 color-mix(in srgb, var(--plx-dark) calc(var(--plx-rd) * var(--plx-edge, 1) * 8%), transparent),
    0 4px 10px -4px color-mix(in srgb, var(--plx-dark) calc(var(--plx-rd) * var(--plx-edge, 1) * 16%), transparent);
}
[data-plx-theme="dark"] .plx-thumb{background:color-mix(in srgb, #fff 16%, transparent)}
.plx-thumb.go{transition:translate 420ms var(--plx-move), width 420ms var(--plx-move), height 420ms var(--plx-move)}
.plx-thumb[data-lean]{scale:1.03 1; transition:scale .2s ${EASE}}
.plx-glass-panel{
  background:var(--plx-panel); border-radius:var(--plx-radius, 20px);
  -webkit-backdrop-filter:blur(24px) saturate(1.8); backdrop-filter:blur(24px) saturate(1.8);
  box-shadow:var(--plx-body);
}
.plx-pop{animation:plx-appear .4s ${EASE} both}
@keyframes plx-appear{0%{opacity:0; scale:.94; filter:blur(4px)} 100%{opacity:1; scale:1; filter:none}}
.plx-glass.is-clear{background:radial-gradient(circle at var(--plx-lx) var(--plx-ly), rgb(255 255 255 / calc(.45 * var(--plx-la))) 0%, rgb(255 255 255 / 0) 58%), rgb(255 255 255 / .06); color:#fff}
.plx-dim{position:relative; isolation:isolate}
.plx-dim::before{content:''; position:absolute; inset:0; background:rgb(0 0 0 / .35); z-index:-1; pointer-events:none; border-radius:inherit}
.plx-glass.is-destructive{color:#E0241A}
[data-plx-theme="dark"] .plx-glass.is-destructive{color:#FF6961}
.plx-glass[aria-busy="true"]{pointer-events:none; color:transparent!important; position:relative}
.plx-glass[aria-busy="true"]::after{content:''; position:absolute; left:50%; top:50%; width:18px; height:18px; margin:-9px 0 0 -9px; border-radius:50%;
  border:2px solid rgb(127 127 127 / .35); border-top-color:var(--plx-busy, #1647FA); animation:plx-spin .8s linear infinite}
.plx-glass.is-blue[aria-busy="true"]::after{border-color:rgb(255 255 255 / .35); border-top-color:#fff}
@keyframes plx-spin{to{rotate:360deg}}
.plx-knob{background:#fff; border-radius:999px; box-shadow:0 1px 2px rgb(13 24 38 / .16), 0 6px 14px -6px rgb(13 24 38 / .24);
  transition:scale .45s var(--plx-snappy), background-color .2s ease, box-shadow .2s ease, translate 420ms var(--plx-move)}
.plx-knob.plx-grab{scale:1.3 1.1; background:rgb(255 255 255 / .14); -webkit-backdrop-filter:blur(2px) saturate(1.5); backdrop-filter:blur(2px) saturate(1.5);
  box-shadow:inset 0 0 0 1px rgb(255 255 255 / .55), inset 0 1px 0 0 #fff, 0 8px 18px -8px rgb(13 24 38 / .3)}
[data-plx-theme="dark"] .plx-glass:not(.is-blue):not(.is-clear):not(.is-red){background:radial-gradient(circle at var(--plx-lx) var(--plx-ly), rgb(255 255 255 / calc(.24 * var(--plx-la))) 0%, rgb(255 255 255 / 0) 58%), color-mix(in srgb, var(--plx-glass) var(--plx-face, 12%), transparent)}
[data-plx-theme="dark"] .plx-glass.plx-press:not(.is-blue):not(.is-red){box-shadow:var(--plx-body), inset 0 0 0 1.5px rgb(255 255 255 / .14)}
.plx-glass.plx-press[data-plx-input="mouse"],.plx-glass.plx-press[data-plx-input="pen"]{scale:1.02}
@media (prefers-reduced-transparency: reduce){
  :is(.plx-glass,.plx-seg){background:#F4F8FC!important; -webkit-backdrop-filter:none!important; backdrop-filter:none!important}
  [data-plx-theme="dark"] :is(.plx-glass,.plx-seg){background:#172637!important}
  .plx-glass.is-blue{background:var(--plx-blue)!important}
  .plx-glass-panel{background:#fff!important; -webkit-backdrop-filter:none!important; backdrop-filter:none!important}
  [data-plx-theme="dark"] .plx-glass-panel{background:#0D1826!important}
  .plx-thumb{background:#E3EBF3!important}
}
@media (prefers-contrast: more){
  :is(.plx-glass,.plx-seg,.plx-glass-panel){outline:1.5px solid currentColor; outline-offset:-1.5px}
  .plx-glass.is-blue{outline-color:#04102F}
  .plx-thumb{outline:2px solid currentColor; outline-offset:-2px}
}
@media (forced-colors: active){
  :is(.plx-glass,.plx-seg,.plx-glass-panel){border:1px solid ButtonText; forced-color-adjust:auto}
  .plx-thumb{background:Highlight; forced-color-adjust:none}
}
@media (prefers-reduced-motion: reduce){
  :root{--plx-snappy:var(--plx-smooth); --plx-bouncy:var(--plx-smooth)}
  .plx-pop,.plx-thumb{animation:none!important; transition:none!important}
  .plx-glass.plx-press,.plx-thumb[data-lean],.plx-knob.plx-grab{scale:none}
  .plx-glass[aria-busy="true"]::after{animation-duration:2.4s}
}
`;var style=document.createElement("style");style.id="plx-glass-css";style.textContent=css;(document.head||root).appendChild(style);function makeMap(W,H,bevel){var c=document.createElement("canvas");c.width=W;c.height=H;var g=c.getContext("2d"),img=g.createImageData(W,H),px=img.data;var r=H/2,B=H*bevel,P=2.4;var slope=function(t){return P*Math.pow(1-t,P-1)};var smax=slope(0);for(var y=0;y<H;y++)for(var x=0;x<W;x++){var cx=x+.5,cy=y+.5;var qx=Math.min(Math.max(cx,r),W-r),vx=cx-qx,vy=cy-r;var len=Math.sqrt(vx*vx+vy*vy)||1e-6,d=r-len;var dx=0,dy=0;if(d>0&&d<B){var m=slope(d/B)/smax;dx=-vx/len*m;dy=-vy/len*m}var i=(y*W+x)*4;px[i]=Math.round(128+dx*127);px[i+1]=Math.round(128+dy*127);px[i+2]=128;px[i+3]=255}g.putImageData(img,0,0);return c.toDataURL("image/png")}var LENS=.42;function mountFilter(){if(!lens||document.getElementById("plx-switcher"))return;var box=document.createElement("div");box.setAttribute("aria-hidden","true");box.style.cssText="position:absolute;width:0;height:0;overflow:hidden";box.innerHTML='<svg><filter id="plx-switcher" primitiveUnits="objectBoundingBox" color-interpolation-filters="sRGB"><feImage result="map" width="100%" height="100%" x="0" y="0" preserveAspectRatio="none" href="'+makeMap(420,120,.34)+'"/><feDisplacementMap in="SourceGraphic" in2="map" scale="'+LENS+'" xChannelSelector="R" yChannelSelector="G"></feDisplacementMap></filter></svg>';document.body.appendChild(box)}var held=null;document.addEventListener("pointerdown",function(e){var el=e.target.closest&&e.target.closest(".plx-glass");if(!el||el.disabled)return;var r=el.getBoundingClientRect();el.style.setProperty("--plx-lx",((e.clientX-r.left)/r.width*100).toFixed(1)+"%");el.style.setProperty("--plx-ly",((e.clientY-r.top)/r.height*100).toFixed(1)+"%");el.dataset.plxInput=e.pointerType||"touch";el.style.setProperty("--plx-la",e.pointerType==="mouse"?".5":"1");if(!reduce)el.classList.add("plx-press");held=el},{passive:true});function up(){if(!held)return;held.classList.remove("plx-press");held.style.setProperty("--plx-la","0");held=null}document.addEventListener("pointerup",up,{passive:true});document.addEventListener("pointercancel",up,{passive:true});var last={};function isOn(b){return b.getAttribute("aria-pressed")==="true"||b.classList.contains("is-on")}function place(th,r){th.style.width=r.w+"px";th.style.height=r.h+"px";th.style.translate=r.x+"px "+r.y+"px"}function same(a,b){return a&&b&&a.x===b.x&&a.y===b.y&&a.w===b.w&&a.h===b.h}function sync(){document.querySelectorAll(".plx-seg").forEach(function(g){var btns=[].filter.call(g.children,function(c){return c.tagName==="BUTTON"});var i=btns.findIndex(isOn);var th=g.querySelector(":scope > .plx-thumb");if(i<0){if(th)th.remove();return}var b=btns[i],t={x:b.offsetLeft,y:b.offsetTop,w:b.offsetWidth,h:b.offsetHeight};if(!t.w)return;var k=g.getAttribute("aria-label")||g.id||"";if(!th){th=document.createElement("span");th.className="plx-thumb";th.setAttribute("aria-hidden","true");g.insertBefore(th,g.firstChild)}if(same(th._at,t))return;var from=th._at||k&&last[k];th.classList.remove("go");if(!from||reduce||from.x===t.x&&from.y===t.y)place(th,t);else{place(th,from);void th.offsetWidth;th.style.transformOrigin=t.x>from.x?"left":"right";var dist=Math.abs(t.x-from.x)+Math.abs(t.y-from.y),s=1+Math.min(.12,dist/900);if(th.animate)th.animate([{scale:"1 1"},{scale:s+" 1",offset:.4},{scale:"1 1"}],{duration:420,easing:EASE});th.classList.add("go");place(th,t)}th._at=t;if(k)last[k]=t})}var queued=false;function later(){if(queued)return;queued=true;requestAnimationFrame(function(){queued=false;sync()})}document.addEventListener("pointerdown",function(e){var b=e.target.closest&&e.target.closest(".plx-seg > button");if(!b||reduce)return;var th=b.parentElement.querySelector(":scope > .plx-thumb");if(!th||!th._at||b.offsetLeft===th._at.x)return;th.style.transformOrigin=b.offsetLeft>th._at.x?"left":"right";th.setAttribute("data-lean","")},{passive:true});function unlean(){document.querySelectorAll(".plx-thumb[data-lean]").forEach(function(t){t.removeAttribute("data-lean")})}document.addEventListener("pointerup",unlean,{passive:true});document.addEventListener("pointercancel",unlean,{passive:true});document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(".plx-seg:not([data-plx-manual]) > button");if(!b)return;[].forEach.call(b.parentElement.children,function(c){if(c.tagName==="BUTTON")c.setAttribute("aria-pressed",c===b?"true":"false")})});function start(){mountFilter();new MutationObserver(later).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["aria-pressed","class"]});addEventListener("resize",function(){document.querySelectorAll(".plx-thumb").forEach(function(t){t._at=null});last={};later()});later()}if(document.body)start();else document.addEventListener("DOMContentLoaded",start);var knob=null;document.addEventListener("pointerdown",function(e){var k=e.target.closest&&e.target.closest(".plx-knob");if(!k)return;knob=k;k.classList.add("plx-grab")},{passive:true});function drop(){if(knob){knob.classList.remove("plx-grab");knob=null}}document.addEventListener("pointerup",drop,{passive:true});document.addEventListener("pointercancel",drop,{passive:true});function setLens(k){var n=document.querySelector("#plx-switcher feDisplacementMap");if(n&&k!=null)n.setAttribute("scale",k);return n?+n.getAttribute("scale"):null}window.PLXGlass={version:"3.0",refresh:later,lens:setLens,map:makeMap}})();
