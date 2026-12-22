/**
 * Austin Chinese Church Southwest - Main JavaScript
 */

(() => {
  const isZhBrowser = () => (navigator.language || navigator.userLanguage || '').toLowerCase().startsWith('zh');

  // 1. Instant Language-Based Root Redirect (index.html -> zh/ or en/)
  if (document.documentElement.hasAttribute('data-lang-redirect')) {
    window.location.replace(isZhBrowser() ? 'zh/' : 'en/');
    return;
  }

  const initMobileNav = (header) => {
    const mobileToggle = document.querySelector('.mobile-toggle');
    const mobileDrawer = document.querySelector('.mobile-drawer');
    if (!mobileToggle || !mobileDrawer) return;

    const closeDrawer = () => {
      mobileToggle.classList.remove('active');
      mobileToggle.setAttribute('aria-expanded', 'false');
      mobileDrawer.classList.remove('active');
      if (header) header.classList.remove('drawer-open');
      document.body.style.overflow = '';
    };

    mobileToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isActive = mobileToggle.classList.toggle('active');
      mobileToggle.setAttribute('aria-expanded', String(isActive));
      mobileDrawer.classList.toggle('active', isActive);
      if (header) header.classList.toggle('drawer-open', isActive);
      document.body.style.overflow = isActive ? 'hidden' : '';
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('active')) {
        closeDrawer();
        mobileToggle.focus();
      }
    });

    document.addEventListener('click', (e) => {
      if (
        mobileDrawer.classList.contains('active') &&
        !mobileDrawer.contains(e.target) &&
        !mobileToggle.contains(e.target)
      ) {
        closeDrawer();
      }
    });
  };

  const initExternalLinks = () => {
    const currentHost = window.location.hostname;
    document.querySelectorAll('a[href^="http://"], a[href^="https://"], a[href^="//"]').forEach((link) => {
      try {
        const url = new URL(link.getAttribute('href').trim(), window.location.href);
        if (url.hostname !== currentHost) {
          link.setAttribute('target', '_blank');
          link.setAttribute('rel', 'noopener noreferrer');
        }
      } catch (e) {}
    });
  };

  const initHeader = (header) => {
    if (!header) return;

    const updateHeaderHeight = () => {
      document.documentElement.style.setProperty('--header-actual-height', `${header.offsetHeight}px`);
    };

    const updateHeaderState = () => {
      header.classList.toggle('scrolled', window.scrollY > 20);
    };

    updateHeaderState();
    updateHeaderHeight();

    window.addEventListener('scroll', updateHeaderState, { passive: true });
    window.addEventListener('resize', updateHeaderHeight, { passive: true });
    window.addEventListener('orientationchange', updateHeaderHeight, { passive: true });
    window.addEventListener('load', updateHeaderHeight);
  };

  const initMoveLanguageSwitcher = () => {
    const btnLangEn = document.getElementById('btnLangEn');
    const btnLangZh = document.getElementById('btnLangZh');
    if (!btnLangEn || !btnLangZh) return;

    const setLanguage = (lang, syncUrl = false) => {
      const isZh = lang === 'zh';
      const resolved = isZh ? 'zh' : 'en';
      document.documentElement.lang = resolved;
      btnLangZh.setAttribute('aria-pressed', String(isZh));
      btnLangEn.setAttribute('aria-pressed', String(!isZh));
      try {
        localStorage.setItem('accsw_move_lang', resolved);
      } catch (e) {}
      if (syncUrl && window.history && window.history.replaceState) {
        const url = new URL(window.location.href);
        if (url.searchParams.has('lang')) {
          url.searchParams.set('lang', resolved);
          window.history.replaceState(null, '', url.toString());
        }
      }
      window.dispatchEvent(new Event('accsw:langchange'));
    };

    const toggleLanguage = () => {
      setLanguage(document.documentElement.lang === 'zh' ? 'en' : 'zh', true);
    };

    btnLangEn.addEventListener('click', () => setLanguage('en', true));
    btnLangZh.addEventListener('click', () => setLanguage('zh', true));
    document.querySelectorAll('button.lang-switch').forEach((btn) => {
      btn.addEventListener('click', toggleLanguage);
    });

    const paramLang = new URLSearchParams(window.location.search).get('lang');
    const hash = (window.location.hash || '').toLowerCase();
    let refPath = '';
    try {
      refPath = new URL(document.referrer).pathname;
    } catch (e) {}
    let storedLang = null;
    try {
      storedLang = localStorage.getItem('accsw_move_lang');
    } catch (e) {}

    if (paramLang === 'zh' || paramLang === 'en') {
      setLanguage(paramLang);
    } else if (hash.includes('zh') || hash.includes('en')) {
      setLanguage(hash.includes('zh') ? 'zh' : 'en');
    } else if (refPath.includes('/zh/') || refPath.includes('/en/')) {
      setLanguage(refPath.includes('/zh/') ? 'zh' : 'en');
    } else if (storedLang === 'zh' || storedLang === 'en') {
      setLanguage(storedLang);
    } else {
      setLanguage(isZhBrowser() ? 'zh' : 'en');
    }
  };

  const parseBannerDate = (value) => {
    if (!value) return null;
    const normalized = /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00-06:00` : value;
    const date = new Date(normalized);
    return Number.isNaN(date.getTime()) ? null : date;
  };

  const initBanners = (header) => {
    if (!header) return;
    const banners = Array.from(header.querySelectorAll('[data-banner-id]'));
    if (!banners.length) return;

    const now = new Date();
    let activeDialog = null;
    let firstAutoOpen = null;

    const openModal = (data) => {
      if (activeDialog) return;
      const isZh = (document.documentElement.lang || '').toLowerCase().startsWith('zh');
      const locale = (isZh ? data.zh : data.en) || data.en || data.zh;
      const popup = locale && locale.popup;
      if (!popup) return;

      const storageKey = `accsw_banner_dismissed_${data.id}`;
      const dialog = document.createElement('dialog');
      dialog.className = 'event-modal';
      dialog.tabIndex = -1;
      dialog.setAttribute('closedby', 'any');
      dialog.setAttribute('aria-labelledby', 'event-modal-title');

      const closeForm = document.createElement('form');
      closeForm.method = 'dialog';
      const closeBtn = document.createElement('button');
      closeBtn.type = 'submit';
      closeBtn.className = 'event-modal-close';
      closeBtn.setAttribute('aria-label', popup.close_label || (isZh ? '關閉' : 'Close'));
      closeBtn.textContent = '\u00D7';
      closeForm.appendChild(closeBtn);
      dialog.appendChild(closeForm);

      if (popup.title) {
        const heading = document.createElement('h1');
        heading.id = 'event-modal-title';
        heading.textContent = popup.title;
        dialog.appendChild(heading);
      }

      if (popup.meta) {
        const meta = document.createElement('div');
        meta.className = 'event-modal-meta';
        meta.textContent = popup.meta;
        dialog.appendChild(meta);
      }

      if (Array.isArray(popup.paragraphs)) {
        popup.paragraphs.forEach((text) => {
          const p = document.createElement('p');
          p.textContent = text;
          dialog.appendChild(p);
        });
      }

      if (popup.cta_label && popup.cta_url) {
        const actions = document.createElement('div');
        actions.className = 'event-modal-actions';
        const link = document.createElement('a');
        link.href = popup.cta_url;
        link.className = 'btn btn-primary';
        if (/^https?:\/\//i.test(popup.cta_url)) {
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
        }
        link.textContent = popup.cta_label;
        actions.appendChild(link);
        dialog.appendChild(actions);
      }

      dialog.addEventListener('close', () => {
        dialog.remove();
        activeDialog = null;
        try {
          sessionStorage.setItem(storageKey, '1');
        } catch (e) {}
      });

      if (!('closedBy' in HTMLDialogElement.prototype)) {
        const isOutside = (e) => {
          const r = dialog.getBoundingClientRect();
          return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        };
        let pressedOutside = false;
        dialog.addEventListener('pointerdown', (e) => {
          pressedOutside = isOutside(e);
        });
        dialog.addEventListener('pointerup', (e) => {
          if (pressedOutside && isOutside(e)) dialog.close();
        });
      }

      activeDialog = dialog;
      document.body.appendChild(dialog);
      dialog.showModal();
      dialog.focus();
    };

    let visibleCount = 0;

    banners.forEach((banner) => {
      const id = banner.getAttribute('data-banner-id');
      const start = parseBannerDate(banner.getAttribute('data-banner-start'));
      const end = parseBannerDate(banner.getAttribute('data-banner-end'));
      const dataScript = header.querySelector(`script.banner-popup-data[data-banner-for="${CSS.escape(id)}"]`);

      if ((start && now < start) || (end && now >= end)) {
        banner.remove();
        if (dataScript) dataScript.remove();
        return;
      }

      banner.hidden = false;
      visibleCount += 1;

      if (banner.getAttribute('data-banner-type') === 'popup' && dataScript) {
        try {
          const data = JSON.parse(dataScript.textContent);
          banner.addEventListener('click', () => openModal(data));

          const autoOpen = banner.getAttribute('data-banner-auto-open') !== 'false';
          if (autoOpen && !firstAutoOpen) {
            let dismissed = false;
            try {
              dismissed = Boolean(sessionStorage.getItem(`accsw_banner_dismissed_${id}`));
            } catch (e) {}
            if (!dismissed) firstAutoOpen = data;
          }
        } catch (e) {}
      }
    });

    header.classList.toggle('has-announcement', visibleCount > 0);
    const syncHeaderHeight = () => {
      document.documentElement.style.setProperty('--header-actual-height', `${header.offsetHeight}px`);
    };
    syncHeaderHeight();
    window.addEventListener('accsw:langchange', syncHeaderHeight);

    if (firstAutoOpen) openModal(firstAutoOpen);
  };

  // 2. Standard Page Initialization
  document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('.site-header');
    initMobileNav(header);
    initExternalLinks();
    initHeader(header);
    initMoveLanguageSwitcher();
    initBanners(header);
    document.querySelectorAll('.copyright-year').forEach((el) => {
      el.textContent = new Date().getFullYear();
    });
  });
})();
