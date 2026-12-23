/* New Year's Eve hero: fireworks, countdown, light parallax and the Bee Pu anchor. */
(() => {
  'use strict';
  const hero = document.querySelector('#hero.christmas-eve-hero');
  const scene = document.querySelector('#beeWorld.eve-layered-scene');
  const family = scene?.querySelector('.eve-family-image');
  const canvas = scene?.querySelector('.ny-sky');
  const button = document.getElementById('nyFireworkButton');
  const eyebrow = document.getElementById('nyCountdown');
  if (!hero || !scene || !family || !canvas) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = matchMedia('(hover: hover) and (pointer: fine)');
  const wide = matchMedia('(min-width: 900px)');
  const connection = navigator.connection;
  const calm = () => reduced.matches || !!connection?.saveData;
  let visible = true;

  /* Fireworks */
  const pen = canvas.getContext('2d');
  const COLORS = ['#ffd84d', '#ff8a7a', '#8fb4ff', '#7fe0c2', '#ffb3cf', '#fff1c4'];
  let width = 0, height = 0, frame = 0, last = 0, nextAuto = 0, opening = 7;
  let rockets = [], sparks = [], timers = [];
  const random = (low, high) => low + Math.random() * (high - low);

  function resize() {
    const box = canvas.getBoundingClientRect();
    const ratio = Math.min(devicePixelRatio || 1, wide.matches ? 1.5 : 2);
    width = box.width;
    height = box.height;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (calm()) drawStill();
  }
  // Bursts open between the top of the hero and the hats; the Bees' layer covers the rest.
  function skyPoint() {
    const portrait = height > width;
    if (portrait) return { x: width * random(.08, .92), y: height * random(.44, .55) };
    const top = Math.max(0, hero.getBoundingClientRect().top - canvas.getBoundingClientRect().top) / height;
    const high = Math.min(.36, Math.max(.2, top + .1));
    return Math.random() < .25
      ? { x: width * random(.06, .36), y: height * random(high, high + .06) }
      : { x: width * random(.4, .96), y: height * random(high, .4) };
  }
  function burst(x, y, size = 1) {
    if (sparks.length > 760) return;
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    const second = COLORS[Math.floor(Math.random() * COLORS.length)];
    const count = Math.round((wide.matches ? 84 : 52) * size);
    const speed = Math.min(width, height) * (wide.matches ? .3 : .26) * size;
    const ring = Math.random() < .3;
    for (let index = 0; index < count; index++) {
      const angle = index / count * Math.PI * 2 + random(-.05, .05);
      const pace = speed * (ring ? random(.92, 1) : Math.sqrt(random(.08, 1)));
      sparks.push({ x, y, px: x, py: y, vx: Math.cos(angle) * pace, vy: Math.sin(angle) * pace, age: 0, life: random(1.1, 1.9), color: index % 3 ? color : second });
    }
    sparks.push({ x, y, flash: speed * .55, age: 0, life: .32, color });
  }
  function launch(x, y, size) {
    rockets.push({ x: x + random(-24, 24), y: height * .6, fromY: height * .6, tx: x, ty: y, age: 0, life: random(.65, .9), size });
    run();
  }
  function step(dt) {
    rockets = rockets.filter(rocket => {
      rocket.age += dt;
      const t = Math.min(1, rocket.age / rocket.life);
      const eased = 1 - (1 - t) ** 2;
      rocket.py = rocket.y;
      rocket.y = rocket.fromY + (rocket.ty - rocket.fromY) * eased;
      if (t < 1) return true;
      burst(rocket.tx, rocket.ty, rocket.size);
      return false;
    });
    const drag = Math.exp(-2.1 * dt);
    sparks = sparks.filter(spark => {
      spark.age += dt;
      if (!spark.flash) {
        spark.px = spark.x; spark.py = spark.y;
        spark.vx *= drag; spark.vy = spark.vy * drag + 46 * dt;
        spark.x += spark.vx * dt; spark.y += spark.vy * dt;
      }
      return spark.age < spark.life;
    });
  }
  function draw() {
    pen.clearRect(0, 0, width, height);
    pen.globalCompositeOperation = 'lighter';
    pen.lineCap = 'round';
    for (const rocket of rockets) {
      pen.globalAlpha = .8;
      pen.strokeStyle = '#ffe9b8';
      pen.lineWidth = 2;
      pen.beginPath();
      pen.moveTo(rocket.tx, rocket.y + 16);
      pen.lineTo(rocket.tx, rocket.y);
      pen.stroke();
    }
    for (const spark of sparks) {
      const left = 1 - spark.age / spark.life;
      if (spark.flash) {
        const glow = pen.createRadialGradient(spark.x, spark.y, 0, spark.x, spark.y, spark.flash);
        glow.addColorStop(0, spark.color);
        glow.addColorStop(1, 'transparent');
        pen.globalAlpha = left * .42;
        pen.fillStyle = glow;
        pen.fillRect(spark.x - spark.flash, spark.y - spark.flash, spark.flash * 2, spark.flash * 2);
        continue;
      }
      pen.globalAlpha = Math.min(1, left * 1.5);
      pen.strokeStyle = spark.color;
      pen.lineWidth = 1.2 + left * 2;
      pen.beginPath();
      pen.moveTo(spark.x - spark.vx * .1, spark.y - spark.vy * .1);
      pen.lineTo(spark.x, spark.y);
      pen.stroke();
    }
    pen.globalAlpha = 1;
    pen.globalCompositeOperation = 'source-over';
  }
  // Reduced motion / data saver: three finished bursts, no animation.
  function drawStill() {
    rockets = []; sparks = [];
    const points = height > width ? [[.16, .5], [.5, .46], [.84, .51]] : [[.3, .34], [.52, .33], [.9, .32]];
    points.forEach(([x, y]) => burst(width * x, height * y, .9));
    sparks = sparks.filter(spark => !spark.flash);
    for (let index = 0; index < 22; index++) step(1 / 40);
    draw();
    rockets = []; sparks = [];
  }
  function tick(now) {
    frame = 0;
    if (calm() || document.hidden || !visible) return;
    const dt = Math.min(.04, (now - (last || now)) / 1000);
    last = now;
    if (now >= nextAuto) {
      const point = skyPoint();
      launch(point.x, point.y, random(.75, 1.1));
      nextAuto = now + (opening-- > 0 ? random(450, 900) : random(3200, 5200));
    }
    step(dt);
    draw();
    run();
  }
  function run() { if (!frame && !calm() && !document.hidden && visible) frame = requestAnimationFrame(tick); }
  function pause() {
    cancelAnimationFrame(frame);
    frame = 0; last = 0;
    timers.forEach(clearTimeout);
    timers = [];
    rockets = []; sparks = [];
    if (calm()) drawStill(); else pen.clearRect(0, 0, width, height);
  }
  function volley(count = 6) {
    window.nyHang?.shake(count > 6 ? 1.6 : .9);
    if (calm()) { drawStill(); return; }
    for (let index = 0; index < count; index++) {
      timers.push(setTimeout(() => { const point = skyPoint(); launch(point.x, point.y, random(.9, 1.25)); }, index * 170));
    }
  }
  button?.addEventListener('click', () => volley());
  hero.addEventListener('click', event => {
    if (calm() || event.target.closest('a,button,p,h1')) return;
    const box = canvas.getBoundingClientRect();
    const y = event.clientY - box.top;
    if (y < height * .62) launch(event.clientX - box.left, y, 1);
  });

  /* Countdown to 00:00 on 1 January 2027, Vietnam time */
  const midnight = Date.parse('2027-01-01T00:00:00+07:00');
  let clock = 0, celebrated = Date.now() >= midnight;
  function countdown() {
    clearTimeout(clock);
    if (!eyebrow) return;
    const seconds = Math.ceil((midnight - Date.now()) / 1000);
    if (seconds <= 0) {
      eyebrow.textContent = 'Chúc mừng năm mới 2027.';
      if (!celebrated) { celebrated = true; volley(14); }
      return;
    }
    const days = Math.floor(seconds / 86400), hours = Math.floor(seconds % 86400 / 3600), minutes = Math.floor(seconds % 3600 / 60);
    const left = days ? `${days} ngày${hours ? ` ${hours} giờ` : ''}` : hours ? `${hours} giờ${minutes ? ` ${minutes} phút` : ''}` : minutes ? `${minutes} phút ${seconds % 60} giây` : `${seconds} giây`;
    eyebrow.textContent = `Còn ${left} nữa là sang 2027.`;
    clock = setTimeout(countdown, seconds <= 3600 ? 1000 : 30000);
  }

  /* Pointer parallax */
  const planes = [...scene.querySelectorAll('[data-eve-depth]')];
  let bounds = null, pointerFrame = 0, pointerX = 0, pointerY = 0;
  const rest = () => {
    cancelAnimationFrame(pointerFrame);
    pointerFrame = 0;
    planes.forEach(node => { node.style.transform = ''; });
  };
  hero.addEventListener('pointerenter', () => { bounds = hero.getBoundingClientRect(); }, { passive: true });
  hero.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || !wide.matches || !pointer.matches || calm()) return;
    bounds ||= hero.getBoundingClientRect();
    pointerX = ((event.clientX - bounds.left) / bounds.width - .5) * 2;
    pointerY = ((event.clientY - bounds.top) / bounds.height - .5) * 2;
    pointerFrame ||= requestAnimationFrame(() => {
      pointerFrame = 0;
      planes.forEach(node => {
        const depth = Number(node.dataset.eveDepth) || 0;
        node.style.transform = `translate3d(${(pointerX * depth).toFixed(2)}px, ${(pointerY * depth * .65).toFixed(2)}px, 0)`;
      });
    });
  }, { passive: true });
  hero.addEventListener('pointerleave', rest, { passive: true });

  /* The header is transparent only while it sits on the night sky. */
  const header = document.querySelector('header');
  let headerObserver, headerHeight = 0;
  function watchHeader() {
    const next = Math.ceil(header.getBoundingClientRect().height) || 76;
    if (next === headerHeight) return;
    headerHeight = next;
    headerObserver?.disconnect();
    headerObserver = new IntersectionObserver(entries => {
      document.body.classList.toggle('eve-header-over-scene', entries[0].isIntersecting);
    }, { rootMargin: `-${headerHeight}px 0px 0px 0px` });
    headerObserver.observe(hero);
  }
  if (header) { watchHeader(); new ResizeObserver(watchHeader).observe(header); }

  new ResizeObserver(() => { bounds = null; resize(); }).observe(scene);
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    if (visible) run(); else { pause(); rest(); }
  }).observe(hero);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); else { countdown(); run(); } });
  reduced.addEventListener('change', () => { pause(); rest(); run(); });

  /* Bee Pu's guide starts from, and returns to, her place in the family. */
  window.beeWorld = {
    guideAnchor() {
      const box = family.getBoundingClientRect();
      const [x, y] = box.height > box.width ? [.28, .765] : [.522, .69];
      return { x: box.left + box.width * x, y: box.top + box.height * y, size: Math.min(150, Math.max(64, box.height * .28)) };
    },
    depart() { scene.dataset.guideDeparted = 'true'; },
    return() { scene.dataset.guideDeparted = 'false'; },
    greet() { volley(4); },
    diagnostics() { return { mode: 'new-year-terrace', members: 7, sparks: sparks.length, calm: calm() }; }
  };
  window.beeWorldReady = true;
  resize();
  countdown();
  run();
  window.dispatchEvent(new Event('bee-world-ready'));
})();
