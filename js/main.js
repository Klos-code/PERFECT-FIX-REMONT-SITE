/* Perfect Fix Remont — skrypty strony (bez zewnętrznych bibliotek i bez śledzenia) */

document.addEventListener('DOMContentLoaded', () => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasIO = 'IntersectionObserver' in window;

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // ===== Menu mobilne =====
  const menuBtn = document.querySelector('.icon-btn--menu');
  const menu = document.getElementById('mobile-menu');
  if (menuBtn && menu) {
    const icon = menuBtn.querySelector('svg');
    const isOpen = () => menu.classList.contains('is-open');
    const setMenu = (open) => {
      if (isOpen() === open) return;
      menu.classList.toggle('is-open', open);
      document.body.classList.toggle('menu-open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Zamknij menu' : 'Otwórz menu');
      icon.innerHTML = open ? '<path d="M6 6l12 12M18 6L6 18"/>' : '<path d="M4 7h16M4 12h16M4 17h16"/>';
    };
    menuBtn.addEventListener('click', () => setMenu(!isOpen()));
    menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen()) { setMenu(false); menuBtn.focus(); }
    });
    // Po obrocie tabletu do szerokiego widoku menu znika — odblokuj przewijanie strony
    const wide = window.matchMedia('(min-width: 1000px)');
    const onWide = () => { if (wide.matches) setMenu(false); };
    if (wide.addEventListener) wide.addEventListener('change', onWide); else wide.addListener(onWide);
  }

  // ===== Nagłówek: cień przy przewijaniu =====
  const header = document.querySelector('.header');
  let scrolled = null;
  const onScroll = () => {
    const s = window.scrollY > 10;
    if (s !== scrolled) { scrolled = s; header.classList.toggle('is-scrolled', s); }
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // ===== Dolny pasek (telefon): pojawia się, gdy przyciski z hero zostały przewinięte w górę; chowa się przy karcie kontaktu =====
  const bar = document.querySelector('.bar');
  const heroCta = document.querySelector('.hero__cta');
  const contactCard = document.querySelector('.contact-card');
  if (bar && heroCta && hasIO) {
    const state = { pastHero: false, contact: false };
    const update = () => {
      const show = state.pastHero && !state.contact;
      bar.classList.toggle('is-visible', show);
      bar.inert = !show; // schowanego paska nie da się „wytabować”
    };
    update();
    new IntersectionObserver(([en]) => {
      state.pastHero = !en.isIntersecting && en.boundingClientRect.top < 0;
      update();
    }).observe(heroCta);
    if (contactCard) new IntersectionObserver(([en]) => { state.contact = en.isIntersecting; update(); }, { threshold: 0.15 }).observe(contactCard);
  } else if (bar) {
    bar.classList.add('is-visible');
  }

  // ===== Liczniki w statystykach =====
  const counters = document.querySelectorAll('[data-count]');
  if (!reduceMotion && hasIO) {
    const runCounter = (el) => {
      const target = +el.dataset.count;
      const dur = 1400;
      const t0 = performance.now();
      const tick = (t) => {
        const k = Math.min(1, (t - t0) / dur);
        el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    counters.forEach((el) => { el.textContent = '0'; });
    const co = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { runCounter(en.target); co.unobserve(en.target); } });
    }, { threshold: 0.6 });
    counters.forEach((el) => co.observe(el));
  }

  // ===== Dodatkowe animacje: kolejność elementów list, rysowanie ikon, tło hero =====
  document.querySelectorAll('.stagger').forEach((list) => {
    [...list.children].forEach((li, i) => li.style.setProperty('--i', Math.min(i, 16)));
  });
  if (!reduceMotion) {
    document.querySelectorAll('.svc').forEach((card) => {
      card.querySelectorAll('.svc__ic path').forEach((p) => p.setAttribute('pathLength', '1'));
      card.classList.add('draw');
    });
    const plan = document.querySelector('.hero__plan');
    if (plan) {
      let ticking = false;
      window.addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          const y = Math.min(window.scrollY, 900);
          plan.style.setProperty('--py', (y * 0.18).toFixed(1) + 'px');
          ticking = false;
        });
      }, { passive: true });
    }
  }

  // ===== Pojawianie się sekcji przy przewijaniu (kaskadowo w obrębie grupy) =====
  const items = document.querySelectorAll('.reveal');
  items.forEach((el) => {
    const sibs = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
    const i = sibs.indexOf(el);
    if (i > 0) el.style.setProperty('--d', Math.min(i * 90, 450) + 'ms');
  });
  if (hasIO) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        el.classList.add('is-in');
        io.unobserve(el);
        const delay = parseInt(el.style.getPropertyValue('--d') || 0, 10);
        setTimeout(() => el.classList.add('is-done'), delay + 900);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add('is-in', 'is-done'));
  }

  // ===== Opinie: na telefonie lista przewija się w bok — wtedy da się ją przewijać także klawiaturą =====
  const reviews = document.querySelector('.reviews');
  if (reviews) {
    const fit = () => {
      if (reviews.scrollWidth > reviews.clientWidth + 2) {
        reviews.tabIndex = 0;
        reviews.setAttribute('aria-label', 'Opinie klientów — przewiń w bok');
      } else {
        reviews.removeAttribute('tabindex');
        reviews.removeAttribute('aria-label');
      }
    };
    window.addEventListener('resize', fit);
    window.addEventListener('load', fit);
    requestAnimationFrame(fit);
  }

  // ===== Podgląd zdjęć na pełnym ekranie (karty realizacji) =====
  // Kolejność: zdjęcia kart po kolei; dodatkowe zdjęcia karty (np. wizualizacje 3D) leżą w <template> w jej <figure>
  const lb = document.getElementById('lightbox');
  const figs = [...document.querySelectorAll('.project__photo')];
  if (lb && figs.length && typeof lb.showModal === 'function') {
    const fig = lb.querySelector('figure');
    const cap = fig.querySelector('figcaption');
    const img = document.createElement('img');
    img.alt = '';
    fig.prepend(img);
    const items = [];
    let idx = 0;
    const show = (i) => {
      idx = (i + items.length) % items.length;
      const it = items[idx];
      img.src = it.src;
      img.alt = it.alt;
      cap.textContent = it.cap;
    };
    const open = (i) => {
      show(i);
      document.documentElement.classList.add('lb-open');
      lb.showModal();
    };
    lb.addEventListener('close', () => document.documentElement.classList.remove('lb-open'));
    figs.forEach((f) => {
      const title = f.closest('.project').querySelector('h3').textContent.replace(/\s+/g, ' ').trim();
      const tpl = f.querySelector('template');
      const imgs = [f.querySelector('img'), ...(tpl ? tpl.content.querySelectorAll('img') : [])];
      const start = items.length;
      imgs.forEach((im, k) => items.push({ src: im.getAttribute('src'), alt: im.alt, cap: imgs.length > 1 ? `${title} · ${k + 1}/${imgs.length}` : title }));
      // Na zdjęcie nakładamy przezroczysty przycisk — działa myszką, palcem i klawiaturą
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'photo__zoom';
      btn.setAttribute('aria-label', imgs.length > 1 ? `Zobacz zdjęcia (${imgs.length}): ${title}` : `Powiększ zdjęcie: ${title}`);
      btn.addEventListener('click', () => open(start));
      f.classList.add('is-zoomable');
      f.append(btn);
    });
    lb.querySelector('.lightbox__close').addEventListener('click', () => lb.close());
    lb.querySelector('.lightbox__prev').addEventListener('click', () => show(idx - 1));
    lb.querySelector('.lightbox__next').addEventListener('click', () => show(idx + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
    let x0 = null;
    lb.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
      x0 = null;
    });
    if (items.length < 2) lb.querySelectorAll('.lightbox__prev,.lightbox__next').forEach((b) => { b.hidden = true; });
  }
});
