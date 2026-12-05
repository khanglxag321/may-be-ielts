/* Layered painted scenery with real light state and bounded user-led motion. */
(() => {
  'use strict';
  window.maybeEveLayers?.destroy();
  const hero = document.querySelector('#hero.christmas-eve-hero');
  const scene = document.querySelector('#beeWorld.eve-layered-scene');
  const lightButton = document.getElementById('eveLightButton');
  const treeButton = document.getElementById('eveTreeTouch');
  const treeArt = scene?.querySelector('.eve-tree-art');
  const lightLayer = scene?.querySelector('.eve-tree-lights');
  const family = scene?.querySelector('.eve-family-image');
  if (!hero || !scene || !lightButton || !treeButton || !treeArt || !lightLayer || !family) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = matchMedia('(hover: hover) and (pointer: fine)');
  const wideLayout = matchMedia('(min-width: 900px)');
  const connection = navigator.connection;
  const planes = [...scene.querySelectorAll('[data-eve-depth]')];
  const bulbAnimations = new Set();
  const cleanupListeners = [];
  let lightsOn = true;
  let visible = true;
  let bounds = null;
  let pointerFrame = 0;
  let pointerX = 0;
  let pointerY = 0;
  let parallaxUpdates = 0;
  let wag = null;
  let headerObserver;
  let headerResize;
  let sceneObserver;
  let geometryResize;

  // Normalized coordinates are deliberately local to the transparent tree PNG.
  // They can be fitted to a revised painted tree without changing the scene.
  const BULBS = [[46.3,25.5],[66,35.7],[44.9,45.1],[65.8,54.8],[41.8,60.9],[23.6,66.4],[37.2,76.5],[58,74.5],[80,77.5]];
  const STAR = [50.8,7.6];
  const bulbs = BULBS.map(([x,y]) => {
    const node = document.createElement('i');
    node.className = 'eve-tree-bulb';
    node.style.left = `${x}%`;
    node.style.top = `${y}%`;
    lightLayer.append(node);
    return node;
  });
  for (const name of ['eve-tree-star-halo', 'eve-tree-star-light']) {
    const node = document.createElement('i');
    node.className = name;
    node.style.left = `${STAR[0]}%`;
    node.style.top = `${STAR[1]}%`;
    lightLayer.append(node);
  }
  const lightGlyph = document.createElement('span');
  lightGlyph.setAttribute('aria-hidden', 'true');
  lightGlyph.textContent = '✦';
  const lightLabel = document.createElement('span');
  lightLabel.className = 'eve-light-state-label';
  lightButton.replaceChildren(lightGlyph, lightLabel);
  lightButton.hidden = false;
  hero.dataset.eveScene = 'layered';

  function on(target, type, listener, options) {
    target.addEventListener(type, listener, options);
    cleanupListeners.push(() => target.removeEventListener(type, listener, options));
  }
  function restrictedMotion() { return reduced.matches || !!connection?.saveData; }
  function cancelBulbMotion() {
    bulbAnimations.forEach(animation => animation.cancel());
    bulbAnimations.clear();
  }
  function syncLightButton() {
    scene.dataset.lights = lightsOn ? 'on' : 'off';
    hero.dataset.eveLight = lightsOn ? 'on' : 'off';
    lightButton.setAttribute('aria-pressed', String(lightsOn));
    lightButton.setAttribute('aria-label', `${lightsOn ? 'Tắt' : 'Bật'} đèn cây thông`);
    lightButton.title = lightButton.getAttribute('aria-label');
    lightLabel.textContent = `${lightsOn ? 'Tắt' : 'Bật'} đèn`;
  }
  function setLights(enabled, animate = true) {
    cancelBulbMotion();
    lightsOn = !!enabled;
    syncLightButton();
    if (!lightsOn || !animate || restrictedMotion() || document.hidden || typeof treeArt.animate !== 'function') return;
    bulbs.forEach((node, index) => {
      const animation = node.animate([
        { opacity: 0, transform: 'translate(-50%, -50%) scale(.7)' },
        { opacity: 1, transform: 'translate(-50%, -50%) scale(1)' }
      ], { duration: 420, delay: index * 32, easing: 'ease-out', fill: 'backwards' });
      bulbAnimations.add(animation);
      const done = () => bulbAnimations.delete(animation);
      animation.finished.then(done, done);
    });
  }
  function stopWag() {
    wag?.cancel();
    wag = null;
    treeButton.dataset.motion = 'rest';
  }
  function wagTree() {
    if (restrictedMotion() || document.hidden || !visible || typeof treeArt.animate !== 'function') return;
    stopWag();
    treeButton.dataset.motion = 'swaying';
    const animation = treeArt.animate([
      { transform: 'rotate(0deg)' },
      { transform: 'rotate(-2.2deg)', offset: .22 },
      { transform: 'rotate(1.5deg)', offset: .48 },
      { transform: 'rotate(-.7deg)', offset: .72 },
      { transform: 'rotate(0deg)' }
    ], { duration: 840, easing: 'cubic-bezier(.3,.55,.4,1)' });
    wag = animation;
    const done = () => { if (wag === animation) { wag = null; treeButton.dataset.motion = 'rest'; } };
    animation.finished.then(done, done);
  }
  on(lightButton, 'click', () => setLights(!lightsOn));
  on(treeButton, 'click', wagTree);
  on(treeButton, 'pointerenter', event => {
    if (event.pointerType !== 'touch' && pointer.matches) wagTree();
  });

  function canParallax() { return wideLayout.matches && pointer.matches && !restrictedMotion() && !document.hidden && visible; }
  function cacheGeometry() { bounds = hero.getBoundingClientRect(); }
  function resetParallax() {
    if (pointerFrame) cancelAnimationFrame(pointerFrame);
    pointerFrame = 0;
    pointerX = 0;
    pointerY = 0;
    planes.forEach(node => { node.style.transform = 'translate3d(0, 0, 0)'; });
    hero.dataset.eveParallax = 'rest';
  }
  function renderPointer() {
    pointerFrame = 0;
    if (!canParallax()) { resetParallax(); return; }
    planes.forEach(node => {
      const depth = Number(node.dataset.eveDepth) || 0;
      node.style.transform = `translate3d(${(pointerX * depth).toFixed(2)}px, ${(pointerY * depth * .65).toFixed(2)}px, 0)`;
    });
    parallaxUpdates++;
    hero.dataset.eveParallax = 'moving';
  }
  on(hero, 'pointerenter', cacheGeometry, { passive: true });
  on(hero, 'pointermove', event => {
    if (event.pointerType === 'touch' || !canParallax()) return;
    if (!bounds) cacheGeometry();
    pointerX = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - .5) * 2));
    pointerY = Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height - .5) * 2));
    if (!pointerFrame) pointerFrame = requestAnimationFrame(renderPointer);
  }, { passive: true });
  on(hero, 'pointerleave', resetParallax, { passive: true });
  function suspendMotion() { stopWag(); cancelBulbMotion(); resetParallax(); }
  on(reduced, 'change', suspendMotion);
  on(pointer, 'change', suspendMotion);
  on(wideLayout, 'change', suspendMotion);
  if (connection?.addEventListener) on(connection, 'change', suspendMotion);
  on(document, 'visibilitychange', () => { if (document.hidden) suspendMotion(); });
  if ('ResizeObserver' in window) {
    geometryResize = new ResizeObserver(() => { cacheGeometry(); resetParallax(); });
    geometryResize.observe(hero);
  } else on(window, 'resize', () => { cacheGeometry(); resetParallax(); }, { passive: true });
  if ('IntersectionObserver' in window) {
    sceneObserver = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      if (!visible) suspendMotion();
    }, { threshold: 0 });
    sceneObserver.observe(hero);
  }

  const header = document.querySelector('header');
  if (header && 'IntersectionObserver' in window) {
    let headerHeight = 0;
    function syncHeaderBoundary() {
      const nextHeight = Math.ceil(header.getBoundingClientRect().height) || 76;
      if (nextHeight === headerHeight) return;
      headerHeight = nextHeight;
      const heroRect = hero.getBoundingClientRect();
      document.body.classList.toggle('eve-header-over-scene', heroRect.top < headerHeight && heroRect.bottom > headerHeight);
      headerObserver?.disconnect();
      headerObserver = new IntersectionObserver(entries => {
        document.body.classList.toggle('eve-header-over-scene', entries[0].isIntersecting);
      }, { rootMargin: `-${headerHeight}px 0px 0px 0px`, threshold: 0 });
      headerObserver.observe(hero);
    }
    syncHeaderBoundary();
    if ('ResizeObserver' in window) { headerResize = new ResizeObserver(syncHeaderBoundary); headerResize.observe(header); }
    else on(window, 'resize', syncHeaderBoundary, { passive: true });
  }

  const worldApi = {
    guideAnchor() {
      const rect = family.getBoundingClientRect();
      const intrinsicWidth = family.naturalWidth || 3;
      const intrinsicHeight = family.naturalHeight || 2;
      const scale = Math.min(rect.width / intrinsicWidth, rect.height / intrinsicHeight);
      const width = intrinsicWidth * scale;
      const height = intrinsicHeight * scale;
      return { x: rect.left + (rect.width - width) / 2 + width * .23, y: rect.bottom - height + height * .74, size: Math.min(150, Math.max(64, height * .28)) };
    },
    depart() { scene.dataset.guideDeparted = 'true'; },
    return() { scene.dataset.guideDeparted = 'false'; },
    greet() { setLights(true); wagTree(); },
    diagnostics() { return { mode: 'christmas-eve-layers', members: 7, lightsOn, layers: 4 }; }
  };
  window.beeWorld = worldApi;
  window.beeWorldReady = true;
  setLights(true, false);
  cacheGeometry();
  window.dispatchEvent(new Event('bee-world-ready'));
  window.maybeEveLayers = {
    getState: () => ({ lightsOn, layers: 4, bulbs: bulbs.length, visible, reducedMotion: reduced.matches, saveData: !!connection?.saveData, parallaxActive: canParallax(), parallaxUpdates, pointerFramePending: !!pointerFrame, treeMotion: treeButton.dataset.motion || 'rest' }),
    destroy() {
      suspendMotion();
      cleanupListeners.forEach(remove => remove());
      headerObserver?.disconnect();
      headerResize?.disconnect();
      sceneObserver?.disconnect();
      geometryResize?.disconnect();
      lightLayer.replaceChildren();
      if (window.beeWorld === worldApi) { delete window.beeWorld; window.beeWorldReady = false; }
      delete window.maybeEveLayers;
    }
  };
})();
