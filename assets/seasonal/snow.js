/* Automatic, sparse snow; device motion/data preferences take priority. */
(() => {
  'use strict';
  if (document.getElementById('seasonSnow')) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 600px), (max-width: 820px) and (pointer: coarse)');
  const connection = navigator.connection;
  let count = 0;

  const layer = document.createElement('div');
  layer.id = 'seasonSnow';
  layer.className = 'season-snow';
  layer.setAttribute('aria-hidden', 'true');
  layer.hidden = true;
  document.body.append(layer);

  // Snow has no visible control. Old per-visit toggle values are intentionally ignored.
  document.querySelectorAll('.season-controls').forEach(host => host.remove());

  function restricted() { return reduced.matches || !!connection?.saveData; }
  function populate() {
    const target = compact.matches ? 10 : 26;
    if (count === target) return;
    count = target;
    const fragment = document.createDocumentFragment();
    for (let index = 0; index < count; index++) {
      const depth = index % 3;
      const flake = document.createElement('i');
      flake.className = `season-snow-flake season-snow-depth-${depth}`;
      // A fixed distribution avoids clusters over a particular label or CTA.
      const x = (index * 37.73 + 9.2) % 100;
      const duration = [26, 20, 14][depth] + (index % 5) * .7;
      flake.style.cssText = `left:${x.toFixed(2)}%;--snow-duration:${duration}s;--snow-delay:${(-duration * ((index * .271 + .23) % 1)).toFixed(2)}s;--snow-drift:${index % 2 ? 20 + index % 15 : -20 - index % 15}px`;
      fragment.append(flake);
    }
    layer.replaceChildren(fragment);
  }
  function sync() {
    const enabled = document.body.dataset.season === 'christmas' && !restricted();
    if (enabled) populate();
    layer.hidden = !enabled;
    layer.dataset.paused = String(document.hidden);
  }
  reduced.addEventListener('change', sync);
  compact.addEventListener('change', sync);
  connection?.addEventListener?.('change', sync);
  document.addEventListener('visibilitychange', () => { layer.dataset.paused = String(document.hidden); });
  new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['data-season'] });
  sync();
})();
