(() => {
  'use strict';

  const STORAGE_KEY = 'pratix-theme';
  const root = document.documentElement;
  const words = {
    en: ['Switch to dark mode', 'Switch to light mode'],
    tr: ['Koyu modu aç', 'Açık modu aç'],
    de: ['Dunkelmodus aktivieren', 'Hellmodus aktivieren'],
    fr: ['Activer le mode sombre', 'Activer le mode clair'],
    es: ['Activar modo oscuro', 'Activar modo claro'],
    it: ['Attiva modalità scura', 'Attiva modalità chiara'],
    nl: ['Donkere modus inschakelen', 'Lichte modus inschakelen'],
    sv: ['Aktivera mörkt läge', 'Aktivera ljust läge'],
    da: ['Slå mørk tilstand til', 'Slå lys tilstand til'],
    no: ['Slå på mørk modus', 'Slå på lys modus'],
    fi: ['Ota tumma tila käyttöön', 'Ota vaalea tila käyttöön'],
    zh: ['切换到深色模式', '切换到浅色模式'],
    pt: ['Ativar modo escuro', 'Ativar modo claro'],
  };

  function currentTheme() {
    return root.dataset.pratixTheme === 'dark' ? 'dark' : 'light';
  }

  function applyTheme(theme, persist = false) {
    const normalized = theme === 'dark' ? 'dark' : 'light';
    root.dataset.pratixTheme = normalized;
    document.body?.classList.toggle('dark', normalized === 'dark');
    document.body?.classList.toggle('light', normalized === 'light');
    if (persist) {
      try { localStorage.setItem(STORAGE_KEY, normalized); } catch {}
    }
    updateButton();
  }

  function updateButton() {
    const button = document.querySelector('[data-pratix-theme-toggle]');
    if (!button) return;
    const dark = currentTheme() === 'dark';
    const labels = words[(root.lang || 'en').slice(0, 2)] || words.en;
    button.setAttribute('aria-label', labels[dark ? 1 : 0]);
    button.title = labels[dark ? 1 : 0];
    button.setAttribute('aria-pressed', String(dark));
    button.innerHTML = dark
      ? '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"></path></svg>'
      : '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z"></path></svg>';
  }

  function createToggle() {
    if (document.querySelector('[data-pratix-theme-toggle]')) return;

    const header = document.querySelector('#langDropdownContainer')?.parentElement
      || document.querySelector('nav.sticky')
      || document.querySelector('body[data-pratix-tool] header')
      || document.querySelector('header');
    if (!header) return;

    const localeControl = header.querySelector(
      'select[id*="lang" i], select[aria-label*="language" i], select[aria-label*="idioma" i], select[aria-label*="dil" i], nav[aria-label*="language" i] a[hreflang], nav[aria-label*="dil" i] a[hreflang], nav[aria-label*="idioma" i] a[hreflang], a[hreflang]'
    );
    const host = document.querySelector('#langDropdownContainer')?.parentElement
      || localeControl?.closest('nav, .navlinks, .links')
      || localeControl?.parentElement
      || header.querySelector('nav')
      || header;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'pratix-theme-toggle';
    button.setAttribute('data-pratix-theme-toggle', 'true');
    button.setAttribute('aria-label', 'Switch to dark mode');
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true));
    host.append(button);
    updateButton();
  }

  let initial = 'light';
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') initial = saved;
  } catch {}
  applyTheme(initial);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', createToggle, { once: true });
  else createToggle();

  window.addEventListener('storage', event => {
    if (event.key === STORAGE_KEY && (event.newValue === 'dark' || event.newValue === 'light')) applyTheme(event.newValue);
  });
})();
