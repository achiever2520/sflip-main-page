/* S-Flip — Saeun Kim · interactions */
(() => {
  'use strict';
  const doc = document;
  const root = doc.documentElement;
  if (!root.classList.contains('js')) root.classList.add('js');

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- scroll progress ---------- */
  const bar = doc.querySelector('[data-progress]');
  const onScrollProgress = () => {
    if (!bar) return;
    const h = doc.documentElement.scrollHeight - window.innerHeight;
    const p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
    bar.style.transform = `scaleX(${p.toFixed(4)})`;
  };

  /* ---------- nav state ---------- */
  const nav = doc.querySelector('[data-nav]');
  const onNav = () => {
    if (!nav) return;
    nav.classList.toggle('scrolled', window.scrollY > 24);
  };

  let raf = 0;
  const onScroll = () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      onScrollProgress();
      onNav();
      raf = 0;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScrollProgress();
  onNav();

  /* ---------- reveal ---------- */
  const reveals = doc.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  /* ---------- active nav link ---------- */
  const navLinks = [...doc.querySelectorAll('.nav-links a[href^="#"]')];
  const targets = navLinks
    .map((a) => ({ a, el: doc.querySelector(a.getAttribute('href')) }))
    .filter((t) => t.el);

  if ('IntersectionObserver' in window && targets.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const hit = targets.find((t) => t.el === entry.target);
        if (!hit) return;
        if (entry.isIntersecting) {
          targets.forEach((t) => t.a.classList.remove('active'));
          hit.a.classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    targets.forEach((t) => spy.observe(t.el));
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
  };
  const closeDrawer = () => {
    if (!drawer || !burger) return;
    drawer.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Open menu');
    doc.body.classList.remove('lock');
    closeTimer = setTimeout(() => { drawer.hidden = true; }, 420);
  };

  if (burger && drawer) {
    burger.addEventListener('click', () => {
      burger.getAttribute('aria-expanded') === 'true' ? closeDrawer() : openDrawer();
    });
    drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeDrawer));
    doc.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') closeDrawer();
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 980 && burger.getAttribute('aria-expanded') === 'true') closeDrawer();
    });
  }

  if (!reduce) {
    /* ---------- magnetic buttons ---------- */
    if (fine) {
      doc.querySelectorAll('.magnetic').forEach((el) => {
        el.addEventListener('pointermove', (e) => {
          const r = el.getBoundingClientRect();
          const x = (e.clientX - r.left - r.width / 2) * 0.16;
          const y = (e.clientY - r.top - r.height / 2) * 0.24;
          el.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`;
        });
        el.addEventListener('pointerleave', () => { el.style.transform = ''; });
      });

      /* ---------- 3d tilt ---------- */
      doc.querySelectorAll('[data-tilt]').forEach((el) => {
        const max = parseFloat(el.dataset.tiltMax || '6');
        const base = parseFloat(getComputedStyle(el).getPropertyValue('--rot')) || 0;
        let active = false;

        const move = (e) => {
          const r = el.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          el.style.transform =
            `perspective(900px) rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg) rotate(${base}deg)`;
        };
        el.addEventListener('pointerenter', () => {
          active = true;
          el.style.transition = 'transform .18s ease-out, box-shadow .4s';
        });
        el.addEventListener('pointermove', (e) => { if (active) move(e); });
        el.addEventListener('pointerleave', () => {
          active = false;
          el.style.transition = 'transform .55s cubic-bezier(.16,1,.3,1), box-shadow .4s';
          el.style.transform = base ? `rotate(${base}deg)` : '';
        });
      });
    }
  }
})();
