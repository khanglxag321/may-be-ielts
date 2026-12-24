/* Far lanterns rise over Hồ Gươm and light up the water. In the Hall of Fame there are 150, one for each 6.5 to 7.5. */
const nightSky = (hof, { count = 150, keep = '.section-heading', wide = .72 } = {}) => {
  const lake = document.createElement('div'); lake.className = 'hn-lake'; lake.setAttribute('aria-hidden', 'true'); lake.innerHTML = '<i></i><canvas></canvas>'; hof.prepend(lake);
  const shore = lake.firstElementChild, cv = lake.lastElementChild, g = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const all = Array.from({ length: count }, () => { const z = rnd() ** 2.6; return { x: rnd() * 1.1 - .05, y: rnd(), z, k: rnd() * 6.28, d: (rnd() - .5) * .006, p: Math.floor(rnd() * 3) }; }).sort((a, b) => a.z - b.z);
  /* sprites: a lantern with its glow, and the streak it leaves on the water */
  const lamp = document.createElement('canvas'), dot = document.createElement('canvas'), streak = document.createElement('canvas');
  const halo = (c, w, h, rx, ry, a) => { c.width = w; c.height = h; const t = c.getContext('2d'), r = t.createRadialGradient(0, 0, 0, 0, 0, 1); a.forEach(([p, v]) => r.addColorStop(p, v)); t.translate(w / 2, h / 2); t.scale(rx, ry); t.fillStyle = r; t.fillRect(-9, -9, 18, 18); t.setTransform(1, 0, 0, 1, 0, 0); return t; };
  halo(streak, 40, 160, 20, 80, [[0, 'rgba(255,170,84,.55)'], [.5, 'rgba(255,140,60,.18)'], [1, 'rgba(255,130,50,0)']]);
  halo(dot, 48, 48, 24, 24, [[0, 'rgba(255,214,140,1)'], [.16, 'rgba(255,164,72,.95)'], [.3, 'rgba(255,140,56,.34)'], [1, 'rgba(255,120,40,0)']]);
  let ready = false; const pic = new Image(); pic.onload = () => { const t = halo(lamp, 160, 180, 80, 90, [[0, 'rgba(255,160,70,.5)'], [.55, 'rgba(255,130,50,.13)'], [1, 'rgba(255,120,40,0)']]); t.drawImage(pic, 49, 50, 62, 80); ready = true; if (still) draw(0); };
  let w = 0, h = 0, sea = 0, on = false, last = 0, from = 0;
  const size = () => { const q = Math.min(devicePixelRatio || 1, 1.5); w = lake.clientWidth; h = lake.clientHeight; cv.width = w * q; cv.height = h * q; g.setTransform(q, 0, 0, q, 0, 0); sea = shore.offsetTop + shore.offsetHeight * .43; from = hof.querySelector(keep).getBoundingClientRect().bottom - lake.getBoundingClientRect().top + 24; if (still) draw(0); };
  const draw = now => {
    g.clearRect(0, 0, w, h); const s = now / 1000, big = w < 700 ? .74 : 1;
    for (const l of all) {
      const rise = still ? l.y : (l.y + s * (.0035 + l.z * .010)) % 1, y = sea * (1 - rise) - 8, x = (l.x + Math.sin(s * .22 + l.k) * .006) * w, px = (5 + l.z * 26) * big;
      const mid = Math.min(1, Math.max(0, (w < 700 ? 9 : wide - x / w) * 8)), fade = Math.min(1, rise * 14) * Math.min(1, Math.max(0, (y - 20) / 120)) * (1 - mid * .94 * Math.min(1, Math.max(0, (from - y) / 50))), a = fade * (.62 + l.z * .38) * (.9 + Math.sin(s * 3 + l.k * 5) * .1);
      if (a < .02) continue; g.globalAlpha = a;
      if (px > 11 && ready) { const W = px * 160 / 62; g.drawImage(lamp, x - W / 2, y - W * .56, W, W * 1.125); } else { const W = px * 3.1; g.drawImage(dot, x - W / 2, y - W / 2, W, W * 1.08); }
      const deep = sea + (sea - y) * .42 + 4; if (deep < h) { const f = 1 + Math.sin(s * 1.7 + l.k * 3) * .22; g.globalAlpha = a * .95 * Math.max(.34, 1 - rise * .7); g.drawImage(streak, x - px * .55 * f, deep - px * 1.2, px * 1.1 * f, px * 3.4 + 14); }
    }
    g.globalAlpha = 1;
  };
  const tick = now => { if (!on) return; if (now - last > 30) { last = now; draw(now); } requestAnimationFrame(tick); };
  new IntersectionObserver(e => { const was = on; on = e[0].isIntersecting && !document.hidden && !still; if (e[0].isIntersecting && !pic.src) { pic.src = 'assets/page27/den-troi-1.webp'; lake.classList.add('go'); } if (on && !was) requestAnimationFrame(tick); }, { rootMargin: '200px' }).observe(lake);
  document.addEventListener('visibilitychange', () => { const r = lake.getBoundingClientRect(), was = on; on = !document.hidden && !still && r.bottom > 0 && r.top < innerHeight; if (on && !was) requestAnimationFrame(tick); });
  new ResizeObserver(size).observe(lake); size();
};
document.querySelectorAll('#halloffame.p27-on').forEach(e => nightSky(e));
