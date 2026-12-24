/* New Year's Eve hero: a fireworks display that runs by itself, the countdown and light parallax. */
(() => {
  'use strict';
  const hero = document.querySelector('#hero.christmas-eve-hero');
  const scene = document.querySelector('#beeWorld.eve-layered-scene');
  const family = scene?.querySelector('.eve-family-image');
  const canvas = scene?.querySelector('.ny-sky');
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
  // [first, second] colours of one shell
  const SHELLS = [['#ffd36b', '#fff0c2'], ['#ff6f61', '#ffd9a0'], ['#7da6ff', '#e6eeff'], ['#63dcb4', '#f0ffd8'], ['#ff8fbc', '#fff0f6'], ['#b48cff', '#ffd36b']];
  const GOLD = ['#ffb84d', '#ffe3a1'];
  let width = 0, height = 0, frame = 0, last = 0, nextAuto = 0, opening = 6, untilFinale = 7;
  let fade = 0, slow = 0, detail = 1;
  let rockets = [], sparks = [], flashes = [], timers = [];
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
  function burst(x, y, size = 1, kind) {
    if (sparks.length > 900 * detail) return;
    kind ||= ['peony', 'peony', 'peony', 'willow', 'willow', 'ring', 'double'][Math.floor(Math.random() * 7)];
    const [main, accent] = kind === 'willow' ? GOLD : SHELLS[Math.floor(Math.random() * SHELLS.length)];
    const reach = Math.min(width, height) * (wide.matches ? .36 : .4) * size;
    const shell = (count, from, to, life, color, weight = 0) => {
      for (let index = 0; index < count; index++) {
        const angle = random(0, Math.PI * 2);
        const pace = reach * random(from, to);
        sparks.push({ x, y, px: x, py: y, vx: Math.cos(angle) * pace, vy: Math.sin(angle) * pace, age: 0, life: life * random(.75, 1.15), color, weight, twinkle: Math.random() < .35 });
      }
    };
    const many = (wide.matches ? 1 : .62) * size * detail;
    if (kind === 'willow') shell(Math.round(130 * many), .25, .95, 2.7, main, 1);
    else if (kind === 'ring') { shell(Math.round(64 * many), .93, 1, 1.6, main); shell(Math.round(26 * many), .1, .35, 1.3, accent); }
    else if (kind === 'double') { shell(Math.round(80 * many), .75, 1, 1.9, main); shell(Math.round(50 * many), .2, .5, 1.5, accent); }
    else { shell(Math.round(120 * many), .35, 1, 1.8, main); shell(Math.round(24 * many), .1, 1, 2, accent); }
    if (!calm()) window.nySound?.play('phao', { strength: size * random(.6, 1), pan: x / width * 1.2 - .6, delay: .12, pitch: random(.92, 1.1) });
    flashes.push({ x, y, radius: reach * .75, age: 0, life: .28, color: main });
  }
  function launch(x, y, size, kind) {
    const fromY = height * (height > width ? .72 : .62);
    rockets.push({ x: x + random(-.05, .05) * width, y: fromY, fromX: 0, fromY, tx: x, ty: y, age: 0, life: random(.9, 1.25), size, kind });
    const rocket = rockets[rockets.length - 1];
    rocket.fromX = rocket.px = rocket.x; rocket.py = rocket.y;
    run();
  }
  function step(dt) {
    rockets = rockets.filter(rocket => {
      rocket.age += dt;
      const t = Math.min(1, rocket.age / rocket.life);
      const eased = 1 - (1 - t) ** 2;
      rocket.px = rocket.x; rocket.py = rocket.y;
      rocket.x = rocket.fromX + (rocket.tx - rocket.fromX) * t;
      rocket.y = rocket.fromY + (rocket.ty - rocket.fromY) * eased;
      if (t < 1) return true;
      burst(rocket.tx, rocket.ty, rocket.size, rocket.kind);
      return false;
    });
    const fall = height * .05;
    sparks = sparks.filter(spark => {
      spark.age += dt;
      const drag = Math.exp((spark.weight ? -1.9 : -2.3) * dt);
      spark.px = spark.x; spark.py = spark.y;
      spark.vx *= drag; spark.vy = spark.vy * drag + fall * (spark.weight ? 1.5 : 1) * dt;
      spark.x += spark.vx * dt; spark.y += spark.vy * dt;
      return spark.age < spark.life;
    });
    flashes = flashes.filter(flash => (flash.age += dt) < flash.life);
  }
  // Nothing is wiped between frames: old light fades out, which leaves the glowing trails.
  function draw(dt) {
    fade += dt;
    if (fade >= 1 / 32) { // larger, rarer steps: tiny ones leave a faint stain behind
      pen.globalCompositeOperation = 'destination-out';
      pen.globalAlpha = 1 - Math.exp(-5.2 * fade);
      pen.fillStyle = '#000';
      pen.fillRect(0, 0, width, height);
      fade = 0;
    }
    pen.globalCompositeOperation = 'lighter';
    pen.lineCap = 'round';
    for (const flash of flashes) {
      const glow = pen.createRadialGradient(flash.x, flash.y, 0, flash.x, flash.y, flash.radius);
      glow.addColorStop(0, flash.color);
      glow.addColorStop(1, 'transparent');
      pen.globalAlpha = (1 - flash.age / flash.life) ** 2 * .09;
      pen.fillStyle = glow;
      pen.fillRect(flash.x - flash.radius, flash.y - flash.radius, flash.radius * 2, flash.radius * 2);
    }
    const line = (item, color, thick, alpha) => {
      pen.globalAlpha = alpha;
      pen.strokeStyle = color;
      pen.lineWidth = thick;
      pen.beginPath();
      pen.moveTo(item.px, item.py);
      pen.lineTo(item.x, item.y + .01);
      pen.stroke();
    };
    // Painted, not added, so crossing sparks keep their colour instead of turning white.
    pen.globalCompositeOperation = 'source-over';
    for (const rocket of rockets) line(rocket, '#ffd9a0', 1.7, .75 * (1 - .6 * rocket.age / rocket.life));
    for (const spark of sparks) {
      const left = 1 - spark.age / spark.life;
      if (spark.twinkle && left < .45 && Math.random() < .5) continue;
      line(spark, spark.age < .07 ? '#fffaf0' : spark.color, .9 + left * 1.7, Math.min(1, left * 2));
    }
    pen.globalAlpha = 1;
  }
  // Reduced motion / data saver: three finished bursts, no animation.
  function drawStill() {
    rockets = []; sparks = []; flashes = [];
    pen.clearRect(0, 0, width, height);
    const points = height > width ? [[.16, .5], [.5, .46], [.84, .51]] : [[.3, .34], [.52, .33], [.9, .32]];
    points.forEach(([x, y]) => burst(width * x, height * y, .9, 'peony'));
    flashes = [];
    for (let index = 0; index < 45; index++) { step(1 / 60); draw(1 / 60); }
    rockets = []; sparks = [];
  }
  function tick(now) {
    frame = 0;
    if (calm() || document.hidden || !visible) return;
    const gap = (now - (last || now)) / 1000;
    const dt = Math.min(.04, gap);
    last = now;
    // A device that keeps missing frames gets lighter shells.
    slow = slow * .97 + (gap > .03 ? .03 : 0);
    if (slow > .5 && detail > .5) { detail -= .25; slow = 0; }
    if (now >= nextAuto) {
      if (untilFinale-- <= 0) {
        untilFinale = Math.round(random(5, 8));
        volley(wide.matches ? 5 : 3);
        nextAuto = now + random(4200, 5200);
      } else {
        const point = skyPoint();
        launch(point.x, point.y, random(.65, 1.1));
        nextAuto = now + (opening-- > 0 ? random(350, 750) : random(1300, 2400));
      }
    }
    step(dt);
    draw(dt);
    run();
  }
  function run() { if (!frame && !calm() && !document.hidden && visible) frame = requestAnimationFrame(tick); }
  function pause() {
    cancelAnimationFrame(frame);
    frame = 0; last = 0;
    timers.forEach(clearTimeout);
    timers = [];
    rockets = []; sparks = []; flashes = [];
    if (calm()) drawStill(); else pen.clearRect(0, 0, width, height);
  }
  function volley(count = 6) {
    window.nyHang?.shake(count > 6 ? 1.6 : .35);
    if (calm()) { drawStill(); return; }
    for (let index = 0; index < count; index++) {
      timers.push(setTimeout(() => { const point = skyPoint(); launch(point.x, point.y, random(.9, 1.25)); }, index * 170));
    }
  }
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

  window.beeWorld = {
    diagnostics() { return { mode: 'new-year-terrace', members: 7, rockets: rockets.length, sparks: sparks.length, detail, calm: calm() }; }
  };
  resize();
  countdown();
  run();
})();
