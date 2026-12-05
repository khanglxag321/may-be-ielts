/* Tiny, reversible seasonal alterations to native UI. No navigation/data mutation. */
(() => {
  'use strict';
  if (window.maybeSeasonalComponents) window.maybeSeasonalComponents.destroy();
  const NS = 'http://www.w3.org/2000/svg';
  const PREFIX = 'maybe-xmas-ui-';
  const inserted = new Set();
  const addedClasses = new Map();
  const replacements = new Map();
  const savedLabels = new Map();
  const playing = new Set();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let sprite = null;
  let mounted = false;
  let lastSparkle = 0;
  let observer = null;

  function svgNode(name, attrs = {}) {
    const node = document.createElementNS(NS, name);
    Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
    return node;
  }
  function buildSprite() {
    if (sprite && sprite.isConnected) return;
    sprite = svgNode('svg', { class: 'season-svg-library', 'aria-hidden': 'true', focusable: 'false' });
    // Constant, local SVG only. No external data or user input reaches this markup.
    sprite.innerHTML = `<defs>
      <pattern id="${PREFIX}candy" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="8" height="8" fill="#fff5e8"/><rect width="2.6" height="8" fill="#d6414f"/></pattern>
      <symbol id="${PREFIX}facebook" viewBox="0 0 24 32"><path d="M19 2h-4.5C9.6 2 7 4.8 7 9.4V12H3v5h4v14h6V17h5l1-5h-6V9.5C13 7.7 13.8 7 15.6 7H19Z" fill="url(#${PREFIX}candy)" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></symbol>
      <symbol id="${PREFIX}star" viewBox="0 0 24 24"><path d="m12 1 2.8 7.7L23 12l-8.2 3.3L12 23l-2.8-7.7L1 12l8.2-3.3Z" fill="currentColor"/></symbol>
      <symbol id="${PREFIX}play" viewBox="0 0 24 30"><path d="M10 6V4a2 2 0 0 1 4 0v2" fill="none" stroke="#ffd84d" stroke-width="1.4"/><path d="M8.5 6h7v3h-7Z" fill="#ffd84d"/><circle cx="12" cy="18" r="9" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="m10 14 6 4-6 4Z" fill="currentColor"/></symbol>
      <symbol id="${PREFIX}gift" viewBox="0 0 24 26"><path d="M4 12h16v11H4Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M2.5 8.5h19v4h-19Z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 8.5V23" stroke="#d6414f" stroke-width="3"/><path d="M12 8.5C5 9 3 3 7 3c3 0 5 5.5 5 5.5Zm0 0C19 9 21 3 17 3c-3 0-5 5.5-5 5.5Z" fill="none" stroke="#d6414f" stroke-width="1.6" stroke-linecap="round"/></symbol>
      <symbol id="${PREFIX}mail" viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="15" rx="3" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="m3 7 9 7 9-7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="m17 2 .7 2.3L20 5l-2.3.7L17 8l-.7-2.3L14 5l2.3-.7Z" fill="#ffd84d"/></symbol>
      <symbol id="${PREFIX}chat" viewBox="0 0 24 24"><path d="M5 4h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H9l-5 3v-3a3 3 0 0 1-2-3V7a3 3 0 0 1 3-3Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M6 10h6M6 14h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="m17 5 .7 2.3L20 8l-2.3.7L17 11l-.7-2.3L14 8l2.3-.7Z" fill="#ffd84d"/></symbol>
    </defs>`;
    document.body.prepend(sprite);
  }
  function icon(kind, extra = '') {
    const node = svgNode('svg', { class: `season-ui-icon ${extra}`.trim(), 'aria-hidden': 'true', focusable: 'false' });
    node.append(svgNode('use', { href: `#${PREFIX}${kind}` }));
    inserted.add(node);
    return node;
  }
  function addClass(node, name) {
    if (!node || node.classList.contains(name)) return;
    node.classList.add(name);
    if (!addedClasses.has(node)) addedClasses.set(node, new Set());
    addedClasses.get(node).add(name);
  }
  function replaceGlyph(glyph, replacement) {
    if (!glyph || replacements.has(glyph)) return false;
    glyph.replaceWith(replacement);
    replacements.set(glyph, replacement);
    return true;
  }
  function decorateFacebook(anchor) {
    addClass(anchor, 'season-facebook-link');
    if (!anchor.querySelector('.season-facebook-icon')) {
      const glyph = anchor.querySelector('.fa-facebook-f,.fa-facebook,[data-season-glyph]');
      const node = icon('facebook', 'season-facebook-icon');
      if (!replaceGlyph(glyph, node)) anchor.prepend(node);
    }
    if (!anchor.hasAttribute('aria-label') && !anchor.textContent.trim()) {
      savedLabels.set(anchor, null);
      const teacher = anchor.closest('.lecturer-row')?.querySelector('.lecturer-name')?.textContent.trim();
      anchor.setAttribute('aria-label', teacher ? `Facebook của ${teacher}` : 'Facebook may(be)ielts.');
    }
  }
  function refresh() {
    if (document.body.dataset.season !== 'christmas') { cleanup(); return; }
    buildSprite();
    document.querySelectorAll('.social-links a[href*="facebook.com"], [data-season-icon="facebook"]').forEach(decorateFacebook);
    document.querySelectorAll('[data-season-icon="mail"], [data-season-icon="star"], [data-season-icon="chat"], [data-season-icon="gift"]').forEach(node => {
      if (node.querySelector('.season-ui-icon')) return;
      const fallback = [...node.childNodes].find(child => child.nodeType === Node.TEXT_NODE && /^[\s✦✧★☆]+$/.test(child.textContent) && child.textContent.trim());
      const glyph = node.querySelector('[data-season-glyph]') || fallback;
      const next = icon(node.dataset.seasonIcon);
      if (!replaceGlyph(glyph, next)) node.prepend(next);
    });
    document.querySelectorAll('.social-links a[href*="zalo.me"]').forEach(node => {
      addClass(node, 'season-contact-link');
      if (!node.querySelector('.season-contact-star')) node.append(icon('star', 'season-contact-star'));
    });
    document.querySelectorAll('.feature-chip').forEach(node => addClass(node, 'season-gift-tag'));
    document.querySelectorAll('.hero-buttons .play-circle').forEach(node => addClass(node, 'season-play-ornament'));
    document.querySelectorAll('.benefit-skill-tabs button, .study-hub-tabs button, #teacher-tab-writing, #teacher-tab-speaking, [data-schedule-skill], .schedule-filter-button').forEach(node => addClass(node, 'season-ribbon-tab'));
    document.querySelectorAll('.teacher-recording-card > button').forEach(node => {
      addClass(node, 'season-trial-button');
      if (!node.querySelector('.season-ui-icon')) node.prepend(icon('play'));
    });
    document.querySelectorAll('.package-gift').forEach(node => {
      if (!node.querySelector('.season-ui-icon')) node.prepend(icon('gift'));
    });
    document.querySelectorAll('.enrollment-steps').forEach(node => addClass(node, 'season-step-baubles'));
    document.querySelectorAll('.faq-icon').forEach(node => {
      addClass(node, 'season-faq-icon');
      if (!node.querySelector('.season-faq-star')) node.append(icon('star', 'season-faq-star'));
    });
    document.querySelectorAll('#halloffame .hof-album-cover').forEach(node => {
      addClass(node, 'season-album-has-bookmark');
      if (node.querySelector('.season-album-bookmark')) return;
      const bookmark = document.createElement('span');
      bookmark.className = 'season-album-bookmark';
      bookmark.setAttribute('aria-hidden', 'true');
      inserted.add(bookmark);
      node.append(bookmark);
    });
    if (!mounted) {
      document.addEventListener('click', respondToAction, { passive: true });
      document.addEventListener('visibilitychange', stopOnHidden);
      mounted = true;
    }
  }
  function respondToAction(event) {
    if (!event.isTrusted || reduced.matches || document.body.dataset.season !== 'christmas') return;
    const target = event.target instanceof Element ? event.target.closest('.btn-primary, .nav-cta, .privilege-link, .season-ribbon-tab, .season-trial-button, .season-facebook-link, .enrollment-contact') : null;
    if (!target || target.disabled || target.getAttribute('aria-disabled') === 'true') return;
    const now = performance.now();
    if (now - lastSparkle < 400) return;
    lastSparkle = now;
    // Read geometry once per user action; no scroll listeners or render loop.
    const box = target.getBoundingClientRect();
    const x = Math.min(innerWidth - 18, Math.max(18, box.right - 16));
    const y = Math.max(18, box.top + 9);
    [[-17, -27, -20], [4, -36, 18], [23, -19, 50]].forEach(([dx, dy, turn], index) => {
      const star = icon('star', 'season-action-sparkle');
      star.style.left = `${x}px`;
      star.style.top = `${y}px`;
      document.body.append(star);
      const animation = star.animate([
        { transform: 'translate(0, 0) scale(.25) rotate(0deg)', opacity: 0 },
        { opacity: .95, offset: .25 },
        { transform: `translate(${dx}px, ${dy}px) scale(${index === 1 ? .8 : .6}) rotate(${turn}deg)`, opacity: 0 }
      ], { duration: 560 + index * 60, easing: 'cubic-bezier(.22,.7,.3,1)', fill: 'none' });
      playing.add(animation);
      const done = () => { playing.delete(animation); inserted.delete(star); star.remove(); };
      animation.finished.then(done, done);
    });
  }
  function stopOnHidden() {
    if (document.hidden) playing.forEach(animation => animation.cancel());
  }
  function cleanup() {
    document.removeEventListener('click', respondToAction);
    document.removeEventListener('visibilitychange', stopOnHidden);
    playing.forEach(animation => animation.cancel());
    playing.clear();
    replacements.forEach((replacement, original) => { if (replacement.isConnected) replacement.replaceWith(original); });
    replacements.clear();
    inserted.forEach(node => node.remove());
    inserted.clear();
    addedClasses.forEach((classes, node) => classes.forEach(name => node.classList.remove(name)));
    addedClasses.clear();
    savedLabels.forEach((value, node) => { if (value === null) node.removeAttribute('aria-label'); else node.setAttribute('aria-label', value); });
    savedLabels.clear();
    sprite?.remove();
    sprite = null;
    mounted = false;
  }
  function destroy() {
    cleanup();
    observer?.disconnect();
    observer = null;
    document.removeEventListener('DOMContentLoaded', refresh);
  }
  window.maybeSeasonalComponents = { refresh, cleanup, destroy };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', refresh);
  else refresh();
  observer = new MutationObserver(records => { if (records.some(record => record.attributeName === 'data-season')) refresh(); });
  observer.observe(document.body, { attributes: true, attributeFilter: ['data-season'] });
})();
