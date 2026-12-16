/* Perfect Fix Remont — skrypty strony */

// ===== Ustawienia formularza =====
// Formularz wysyła zgłoszenia przez Formspree (https://formspree.io), zgłoszenia przychodzą na e-mail.
// Po utworzeniu formularza w panelu Formspree adres wygląda tak: https://formspree.io/f/abcdwxyz
// ID formularza (część adresu po /f/).
const FORM_CONFIG = {
  formId: 'mnpvpkqy',
  subject: 'Nowe zapytanie ze strony — Perfect Fix Remont',
};

document.addEventListener('DOMContentLoaded', () => {
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // ===== Menu mobilne =====
  const menuBtn = document.querySelector('.icon-btn--menu');
  const menu = document.getElementById('mobile-menu');
  const setMenu = (open) => {
    menu.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Zamknij menu' : 'Otwórz menu');
    menuBtn.innerHTML = open
      ? '<svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'
      : '<svg class="i" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  };
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
    menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ===== Nagłówek: cień przy przewijaniu =====
  const header = document.querySelector('.header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 10);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // ===== Dolny pasek (mobile): widoczny poza hero i formularzem =====
  const bar = document.querySelector('.bar');
  const heroCta = document.querySelector('.hero__cta');
  const leadForm = document.getElementById('lead-form') || document.querySelector('.contact-card');
  if (bar && heroCta && 'IntersectionObserver' in window) {
    const state = { hero: true, form: false };
    const update = () => bar.classList.toggle('is-visible', !state.hero && !state.form);
    new IntersectionObserver(([en]) => { state.hero = en.isIntersecting; update(); }).observe(heroCta);
    if (leadForm) new IntersectionObserver(([en]) => { state.form = en.isIntersecting; update(); }, { threshold: 0.15 }).observe(leadForm);
  } else if (bar) {
    bar.classList.add('is-visible');
  }

  // ===== Liczniki w statystykach =====
  const counters = document.querySelectorAll('[data-count]');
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
  if (!reduceMotion && 'IntersectionObserver' in window) {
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

  // ===== Animacja pojawiania się sekcji (kaskadowo w obrębie grupy) =====
  const items = document.querySelectorAll('.reveal');
  items.forEach((el) => {
    const sibs = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
    const i = sibs.indexOf(el);
    if (i > 0) el.style.setProperty('--d', Math.min(i * 90, 450) + 'ms');
  });
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          const el = en.target;
          el.classList.add('is-in');
          io.unobserve(el);
          const delay = parseInt(el.style.getPropertyValue('--d') || 0, 10);
          setTimeout(() => el.classList.add('is-done'), delay + 900);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add('is-in'));
  }

  // ===== Suwak przed/po =====
  document.querySelectorAll('.ba-slider').forEach((el) => {
    const range = el.querySelector('.ba-range');
    const set = (v) => { const p = Math.max(0, Math.min(100, v)); el.style.setProperty('--pos', p + '%'); range.value = p; };
    const fromEvent = (e) => { const r = el.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100); };
    let dragging = false;
    let hintId = 0; // każde dotknięcie przerywa trwającą podpowiedź
    el.addEventListener('pointerdown', (e) => { hintId++; dragging = true; el.setPointerCapture(e.pointerId); fromEvent(e); });
    el.addEventListener('pointermove', (e) => { if (dragging) fromEvent(e); });
    ['pointerup', 'pointercancel'].forEach((t) => el.addEventListener(t, () => { dragging = false; }));
    range.addEventListener('input', () => { hintId++; set(+range.value); });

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
    if (!reduceMotion && 'IntersectionObserver' in window) {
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
      if (tab.getAttribute('aria-selected') === 'true') return;
      tabs.forEach((t) => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
      if (focus) tab.focus();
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
        const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!k) return;
        e.preventDefault();
        select(tabs[(i + k + tabs.length) % tabs.length], true);
      });
    });
    // Zdjęcia kolejnych pomieszczeń ładują się w tle, gdy sekcja jest blisko
    if ('IntersectionObserver' in window) {
      const pre = new IntersectionObserver(([en]) => {
        if (!en.isIntersecting) return;
        pre.disconnect();
        tabs.forEach((t) => { preload(t.dataset.after); preload(t.dataset.before); });
      }, { rootMargin: '400px' });
      pre.observe(baSlider);
    }
  }

  // ===== Inne realizacje: strzałki przewijania =====
  const strip = document.querySelector('.strip');
  if (strip) {
    const btns = document.querySelectorAll('.others__btn');
    const update = () => {
      const max = strip.scrollWidth - strip.clientWidth - 2;
      btns.forEach((b) => { b.disabled = +b.dataset.dir < 0 ? strip.scrollLeft <= 2 : strip.scrollLeft >= max; });
    };
    btns.forEach((b) => b.addEventListener('click', () => {
      strip.scrollBy({ left: +b.dataset.dir * strip.clientWidth * 0.8, behavior: reduceMotion ? 'auto' : 'smooth' });
    }));
    strip.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('load', update);
    update();
  }

  // ===== Podgląd zdjęć (galeria) =====
  const lb = document.getElementById('lightbox');
  const shots = [...document.querySelectorAll('.gallery .photo:not(.ba-slider) img, .strip__item img')];
  if (lb && shots.length && typeof lb.showModal === 'function') {
    const img = lb.querySelector('img');
    const cap = lb.querySelector('figcaption');
    let idx = 0;
    const show = (i) => {
      idx = (i + shots.length) % shots.length;
      const s = shots[idx];
      img.src = s.dataset.full || s.currentSrc || s.src;
      img.alt = s.alt;
      cap.textContent = s.closest('figure').querySelector('figcaption')?.textContent || s.alt;
    };
    shots.forEach((s, i) => s.closest('figure').addEventListener('click', () => { show(i); lb.showModal(); }));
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
    if (shots.length < 2) lb.querySelectorAll('.lightbox__prev,.lightbox__next').forEach((b) => b.hidden = true);
  }

  // ===== Konwersja dla reklam Meta: kliknięcie w telefon / WhatsApp / Telegram =====
  document.querySelectorAll('a[href^="tel:"], a[href^="sms:"], a[href*="wa.me/"], a[href*="t.me/"]').forEach((a) => {
    a.addEventListener('click', () => {
      if (typeof window.fbq === 'function') window.fbq('track', 'Contact');
    });
  });

  // ===== Formularz (obecnie wyłączony w HTML) =====
  const form = document.getElementById('lead-form');
  if (!form) return;
  const status = form.querySelector('.form-status');
  const submit = form.querySelector('button[type="submit"]');

  const validators = {
    imie: (v) => v.trim().length >= 2,
    telefon: (v) => v.replace(/\D/g, '').length >= 9,
  };
  const fieldOf = (el) => el.closest('.field');

  const check = (el) => {
    let ok = true;
    if (el.type === 'checkbox') ok = el.checked;
    else if (validators[el.name]) ok = validators[el.name](el.value);
    fieldOf(el)?.classList.toggle('has-error', !ok);
    return ok;
  };

  form.querySelectorAll('[required]').forEach((el) => {
    el.addEventListener(el.type === 'checkbox' ? 'change' : 'blur', () => check(el));
    el.addEventListener('input', () => { if (fieldOf(el)?.classList.contains('has-error')) check(el); });
  });

  const showStatus = (type, text) => {
    status.className = 'form-status ' + (type === 'ok' ? 'is-ok' : 'is-err');
    status.textContent = text;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const required = [...form.querySelectorAll('[required]')];
    const valid = required.map(check).every(Boolean);
    if (!valid) {
      const first = form.querySelector('.has-error input, .has-error textarea');
      first?.focus();
      return;
    }
    if (form._gotcha.value) return; // pułapka na boty

    if (!FORM_CONFIG.formId) {
      showStatus('err', 'Formularz nie jest jeszcze podłączony. Prosimy o kontakt telefoniczny.');
      return;
    }

    // Czytelne nazwy pól w e-mailu z Formspree
    const fd = new FormData(form);
    const payload = {
      'Imię': fd.get('imie'),
      'Telefon': fd.get('telefon'),
      'Rodzaj prac': fd.get('rodzaj'),
      'Miejsce i metraż': fd.get('miejsce') || '—',
      'Opis': fd.get('opis') || '—',
      'Zgoda RODO': fd.get('zgoda') ? 'tak' : 'nie',
      _subject: FORM_CONFIG.subject,
    };
    submit.disabled = true;
    const label = submit.textContent;
    submit.textContent = 'Wysyłanie…';

    try {
      const res = await fetch('https://formspree.io/f/' + encodeURIComponent(FORM_CONFIG.formId), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.ok === false) throw new Error((json.errors && json.errors.map((x) => x.message).join(', ')) || res.status);

      form.reset();
      showStatus('ok', 'Dziękujemy! Zapytanie zostało wysłane — oddzwonimy najszybciej, jak to możliwe.');
      // Zdarzenie konwersji dla reklam Meta (jeśli Pixel jest zainstalowany)
      if (typeof window.fbq === 'function') window.fbq('track', 'Lead');
    } catch (err) {
      showStatus('err', 'Nie udało się wysłać formularza. Spróbuj ponownie lub zadzwoń do nas.');
    } finally {
      submit.disabled = false;
      submit.textContent = label;
    }
  });
});
