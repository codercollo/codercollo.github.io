/* Theme toggle, per-divider gopher motion, and section mascot loading. */
(() => {
  const root = document.documentElement;
  const toggle = document.querySelector('[data-theme-toggle]');
  const savedTheme = localStorage.getItem('theme');
  const systemTheme = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';

  root.dataset.theme = savedTheme || systemTheme;

  const updateThemeLabel = () => {
    if (!toggle) return;
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    toggle.textContent = `${next} mode`;
    toggle.setAttribute('aria-label', `Switch to ${next} mode`);
  };

  updateThemeLabel();
  toggle?.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', root.dataset.theme);
    updateThemeLabel();
  });

  const tracks = document.querySelectorAll('[data-gopher-track]');
  let lastScrollY = window.scrollY;
  let framePending = false;
  let hopTimer;

  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

  const updateGophers = () => {
    const scrollingUp = window.scrollY < lastScrollY;
    const start = window.innerHeight * 0.85;
    const end = window.innerHeight * 0.15;

    tracks.forEach((track) => {
      const runner = track.querySelector('.gopher-runner');
      const rect = track.getBoundingClientRect();
      const progress = clamp((start - rect.top) / (start - end), 0, 1);
      const maxX = Math.max(track.clientWidth - runner.offsetWidth, 0);

      track.style.setProperty('--gopher-x', `${progress * maxX}px`);
      track.classList.toggle('is-reversed', scrollingUp);
      track.classList.add('is-hopping');
    });

    lastScrollY = window.scrollY;
    framePending = false;
    clearTimeout(hopTimer);
    hopTimer = setTimeout(() => tracks.forEach((track) => track.classList.remove('is-hopping')), 120);
  };

  const requestGopherUpdate = () => {
    if (framePending) return;
    framePending = true;
    requestAnimationFrame(updateGophers);
  };

  window.addEventListener('scroll', requestGopherUpdate, { passive: true });
  window.addEventListener('resize', requestGopherUpdate, { passive: true });
  updateGophers();

  const mascotSections = document.querySelectorAll('[data-mascot]');
  if ('IntersectionObserver' in window) {
    const mascotObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const image = entry.target.querySelector('.section-mascot');
        if (image && !image.getAttribute('src')) image.src = entry.target.dataset.mascot;
        entry.target.classList.add('is-visible');
      });
    }, { rootMargin: '0px 0px -18% 0px', threshold: 0.1 });
    mascotSections.forEach((section) => mascotObserver.observe(section));
  }
})();
