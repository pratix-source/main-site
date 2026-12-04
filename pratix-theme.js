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
  const allToolsWords = {
    en: 'All tools', tr: 'Tüm araçlar', de: 'Alle Tools', fr: 'Tous les outils',
    es: 'Todas las herramientas', it: 'Tutti gli strumenti', nl: 'Alle tools',
    sv: 'Alla verktyg', da: 'Alle værktøjer', no: 'Alle verktøy', fi: 'Kaikki työkalut',
    zh: '全部工具', pt: 'Todas as ferramentas',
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

  function normalizePratixHeading() {
    const seoSection = document.querySelector('#prerendered-seo-content, .pratix-route-heading');
    const seoHeading = seoSection?.querySelector('h1');
    if (!seoSection || !seoHeading) return true;

    const existingH1 = [...document.querySelectorAll('h1')].find(heading => !seoSection.contains(heading));
    const seoText = seoHeading.textContent.trim().replace(/\s+/g, ' ').toLocaleLowerCase();
    const seoLabel = seoText.replace(/\s*[|·•—-]\s*pratix(?:\.io)?\s*$/i, '').trim();
    const matchingAppHeading = [...document.querySelectorAll('h2')].find(heading => {
      if (seoSection.contains(heading)) return false;
      const text = heading.textContent.trim().replace(/\s+/g, ' ').toLocaleLowerCase();
      return text === seoText || text === seoLabel;
    });
    if (existingH1 || matchingAppHeading) {
      if (!existingH1 && matchingAppHeading) {
        const heading = document.createElement('h1');
        for (const attribute of matchingAppHeading.attributes) heading.setAttribute(attribute.name, attribute.value);
        heading.innerHTML = matchingAppHeading.innerHTML;
        matchingAppHeading.replaceWith(heading);
      }
      seoSection.remove();
      return true;
    }

    const hero = document.querySelector('.hero, .tool-hero, .page-hero');
    const heroHeading = hero?.querySelector('h1, h2');
    if (heroHeading) {
      if (heroHeading.tagName !== 'H1') {
        const heading = document.createElement('h1');
        for (const attribute of heroHeading.attributes) heading.setAttribute(attribute.name, attribute.value);
        heading.innerHTML = heroHeading.innerHTML;
        heroHeading.replaceWith(heading);
      }
      seoSection.remove();
      return true;
    }

    const header = document.querySelector('nav.sticky, header.nav, header.top, header, nav');
    if (header && (seoSection.compareDocumentPosition(header) & Node.DOCUMENT_POSITION_FOLLOWING)) header.after(seoSection);
    seoSection.classList.add('pratix-route-heading');
    return false;
  }

  function watchHeadingNormalization() {
    removeExtraAdPlaceholders();
    const observer = new MutationObserver(() => {
      if (normalizePratixHeading()) observer.disconnect();
      removeExtraAdPlaceholders();
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
    if (normalizePratixHeading()) observer.disconnect();
    else window.setTimeout(() => observer.disconnect(), 30000);
  }

  function removeExtraAdPlaceholders() {
    if (document.body?.hasAttribute('data-pratix-hub')) return;
    const candidates = [...document.querySelectorAll('aside, .ad, .ad-slot, .ad-placeholder, [class*="ad-placeholder"], [class*="advertisement" i], [aria-label*="advertisement" i]')]
      .filter(element => {
        const label = (element.innerText || element.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ');
        return label.length <= 120 && /^(?:advertisement|advertisement space|ad space|advertisement slot|ad placeholder)(?:\s*[:—-].*)?$/i.test(label);
      })
      .filter((element, index, all) => !all.some((other, otherIndex) => otherIndex !== index && other.contains(element)));
    for (const element of candidates.slice(1)) element.remove();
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
    const localeControl = document.querySelector(
      '#lang, select[id*="lang" i], select[aria-label*="language" i], select[aria-label*="idioma" i], select[aria-label*="dil" i], #langDropdownContainer, nav[aria-label*="language" i] a[hreflang], nav[aria-label*="dil" i] a[hreflang], nav[aria-label*="idioma" i] a[hreflang], a[hreflang]'
    );
    let host = localeControl?.closest('.tool-controls')
      || document.querySelector('#langDropdownContainer')?.closest('nav, header')
      || localeControl?.closest('nav, header')
      || localeControl?.closest('.nav-actions, .header-actions, .navlinks, .links, .actions')
      || document.querySelector('nav.sticky, nav.nav, nav, header')
      || localeControl?.parentElement;

    // A few standalone tools put their brand and locale controls inside the title hero.
    // Detach only that controls row and move it above the content panel.
    const containingHero = host?.closest('.hero, .tool-hero, .page-hero');
    if (host && containingHero && host !== containingHero) {
      document.body.insertBefore(host, document.body.firstElementChild);
    }

    if (!host) {
      host = document.createElement('nav');
      host.setAttribute('aria-label', 'Pratix tools');
      document.body.insertBefore(host, document.body.firstElementChild);
    }
    host.classList.add('pratix-masthead');

    const language = (root.lang || location.pathname.match(/^\/([a-z]{2})(?:\/|$)/)?.[1] || 'en').slice(0, 2);
    const localizedAllTools = allToolsWords[language] || allToolsWords.en;
    const isHomePage = /^\/(?:[a-z]{2})?\/?$/i.test(location.pathname);
    if (!document.body?.hasAttribute('data-pratix-hub') && !isHomePage) {
      const existingAllToolsLink = [...host.querySelectorAll('a')].find(anchor => {
        const label = anchor.textContent.trim().toLocaleLowerCase(language);
        try {
          const target = new URL(anchor.href, location.href);
          return label === localizedAllTools.toLocaleLowerCase(language)
            || (target.pathname.replace(/\/$/, '') === `/${language}` && target.hash === '#tools');
        } catch { return label === localizedAllTools.toLocaleLowerCase(language); }
      });
      if (existingAllToolsLink) {
        existingAllToolsLink.classList.add('pratix-all-tools-link');
        existingAllToolsLink.href = `/${language}/`;
      } else {
        const allToolsLink = document.createElement('a');
        allToolsLink.className = 'pratix-all-tools-link';
        allToolsLink.href = `/${language}/`;
        allToolsLink.textContent = localizedAllTools;
        const anchor = [...host.querySelectorAll('button, select, a[hreflang]')].find(control => {
          if (control.classList.contains('pratix-all-tools-link')) return false;
          return control !== allToolsLink;
        });
        if (anchor) {
          let directChild = anchor;
          while (directChild.parentElement && directChild.parentElement !== host) directChild = directChild.parentElement;
          host.insertBefore(allToolsLink, directChild);
        }
        else host.append(allToolsLink);
      }
    }

    const existingToggles = [...document.querySelectorAll('[data-pratix-theme-toggle]')];
    for (const duplicate of existingToggles.slice(1)) duplicate.remove();
    if (existingToggles[0]) {
      updateButton();
      return;
    }

    const nativeToggle = [...host.querySelectorAll('button'), ...document.querySelectorAll('#themeBtn, #theme')].find(candidate => {
      const label = [candidate.id, candidate.getAttribute('aria-label'), candidate.title, candidate.textContent].filter(Boolean).join(' ');
      return /^(?:theme|themebtn)$/i.test(candidate.id)
        || /(?:switch to )?(?:dark|light) (?:mode|theme)|theme|tema/i.test(label);
    });
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'pratix-theme-toggle';
    button.id = nativeToggle?.id || 'pratix-theme-toggle';
    button.setAttribute('data-pratix-theme-toggle', 'true');
    button.setAttribute('aria-label', 'Switch to dark mode');
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true));
    if (nativeToggle) nativeToggle.replaceWith(button);
    else host.append(button);
    updateButton();
  }

  watchHeadingNormalization();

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
