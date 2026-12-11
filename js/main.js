/* Perfect Fix Remont — skrypty strony */

// ===== Ustawienia formularza =====
// Formularz wysyła zgłoszenia przez Web3Forms (https://web3forms.com, darmowe do 250 zgłoszeń/mies.).
// Klucz generuje się na e-mail właściciela, zgłoszenia przychodzą na ten e-mail.
// TODO: wkleić access key po rejestracji.
const FORM_CONFIG = {
  endpoint: 'https://api.web3forms.com/submit',
  accessKey: '',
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

  // ===== Animacja pojawiania się sekcji =====
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add('is-in'));
  }

  // ===== Formularz =====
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
    if (form.botcheck.value) return; // pułapka na boty

    if (!FORM_CONFIG.accessKey) {
      showStatus('err', 'Formularz nie jest jeszcze podłączony. Prosimy o kontakt telefoniczny.');
      return;
    }

    const data = Object.fromEntries(new FormData(form));
    delete data.botcheck;
    submit.disabled = true;
    const label = submit.textContent;
    submit.textContent = 'Wysyłanie…';

    try {
      const res = await fetch(FORM_CONFIG.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: FORM_CONFIG.accessKey,
          subject: FORM_CONFIG.subject,
          from_name: 'Strona Perfect Fix Remont',
          ...data,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.success === false) throw new Error(json.message || res.status);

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
