/* Keep source controls and their handlers; only normalize their presentation. */
(() => {
  'use strict';
  function initialize() {
    const group = document.querySelector('#hero .eve-tour-controls');
    if (!group || group.dataset.homePolish === 'ready') return;
    group.dataset.homePolish = 'ready';
    group.setAttribute('role','group');
    group.setAttribute('aria-label','Khám phá cùng Bee');
    const paths = {
      heroPuIntro:'<path d="m8 5-4 3H1v8h3l4 3V5Z"/><path d="M12 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
      beeTourStart:'<path d="M4 18 18 4M7 4h11v11"/>',
      eveLightButton:'<path d="M9 18h6m-5 3h4M8.2 14.5a6 6 0 1 1 7.6 0L15 16h-6l-.8-1.5Z"/>'
    };
    function normalize(button) {
      if (!button) return;
      // The existing tour controller rewrites its text when starting/stopping.
      // Wrapping direct text again leaves those live labels and handlers intact.
      for (const node of [...button.childNodes]) {
        if (node.nodeType !== Node.TEXT_NODE || !node.textContent.trim()) continue;
        const label = document.createElement('span');
        label.className = 'home-tool-label';
        label.textContent = node.textContent.trim();
        node.replaceWith(label);
      }
      button.querySelector('.eve-light-state-label')?.classList.add('home-tool-label');
      let icon = [...button.children].find(e=>e.getAttribute('aria-hidden')==='true' || (!e.classList.contains('home-tool-label') && !e.classList.contains('eve-light-state-label')));
      if (!icon) {
        icon = document.createElement('span');
        if (button.id==='beeTourStart') button.append(icon);
        else button.prepend(icon);
      }
      icon.setAttribute('aria-hidden','true');
      icon.classList.add('home-tool-icon');
      if (!icon.querySelector('svg')) icon.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" focusable="false">${paths[button.id]}</svg>`;
    }
    function refresh() { for (const id of Object.keys(paths)) normalize(document.getElementById(id)); }
    refresh();
    // Scoped to three labels; no page-wide mutation or animation observer.
    new MutationObserver(refresh).observe(group,{childList:true,subtree:true});
    const tour = document.getElementById('beeTourStart');
    const guide = document.getElementById('beeGuide');
    function syncTour() {
      if (!tour) return;
      const active = guide?.dataset.tour==='playing';
      tour.setAttribute('aria-pressed',String(active));
      if (active) tour.setAttribute('aria-label','Đang dẫn đường, bấm để dừng');
      else tour.removeAttribute('aria-label');
    }
    syncTour();
    if (guide) new MutationObserver(syncTour).observe(guide,{attributes:true,attributeFilter:['data-tour']});
    window.MaybeHomePolish = Object.freeze({ready:true});
  }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',initialize,{once:true});
  else initialize();
})();
