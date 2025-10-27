/* Base JS for navigation, theme toggle, and forms */
(function () {
  const doc = document.documentElement;

  // Theme toggle with persistence
  const themeToggle = document.querySelector('[data-theme-toggle]');
  const storedTheme = localStorage.getItem('theme');
  if (storedTheme === 'dark') doc.setAttribute('data-theme', 'dark');
  if (storedTheme === 'light') doc.setAttribute('data-theme', 'light');

  function setTheme(next) {
    if (!next) return;
    doc.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  }

  themeToggle?.addEventListener('click', () => {
    const current = doc.getAttribute('data-theme');
    setTheme(current === 'dark' ? 'light' : 'dark');
  });

  // Mobile menu
  const menuButton = document.querySelector('[data-menu-toggle]');
  const mobilePanel = document.querySelector('#mobile-panel');
  if (menuButton && mobilePanel) {
    function setMenu(open) {
      mobilePanel.setAttribute('aria-hidden', String(!open));
      menuButton.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    }
    setMenu(false);
    menuButton.addEventListener('click', () => {
      const open = menuButton.getAttribute('aria-expanded') === 'true';
      setMenu(!open);
    });
    mobilePanel.addEventListener('click', (e) => {
      if (e.target instanceof Element && e.target.matches('a')) setMenu(false);
    });
  }

  // Simple form validation (client-side)
  function validateEmail(value) {
    return /.+@.+\..+/.test(String(value).toLowerCase());
  }

  document.addEventListener('submit', (e) => {
    const form = e.target;
    if (!(form instanceof HTMLFormElement)) return;
    const email = form.querySelector('input[type="email"]');
    const required = form.querySelectorAll('[required]');
    let valid = true;

    required.forEach((el) => {
      if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) return;
      const isEmpty = !el.value.trim();
      el.setAttribute('aria-invalid', String(isEmpty));
      if (isEmpty) valid = false;
    });

    if (email instanceof HTMLInputElement) {
      const ok = validateEmail(email.value);
      email.setAttribute('aria-invalid', String(!ok));
      if (!ok) valid = false;
    }

    if (!valid) {
      e.preventDefault();
    }
  });
})();
