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
  document.querySelectorAll('.stagger, .strip').forEach((list) => {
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

  // ===== Suwak przed/po =====
  document.querySelectorAll('.ba-slider').forEach((el) => {
    const range = el.querySelector('.ba-range');
    const set = (v) => { const p = Math.max(0, Math.min(100, v)); el.style.setProperty('--pos', p + '%'); range.value = p; };
    const fromEvent = (e) => { const r = el.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100); };
    let dragging = false;
    let hintId = 0; // każde dotknięcie przerywa trwającą podpowiedź
    const touched = () => { hintId++; el.classList.add('is-touched'); }; // chowa napis „Przesuń, aby porównać”
    el.addEventListener('pointerdown', (e) => { touched(); dragging = true; el.setPointerCapture(e.pointerId); fromEvent(e); });
    el.addEventListener('pointermove', (e) => { if (dragging) fromEvent(e); });
    ['pointerup', 'pointercancel'].forEach((t) => el.addEventListener(t, () => { dragging = false; }));
    range.addEventListener('input', () => { touched(); set(+range.value); });

    // Podpowiedź: suwak lekko „pokazuje”, że da się go przesuwać
    const playHint = (keys, delay) => {
      if (reduceMotion) { set(50); return; }
      const id = ++hintId;
      const seg = 650;
      const t0 = performance.now() + delay;
      const ease = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
      const tick = (t) => {
        if (id !== hintId) return;
        const e = Math.max(0, t - t0);
        const n = Math.floor(e / seg);
        if (n >= keys.length - 1) { set(keys[keys.length - 1]); return; }
        set(keys[n] + (keys[n + 1] - keys[n]) * ease((e % seg) / seg));
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    el.addEventListener('ba:hint', () => playHint([50, 64, 38, 50], 120));
    if (!reduceMotion && hasIO) {
      const hint = new IntersectionObserver(([en]) => {
        if (!en.isIntersecting) return;
        hint.disconnect();
        playHint([50, 72, 30, 50], 500);
      }, { threshold: 0.6 });
      hint.observe(el);
    }
  });

  // ===== Przełączanie pomieszczeń w porównaniu przed/po =====
  const tabs = [...document.querySelectorAll('.ba-tab')];
  const baSlider = document.getElementById('ba-slider');
  if (tabs.length && baSlider) {
    const imgAfter = baSlider.querySelector('.ba-after img');
    const imgBefore = baSlider.querySelector('.ba-before img');
    const preload = (src) => new Promise((res) => { const i = new Image(); i.onload = i.onerror = res; i.src = src; });
    let busy = 0;
    const select = async (tab, focus) => {
      if (focus) tab.focus();
      if (tab.getAttribute('aria-selected') === 'true') return;
      tabs.forEach((t) => { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
      baSlider.setAttribute('aria-labelledby', tab.id);
      const id = ++busy;
      const d = tab.dataset;
      baSlider.classList.add('is-switching');
      await Promise.all([preload(d.after), preload(d.before), new Promise((r) => setTimeout(r, reduceMotion ? 0 : 280))]);
      if (id !== busy) return;
      [[imgAfter, d.after, d.altAfter], [imgBefore, d.before, d.altBefore]].forEach(([img, src, alt]) => {
        img.src = src; img.alt = alt; img.width = +d.w; img.height = +d.h;
      });
      baSlider.style.setProperty('--pos', '50%');
      requestAnimationFrame(() => {
        baSlider.classList.remove('is-switching');
        baSlider.dispatchEvent(new Event('ba:hint'));
      });
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab));
      tab.addEventListener('keydown', (e) => {
        const n = tabs.length;
        const to = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        select(tabs[to], true);
      });
    });
    // Zdjęcia kolejnych pomieszczeń ładują się w tle, gdy suwak jest na ekranie i strona już się wczytała
    if (hasIO) {
      const pre = new IntersectionObserver(([en]) => {
        if (!en.isIntersecting) return;
        pre.disconnect();
        const go = () => tabs.forEach((t) => { preload(t.dataset.after); preload(t.dataset.before); });
        if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
      });
      pre.observe(baSlider);
    }
  }

  // ===== Inne realizacje: strzałki przewijania =====
  const strip = document.querySelector('.strip');
  if (strip) {
    const btns = document.querySelectorAll('.others__btn');
    const nav = document.querySelector('.others__nav');
    const update = () => {
      const max = strip.scrollWidth - strip.clientWidth - 2;
      btns.forEach((b) => { b.disabled = +b.dataset.dir < 0 ? strip.scrollLeft <= 2 : strip.scrollLeft >= max; });
      // Gdy wszystkie zdjęcia mieszczą się w rzędzie, strzałki i zatrzymanie klawiatury na pasku są zbędne
      const fits = max <= 0;
      if (nav) nav.classList.toggle('is-off', fits);
      if (fits) strip.removeAttribute('tabindex'); else strip.setAttribute('tabindex', '0');
    };
    btns.forEach((b) => b.addEventListener('click', () => {
      strip.scrollBy({ left: +b.dataset.dir * strip.clientWidth * 0.8, behavior: reduceMotion ? 'auto' : 'smooth' });
    }));
    strip.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('load', update);
    requestAnimationFrame(update);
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

  // ===== Podgląd zdjęć na pełnym ekranie (galeria i „Inne realizacje”) =====
  const lb = document.getElementById('lightbox');
  const shots = [...document.querySelectorAll('.gallery .photo img, .strip__item img')];
  if (lb && shots.length && typeof lb.showModal === 'function') {
    const fig = lb.querySelector('figure');
    const cap = fig.querySelector('figcaption');
    const img = document.createElement('img');
    img.alt = '';
    fig.prepend(img);
    // list — zdjęcia widoczne w chwili otwarcia (kuchnia z galerii jest ukryta na komputerze, bo stoi w hero)
    let list = shots;
    let idx = 0;
    const show = (i) => {
      idx = (i + list.length) % list.length;
      const s = list[idx];
      img.src = s.dataset.full || s.currentSrc || s.src;
      img.alt = s.alt;
      cap.textContent = s.closest('figure').querySelector('figcaption')?.textContent || s.alt;
    };
    const open = (shot) => {
      list = shots.filter((s) => s.closest('figure').getClientRects().length > 0);
      show(Math.max(0, list.indexOf(shot)));
      document.documentElement.classList.add('lb-open');
      lb.showModal();
    };
    lb.addEventListener('close', () => document.documentElement.classList.remove('lb-open'));
    // Na każde zdjęcie nakładamy przezroczysty przycisk — działa myszką, palcem i klawiaturą
    shots.forEach((s) => {
      const f = s.closest('figure');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'photo__zoom';
      btn.setAttribute('aria-label', 'Powiększ zdjęcie: ' + s.alt);
      btn.addEventListener('click', () => open(s));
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
    if (shots.length < 2) lb.querySelectorAll('.lightbox__prev,.lightbox__next').forEach((b) => { b.hidden = true; });
  }
});
