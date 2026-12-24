/* Hanging New Year props: each [data-ny-hang] swings from its top edge like a
   small pendulum, and a .ny-tassel inside it follows a beat later. */
(() => {
  'use strict';
  const nodes = [...document.querySelectorAll('[data-ny-hang]')];
  if (!nodes.length) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const calm = () => reduced.matches || !!navigator.connection?.saveData;
  // Radians: flat photographs stop looking real beyond this, and long cords must not leave the screen.
  const limit = length => Math.min(.42, 80 / length);
  const reach = length => Math.min(1, (200 / length) ** 2);
  const items = nodes.map((node, index) => ({
    node, tassel: node.querySelector('.ny-tassel'), light: node.hasAttribute('data-ny-light'),
    angle: 0, speed: 0, tail: 0, tailSpeed: 0, length: 120, box: null, visible: false, touched: false, phase: node.dataset.nyHang ? Number(node.dataset.nyHang) : 4 + index * 1.7
  }));
  const byNode = new Map(items.map(item => [item.node, item]));
  let frame = 0, last = 0, scrollY = window.scrollY, pointer = null;

  const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));
  function measure() {
    for (const item of items) {
      if (!item.visible) continue;
      const box = item.node.getBoundingClientRect();
      item.length = Math.max(40, item.node.offsetHeight);
      item.box = { x: box.left + box.width / 2, y: box.top + box.height * .6, reach: Math.max(34, item.node.offsetWidth * .75), tall: item.node.offsetHeight * .5 };
    }
  }
  // Neighbours with close phases (the 2027 digits) are pushed the same way, so they do not collide.
  const side = item => Math.floor(item.phase) % 2 ? 1 : -1;
  const push = (item, amount) => { item.speed = clamp(item.speed + amount * reach(item.length), 3.2 * reach(item.length)); };

  // A touched prop rings: digits are zither strings, lanterns and bulbs small bells, the envelope paper and coins.
  const kindOf = node => ['so', 'den', 'bao', 'bong'].find(kind => node.classList.contains(`ny-hang-${kind}`));
  const digits = nodes.filter(node => kindOf(node) === 'so');
  function ring(item, strength) {
    const kind = kindOf(item.node);
    window.nySound?.play(kind, { index: kind === 'so' ? digits.indexOf(item.node) : 0, strength, pan: item.box.x / innerWidth * 1.4 - .7, pitch: kind === 'bong' ? 1 + (items.indexOf(item) % 4) * .12 : 1 });
  }

  function tick(now) {
    frame = 0;
    if (document.hidden || calm()) return;
    const dt = Math.min(.034, (now - (last || now)) / 1000);
    last = now;
    let active = false;
    for (const item of items) {
      if (!item.visible) continue;
      active = true;
      const pull = 1500 / item.length;
      const time = now / 1000 + item.phase;
      const wind = (Math.sin(time * .83) + .6 * Math.sin(time * 1.71 + item.phase)) * .034 * pull * Math.min(1, 200 / item.length);
      const force = wind - pull * Math.sin(item.angle) - .62 * item.speed;
      item.speed += force * dt;
      item.angle = clamp(item.angle + item.speed * dt, limit(item.length));
      item.node.style.transform = `rotate(${item.angle.toFixed(4)}rad)`;
      if (item.tassel) {
        item.tailSpeed += (-34 * item.tail - 2.6 * item.tailSpeed - force * 1.15) * dt;
        item.tail = clamp(item.tail + item.tailSpeed * dt, .5);
        item.tassel.style.transform = `rotate(${item.tail.toFixed(4)}rad)`;
      }
      if (item.light) item.node.style.setProperty('--glow', (.9 + .1 * Math.sin(time * 2.3 + item.phase * 3)).toFixed(3));
    }
    if (active) run();
  }
  function run() { if (!frame && !document.hidden && !calm()) frame = requestAnimationFrame(tick); }
  function rest() {
    cancelAnimationFrame(frame);
    frame = 0; last = 0;
    for (const item of items) {
      item.angle = item.speed = item.tail = item.tailSpeed = 0;
      item.node.style.transform = '';
      if (item.tassel) item.tassel.style.transform = '';
    }
  }

  // The props ignore the pointer themselves, so links and buttons under them keep working.
  window.addEventListener('pointermove', event => {
    const before = pointer;
    pointer = { x: event.clientX, y: event.clientY };
    if (!before || event.pointerType === 'touch') return;
    const dx = pointer.x - before.x;
    for (const item of items) {
      if (!item.visible || !item.box) continue;
      const over = Math.abs(pointer.x - item.box.x) < item.box.reach && Math.abs(pointer.y - item.box.y) < item.box.tall;
      if (over) push(item, clamp(-dx * .035, .5));
      if (over && !item.touched) ring(item, .45 + Math.min(.55, Math.abs(dx) / 40));
      item.touched = over;
    }
  }, { passive: true });
  window.addEventListener('pointerdown', event => {
    for (const item of items) {
      if (!item.visible || !item.box) continue;
      const dx = event.clientX - item.box.x;
      if (Math.abs(dx) < item.box.reach && Math.abs(event.clientY - item.box.y) < item.box.tall) { push(item, dx > 0 ? 2.4 : -2.4); ring(item, 1); }
    }
  }, { passive: true });
  window.addEventListener('scroll', () => {
    const delta = window.scrollY - scrollY;
    scrollY = window.scrollY;
    for (const item of items) if (item.visible) push(item, clamp(delta * .004, .35) * side(item));
    measure();
  }, { passive: true });

  const seen = new IntersectionObserver(entries => {
    for (const entry of entries) byNode.get(entry.target).visible = entry.isIntersecting;
    measure();
    run();
  }, { rootMargin: '80px' });
  nodes.forEach(node => seen.observe(node));
  window.addEventListener('resize', measure, { passive: true });
  document.addEventListener('visibilitychange', () => { last = 0; run(); });
  reduced.addEventListener('change', () => { rest(); run(); });

  // Fireworks and the countdown can shake everything on screen.
  window.nyHang = { shake(strength = 1.4) { for (const item of items) if (item.visible) push(item, strength * side(item)); run(); }, state: () => items.map(item => ({ visible: item.visible, angle: item.angle, tail: item.tail })) };
})();
