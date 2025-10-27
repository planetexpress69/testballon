// Acme — Interaction script
// - Mobile nav drawer with focus management
// - Theme toggle with localStorage + system preference
// - Header scroll state toggle
// - Reveal-on-scroll observer
// - Minimal contact form handler and toast

(function () {
  const doc = document;
  const $ = (sel, root = doc) => root.querySelector(sel);
  const $$ = (sel, root = doc) => Array.from(root.querySelectorAll(sel));

  const header = $('.site-header');
  const nav = $('#site-nav');
  const navToggle = $('#nav-toggle');
  const navOverlay = $('.nav-overlay');
  const themeToggle = $('#theme-toggle');
  const toast = $('#toast');

  function setTheme(theme) {
    doc.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('theme', theme); } catch (e) {}
    const themeMeta = doc.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute('content', theme === 'dark' ? '#0b1020' : '#ffffff');
  }

  function toggleTheme() {
    const current = doc.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    setTheme(next);
    showToast(`Switched to ${next} mode`);
  }

  // Mobile nav
  let lastFocused = null;
  function openNav() {
    if (!nav) return;
    lastFocused = doc.activeElement;
    nav.classList.add('open');
    navOverlay?.removeAttribute('hidden');
    navToggle?.setAttribute('aria-expanded', 'true');
    navToggle?.setAttribute('aria-label', 'Close navigation');
    // Focus first link
    const firstLink = $('a, button', nav);
    firstLink?.focus();
    doc.addEventListener('keydown', trapFocus);
  }
  function closeNav() {
    if (!nav) return;
    nav.classList.remove('open');
    navOverlay?.setAttribute('hidden', '');
    navToggle?.setAttribute('aria-expanded', 'false');
    navToggle?.setAttribute('aria-label', 'Open navigation');
    lastFocused?.focus();
    doc.removeEventListener('keydown', trapFocus);
  }
  function trapFocus(e) {
    if (e.key !== 'Tab' || !nav?.classList.contains('open')) return;
    const focusables = $$('a[href], button, input, textarea, select, [tabindex]:not([tabindex="-1"])', nav)
      .filter(el => !el.hasAttribute('disabled') && !el.getAttribute('aria-hidden'));
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  navToggle?.addEventListener('click', () => {
    const isOpen = nav?.classList.contains('open');
    isOpen ? closeNav() : openNav();
  });
  navOverlay?.addEventListener('click', closeNav);
  doc.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav?.classList.contains('open')) closeNav(); });

  // Theme toggle
  themeToggle?.addEventListener('click', toggleTheme);

  // Header scroll state
  function onScroll() {
    const scrolled = window.scrollY > 10;
    header?.setAttribute('data-scrolled', String(scrolled));
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Reveal-on-scroll
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries, obs) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      }
    }, { threshold: 0.1 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('visible'));
  }

  // Contact form handler (demo only)
  const form = $('#contact-form');
  const formHint = $('.form-hint');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const name = (formData.get('name') || '').toString().trim();
    const email = (formData.get('email') || '').toString().trim();
    const message = (formData.get('message') || '').toString().trim();

    if (!name || !email || !message) {
      setHint('Please complete all fields.');
      return;
    }
    setHint('Thank you! We will get back to you soon.');
    showToast('Message sent');
    form.reset();
  });

  function setHint(msg) { if (formHint) formHint.textContent = msg; }

  // Toast
  let toastTimer = null;
  function showToast(text) {
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
  }

  // Footer year
  const year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
