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

  const createSwirlSvg = (className, viewBox, preserveAspectRatio, paths) => {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', className);
    svg.setAttribute('viewBox', viewBox);
    svg.setAttribute('preserveAspectRatio', preserveAspectRatio);
    svg.setAttribute('aria-hidden', 'true');

    paths.forEach(([pathClass, d]) => {
      const path = document.createElementNS(svgNS, 'path');
      path.setAttribute('class', pathClass);
      path.setAttribute('d', d);
      svg.appendChild(path);
    });

    return svg;
  };

  const initSwirlBackgrounds = () => {
    // Homepage Top Flow (Hero + Hope Section) Two-Sided Purple Swirl Renderer
    document.querySelectorAll('.home-top-flow').forEach((flow) => {
      if (flow.querySelector('.home-swirl-right')) return;

      const rightSvg = createSwirlSvg('home-swirl-right', '0 0 620 840', 'xMaxYMin meet', [
        [
          'hero-swirl-outer',
          'M384 0C357 58 320 92 288 138C255 184 241 252 246 334C250 416 281 498 321 566C361 634 408 696 460 742C512 788 569 802 620 744L620 0Z',
        ],
        [
          'hero-swirl-inner',
          'M465 0C444 46 413 78 389 128C366 178 361 248 373 318C386 388 417 454 451 512C486 570 526 618 568 626C590 630 608 608 620 568L620 0Z',
        ],
      ]);

      const leftSvg = createSwirlSvg('home-swirl-left', '0 0 420 680', 'xMinYMax meet', [
        [
          'hero-swirl-outer',
          'M0 0C30 38 66 64 104 96C153 136 206 186 231 272C255 358 253 468 221 544C188 620 134 658 77 662C42 664 16 646 0 608Z',
        ],
        [
          'hero-swirl-inner',
          'M0 115C24 148 53 172 84 204C123 244 161 296 172 368C184 440 169 518 135 558C102 598 57 600 24 572C12 562 5 548 0 532Z',
        ],
      ]);

      flow.insertBefore(leftSvg, flow.firstChild);
      flow.insertBefore(rightSvg, flow.firstChild);
      flow.classList.add('has-swirl-bg');
    });

    // Subpage Hero Subtle Purple Swirl Background Renderer
    document.querySelectorAll('.page-hero').forEach((subHero) => {
      if (subHero.querySelector('.page-swirl-left')) return;

      const leftSvg = createSwirlSvg('page-swirl-left', '0 0 460 360', 'xMinYMin meet', [
        [
          'page-swirl-outer',
          'M286 0C264 58 226 96 185 128C143 160 108 214 69 262C42 296 18 322 0 336L0 0Z',
        ],
        [
          'page-swirl-inner',
          'M198 0C181 46 150 78 116 108C82 138 47 184 0 218L0 0Z',
        ],
      ]);

      subHero.insertBefore(leftSvg, subHero.firstChild);
      subHero.classList.add('has-swirl-bg');
    });
  };

  const initMobileNav = (header) => {
    const mobileToggle = document.querySelector('.mobile-toggle');
    const mobileDrawer = document.querySelector('.mobile-drawer');
    if (!mobileToggle || !mobileDrawer) return;

    const closeDrawer = () => {
      mobileToggle.classList.remove('active');
      mobileDrawer.classList.remove('active');
      if (header) header.classList.remove('drawer-open');
      document.body.style.overflow = '';
    };

    mobileToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isActive = mobileToggle.classList.toggle('active');
      mobileDrawer.classList.toggle('active', isActive);
      if (header) header.classList.toggle('drawer-open', isActive);
      document.body.style.overflow = isActive ? 'hidden' : '';
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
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

  const initCampusMaps = () => {
    const aboutMapEl = document.getElementById('about-campus-map');
    const moveMapEl = document.getElementById('move-campus-map');
    if (!aboutMapEl && !moveMapEl) return;

    const pinSvg =
      '<svg class="campus-map-pin" viewBox="0 0 28 38" aria-hidden="true">' +
      '<path d="M14 1C6.8 1 1 6.8 1 14c0 9.6 13 23 13 23s13-13.4 13-23C27 6.8 21.2 1 14 1z" fill="#642992" stroke="#3D1660" stroke-width="1.4" stroke-linejoin="round"/>' +
      '<circle cx="14" cy="14" r="5" fill="#FFFFFF"/>' +
      '</svg>';

    const createStyledMap = (container) => {
      const map = window.L.map(container, {
        zoomControl: false,
        scrollWheelZoom: false,
        attributionControl: true,
      });

      if (map.attributionControl) {
        map.attributionControl.setPrefix(false);
      }

      container.addEventListener('click', () => map.scrollWheelZoom.enable());
      container.addEventListener('mouseleave', () => map.scrollWheelZoom.disable());

      window.L.tileLayer(
        'https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}&apistyle=s.e:l%7Cp.v:off%2Cs.e:g%7Cp.s:-100%2Cs.t:6%7Cs.e:g%7Cp.c:%23c4d7ea',
        {
          subdomains: '0123',
          maxZoom: 18,
          minZoom: 9,
          attribution: 'Map data &copy; <a href="https://www.google.com/maps" target="_blank" rel="noopener noreferrer">Google</a>',
        }
      ).addTo(map);

      return map;
    };

    const addCampusMarker = (map, item) => {
      const eyebrowHtml = item.eyebrow ? `<span class="campus-map-eyebrow">${item.eyebrow}</span>` : '';
      const subHtml = item.sub ? `<span class="campus-map-sub">${item.sub}</span>` : '';
      const html =
        `<a class="campus-map-marker" href="${item.url}" target="_blank" rel="noopener noreferrer">` +
        pinSvg +
        '<span class="campus-map-label">' +
        eyebrowHtml +
        `<span class="campus-map-title">${item.title}</span>` +
        subHtml +
        '</span>' +
        '</a>';

      const icon = window.L.divIcon({
        className: 'campus-map-icon',
        html,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      window.L.marker(item.coords, { icon }).addTo(map);
    };

    const initMaps = () => {
      if (!window.L) return;

      if (aboutMapEl) {
        const isZh = (document.documentElement.lang || '').toLowerCase().startsWith('zh');
        const map = createStyledMap(aboutMapEl);
        const campuses = [
          {
            coords: [30.371068, -97.6675702],
            eyebrow: isZh ? '奧斯汀華人教會' : 'Austin Chinese Church',
            title: isZh ? '主堂區' : 'Main Campus',
            sub: '',
            url: 'https://maps.app.goo.gl/EvMRBP82PaFMsAHw5',
          },
          {
            coords: [30.289556, -97.801686],
            eyebrow: isZh ? '奧斯汀華人教會' : 'Austin Chinese Church',
            title: isZh ? '西南區' : 'Southwest Campus',
            sub: 'Cedar Creek Elementary',
            url: 'https://goo.gl/maps/671dHTtcB1BxRE528',
          },
        ];

        campuses.forEach((c) => addCampusMarker(map, c));

        const bounds = window.L.latLngBounds(campuses.map((c) => c.coords));
        const fitAboutMap = () => {
          const isNarrow = aboutMapEl.offsetWidth < 420;
          map.fitBounds(bounds, {
            paddingTopLeft: [isNarrow ? 32 : 48, 52],
            paddingBottomRight: [isNarrow ? 185 : 225, 52],
            animate: false,
          });
        };

        fitAboutMap();
        window.addEventListener('resize', () => {
          map.invalidateSize();
          fitAboutMap();
        }, { passive: true });
      }

      if (moveMapEl) {
        const map = createStyledMap(moveMapEl);
        const valleyViewCoords = [30.2825538, -97.8203092];

        addCampusMarker(map, {
          coords: valleyViewCoords,
          eyebrow: '<span class="lang-en">Austin Chinese Church</span><span class="lang-zh">奧斯汀華人教會</span>',
          title: '<span class="lang-en">New Southwest Campus</span><span class="lang-zh">西南區新聚會地點</span>',
          sub: 'Valley View',
          url: 'https://maps.app.goo.gl/urdmP4DkG8jfTWev7',
        });

        const centerMoveMap = () => {
          map.setView(valleyViewCoords, 13, { animate: false });
          const markerEl = moveMapEl.querySelector('.campus-map-marker');
          const offset = markerEl ? Math.round(markerEl.offsetWidth / 2 - 14) : 105;
          map.panBy([offset, 0], { animate: false });
        };

        centerMoveMap();
        window.addEventListener('accsw:langchange', centerMoveMap);
        window.addEventListener('resize', () => {
          map.invalidateSize();
          centerMoveMap();
        }, { passive: true });
      }
    };

    if (window.L) {
      initMaps();
      return;
    }

    if (!document.querySelector('link[href*="leaflet.css"]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      link.crossOrigin = '';
      document.head.appendChild(link);
    }
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.crossOrigin = '';
    script.onload = initMaps;
    document.head.appendChild(script);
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
            bannerText: 'Christmas Celebration Sunday (Dec 20, 10:00 AM at Main Campus, no ACC-SW service)',
            bannerLink: 'Details &rarr;',
            closeLabel: 'Close',
            title: 'Christmas Celebration Sunday',
            meta: 'December 20, 2026 &middot; 10:00&ndash;11:15 AM',
            p1: 'Next Sunday, December 20, 2026, 10:00 AM, we encourage everyone to join our annual churchwide Christmas Celebration service on the Main Campus. The theme will be &ldquo;Peace in the Midst of Chaos.&rdquo; The service will be in person at the Ming Dao building AND also streamed live. Please join us and celebrate the birth of our Savior.',
            p2: 'There will not be any meeting at ACC-SW, and no children&rsquo;s program, youth program or Adult Sunday School on the main campus, either. Afterwards, there will be light refreshments for everyone, and a mini-Fair for the children in the Taylor gym.',
            ctaLabel: 'Main Campus Website',
            ctaUrl: 'https://english.austinchinesechurch.org',
          };
    };

    let activeBackdrop = null;

    const openModal = () => {
      if (activeBackdrop) return;
      const copy = getCopy();
      const backdrop = document.createElement('div');
      backdrop.className = 'event-modal-backdrop';
      backdrop.innerHTML =
        '<div class="event-modal" role="dialog" aria-modal="true" aria-labelledby="event-modal-title">' +
          `<button type="button" class="event-modal-close" aria-label="${copy.closeLabel}">&times;</button>` +
          `<h2 id="event-modal-title">${copy.title}</h2>` +
          `<div class="event-modal-meta">${copy.meta}</div>` +
          `<p>${copy.p1}</p>` +
          `<p>${copy.p2}</p>` +
          '<div class="event-modal-actions">' +
            `<a href="${copy.ctaUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">${copy.ctaLabel}</a>` +
          '</div>' +
        '</div>';

      const closeModal = () => {
        backdrop.remove();
        activeBackdrop = null;
        document.body.style.overflow = '';
        document.removeEventListener('keydown', onKeyDown);
        try {
          sessionStorage.setItem(storageKey, '1');
        } catch (e) {}
      };

      const onKeyDown = (e) => {
        if (e.key === 'Escape') closeModal();
      };

      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal();
      });
      backdrop.querySelector('.event-modal-close').addEventListener('click', closeModal);
      document.addEventListener('keydown', onKeyDown);

      activeBackdrop = backdrop;
      document.body.appendChild(backdrop);
      document.body.style.overflow = 'hidden';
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
    initSwirlBackgrounds();
    initMobileNav(header);
    initExternalLinks();
    initHeader(header);
    initMoveLanguageSwitcher();
    initCampusMaps();
    initEventPopup(header);
  });
})();
