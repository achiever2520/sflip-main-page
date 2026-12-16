/* S-Flip — Saeun Kim · interactions (dark editorial build) */
(() => {
  'use strict';
  const doc = document;
  const root = doc.documentElement;
  if (!root.classList.contains('js')) root.classList.add('js');

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const bar = doc.querySelector('[data-progress]');
  const nav = doc.querySelector('[data-nav]');
  const hero = doc.querySelector('.hero');
  const vh = () => window.innerHeight || 800;

  /* ---------- count-up ---------- */
  const fmtCount = (v, suffix, comma) => {
    const n = Math.round(v);
    return (comma ? n.toLocaleString('en-US') : String(n)) + suffix;
  };
  const runCount = (el) => {
    if (el.dataset.counted === '1') return;
    el.dataset.counted = '1';
    const target = parseFloat(el.dataset.count || '0');
    const suffix = el.dataset.suffix || '';
    const comma = el.dataset.comma === '1';
    if (reduce || !isFinite(target)) { el.textContent = fmtCount(target, suffix, comma); return; }
    const dur = 1500;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - p, 4);
      el.textContent = fmtCount(target * e, suffix, comma);
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = fmtCount(target, suffix, comma);
    };
    requestAnimationFrame(tick);
  };

  /* ---------- reveal + counters ---------- */
  const reveals = [...doc.querySelectorAll('[data-reveal]')];
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add('in');
        io.unobserve(el);
        const counts = el.querySelectorAll('[data-count]');
        if (counts.length) setTimeout(() => counts.forEach(runCount), 420);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
    doc.querySelectorAll('[data-count]').forEach((el) => {
      el.textContent = fmtCount(parseFloat(el.dataset.count || '0'), el.dataset.suffix || '', el.dataset.comma === '1');
    });
  }

  /* ---------- section spy (rail + nav) ---------- */
  const spyIds = ['top', 'proof', 'story', 'program', 'products', 'reviews', 'free', 'contact'];
  const spyEls = spyIds.map((id) => doc.getElementById(id)).filter(Boolean);
  const railItems = [...doc.querySelectorAll('[data-rail]')];
  const navLinks = [...doc.querySelectorAll('.nav-links a[href^="#"]')];
  let currentSpy = '';
  const setActive = (id) => {
    if (id === currentSpy) return;
    currentSpy = id;
    railItems.forEach((a) => a.classList.toggle('active', a.dataset.rail === id));
    navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
  };
  const spy = () => {
    if (!spyEls.length) return;
    const line = vh() * 0.42;
    let cur = spyEls[0].id;
    for (const el of spyEls) {
      if (el.getBoundingClientRect().top <= line) cur = el.id;
    }
    if (window.innerHeight + (window.scrollY || 0) >= doc.documentElement.scrollHeight - 4) cur = spyEls[spyEls.length - 1].id;
    setActive(cur);
  };

  /* ---------- scroll frame: progress, nav state, parallax ---------- */
  let raf = 0;
  const parallaxEls = [...doc.querySelectorAll('[data-parallax]')];
  const onScrollFrame = () => {
    raf = 0;
    const y = window.scrollY || window.pageYOffset || 0;
    if (bar) {
      const h = doc.documentElement.scrollHeight - window.innerHeight;
      const p = h > 0 ? Math.min(1, Math.max(0, y / h)) : 0;
      bar.style.transform = `scaleX(${p.toFixed(4)})`;
    }
    if (nav) nav.classList.toggle('scrolled', y > 24);
    if (hero && !reduce) {
      hero.style.setProperty('--sy', Math.min(y, vh() * 1.4).toFixed(1));
    }
    if (!reduce && parallaxEls.length) {
      const center = vh() / 2;
      parallaxEls.forEach((el) => {
        const host = el.parentElement || el;
        const r = host.getBoundingClientRect();
        if (r.bottom < -240 || r.top > vh() + 240) return;
        const speed = parseFloat(el.dataset.parallax || '0.1');
        const dy = (r.top + r.height / 2 - center) * speed;
        el.style.transform = `translate3d(0, ${dy.toFixed(1)}px, 0)`;
      });
    }
    spy();
  };
  const requestScroll = () => { if (!raf) raf = requestAnimationFrame(onScrollFrame); };
  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', requestScroll);
  window.addEventListener('load', requestScroll);
  onScrollFrame();

  /* ---------- hero pointer parallax ---------- */
  if (hero && !reduce && fine) {
    let tx = 0, ty = 0, mx = 0, my = 0, visible = true;
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
    });
    hero.addEventListener('pointerleave', () => { tx = 0; ty = 0; });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => { visible = es[0].isIntersecting; }, { threshold: 0 }).observe(hero);
    }
    const loop = () => {
      requestAnimationFrame(loop);
      if (!visible) return;
      mx += (tx - mx) * 0.075;
      my += (ty - my) * 0.075;
      if (Math.abs(tx - mx) < 0.0005) mx = tx;
      if (Math.abs(ty - my) < 0.0005) my = ty;
      hero.style.setProperty('--mx', mx.toFixed(4));
      hero.style.setProperty('--my', my.toFixed(4));
    };
    requestAnimationFrame(loop);
  }

  /* ---------- drawer ---------- */
  const burger = doc.querySelector('[data-burger]');
  const drawer = doc.querySelector('[data-drawer]');
  let closeTimer = 0;

  const openDrawer = () => {
    if (!drawer || !burger) return;
    clearTimeout(closeTimer);
    drawer.hidden = false;
    requestAnimationFrame(() => drawer.classList.add('open'));
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Close menu');
    doc.body.classList.add('lock');
    const first = drawer.querySelector('a');
    if (first) setTimeout(() => first.focus({ preventScroll: true }), 80);
  };
  const closeDrawer = (restoreFocus) => {
    if (!drawer || !burger) return;
    drawer.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Open menu');
    doc.body.classList.remove('lock');
    closeTimer = setTimeout(() => { drawer.hidden = true; }, 420);
    if (restoreFocus) burger.focus({ preventScroll: true });
  };

  if (burger && drawer) {
    burger.addEventListener('click', () => {
      burger.getAttribute('aria-expanded') === 'true' ? closeDrawer(true) : openDrawer();
    });
    drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => closeDrawer(false)));
    doc.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') closeDrawer(true);
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 980 && burger.getAttribute('aria-expanded') === 'true') closeDrawer(false);
    });
  }

  /* ---------- pointer interactions (fine pointers, motion allowed) ---------- */
  if (!reduce && fine) {
    /* magnetic buttons */
    doc.querySelectorAll('.magnetic').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.16;
        const y = (e.clientY - r.top - r.height / 2) * 0.24;
        el.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });

    /* spotlight cards */
    doc.querySelectorAll('[data-spotlight]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (((e.clientX - r.left) / r.width) * 100).toFixed(1) + '%');
        el.style.setProperty('--my', (((e.clientY - r.top) / r.height) * 100).toFixed(1) + '%');
      });
    });
  }
})();
