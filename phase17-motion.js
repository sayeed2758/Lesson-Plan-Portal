/* ======================================================================
   EZEE VISION CHAMPUA — PHASE 17
   Lightweight motion lifecycle manager.
   - Pauses hero-only motion when the hero leaves the viewport.
   - Pauses decorative animation when the browser tab is hidden.
   - Leaves all page content visible if observers are unavailable.
   ====================================================================== */
(() => {
  'use strict';

  const root = document.documentElement;
  const body = document.body;
  const hero = document.querySelector('.hero-section');

  const syncPageVisibility = () => {
    body.classList.toggle('ev-page-hidden', document.visibilityState !== 'visible');
  };

  syncPageVisibility();
  document.addEventListener('visibilitychange', syncPageVisibility, { passive: true });
  window.addEventListener('pageshow', syncPageVisibility, { passive: true });

  if (!hero || !('IntersectionObserver' in window)) {
    // No observer: keep the original CSS animations running normally.
    hero?.classList.add('ev-motion-in-view');
    return;
  }

  root.classList.add('ev-motion-observer');
  const heroObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.target !== hero) continue;
      hero.classList.toggle('ev-motion-in-view', entry.isIntersecting);
    }
  }, {
    threshold: 0.01,
    rootMargin: '40px 0px 40px 0px'
  });

  heroObserver.observe(hero);
})();
