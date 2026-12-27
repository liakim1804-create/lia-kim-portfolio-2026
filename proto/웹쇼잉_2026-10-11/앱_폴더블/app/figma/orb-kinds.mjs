export const KINDS=[{id:"a",name:"잉크 번짐",desc:"물에 떨어진 파란 잉크가 스스로 말리며 번진다. 겹이 겹을 비트는 결 — 가장 유기적이다."},{id:"b",name:"숨 쉬는 빛",desc:"부드러운 빛 덩어리 넷이 원 안을 맴돌며 합쳐졌다 갈라진다. 크기가 천천히 부풀었다 가라앉는다."},{id:"c",name:"소용돌이",desc:"가운데로 갈수록 더 감기는 느린 소용돌이. 원이라서 어울리는 움직임."},{id:"d",name:"유리구슬 속 구름",desc:"원을 공으로 보고 그 안의 구름이 천천히 돈다. 가장자리로 갈수록 휘어 입체로 보인다."},{id:"e",name:"물방울 파문",desc:"가운데 근처에 물방울이 떨어져 넓고 흐린 파문이 퍼진다. 가장 조용하다."},{id:"f",name:"라바 램프",desc:"바닥에 고인 파란 액체에서 방울이 떠올라 붙었다 떨어진다. 둥근 덩어리끼리 녹아 붙는다."}];const HEAD=`precision highp float;
uniform vec2 u_res; uniform float u_t, u_dark; uniform vec3 u_a, u_b, u_c, u_v;
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6); for (int i = 0; i < 5; i++){ v += a*noise(p); p = m*p; a *= .5; } return v; }
void put(vec3 col, float a, float r){ a *= 1. - smoothstep(.985, 1.0, r); a = clamp(a, 0., 1.); gl_FragColor = vec4(col*a, a); }
`;const MAIN={a:`void main(){
  vec2 p = (gl_FragCoord.xy*2. - u_res) / u_res.y; float r = length(p), t = u_t*.11;
  vec2 q = p*1.25;
  vec2 w1 = vec2(fbm(q + vec2(0., t)), fbm(q + vec2(5.2, 1.3) - t));
  vec2 w2 = vec2(fbm(q + 2.*w1 + vec2(1.7, 9.2) + t*.7), fbm(q + 2.*w1 + vec2(8.3, 2.8) - t*.6));
  float f = fbm(q + 2.4*w2);
  float d = smoothstep(.38, .72, f);
  vec3 col = mix(u_a, u_b, smoothstep(.35, .75, f));
  col = mix(col, u_c, smoothstep(.62, .86, f));
  col = mix(col, u_v, .45*smoothstep(.45, .85, w2.y));
  put(col, d*.9, r);
}`,b:`void main(){
  vec2 p = (gl_FragCoord.xy*2. - u_res) / u_res.y; float r = length(p), t = u_t*.55;
  float F = 0.; vec3 acc = vec3(0.);
  for (int i = 0; i < 4; i++){
    float fi = float(i);
    vec2 c = .46*vec2(sin(t*(.52 + .13*fi) + fi*1.7), cos(t*(.41 + .11*fi) + fi*2.9));
    float rr = .42 + .1*sin(t*.8 + fi*2.1);
    float g = exp(-dot(p - c, p - c) / (rr*rr));
    vec3 ci = i == 0 ? u_a : i == 1 ? u_b : i == 2 ? u_v : u_c;
    F += g; acc += g*ci;
  }
  F *= .8 + .35*fbm(p*1.8 + t*.25);
  vec3 col = acc / max(F, 1e-3);
  put(col, smoothstep(.12, .95, F)*.88, r);
}`,c:`void main(){
  vec2 p = (gl_FragCoord.xy*2. - u_res) / u_res.y; float r = length(p), t = u_t;
  float ang = -t*.28 + 3.2*(1. - r)*(1. - r);
  mat2 R = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
  vec2 q = R*p*1.35;
  float f = fbm(q + vec2(0., t*.04));
  f = fbm(q + 1.6*vec2(f, fbm(q + 3.1 - t*.03)));
  float d = smoothstep(.36, .7, f);
  vec3 col = mix(u_a, u_b, smoothstep(.0, .8, 1. - r));
  col = mix(col, u_c, smoothstep(.55, .85, f)*.8);
  col = mix(col, u_v, .35*smoothstep(.3, .9, r)*smoothstep(.45, .7, f));
  put(col, d*(.55 + .4*(1. - r*r)), r);
}`,d:`void main(){
  vec2 p = (gl_FragCoord.xy*2. - u_res) / u_res.y; float r = length(p), t = u_t;
  float z = sqrt(max(0., 1. - r*r));
  vec3 n = vec3(p, z);
  float c = cos(t*.22), s = sin(t*.22);
  vec3 m = vec3(c*n.x + s*n.z, n.y, -s*n.x + c*n.z);
  vec2 q = m.xy*1.6 + m.z*vec2(.9, -1.1);
  float f = fbm(q + vec2(0., t*.03));
  f = fbm(q + 1.5*vec2(f, f*.6) + vec2(t*.02, 0.));
  float d = smoothstep(.4, .72, f);
  vec3 col = mix(u_a, u_b, smoothstep(.45, .75, f));
  col = mix(col, u_c, smoothstep(.65, .85, f)*.7);
  float shade = u_dark > .5 ? 1. : .55 + .45*z;
  col *= shade;
  float rim = pow(1. - z, 3.)*(u_dark > .5 ? .55 : .25);
  put(mix(col, u_a, rim), d*(.5 + .45*z) + rim, r);
}`,e:`void main(){
  vec2 p = (gl_FragCoord.xy*2. - u_res) / u_res.y; float r = length(p), t = u_t;
  float S = 0.; vec3 acc = vec3(0.);
  for (int k = 0; k < 3; k++){
    float fk = float(k), u = t/3.2 + fk/3., ph = fract(u), id = floor(u);
    vec2 c = (vec2(hash(vec2(id, fk)), hash(vec2(fk, id + 7.))) - .5)*.55;
    float R = ph*1.45, w = .07 + .2*ph;
    float ring = exp(-pow((length(p - c) - R) / w, 2.)) * pow(1. - ph, 1.4) * smoothstep(0., .08, ph);
    float drop = exp(-dot(p - c, p - c) / .02) * pow(1. - smoothstep(0., .18, ph), 2.);
    S += ring + drop; acc += (ring + drop) * mix(u_b, u_v, hash(vec2(id, 3.)) * .6);
  }
  float base = .22*exp(-r*r*1.6);
  vec3 col = (acc + base*u_a) / max(S + base, 1e-3);
  put(col, S*.85 + base, r);
}`,f:`void main(){
  vec2 p = (gl_FragCoord.xy*2. - u_res) / u_res.y; float r = length(p), t = u_t;
  float F = .9*exp((-p.y - .62)*4.2);
  for (int i = 0; i < 5; i++){
    float fi = float(i), sp = .16 + .05*hash(vec2(fi, 1.));
    float y = mod(t*sp + fi*.57, 2.9) - 1.45;
    vec2 c = vec2(.42*sin(t*.3 + fi*2.1) * (1. - .3*y*y), y);
    float rr = .24 + .07*sin(t*.5 + fi*1.3);
    F += rr*rr / (dot(p - c, p - c) + 1e-3);
  }
  F *= .92 + .16*noise(p*3. + t*.2);
  float d = smoothstep(.75, 1.15, F);
  vec3 col = mix(u_c, u_a, smoothstep(-1., .9, p.y));
  col = mix(col, u_v, .3*smoothstep(1.2, 2.5, F));
  float edge = smoothstep(.75, 1., F) - smoothstep(1., 1.5, F);
  col = mix(col, u_a, .35*edge);
  put(col, d*.88, r);
}`};const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);export const PAL={light:{a:"#a8cfff",b:"#4d8dff",c:"#0a5be0",v:"#8a6bff"},dark:{a:"#7fd0ff",b:"#3d7bff",c:"#1647FA",v:"#9a82ff"}};export function createOrb(canvas){const gl=canvas.getContext("webgl",{antialias:false,premultipliedAlpha:true,alpha:true,preserveDrawingBuffer:false,powerPreference:"low-power"});if(!gl)return null;const sh=(t,src)=>{const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s};const vs=sh(gl.VERTEX_SHADER,"attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}");const progs={};const prog=k=>{if(progs[k])return progs[k];const p=gl.createProgram();gl.attachShader(p,vs);gl.attachShader(p,sh(gl.FRAGMENT_SHADER,HEAD+MAIN[k]));gl.bindAttribLocation(p,0,"a");gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));const u={p};["res","t","dark","a","b","c","v"].forEach(n=>{u[n]=gl.getUniformLocation(p,"u_"+n)});return progs[k]=u};gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);return{gl,draw(kind,dark,t){const U=prog(kind),P=PAL[dark?"dark":"light"];gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(U.p);gl.uniform2f(U.res,canvas.width,canvas.height);gl.uniform1f(U.t,t);gl.uniform1f(U.dark,dark?1:0);gl.uniform3fv(U.a,hex(P.a));gl.uniform3fv(U.b,hex(P.b));gl.uniform3fv(U.c,hex(P.c));gl.uniform3fv(U.v,hex(P.v));gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}}}const PICK=(location.search.match(/[?&]orb=([a-f])/)||[])[1];if(PICK&&!document.querySelector(".orb-board")){const H=document.documentElement,rm=matchMedia("(prefers-reduced-motion: reduce)").matches,T0=performance.now()-8e3;let o=null,cv=null,last=0;const tick=now=>{if(!cv||!cv.isConnected){const b2=document.querySelector(".gx-dock-logo");if(b2&&!H.classList.contains("gx-still")){b2.querySelector(".gx-orb")?.remove();cv=document.createElement("canvas");cv.className="gx-orb";cv.setAttribute("aria-hidden","true");try{o=createOrb(cv)}catch(e){console.warn("orb",e);o=null}if(o){b2.prepend(cv);b2.classList.add("has-orb")}else{cv=null;return}}else{requestAnimationFrame(tick);return}}const b=cv.parentElement,open=b.closest(".gx-dock")?.dataset.ai!=="closed";if(!open&&now-last>32&&!(rm&&o.done)){last=now;const r=b.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2),W=Math.round(r.width*d),Hh=Math.round(r.height*d);if(cv.width!==W||cv.height!==Hh){cv.width=W;cv.height=Hh}o.draw(PICK,H.classList.contains("gx-dark"),rm?6:(now-T0)/1e3);o.done=true}requestAnimationFrame(tick)};requestAnimationFrame(tick)}
