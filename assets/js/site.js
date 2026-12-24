(() => {
  'use strict';

  const root = document.documentElement;
  const iconUrl = (name) => `/assets/images/icons.svg#icon-${name}`;

  function updateThemeButtons() {
    const dark = root.classList.contains('dark');
    document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
      button.setAttribute('aria-label', dark ? '切换到浅色模式' : '切换到深色模式');
      button.setAttribute('title', dark ? '切换到浅色模式' : '切换到深色模式');
      button.querySelector('use')?.setAttribute('href', iconUrl(dark ? 'sun' : 'moon'));
    });
  }

  document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
    button.addEventListener('click', () => {
      const dark = root.classList.toggle('dark');
      try {
        localStorage.setItem('nav-ai-theme', dark ? 'dark' : 'light');
      } catch (_) {
        // The preference still applies for this page when storage is unavailable.
      }
      updateThemeButtons();
    });
  });
  updateThemeButtons();

  const menuButton = document.querySelector('#menu-toggle');
  const mobileMenu = document.querySelector('#mobile-menu');
  menuButton?.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    mobileMenu.classList.toggle('hidden', !open);
  });
  mobileMenu?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileMenu.classList.add('hidden');
      menuButton.setAttribute('aria-expanded', 'false');
    });
  });

  const backToTop = document.querySelector('#back-to-top');
  const readingProgress = document.querySelector('#reading-progress');
  function handleScroll() {
    if (backToTop) {
      backToTop.classList.toggle('hidden', window.scrollY < 700);
      backToTop.classList.toggle('grid', window.scrollY >= 700);
    }
    if (readingProgress) {
      const article = document.querySelector('[data-article-body]');
      if (!article) return;
      const rect = article.getBoundingClientRect();
      const total = Math.max(article.offsetHeight - window.innerHeight + 180, 1);
      const progress = Math.min(Math.max((180 - rect.top) / total, 0), 1);
      readingProgress.style.transform = `scaleX(${progress})`;
    }
  }
  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('resize', handleScroll, { passive: true });
  backToTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  handleScroll();

  document.querySelectorAll('#current-year').forEach((node) => {
    node.textContent = new Date().getFullYear();
  });
})();
