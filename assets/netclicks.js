(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function initRotators() {
    document.querySelectorAll('[data-nc-rotator]').forEach((rotator) => {
      let words;
      try {
        words = JSON.parse(rotator.dataset.words || '[]');
      } catch {
        return;
      }
      if (!Array.isArray(words) || words.length < 2 || words.some((word) => typeof word !== 'string')) return;

      let index = 0;
      let timer;
      const showNext = () => {
        index = (index + 1) % words.length;
        rotator.classList.add('is-changing');
        window.setTimeout(() => {
          rotator.textContent = words[index];
          rotator.classList.remove('is-changing');
        }, reduceMotion.matches ? 0 : 180);
      };
      const stop = () => window.clearInterval(timer);
      const start = () => {
        stop();
        if (!reduceMotion.matches && !document.hidden) timer = window.setInterval(showNext, 3200);
      };

      rotator.closest('section')?.addEventListener('mouseenter', stop);
      rotator.closest('section')?.addEventListener('mouseleave', start);
      rotator.closest('section')?.addEventListener('focusin', stop);
      rotator.closest('section')?.addEventListener('focusout', start);
      document.addEventListener('visibilitychange', start);
      reduceMotion.addEventListener('change', start);
      start();
    });
  }

  function initReveals() {
    const items = document.querySelectorAll('.nc-reveal');
    if (!items.length || reduceMotion.matches || !('IntersectionObserver' in window)) {
      items.forEach((item) => item.classList.add('is-visible'));
      return;
    }

    document.documentElement.classList.add('nc-reveal-ready');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -32px' });
    items.forEach((item) => observer.observe(item));
  }

  function init() {
    initRotators();
    initReveals();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
