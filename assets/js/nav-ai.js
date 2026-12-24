(() => {
  'use strict';

  const root = document.documentElement;
  const searchForm = document.querySelector('#tool-search');
  const searchInput = document.querySelector('#search-input');
  const engineSelect = document.querySelector('#search-engine');
  const engineWrap = document.querySelector('#engine-wrap');
  const searchSubmitLabel = document.querySelector('#search-submit-label');
  const modeButtons = [...document.querySelectorAll('[data-search-mode]')];
  const cards = [...document.querySelectorAll('[data-tool-card]')];
  const sections = [...document.querySelectorAll('[data-category-section]')];
  const summary = document.querySelector('#search-summary');
  const resultText = document.querySelector('#result-text');
  const noResults = document.querySelector('#no-results');
  let searchMode = 'local';
  let previousRandomIndex = -1;

  const normalize = (value) => value.trim().toLocaleLowerCase('zh-CN');

  function setExpanded(section, expanded) {
    const extraCards = [...section.querySelectorAll('[data-extra-card]')];
    const button = section.querySelector('[data-expand]');
    extraCards.forEach((card) => card.classList.toggle('hidden', !expanded));
    if (!button) return;

    button.setAttribute('aria-expanded', String(expanded));
    const label = button.querySelector('[data-expand-label]');
    const count = button.dataset.count;
    if (label) label.textContent = expanded ? '收起工具' : `展开其余 ${count} 个工具`;
    button.querySelector('svg')?.classList.toggle('rotate-180', expanded);
  }

  function filterTools({ scroll = false } = {}) {
    const query = normalize(searchInput.value);
    let matches = 0;

    cards.forEach((card) => {
      const isMatch = !query || card.dataset.search.includes(query);
      card.classList.toggle('hidden', !isMatch);
      if (isMatch) matches += 1;
    });

    sections.forEach((section) => {
      const sectionCards = [...section.querySelectorAll('[data-tool-card]')];
      const visibleCount = sectionCards.filter((card) => !card.classList.contains('hidden')).length;
      section.classList.toggle('hidden', Boolean(query) && visibleCount === 0);
      const button = section.querySelector('[data-expand]');

      if (query) {
        button?.classList.add('hidden');
      } else {
        button?.classList.remove('hidden');
        setExpanded(section, false);
      }
    });

    summary.classList.toggle('hidden', !query);
    summary.classList.toggle('flex', Boolean(query));
    noResults.classList.toggle('hidden', !query || matches > 0);
    resultText.textContent = query ? `“${searchInput.value.trim()}” 找到 ${matches} 个工具` : '';

    if (scroll) {
      document.querySelector('#directory').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function setSearchMode(mode) {
    searchMode = mode;
    modeButtons.forEach((button) => {
      const active = button.dataset.searchMode === mode;
      button.setAttribute('aria-selected', String(active));
      button.classList.toggle('bg-white', active);
      button.classList.toggle('text-ink', active);
      button.classList.toggle('shadow-sm', active);
      button.classList.toggle('dark:bg-white/10', active);
      button.classList.toggle('dark:text-white', active);
    });

    const isLocal = mode === 'local';
    engineWrap.classList.toggle('hidden', isLocal);
    searchSubmitLabel.textContent = isLocal ? '找工具' : '搜索';
    searchInput.placeholder = isLocal ? '输入工具名称或用途，例如“绘图”' : '输入关键词，搜索整个互联网';
    searchInput.setAttribute('aria-label', isLocal ? '搜索已收录的 AI 工具' : '在互联网上搜索');
  }

  modeButtons.forEach((button) => {
    button.addEventListener('click', () => {
      setSearchMode(button.dataset.searchMode);
      searchInput.focus();
    });
  });

  searchInput.addEventListener('input', () => {
    if (searchMode !== 'local') setSearchMode('local');
    filterTools();
  });

  searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const query = searchInput.value.trim();

    if (searchMode === 'local') {
      filterTools({ scroll: true });
      return;
    }

    if (!query) {
      searchInput.focus();
      return;
    }

    const target = engineSelect.value + encodeURIComponent(query);
    const newWindow = window.open(target, '_blank', 'noopener,noreferrer');
    if (newWindow) newWindow.opener = null;
  });

  document.querySelectorAll('[data-clear-search]').forEach((button) => {
    button.addEventListener('click', () => {
      searchInput.value = '';
      setSearchMode('local');
      filterTools();
      searchInput.focus();
    });
  });

  document.querySelectorAll('[data-query]').forEach((button) => {
    button.addEventListener('click', () => {
      setSearchMode('local');
      searchInput.value = button.dataset.query;
      filterTools({ scroll: true });
    });
  });

  document.querySelectorAll('[data-focus-search]').forEach((button) => {
    button.addEventListener('click', () => {
      searchInput.focus();
      searchInput.select();
    });
  });

  document.addEventListener('keydown', (event) => {
    const isTyping = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
    if ((event.key === '/' && !isTyping) || ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k')) {
      event.preventDefault();
      searchInput.focus();
      searchInput.select();
    }
    if (event.key === 'Escape' && document.activeElement === searchInput && searchInput.value) {
      searchInput.value = '';
      filterTools();
    }
  });

  document.querySelectorAll('[data-expand]').forEach((button) => {
    button.addEventListener('click', () => {
      const section = button.closest('[data-category-section]');
      setExpanded(section, button.getAttribute('aria-expanded') !== 'true');
    });
  });

  function updateThemeButtons() {
    const dark = root.classList.contains('dark');
    document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
      button.setAttribute('aria-label', dark ? '切换到浅色模式' : '切换到深色模式');
      button.setAttribute('title', dark ? '切换到浅色模式' : '切换到深色模式');
      button.querySelector('use')?.setAttribute('href', dark ? '#icon-sun' : '#icon-moon');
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

  const randomLink = document.querySelector('#random-link');
  const randomImage = document.querySelector('#random-image');
  const randomName = document.querySelector('#random-name');
  const randomDescription = document.querySelector('#random-description');
  document.querySelector('#randomize')?.addEventListener('click', () => {
    if (!cards.length) return;
    let index = Math.floor(Math.random() * cards.length);
    if (cards.length > 1 && index === previousRandomIndex) index = (index + 1) % cards.length;
    previousRandomIndex = index;

    const card = cards[index];
    const image = card.querySelector('img');
    randomLink.href = card.dataset.url;
    const internal = card.dataset.url.startsWith('/');
    randomLink.target = internal ? '_self' : '_blank';
    randomLink.rel = internal ? '' : 'noopener noreferrer';
    randomImage.src = image?.getAttribute('src') || '/assets/images/logos/default.webp';
    randomImage.dataset.fallbackApplied = '';
    randomName.textContent = card.dataset.name;
    randomDescription.textContent = card.dataset.description;
  });

  document.addEventListener('error', (event) => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement) || image.dataset.fallbackApplied === 'true') return;
    image.dataset.fallbackApplied = 'true';
    image.src = '/assets/images/logos/default.webp';
  }, true);

  const categoryLinks = [...document.querySelectorAll('.category-link')];
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (!visible) return;
      categoryLinks.forEach((link) => {
        link.setAttribute('aria-current', String(link.getAttribute('href') === `#${visible.target.id}`));
      });
    }, { rootMargin: '-18% 0px -68% 0px', threshold: 0 });
    sections.forEach((section) => observer.observe(section));
  }

  const backToTop = document.querySelector('#back-to-top');
  window.addEventListener('scroll', () => {
    backToTop.classList.toggle('hidden', window.scrollY < 700);
    backToTop.classList.toggle('grid', window.scrollY >= 700);
  }, { passive: true });
  backToTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  document.querySelector('#current-year').textContent = new Date().getFullYear();
})();
