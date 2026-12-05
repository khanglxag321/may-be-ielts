/* One discreet music control, kept out of the header at every breakpoint. */
(() => {
  'use strict';
  window.maybeMusicControlsLayout?.destroy();
  const menuLayout = matchMedia('(max-width: 1199px)');
  const music = document.querySelector('.season-music-controls');
  const menu = document.getElementById('mobileMenu');
  const footer = document.querySelector('.christmas-footer-bottom') || document.getElementById('footer');
  if (!music || !menu || !footer) return;
  const marker = document.createComment('music control original position');
  music.before(marker);
  const footerHost = document.createElement('div');
  footerHost.id = 'seasonMusicFooter';
  footerHost.className = 'season-music-footer';
  footerHost.setAttribute('role', 'group');
  footerHost.setAttribute('aria-label', 'Nhạc nền');
  const returnLink = footer.querySelector('.christmas-footer-top-link');
  if (returnLink) returnLink.before(footerHost);
  else footer.append(footerHost);
  const textLabel = music.querySelector('button > span:not(.season-music-state)');
  const originalLabel = textLabel?.textContent;
  if (textLabel) textLabel.textContent = 'Nhạc nền';
  function placeControls() {
    const host = menuLayout.matches ? menu : footerHost;
    if (music.parentNode !== host) host.append(music);
    footerHost.hidden = menuLayout.matches;
  }
  menuLayout.addEventListener('change', placeControls);
  placeControls();
  window.maybeMusicControlsLayout = {
    refresh: placeControls,
    destroy() {
      menuLayout.removeEventListener('change', placeControls);
      if (marker.parentNode) marker.after(music);
      marker.remove();
      footerHost.remove();
      if (textLabel) textLabel.textContent = originalLabel;
    }
  };
})();
