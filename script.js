/* ==========================================================================
   CORNDOG SIGER BEJI — INTERACTIVE JAVASCRIPT
   Real-time scroll progress + corndog thumb, ScrollSpy nav, Mobile drawer,
   8-slot spinning Hero Turntable, and depth coverflow Menu Carousels
   ========================================================================== */

(() => {
  'use strict';

  const WA_NUMBER = '6282248846396';

  /* ========================================================================
     1. REAL-TIME SCROLL PROGRESS BAR + CORNDOG THUMB & NAV SCROLLSPY
  ======================================================================== */
  const header = document.getElementById('siteHeader');
  const progressFill = document.getElementById('scrollProgressFill');
  const backToTopBtn = document.getElementById('backToTop');
  const navLinks = Array.from(document.querySelectorAll('.nav-link[data-section]'));

  const sectionMap = [
    { id: 'beranda', nav: 'beranda' },
    { id: 'tentang', nav: 'tentang' },
    { id: 'menu-asin', nav: 'menu' },
    { id: 'menu-manis', nav: 'menu' },
    { id: 'frozen', nav: 'frozen' },
    { id: 'lokasi', nav: 'lokasi' },
    { id: 'faq', nav: 'lokasi' },
    { id: 'kontak', nav: 'kontak' }
  ];

  let scrollTicking = false;

  function updateScrollUI() {
    scrollTicking = false;
    const docEl = document.documentElement;
    const scrollTop = window.scrollY || docEl.scrollTop || 0;
    const maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, scrollTop / maxScroll));

    // Calculate responsive fill width so the riding corndog thumb glides from start to right edge
    const vw = window.innerWidth;
    const isMobile = vw <= 767;
    const thumbW = isMobile ? 35 : 53.5;
    const overlap = isMobile ? 8 : 14;
    const minFill = isMobile ? 42 : vw <= 1120 ? 72 : 110;
    const maxFill = Math.max(minFill, vw - thumbW + overlap);
    const fillPx = minFill + ratio * (maxFill - minFill);

    if (progressFill) {
      progressFill.style.width = `${fillPx.toFixed(1)}px`;
    }

    if (backToTopBtn) {
      backToTopBtn.classList.toggle('is-visible', scrollTop > 400);
    }

    // Update active navbar link underline (ScrollSpy)
    let activeNav = 'beranda';
    const headerOffset = (header ? header.offsetHeight : 100) + 90;

    if (scrollTop + window.innerHeight >= docEl.scrollHeight - 40) {
      activeNav = 'kontak';
    } else {
      for (const entry of sectionMap) {
        const el = document.getElementById(entry.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= headerOffset) {
          activeNav = entry.nav;
        }
      }
    }

    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.dataset.section === activeNav);
    });
  }

  function onScrollOrResize() {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateScrollUI);
    }
  }

  window.addEventListener('scroll', onScrollOrResize, { passive: true });
  window.addEventListener('resize', onScrollOrResize, { passive: true });
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
  updateScrollUI();

  /* ========================================================================
     2. MOBILE HAMBURGER DRAWER TOGGLE
  ======================================================================== */
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');

  function setDrawerOpen(open) {
    if (!header || !hamburgerBtn || !mobileDrawer) return;
    header.classList.toggle('is-menu-open', open);
    hamburgerBtn.setAttribute('aria-expanded', String(open));
    hamburgerBtn.setAttribute('aria-label', open ? 'Tutup menu navigasi' : 'Buka menu navigasi');
    mobileDrawer.setAttribute('aria-hidden', String(!open));
  }

  if (hamburgerBtn) {
    hamburgerBtn.addEventListener('click', () => {
      const isOpen = header.classList.contains('is-menu-open');
      setDrawerOpen(!isOpen);
    });
  }

  document.querySelectorAll('[data-drawer-close]').forEach((el) => {
    el.addEventListener('click', () => setDrawerOpen(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && header && header.classList.contains('is-menu-open')) {
      setDrawerOpen(false);
    }
  });

  document.addEventListener('click', (e) => {
    if (header && header.classList.contains('is-menu-open') && !header.contains(e.target)) {
      setDrawerOpen(false);
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 767 && header && header.classList.contains('is-menu-open')) {
      setDrawerOpen(false);
    }
  });

  /* ========================================================================
     3. HERO INTERACTIVE 8-SLOT SPINNING TURNTABLE
  ======================================================================== */
  const turntableStage = document.getElementById('heroTurntable');
  const turntableWheel = document.getElementById('turntableWheel');
  const dishSlots = Array.from(document.querySelectorAll('.dish-slot'));
  const heroPrevBtn = document.getElementById('heroPrev');
  const heroNextBtn = document.getElementById('heroNext');
  const heroDots = Array.from(document.querySelectorAll('[data-hero-dot]'));

  const SLOT_COUNT = dishSlots.length; // 8 slots around 360 deg
  const STEP_DEG = 360 / SLOT_COUNT;   // 45 deg per step
  let heroStep = 0; // cumulative step for seamless infinite rotation

  // Assign fixed radial angles to all 8 dish slots
  dishSlots.forEach((slot, idx) => {
    slot.style.setProperty('--slot-angle', `${idx * STEP_DEG}deg`);
  });

  function renderTurntable() {
    if (!turntableWheel) return;
    const rotDeg = -heroStep * STEP_DEG;
    turntableWheel.style.setProperty('--wheel-rot', `${rotDeg}deg`);

    const activeSlot = ((heroStep % SLOT_COUNT) + SLOT_COUNT) % SLOT_COUNT;
    const activeDot = ((heroStep % 4) + 4) % 4;

    dishSlots.forEach((slot, idx) => {
      const isActive = idx === activeSlot;
      slot.classList.toggle('is-active', isActive);
      slot.setAttribute('aria-current', isActive ? 'true' : 'false');
    });

    heroDots.forEach((dot, idx) => {
      dot.classList.toggle('is-active', idx === activeDot);
      dot.setAttribute('aria-selected', idx === activeDot ? 'true' : 'false');
    });
  }

  function spinHero(delta) {
    heroStep += delta;
    renderTurntable();
  }

  if (heroPrevBtn) heroPrevBtn.addEventListener('click', () => spinHero(-1));
  if (heroNextBtn) heroNextBtn.addEventListener('click', () => spinHero(1));

  // Click any flanking dish plate to spin it cleanly to the center top
  dishSlots.forEach((slot, idx) => {
    slot.addEventListener('click', () => {
      const activeSlot = ((heroStep % SLOT_COUNT) + SLOT_COUNT) % SLOT_COUNT;
      let diff = idx - activeSlot;
      if (diff > SLOT_COUNT / 2) diff -= SLOT_COUNT;
      if (diff < -SLOT_COUNT / 2) diff += SLOT_COUNT;
      if (diff !== 0) spinHero(diff);
    });
  });

  // Click any of the 4 hero dots
  heroDots.forEach((dot, targetDot) => {
    dot.addEventListener('click', () => {
      const currentDot = ((heroStep % 4) + 4) % 4;
      let diff = targetDot - currentDot;
      if (diff > 2) diff -= 4;
      if (diff < -2) diff += 4;
      if (diff !== 0) spinHero(diff);
    });
  });

  // Touch swipe on Hero Turntable
  attachSwipe(turntableStage, () => spinHero(1), () => spinHero(-1));
  renderTurntable();

  /* ========================================================================
     4. INTERACTIVE MENU COVERFLOW CAROUSELS (ASIN & MANIS)
  ======================================================================== */
  const MENU_DATA = {
    asin: {
      defaultIndex: 1, // Sosis Mozarella (exact Figma default active!)
      items: [
        { name: 'Sosis Original', price: '9K', img: 'assets/menu-sosis-original.png' },
        { name: 'Sosis Mozarella', price: '10K', img: 'assets/menu-sosis-mozarella.png' },
        { name: 'Mozarella Original', price: '10K', img: 'assets/menu-mozarella-original.png' },
        { name: 'Sosis Kentang', price: '12K', img: 'assets/menu-sosis-kentang.png' },
        { name: 'Sosis Mozarella Kentang', price: '13K', img: 'assets/menu-sosis-mozarella-kentang.png' },
        { name: 'Mozarella Kentang', price: '13K', img: 'assets/menu-mozarella-kentang.png' }
      ]
    },
    manis: {
      defaultIndex: 1, // Mozarella Coklat (exact Figma default active!)
      items: [
        { name: 'Mozarella Tiramisu', price: '10K', img: 'assets/menu-mozarella-tiramisu.png' },
        { name: 'Mozarella Coklat', price: '10K', img: 'assets/menu-mozarella-coklat.png' },
        { name: 'Mozarella Taro', price: '10K', img: 'assets/menu-mozarella-taro.png' },
        { name: 'Mozarella Matcha', price: '10K', img: 'assets/menu-mozarella-matcha.png' },
        { name: 'Mozarella Strawberry', price: '10K', img: 'assets/menu-mozarella-strawberry.png' }
      ]
    }
  };

  function initMenuCarousel(rootEl, config) {
    if (!rootEl || !config) return;
    const stage = rootEl.querySelector('[data-carousel-stage]');
    const dotsWrap = rootEl.querySelector('[data-carousel-dots]');
    const prevBtn = rootEl.querySelector('[data-carousel-prev]');
    const nextBtn = rootEl.querySelector('[data-carousel-next]');

    const items = config.items;
    const count = items.length;
    let activeIndex = config.defaultIndex;

    const existingCards = Array.from(stage.querySelectorAll('.menu-card'));
    const cards = items.map((item, idx) => {
      let card = existingCards[idx];
      if (!card) {
        card = document.createElement('button');
        card.type = 'button';
        card.className = 'menu-card';
        card.setAttribute('aria-label', `${item.name}: Harga ${item.price}`);
        card.innerHTML = `
          <div class="menu-card-scrim" aria-hidden="true"></div>
          <div class="menu-card-photo-wrap">
            <img src="${item.img}" alt="${item.name}" class="menu-card-photo" loading="lazy" draggable="false" />
          </div>
          <span class="menu-card-badge">${item.price}</span>
          <span class="menu-card-order-hint" aria-hidden="true">Pesan WA &#8599;</span>
          <span class="menu-card-title">${item.name}</span>
        `;
        stage.appendChild(card);
      }

      card.addEventListener('click', () => {
        if (idx === activeIndex) {
          const msg = encodeURIComponent(
            `Halo Corndog Siger Beji, saya mau pesan menu ${item.name} (${item.price})!`
          );
          window.open(`https://wa.me/${WA_NUMBER}?text=${msg}`, '_blank', 'noopener,noreferrer');
        } else {
          activeIndex = idx;
          render();
        }
      });

      return card;
    });

    const dots = items.map((item, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'dot';
      dot.setAttribute('aria-label', `Tampilkan ${item.name}`);
      dot.addEventListener('click', () => {
        activeIndex = idx;
        render();
      });
      dotsWrap.appendChild(dot);
      return dot;
    });

    function getRelativePos(idx) {
      let diff = idx - activeIndex;
      if (diff > count / 2) diff -= count;
      if (diff < -count / 2) diff += count;
      if (diff >= -2 && diff <= 2) return String(diff);
      return 'hidden';
    }

    function render() {
      cards.forEach((card, idx) => {
        const pos = getRelativePos(idx);
        card.dataset.pos = pos;
        card.setAttribute('aria-current', pos === '0' ? 'true' : 'false');
        card.tabIndex = pos === 'hidden' ? -1 : 0;
      });

      dots.forEach((dot, idx) => {
        const isCurrent = idx === activeIndex;
        dot.classList.toggle('is-active', isCurrent);
        dot.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
      });
    }

    function step(delta) {
      activeIndex = (activeIndex + delta + count) % count;
      render();
    }

    if (prevBtn) prevBtn.addEventListener('click', () => step(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => step(1));

    attachSwipe(rootEl, () => step(1), () => step(-1));
    render();
  }

  initMenuCarousel(document.getElementById('sliderAsin'), MENU_DATA.asin);
  initMenuCarousel(document.getElementById('sliderManis'), MENU_DATA.manis);

  /* ========================================================================
     5. SIMPLE ON-SCROLL REVEAL ANIMATIONS (INTERSECTION OBSERVER)
  ======================================================================== */
  const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (revealEls.length > 0 && !prefersReducedMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('has-reveal-js');

    revealEls.forEach((el) => {
      const delay = el.dataset.revealDelay;
      if (delay) el.style.setProperty('--reveal-delay', `${delay}ms`);
    });

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px -10px 0px' }
    );

    const checkVisibleReveals = () => {
      const docEl = document.documentElement;
      const atBottom = (window.scrollY || docEl.scrollTop || 0) + window.innerHeight >= docEl.scrollHeight - 48;
      revealEls.forEach((el) => {
        if (el.classList.contains('is-revealed')) return;
        const rect = el.getBoundingClientRect();
        if (atBottom || rect.top < window.innerHeight * 0.94) {
          el.classList.add('is-revealed');
          revealObserver.unobserve(el);
        }
      });
    };

    revealEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.94) {
        el.classList.add('is-revealed');
      } else {
        revealObserver.observe(el);
      }
    });

    window.addEventListener('scroll', checkVisibleReveals, { passive: true });
    window.addEventListener('resize', checkVisibleReveals, { passive: true });
  }

  /* ========================================================================
     HELPER: TOUCH SWIPE DETECTOR FOR MOBILE & TABLET
  ======================================================================== */
  function attachSwipe(el, onSwipeLeft, onSwipeRight) {
    if (!el) return;
    let startX = 0;
    let startY = 0;
    let tracking = false;

    el.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      tracking = true;
    }, { passive: true });

    el.addEventListener('touchend', (e) => {
      if (!tracking || !e.changedTouches.length) return;
      tracking = false;
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        if (dx < 0) onSwipeLeft();
        else onSwipeRight();
      }
    }, { passive: true });
  }
})();
