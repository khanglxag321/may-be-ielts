/* Placement only: the original voice and tour nodes own their state. */
(() => {
  'use strict';
  window.maybeTouchGuideControls?.destroy();

  function mount() {
    const touchLayout = matchMedia('(max-width: 820px), (max-width: 1024px) and (pointer: coarse)');
    const root = document.documentElement;
    const nav = document.querySelector('.nav-container');
    const menu = document.getElementById('mobileMenu');
    const hamburger = document.getElementById('mobileMenuToggle');
    const guide = document.getElementById('beeGuide');
    const voice = document.getElementById('beeGuideVoiceToggle');
    const tourStop = document.getElementById('beeTourStop');
    if (!nav || !menu || !hamburger || !guide || !voice) return;

    const saved = new Map();
    const zones = new Map();
    let quiet = false;
    let destroyed = false;
    let observer;

    function remember(node, name) {
      if (!node || saved.has(node)) return;
      const marker = document.createComment(`touch-controls: ${name}`);
      node.before(marker);
      saved.set(node, marker);
    }

    remember(voice, 'voice original position');
    remember(tourStop, 'tour-stop original position');

    function restore(node) {
      const marker = saved.get(node);
      if (marker?.parentNode && marker.nextSibling !== node) marker.after(node);
    }

    function closeGuidePanel() {
      if (!guide.classList.contains('is-open')) return;
      const hadFocus = guide.contains(document.activeElement);
      if (typeof window.toggleBeeGuide === 'function') window.toggleBeeGuide(false);
      else {
        guide.classList.remove('is-open');
        document.getElementById('beeGuidePanel')?.setAttribute('aria-hidden', 'true');
        document.getElementById('beeGuideToggle')?.setAttribute('aria-expanded', 'false');
      }
      if (hadFocus) voice.focus({ preventScroll: true });
    }

    function syncQuietZone() {
      const next = touchLayout.matches && [...zones.values()].some(Boolean);
      if (next && !quiet) closeGuidePanel();
      quiet = next;
      root.classList.toggle('touch-guide-quiet-zone', quiet);
    }

    function placeControls() {
      if (destroyed) return;
      if (touchLayout.matches) {
        if (voice.parentNode !== nav || voice.nextSibling !== hamburger) nav.insertBefore(voice, hamburger);
        // Keep the real stop handler available even while the Pu dock is hidden.
        if (tourStop && tourStop.parentNode !== menu) menu.prepend(tourStop);
      } else {
        restore(voice);
        restore(tourStop);
      }
      syncQuietZone();
    }

    function onLayoutChange() {
      placeControls();
    }

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) zones.set(entry.target, entry.isIntersecting);
        syncQuietZone();
      }, { threshold: 0 });
      document.querySelectorAll('#register, #footer').forEach(zone => {
        zones.set(zone, false);
        observer.observe(zone);
      });
    }

    touchLayout.addEventListener('change', onLayoutChange);
    placeControls();

    window.maybeTouchGuideControls = {
      refresh: placeControls,
      destroy() {
        destroyed = true;
        touchLayout.removeEventListener('change', onLayoutChange);
        observer?.disconnect();
        root.classList.remove('touch-guide-quiet-zone');
        restore(voice);
        restore(tourStop);
        saved.forEach(marker => marker.remove());
        saved.clear();
      }
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
})();
