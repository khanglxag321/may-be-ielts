/* New Year terrace, alive: each Bee moves and blinks in its own time, one waves, the sparklers burn. Only for the Tet season. */
(() => {
  const hero = document.querySelector('#hero.christmas-eve-hero'), room = hero?.querySelector('.eve-room-layer'), line = document.getElementById('nyCountdown');
  if (!room) return;
  const at = new URLSearchParams(location.search).get('ngay'), now = () => at ? Date.parse(at + 'T12:00:00+07:00') : Date.now(); // ?ngay=2027-03-01 shows another day
  const vn = d => Date.parse(d + 'T00:00:00+07:00'), TET = vn('2027-02-06'), END = vn('2027-02-21'); // the last day is the full moon, 20 February
  if (now() >= END) { // back to the family portrait; this runs before the deferred Tet scripts, so none of them start
    document.body.classList.add('tet-over'); document.body.classList.remove('eve-header-over-scene');
    window.maybeChristmasMusic = { getState: () => null };
    document.querySelectorAll('.ny-hangs, .ny-sky, #nyCountdown, .season-music-controls').forEach(n => n.remove());
    const after = Object.assign(new Image(1536, 1024), { className: 'eve-after', alt: hero.querySelector('.eve-family-image').alt });
    after.sizes = '(max-width: 899px) 100vw, 62vw'; after.srcset = 'assets/modern/family/portrait-seven-768.webp 768w, assets/modern/family/portrait-seven.webp 1536w'; after.src = 'assets/modern/family/portrait-seven.webp';
    document.getElementById('beeWorld').replaceChildren(after); hero.removeAttribute('aria-label'); return;
  }
  if (line && now() >= vn('2027-01-03')) { line.removeAttribute('id'); /* the 2027 countdown lets go of it */ const n = Math.ceil((TET - now()) / 864e5); line.textContent = n > 0 ? `Còn ${n} ngày nữa là Tết Đinh Mùi.` : 'Chúc mừng năm mới Đinh Mùi.'; }

  const net = navigator.connection || {};
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || net.saveData || /2g|3g/.test(net.effectiveType || '')) return; // the picture stays
  const tall = matchMedia('(max-width: 899px) and (orientation: portrait)');
  const clip = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'auto', className: 'eve-clip' });
  clip.setAttribute('playsinline', ''); clip.setAttribute('muted', ''); clip.setAttribute('aria-hidden', 'true'); clip.tabIndex = -1; clip.disablePictureInPicture = true;
  let seen = true, shape = '';
  const play = () => { if (seen && !document.hidden) clip.play().catch(() => {}); else clip.pause(); }; // phones in power saving refuse: the picture stays
  const load = () => { const next = tall.matches ? 'tall' : 'wide'; if (next === shape) return; shape = next; hero.classList.remove('eve-alive'); hero.dataset.clip = shape; clip.src = `assets/page27/eve-${shape === 'tall' ? 'tall-3' : innerWidth * (devicePixelRatio || 1) > 1700 ? 'wide-3-2720' : 'wide-3-1920'}.mp4`; play(); };
  clip.addEventListener('playing', () => hero.classList.add('eve-alive'));
  const start = () => { room.append(clip); load(); tall.addEventListener('change', load); document.addEventListener('visibilitychange', play); new IntersectionObserver(e => { seen = e[0].isIntersecting; play(); }).observe(hero); };
  const soon = () => (window.requestIdleCallback || setTimeout)(start, { timeout: 1500 }); // after the page itself
  document.readyState === 'complete' ? soon() : addEventListener('load', soon, { once: true });
})();
