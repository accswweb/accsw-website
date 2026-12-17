/**
 * Austin Chinese Church Southwest - Interactive Campus Maps
 */

(() => {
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

  document.addEventListener('DOMContentLoaded', initCampusMaps);
})();
