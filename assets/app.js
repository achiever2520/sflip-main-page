/* S-Flip 메인: 뒤집히는 휴대폰, 회전하는 화면 링, 실적 뷰어, 빛나는 커서 */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* 메뉴 */
  const menu = $('.menu'), burger = $('.burger');
  const setMenu = (o) => { menu.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); burger.setAttribute('aria-label', o ? '메뉴 닫기' : '메뉴 열기'); };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* 휴대폰 뒤집기 */
  const phone = $('.phone');
  let turn = 0;
  const flip = () => { turn += 180; phone.style.setProperty('--turn', turn + 'deg'); };
  phone.addEventListener('click', flip);
  $('.flipper').addEventListener('click', flip);

  /* 실적 목록과 뒤집히는 화면 */
  const card = $('.card3d'), sides = $$('.side'), cap = $('.cap');
  let face = 0, shown = null;
  const show = (li) => {
    if (li === shown) return;
    const first = !shown;
    shown = li;
    if (!first) face++;
    const side = sides[face % 2];
    const shot = $('.more img, .more .noshot', li).cloneNode(true);
    if (shot.tagName === 'IMG') {
      shot.alt = ''; shot.loading = 'eager';
      if (/reel/.test(shot.src)) shot.className = 'cover';
    }
    side.replaceChildren(shot);
    card.style.transform = `rotateY(${face * 180}deg)`;
    cap.textContent = $('.noshot', li) ? '' : $('.more p', li).textContent;
  };
  const wide = matchMedia('(min-width: 861px)');
  const pick = (li, toggle) => {
    const was = li.classList.contains('on');
    $$('.case', li.parentElement).forEach((c) => {
      const on = c === li && !(toggle && was);
      c.classList.toggle('on', on);
      $('button', c).setAttribute('aria-expanded', on);
    });
    show(li);
  };
  $$('.case').forEach((li) => {
    const b = $('button', li);
    b.addEventListener('click', () => pick(li, !wide.matches));
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && wide.matches) pick(li); });
    b.addEventListener('focus', () => { if (wide.matches) pick(li); });
  });
  show($('.case.on'));
  const tabs = $$('[role=tab]');
  const setTab = (t) => {
    tabs.forEach((x) => {
      const on = x === t, panel = document.getElementById(x.getAttribute('aria-controls'));
      x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; panel.hidden = !on;
      if (on) show($('.case.on', panel) || $('.case', panel));
    });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => setTab(t));
    t.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const n = tabs[(i + 1) % tabs.length]; n.focus(); setTab(n);
    });
  });

  /* 스크롤: 커서, 단계 선, 메뉴 색 */
  const sBeam = $('.beam.scroll'), steps = $('.steps'), nights = $$('.night, .b2b');
  const links = $$('.menu a'), secs = links.map((a) => $(a.hash));
  let queued = false;
  const frame = () => {
    queued = false;
    const vh = innerHeight;
    const r = sBeam.getBoundingClientRect();
    const t = still ? 0 : clamp((vh * 0.82 - r.top) / (vh * 0.62));
    const { from, to } = sBeam.dataset;
    sBeam.style.setProperty('--p', +from + (to - from) * t);
    const q = steps.getBoundingClientRect();
    steps.style.setProperty('--s', still ? 1 : clamp((vh * 0.8 - q.top) / (wide.matches ? vh * 0.45 : q.height)));
    document.body.classList.toggle('on-night', nights.some((n) => { const b = n.getBoundingClientRect(); return b.top < 40 && b.bottom > 40; }));
    document.body.classList.toggle('scrolled', scrollY > 60);
    let cur = -1;
    secs.forEach((s, i) => { if (s.getBoundingClientRect().top < vh * 0.4) cur = i; });
    links.forEach((a, i) => a.classList.toggle('on', i === cur));
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  frame();

  /* 마지막 문장: 보이면 커서가 'flip'까지 씁니다 */
  const aBeam = $('.beam.auto'), stop = +aBeam.dataset.to;
  let pos = still ? stop : 0, goal = pos, running = false;
  const write = () => {
    pos += clamp(goal - pos, -0.012, 0.008);
    aBeam.style.setProperty('--p', pos);
    if (Math.abs(goal - pos) > 0.0005) requestAnimationFrame(write); else running = false;
  };
  const to = (g) => { goal = g; if (still) pos = g; if (!running) { running = true; write(); } };
  to(pos);
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { to(stop); o.disconnect(); } }, { threshold: 0.6 }).observe(aBeam);
  $$('.pills a').forEach((a) => {
    for (const e of ['pointerenter', 'focus']) a.addEventListener(e, () => to(1));
    for (const e of ['pointerleave', 'blur']) a.addEventListener(e, () => to(stop));
  });

  /* 히어로 링: 휴대폰 뒤(back)와 앞(front) 캔버스에 같은 원통을 나눠 그립니다 */
  const ART = [
    ['img', 'proof-reel-2009k', 0.42], ['txt', '3초 훅', '첫 3초를 다시 설계합니다', '#F3B9A5'],
    ['img', 'proof-reel-238k', 0.55], ['txt', '구조 이식', '터진 이유를 분해합니다', '#B9B4F0'],
    ['img', 'proof-wine', 0.5], ['txt', '매출 동선', '댓글에서 결제까지 잇습니다', '#D3E67A'],
    ['img', 'proof-reel-993k', 0.4], ['txt', '주간 리듬', '요일별로 고정합니다', '#A9D3F0'], ['img', 'proof-meat', 0.74],
    ['txt', '포지셔닝', '한 문장으로 정리합니다', '#F3D28A'], ['img', 'webstudio', 0.5]
  ];
  const TW = 512, TH = 320;
  const makeArt = async (a) => {
    const c = document.createElement('canvas'); c.width = TW; c.height = TH;
    const x = c.getContext('2d');
    if (a[0] === 'img') {
      const im = new Image(); im.src = `assets/img/${a[1]}.jpg`; await im.decode();
      const w = Math.min(im.width, im.height * TW / TH), h = w * TH / TW;
      x.drawImage(im, (im.width - w) / 2, clamp(im.height * a[2] - h / 2, 0, im.height - h), w, h, 0, 0, TW, TH);
      const d = x.getImageData(0, 0, TW, TH), p = d.data;
      for (let i = 0; i < p.length; i += 4) p[i] = p[i + 1] = p[i + 2] = 14 + 0.95 * (0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]);
      x.putImageData(d, 0, 0);
    } else {
      const g = x.createLinearGradient(0, 0, TW, TH); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#ECECEA');
      x.fillStyle = g; x.fillRect(0, 0, TW, TH);
      x.fillStyle = a[3]; x.beginPath(); x.roundRect(40, 44, 66, 66, 20); x.fill();
      x.fillStyle = '#101114'; x.fillRect(70, 60, 6, 34);
      x.font = '600 56px Pretendard'; x.fillText(a[1], 38, 208);
      x.fillStyle = '#5F6167'; x.font = '500 31px Pretendard'; x.fillText(a[2], 40, 260);
    }
    return c;
  };
  const VS = `attribute vec2 a;attribute vec2 u;uniform vec4 v;uniform vec4 g;varying vec2 t;varying float z;varying float n;
  void main(){float th=a.x+v.x;vec3 p=vec3(sin(th)*v.y,a.y*v.w,cos(th)*v.y);n=cos(th);z=p.z;
  float c=cos(g.x),s=sin(g.x);p=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);
  c=cos(g.y);s=sin(g.y);p=vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z);p.y+=g.z;
  float w=(v.z-p.z)/v.z;gl_Position=vec4(p.x*g.w,p.y,0.,w);t=u;}`;
  const FS = `precision mediump float;uniform sampler2D s;uniform float f;varying vec2 t;varying float z;varying float n;
  void main(){if(z*f<0.)discard;vec2 q=abs(t-.5)*vec2(1.6,1.)-vec2(.8,.5)+.085;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.085;
  float m=1.-smoothstep(-.006,.003,d);float e=smoothstep(-.016,-.004,d);vec3 c=texture2D(s,t,n<0.?2.5:-.6).rgb;
  c=mix(c,vec3(1.),e*.75);float h=n<0.?.62:.0;c=mix(c,vec3(.975),h);float o=m*(n<0.?.8:.95);gl_FragColor=vec4(c*o,o);}`;
  const ROWS = 2, N = ART.length, SEG = 10;
  const make = (canvas, f, art) => {
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) return null;
    const pr = gl.createProgram();
    for (const [k, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
      const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s);
    }
    gl.linkProgram(pr); gl.useProgram(pr);
    const tex = art.map((c) => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      return t;
    });
    const half = Math.PI / N * 0.88, pts = [];
    for (let r = 0; r < ROWS; r++) for (let i = 0; i < N; i++) {
      const mid = (i + r * 0.5) * 2 * Math.PI / N, y0 = r ? -1.06 : 0.06;
      for (let k = 0; k <= SEG; k++) {
        const k1 = k / SEG, th = mid + (k1 * 2 - 1) * half;
        pts.push(th, y0 + 1, k1, 0, th, y0, k1, 1);
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STATIC_DRAW);
    for (const [name, off] of [['a', 0], ['u', 8]]) { const l = gl.getAttribLocation(pr, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 16, off); }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const uv = gl.getUniformLocation(pr, 'v'), ug = gl.getUniformLocation(pr, 'g');
    gl.uniform1f(gl.getUniformLocation(pr, 'f'), f);
    return (rot) => {
      const W = canvas.clientWidth, H = canvas.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const small = W < 861, R = small ? 218 : 390, k = 2 / H;
      const ph = 2 * R * Math.sin(half) / 1.6;
      gl.uniform4f(uv, rot, R * k, 1500 * k * (small ? 0.7 : 1), ph * k);
      gl.uniform4f(ug, 0.2, 0.07, small ? -0.26 : -0.36, H / W);
      const n = (SEG + 1) * 2;
      for (let j = 0; j < ROWS * N; j++) {
        gl.bindTexture(gl.TEXTURE_2D, tex[(j % N + (j >= N ? 4 : 0)) % N]);
        gl.drawArrays(gl.TRIANGLE_STRIP, j * n, n);
      }
    };
  };
  (async () => {
    try {
      await Promise.all([document.fonts.load('600 56px Pretendard', '훅'), document.fonts.load('500 31px Pretendard', '훅')]);
      const art = await Promise.all(ART.map(makeArt));
      const back = make($('.ring.back'), -1, art), front = make($('.ring.front'), 1, art);
      if (!back || !front) return;
      let rot = -0.36, last = 0, seen = true, live = false;
      const draw = (now) => {
        const dt = Math.min(50, now - last); last = now;
        if (!still) rot += dt * 0.00009;
        const r = rot + scrollY * 0.0012;
        back(r); front(r);
        if (seen && !still) requestAnimationFrame(draw); else live = false;
      };
      const go = () => { if (!live) { live = true; last = performance.now(); requestAnimationFrame(draw); } };
      new IntersectionObserver((e) => { seen = e[0].isIntersecting; if (seen) go(); }).observe($('.stage'));
      addEventListener('resize', go);
      go();
    } catch (e) { /* 링 없이도 히어로는 그대로 보입니다 */ }
  })();
})();
