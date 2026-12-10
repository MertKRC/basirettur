/**
 * Basiret Turizm — Main Interactive Logic
 * Pure Vanilla JS · Zero dependencies
 */
(function () {
  'use strict';

  /* ─── Helpers ─────────────────────────────────────── */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const on = (el, ev, fn, opts) => el && el.addEventListener(ev, fn, opts);

  /* ─── Copyright Year ─────────────────────────────── */
  const yearEl = document.getElementById('copyright-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ─── Navbar: scroll style ─────────────────────────── */
  const navbar = document.getElementById('navbar') || $('.navbar');
  if (navbar) {
    const update = () => navbar.classList.toggle('scrolled', window.scrollY > 30);
    on(window, 'scroll', update, { passive: true });
    update();
  }

  /* ─── Active nav link on scroll ─────────────────── */
  const sections = $$('section[id]');
  const navLinks = $$('.nav-links a[href^="#"]');
  function updateActive() {
    const st = window.scrollY + 120;
    let current = null;
    sections.forEach(s => { if (s.offsetTop <= st) current = s.id; });
    navLinks.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === `#${current}`);
    });
  }
  on(window, 'scroll', updateActive, { passive: true });

  /* ─── Mobile menu ─────────────────────────────────── */
  const mobileNav = document.getElementById('navLinks') || $('.program-detail-nav');
  if (mobileNav) {
    mobileNav.classList.add('nav-links');
    if (!mobileNav.id) mobileNav.id = 'navLinks';
  }

  let burger = document.getElementById('navBurger');
  if (mobileNav && !burger && mobileNav.classList.contains('program-detail-nav')) {
    burger = document.createElement('button');
    burger.className = 'nav-burger';
    burger.id = 'navBurger';
    burger.type = 'button';
    burger.setAttribute('aria-label', 'Menüyü Aç/Kapat');
    burger.setAttribute('aria-controls', mobileNav.id);
    burger.setAttribute('aria-expanded', 'false');
    burger.innerHTML = '<span></span><span></span><span></span>';
    mobileNav.parentElement.appendChild(burger);
  }

  if (burger && mobileNav) {
    on(burger, 'click', () => {
      const open = mobileNav.classList.toggle('mobile-open');
      burger.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', String(open));
    });
    on(mobileNav, 'click', e => {
      if (e.target.tagName === 'A') {
        mobileNav.classList.remove('mobile-open');
        burger.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
    on(document, 'click', e => {
      if (navbar && !navbar.contains(e.target)) {
        mobileNav.classList.remove('mobile-open');
        burger.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ─── Theme toggle ───────────────────────────────── */
  const themeToggle = document.createElement('button');
  themeToggle.className = 'theme-toggle';
  themeToggle.type = 'button';
  themeToggle.setAttribute('aria-label', 'Gece modu');
  themeToggle.title = 'Gece modu: koyu görünümü aç/kapat';
  themeToggle.innerHTML = '<i class="fa-solid fa-moon" aria-hidden="true"></i>';
  const themeNav = mobileNav || $('.nav-links');
  if (themeNav) {
    themeNav.appendChild(themeToggle);
    const savedTheme = localStorage.getItem('basiret-theme');
    if (savedTheme === 'dark') document.documentElement.dataset.theme = 'dark';
    const themeMeta = $('meta[name="theme-color"]');

    const updateThemeToggle = () => {
      const isDark = document.documentElement.dataset.theme === 'dark';
      themeToggle.setAttribute('aria-pressed', String(isDark));
      themeToggle.setAttribute('aria-label', isDark ? 'Gündüz moduna geç' : 'Gece modunu aç');
      if (themeMeta) themeMeta.content = isDark ? '#111514' : '#FCFBF7';
      themeToggle.innerHTML = isDark
        ? '<i class="fa-solid fa-sun" aria-hidden="true"></i>'
        : '<i class="fa-solid fa-moon" aria-hidden="true"></i>';
    };

    updateThemeToggle();
    on(themeToggle, 'click', () => {
      const isDark = document.documentElement.dataset.theme !== 'dark';
      document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
      localStorage.setItem('basiret-theme', isDark ? 'dark' : 'light');
      updateThemeToggle();
    });
  }

  /* ─── FAQ Accordion ─────────────────────────────── */
  $$('.faq-item').forEach(item => {
    const btn = item.querySelector('.faq-q');
    if (!btn) return;
    on(btn, 'click', () => {
      const wasOpen = item.classList.contains('open');
      $$('.faq-item.open').forEach(o => o.classList.remove('open'));
      if (!wasOpen) item.classList.add('open');
    });
  });

  /* ─── Social Popup Modal ──────────────────────────── */
  const overlay  = document.getElementById('socialPopup');
  const closeBtn = document.getElementById('popupClose');
  if (overlay) {
    const showPopup = () => overlay.classList.add('visible');
    const hidePopup = () => overlay.classList.remove('visible');

    // Show after 8 seconds on first visit in this session
    if (!sessionStorage.getItem('popup_shown')) {
      setTimeout(() => {
        showPopup();
        sessionStorage.setItem('popup_shown', '1');
      }, 8000);
    }

    on(closeBtn, 'click', hidePopup);
    on(overlay, 'click', e => { if (e.target === overlay) hidePopup(); });
    on(document, 'keydown', e => { if (e.key === 'Escape') hidePopup(); });
  }

  /* ─── Drag-to-scroll for Reels ───────────────────── */
  function makeDraggable(wrapper, track) {
    if (!wrapper || !track) return;
    let dragging = false, startX = 0, scrollLeft = 0;

    on(wrapper, 'mousedown', e => {
      dragging = true;
      wrapper.style.cursor = 'grabbing';
      startX = e.pageX - wrapper.offsetLeft;
      scrollLeft = wrapper.scrollLeft;
    });
    on(document, 'mouseup', () => {
      dragging = false;
      if (wrapper) wrapper.style.cursor = 'grab';
    });
    on(wrapper, 'mousemove', e => {
      if (!dragging) return;
      e.preventDefault();
      const x   = e.pageX - wrapper.offsetLeft;
      const diff = (x - startX) * 1.3;
      wrapper.scrollLeft = scrollLeft - diff;
    });
    on(wrapper, 'mouseleave', () => { dragging = false; if (wrapper) wrapper.style.cursor = 'grab'; });

    // Touch support
    let touchX = 0, touchSL = 0;
    on(wrapper, 'touchstart', e => { touchX = e.touches[0].pageX; touchSL = wrapper.scrollLeft; }, { passive: true });
    on(wrapper, 'touchmove', e => {
      const diff = (e.touches[0].pageX - touchX) * 1.1;
      wrapper.scrollLeft = touchSL - diff;
    }, { passive: true });
  }

  makeDraggable($('#reelsWrapper'), $('#reelsTrack'));

  /* ─── Smooth-scroll on anchor click ──────────────── */
  on(document, 'click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (target) {
      e.preventDefault();
      const offset = (navbar?.offsetHeight || 76) + 12;
      const top    = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });

  /* ─── Intersection Observer: Staggered Fade-In ───── */
  if ('IntersectionObserver' in window) {
    const style = document.createElement('style');
    style.textContent = `
      .tour-card, .service-card, .gallery-card, .testi-card,
      .guide-card, .faq-item, .contact-card, .trust-pill,
      .trip-editorial, .tursab-card, .hl-item {
        opacity: 0;
        transform: translateY(20px);
        transition: opacity 0.5s cubic-bezier(0.4, 0, 0.2, 1), transform 0.5s cubic-bezier(0.4, 0, 0.2, 1);
      }
      .in-view {
        opacity: 1 !important;
        transform: none !important;
      }
    `;
    document.head.appendChild(style);

    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          const siblings = [...e.target.parentElement.children];
          const idx = siblings.indexOf(e.target);
          setTimeout(() => e.target.classList.add('in-view'), Math.min(idx * 70, 400));
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

    $$(`
      .tour-card, .service-card, .gallery-card, .testi-card,
      .guide-card, .faq-item, .contact-card, .trust-pill,
      .trip-editorial, .tursab-card, .hl-item
    `).forEach(el => obs.observe(el));
  }

})();
