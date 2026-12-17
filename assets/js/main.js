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

  const initEventPopup = (header) => {
    const now = new Date();
    const start = new Date('2026-12-14T00:00:00-06:00');
    const end = new Date('2026-12-21T00:00:00-06:00');
    if (now < start || now >= end) return;

    const storageKey = 'accsw_christmas_2026_dismissed';
    const getCopy = () => {
      const isZh = (document.documentElement.lang || '').toLowerCase().startsWith('zh');
      return isZh
        ? {
            bannerText: '12/20 主日教會慶祝聖誕聯合崇拜（上午 10:00 主堂區，西南區暫停聚會）',
            bannerLink: '查看詳情 &rarr;',
            closeLabel: '關閉',
            title: '教會慶祝聖誕聯合崇拜',
            meta: '2026 年 12 月 20 日 &middot; 上午 10:00&ndash;11:15',
            p1: '全教會的聖誕節慶祝活動將在下主日 12/20 上午十時在主堂區明道樓舉行，並同步在網上直播。今年的主題是「紛亂中的平安」。我們鼓勵大家踴躍參加，一同慶賀救主的降生。',
            p2: '當天西南區沒有任何聚會，主堂區也沒有孩童、青少年節目和成人主日學。崇拜後將為大家薄備茶點，並在載德生樓體育館為孩子們舉行小型園遊會。',
            ctaLabel: '前往主堂網站',
            ctaUrl: 'https://mandarin.austinchinesechurch.org',
          }
        : {
            bannerText: 'Christmas Celebration Sunday (Dec 20, 10:00 AM at Main Campus, no ACC SW service)',
            bannerLink: 'Details &rarr;',
            closeLabel: 'Close',
            title: 'Christmas Celebration Sunday',
            meta: 'December 20, 2026 &middot; 10:00&ndash;11:15 AM',
            p1: 'Next Sunday, December 20, 2026, 10:00 AM, we encourage everyone to join our annual churchwide Christmas Celebration service on the Main Campus. The theme will be &ldquo;Peace in the Midst of Chaos.&rdquo; The service will be in person at the Ming Dao building AND also streamed live. Please join us and celebrate the birth of our Savior.',
            p2: 'There will not be any meeting at ACC SW, and no children&rsquo;s program, youth program or Adult Sunday School on the main campus, either. Afterwards, there will be light refreshments for everyone, and a mini-Fair for the children in the Taylor gym.',
            ctaLabel: 'Main Campus Website',
            ctaUrl: 'https://english.austinchinesechurch.org',
          };
    };

    let activeDialog = null;

    const openModal = () => {
      if (activeDialog) return;
      const copy = getCopy();
      const dialog = document.createElement('dialog');
      dialog.className = 'event-modal';
      dialog.tabIndex = -1;
      dialog.setAttribute('closedby', 'any');
      dialog.setAttribute('aria-labelledby', 'event-modal-title');
      dialog.innerHTML =
        '<form method="dialog">' +
          `<button type="submit" class="event-modal-close" aria-label="${copy.closeLabel}">&times;</button>` +
        '</form>' +
        `<h1 id="event-modal-title">${copy.title}</h1>` +
        `<div class="event-modal-meta">${copy.meta}</div>` +
        `<p>${copy.p1}</p>` +
        `<p>${copy.p2}</p>` +
        '<div class="event-modal-actions">' +
          `<a href="${copy.ctaUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">${copy.ctaLabel}</a>` +
        '</div>';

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

    if (header) {
      const banner = document.createElement('button');
      banner.type = 'button';
      banner.className = 'announcement-banner announcement-banner-event';

      const renderBanner = () => {
        const copy = getCopy();
        banner.innerHTML =
          '<div class="container announcement-banner-inner">' +
            `<span class="announcement-text">${copy.bannerText}</span>` +
            `<span class="announcement-link">${copy.bannerLink}</span>` +
          '</div>';
      };

      renderBanner();
      banner.addEventListener('click', openModal);

      const moveBanner = header.querySelector('.announcement-banner');
      if (moveBanner) {
        moveBanner.insertAdjacentElement('afterend', banner);
      } else {
        header.insertBefore(banner, header.firstChild);
      }

      const syncHeaderHeight = () => {
        document.documentElement.style.setProperty('--header-actual-height', `${header.offsetHeight}px`);
      };
      syncHeaderHeight();
      window.addEventListener('accsw:langchange', () => {
        renderBanner();
        syncHeaderHeight();
      });
    }

    try {
      if (sessionStorage.getItem(storageKey)) return;
    } catch (e) {}

    openModal();
  };

  // 2. Standard Page Initialization
  document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('.site-header');
    initMobileNav(header);
    initExternalLinks();
    initHeader(header);
    initMoveLanguageSwitcher();
    initEventPopup(header);
    document.querySelectorAll('.copyright-year').forEach((el) => {
      el.textContent = new Date().getFullYear();
    });
  });
})();
