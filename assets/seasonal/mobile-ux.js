(() => {
  'use strict';
  const touchLayout = matchMedia('(max-width: 820px), (max-width: 1024px) and (pointer: coarse)');
  const root = document.documentElement;
  const guide = document.getElementById('beeGuide');
  const form = document.getElementById('registrationForm');
  const audio = document.getElementById('beeGuideAudio');
  const overlays = [...document.querySelectorAll('dialog,#mediaModal,#recordingModal,#tuitionModal')];
  let overlayOpen = false;
  let scheduled = false;

  function sync() {
    scheduled = false;
    const focused = touchLayout.matches && !!form?.contains(document.activeElement);
    root.classList.toggle('mobile-form-focused', focused);
    const nextOverlayOpen = touchLayout.matches && overlays.some(element => {
      if (element.tagName === 'DIALOG') return element.open;
      return getComputedStyle(element).display !== 'none';
    });
    root.classList.toggle('mobile-overlay-open', nextOverlayOpen);
    if ((focused || (nextOverlayOpen && !overlayOpen)) && audio && !audio.paused) audio.pause();
    overlayOpen = nextOverlayOpen;
  }

  function scheduleSync() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(sync);
  }

  form?.addEventListener('focusin', sync);
  form?.addEventListener('focusout', () => queueMicrotask(sync));
  touchLayout.addEventListener('change', sync);
  const overlayObserver = new MutationObserver(scheduleSync);
  for (const overlay of overlays) {
    overlayObserver.observe(overlay, { attributes: true, attributeFilter: ['open', 'style', 'class'] });
    overlay.addEventListener('close', scheduleSync);
  }
  // Existing image-only controls now have an equivalent keyboard action.
  for (const image of document.querySelectorAll('img.zoomable-image[onclick]')) {
    image.tabIndex = 0;
    image.setAttribute('role', 'button');
    image.setAttribute('aria-haspopup', 'dialog');
    image.setAttribute('aria-label', `Xem lớn ${image.alt || 'ảnh'}`);
    image.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      image.click();
    });
  }
  // The desktop motion code owns animation; CSS docks the touch layout without
  // replacing voice, tour, or modal handlers.
  guide?.classList.add('has-touch-layout');
  sync();
})();
