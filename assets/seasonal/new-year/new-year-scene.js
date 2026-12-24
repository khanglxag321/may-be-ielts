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

  /* Fireworks. Every shell is worked out from its age alone and drawn as light (WebGL): thin tails that hang, sag and
     go out, a coloured star at the end of each, a little lit smoke. Nothing is kept between frames, so nothing smears. */
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, failIfMajorPerformanceCaveat: true });
  const STARS = 240, JOINTS = 16;
  const PATH = `#version 300 es
    precision highp float;
    uniform vec2 view, from, to; uniform vec4 fly, look; uniform float age, life, dpr; uniform mat3 turn;
    // fly: reach, slowing, fall, tail seconds (reach 0 = a rocket on its way up); look: thickness, glitter, evenness, flicker
    float hash(float n) { return fract(sin(n) * 43758.5453); }
    vec2 at(vec3 d, float pace, float t) {
      if (fly.x == 0.) { float s = clamp(t / life, 0., 1.); return mix(from, to, vec2(s, s * (2. - s))) + vec2(sin(t * 9. + d.x * 6.) * .8 * s, 0.); }
      float gone = 1. - exp(-fly.y * t), near = 1. / (1. - .22 * d.z * gone);
      return from + d.xy * fly.x * pace * gone * near + vec2(4. * t, fly.z * (t - gone / fly.y));
    }`;
  const TAIL = [PATH + `
    layout(location = 0) in vec2 rib; layout(location = 1) in vec4 star;
    out vec3 v; out vec2 lit;
    void main() {
      vec3 d = turn * star.xyz; float pace = mix(1., .3 + .75 * sqrt(hash(star.w * 7.3)), look.z), mine = life * (.78 + .34 * hash(star.w * 3.1));
      float s = rib.x, t = max(0., age - s * fly.w), h = .012; vec2 p = at(d, pace, t), go = at(d, pace, t + h) - at(d, pace, max(0., t - h));
      float len = length(go); go = len > .001 ? go / len : vec2(0., 1.);
      float wide = look.x * dpr * (1. - .55 * s) * 3.2 + 1.; p = p * dpr + vec2(-go.y, go.x) * rib.y * wide;
      v = vec3(s, rib.y * wide, star.w * 97. + t * 75.);
      float left = fly.x == 0. ? 1. - .5 * age / life : clamp(1. - age / mine, 0., 1.);
      lit = vec2(sqrt(left) * smoothstep(0., .35, left) * (.55 + .6 * hash(star.w * 11.7)) * step(s * fly.w, age + .001) * (1. + .5 * d.z) * (fly.x == 0. ? 1. : mix(.1, 1., smoothstep(.03, .26, age))), look.x * dpr * (1. - .55 * s));
      gl_Position = vec4(p.x / view.x * 2. - 1., 1. - p.y / view.y * 2., 0., 1.);
    }`, `#version 300 es
    precision highp float; in vec3 v; in vec2 lit; out vec4 o; uniform vec3 tip, tail; uniform vec4 look, horizon; uniform float age;
    float hash(float n) { return fract(sin(n) * 43758.5453); }
    void main() {
      float x = v.y / max(lit.y, .6), core = exp(-x * x * 1.4) + .14 * exp(-x * x * .2), hot = exp(-age * 5.);
      float grain = mix(1., pow(hash(floor(v.z)), 2.6) * 3. * (.5 + hash(floor(v.z) + floor(age * 22.))), look.y * smoothstep(.02, .3, v.x));
      vec3 c = mix(mix(tip, tail, smoothstep(0., .22, v.x)), vec3(1., .93, .8), hot * .8);
      c *= 2.1 * core * grain * exp(-v.x * 1.7) * (1. - v.x) * lit.x * (1. - smoothstep(horizon.x, horizon.y, gl_FragCoord.y * -1.)); o = vec4(c, max(c.r, max(c.g, c.b)));
    }`];
  const STAR = [PATH + `
    layout(location = 1) in vec4 star; out float lit;
    void main() {
      vec3 d = turn * star.xyz; float pace = mix(1., .3 + .75 * sqrt(hash(star.w * 7.3)), look.z), mine = life * (.78 + .34 * hash(star.w * 3.1)), left = clamp(1. - age / mine, 0., 1.);
      vec2 p = at(d, pace, age) * dpr; float blink = mix(1., step(.55, hash(star.w * 57. + floor(age * 26.))) * 2., look.w * smoothstep(.55, .3, left));
      lit = fly.x == 0. ? .8 : smoothstep(0., .45, left) * (.3 + .7 * left) * blink * (.7 + .5 * hash(star.w * 5.9)) * (1. + .5 * d.z) * mix(.12, 1., smoothstep(.03, .24, age));
      gl_PointSize = look.x * dpr * (9. + 3. * d.z) * (.72 + .28 * left + .7 * exp(-age * 7.) * smoothstep(.0, .2, age)); gl_Position = vec4(p.x / view.x * 2. - 1., 1. - p.y / view.y * 2., 0., 1.);
    }`, `#version 300 es
    precision highp float; in float lit; out vec4 o; uniform vec3 tip; uniform vec4 horizon; uniform float age;
    void main() {
      vec2 q = gl_PointCoord * 2. - 1.; float r = dot(q, q); if (r > 1.) discard;
      vec3 c = mix(tip, vec3(1., .96, .88), min(1., exp(-age * 4.) + .8 * exp(-r * 30.))) * (1.7 * exp(-r * 17.) + .3 * exp(-r * 3.4) * (1. - r)) * lit;
      c *= 1. - smoothstep(horizon.x, horizon.y, gl_FragCoord.y * -1.); o = vec4(c, max(c.r, max(c.g, c.b)));
    }`];
  const HAZE = [`#version 300 es
    layout(location = 0) in vec2 q; out vec2 uv; uniform vec2 view, from; uniform float reach, dpr;
    void main() { uv = q; vec2 p = (from + q * reach) * dpr; gl_Position = vec4(p.x / view.x * 2. - 1., 1. - p.y / view.y * 2., 0., 1.); }`, `#version 300 es
    precision highp float; in vec2 uv; out vec4 o; uniform vec3 tip; uniform vec4 horizon; uniform float age, seed, power, smoke;
    float hash(vec2 p) { p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13 + p.y); }
    float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
    void main() {
      float r = dot(uv, uv); if (r > 1.) discard; vec2 p = uv * (3.2 - .35 * age) + seed;
      float puff = noise(p + vec2(-age * .12, age * .1)) * .55 + noise(p * 2.3 + 7.) * .3 + noise(p * 4.9 + 3.) * .15, edge = (1. - r) * (1. - r);
      vec3 c = tip * power * (exp(-r * 5.) * .75 + edge * .25) * (.55 + .9 * puff) + vec3(.62, .66, .78) * smoke * edge * smoothstep(.36, .8, puff);
      c += vec3(1., .95, .86) * (.75 * exp(-r * 260.) + .22 * exp(-r * 40.)) * exp(-age * 13.); // the bang itself
      c *= 1. - smoothstep(horizon.x, horizon.y, gl_FragCoord.y * -1.); c = max(c + (hash(gl_FragCoord.xy) - .5) / 255., 0.); o = vec4(c, max(c.r, max(c.g, c.b)));
    }`];
  // star colour, colour of its tail
  const COLOURS = [['#ff4a35', '#ff9a4a'], ['#4f8bff', '#9db4ff'], ['#2fe08a', '#d9c27a'], ['#ff5aa2', '#ffab7a'], ['#a66bff', '#d3a0ff'], ['#ffc24a', '#ff9a3c'], ['#dfe8ff', '#ffd9a0']]
    .map(pair => pair.map(hex => [1, 3, 5].map(i => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 1.25)));
  const GOLD = [[1, .74, .36], [1, .52, .17]];
  // stars, reach, slowing, fall, tail seconds, life, thickness, glitter, evenness (1 = filled ball), flicker at the end, colour
  const KINDS = {
    peony: { n: 170, reach: 1, k: 2.5, fall: 26, tail: .34, life: 2, w: .78, glitter: 0, fill: .12, flicker: 0 },
    chrysanthemum: { n: 120, reach: 1.06, k: 2.1, fall: 30, tail: .62, life: 2.7, w: .74, glitter: .55, fill: .06, flicker: .7 },
    willow: { n: 130, reach: 1.02, k: 1.65, fall: 58, tail: 1.5, life: 4.2, w: .68, glitter: .95, fill: .3, flicker: 1, colour: GOLD },
    crown: { n: 230, reach: 1.12, k: 1.9, fall: 44, tail: 1, life: 3.4, w: .62, glitter: .9, fill: .08, flicker: 1, colour: GOLD },
    pistil: { n: 46, reach: .42, k: 2.6, fall: 26, tail: .16, life: 1.9, w: .74, glitter: 0, fill: .1, flicker: .8 },
    rocket: { n: 1, reach: 0, k: 1, fall: 0, tail: .3, life: 1, w: .6, glitter: .8, fill: 0, flicker: 0, colour: [[1, .82, .55], [1, .6, .28]] }
  };
  let width = 0, height = 0, ratio = 1, frame = 0, last = 0, nextAuto = 0, opening = 6, untilFinale = 7, before = .5;
  let slow = 0, detail = 1, programs = null, vaos = null;
  let rockets = [], shells = [], timers = [];
  const random = (low, high) => low + Math.random() * (high - low);
  const pick = list => list[Math.floor(Math.random() * list.length)];

  function build() {
    const program = sources => {
      const p = gl.createProgram();
      sources.forEach((source, index) => { const shader = gl.createShader(index ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(p, shader); });
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
      const u = {};
      for (let index = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); index--;) { const { name } = gl.getActiveUniform(p, index); u[name] = gl.getUniformLocation(p, name); }
      return { p, u };
    };
    programs = [TAIL, STAR, HAZE].map(program);
    if (programs.includes(null)) { programs = null; return; }
    // Directions spread evenly over a ball, in mixed order: any first part of the list is a whole ball.
    const stars = [], golden = Math.PI * (3 - Math.sqrt(5));
    for (let index = 0; index < STARS; index++) {
      const z = 1 - 2 * (index * .6180339887 % 1), a = Math.random() * Math.PI * 2 + index * golden, r = Math.sqrt(1 - z * z);
      stars.push(Math.cos(a) * r, Math.sin(a) * r, z, Math.random() * 9 + 1);
    }
    const rib = [];
    for (let index = 0; index < JOINTS; index++) { const s = (index / (JOINTS - 1)) ** 1.4; rib.push(s, -1, s, 1); }
    const buffer = data => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); return b; };
    const ribs = buffer(rib), dirs = buffer(stars), square = buffer([-1, -1, 1, -1, -1, 1, 1, 1]);
    const vao = (...parts) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); parts.forEach(([place, b, size, step]) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(place); gl.vertexAttribPointer(place, size, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(place, step); }); return v; };
    vaos = { tail: vao([0, ribs, 2, 0], [1, dirs, 4, 1]), star: vao([1, dirs, 4, 0]), haze: vao([0, square, 2, 0]) };
  }
  function resize() {
    const box = canvas.getBoundingClientRect();
    ratio = Math.min(devicePixelRatio || 1, wide.matches ? 1.5 : 2.5) * (detail < .8 ? .7 : 1);
    width = box.width;
    height = box.height;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    if (calm()) drawStill();
  }
  // Bursts open between the top of the hero and the hats; the Bees' layer covers the rest.
  function skyPoint() {
    const portrait = height > width;
    let x = .5;
    for (let tries = 0; tries < 6; tries++) { // not twice in the same corner
      x = portrait ? random(.12, .88) : Math.random() < .3 ? random(.08, .34) : random(.4, .94);
      if (Math.abs(x - before) > .2) break;
    }
    before = x;
    if (portrait) return { x: width * x, y: height * random(.44, .52) };
    const top = Math.max(0, hero.getBoundingClientRect().top - canvas.getBoundingClientRect().top) / height;
    const high = Math.min(.38, Math.max(.2, top + .11));
    return { x: width * x, y: height * random(high, high + .045) };
  }
  function shell(kind, x, y, size, colour) {
    const [a, b, c] = [random(0, 6.28), Math.acos(random(-1, 1)), random(0, 6.28)];
    const [ca, sa, cb, sb, cc, sc] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(c), Math.sin(c)];
    const turn = [ca * cc - sa * cb * sc, sa * cc + ca * cb * sc, sb * sc, -ca * sc - sa * cb * cc, -sa * sc + ca * cb * cc, sb * cc, sa * sb, -ca * sb, cb];
    shells.push({ ...KINDS[kind], x, y, size, turn, age: 0, colour: KINDS[kind].colour || colour, seed: random(0, 50), main: true });
  }
  function burst(x, y, size = 1, kind) {
    if (shells.length > 22) return;
    kind ||= pick(['peony', 'peony', 'chrysanthemum', 'chrysanthemum', 'chrysanthemum', 'willow', 'crown']);
    const colour = pick(COLOURS);
    shell(kind, x, y, size, colour);
    if (kind === 'peony') { // a second colour: as a small ball inside, or taken on halfway
      const other = pick(COLOURS.filter(one => one !== colour));
      if (Math.random() < .5) shells[shells.length - 1].later = other[0];
      shell('pistil', x, y, size, other);
      shells[shells.length - 1].main = false;
    }
    if (!calm()) window.nySound?.play('phao', { strength: size * random(.6, 1), pan: x / width * 1.2 - .6, delay: .12, pitch: random(.92, 1.1) });
  }
  function launch(x, y, size, kind) {
    const fromY = height * (height > width ? .7 : .58);
    rockets.push({ ...KINDS.rocket, x: x + random(-.03, .03) * width, y: fromY, tx: x, ty: y, turn: [1, 0, 0, 0, 1, 0, 0, 0, 1], age: 0, life: random(.95, 1.3), size, kind });
    run();
  }
  function step(dt) {
    rockets = rockets.filter(rocket => {
      if ((rocket.age += dt) < rocket.life) return true;
      burst(rocket.tx, rocket.ty, rocket.size, rocket.kind);
      return false;
    });
    shells = shells.filter(one => (one.age += dt) < one.life * 1.15 + 1.2);
  }
  // How brightly a shell lights the air (and the lake) at its age.
  const shine = one => one.age < .05 ? one.age / .05 : Math.exp(-(one.age - .05) * 5) * .75 + .25 * Math.max(0, 1 - one.age / one.life);
  function draw() {
    if (!programs) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (!shells.length && !rockets.length) return;
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_COLOR, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); // light over light: brighter, never burnt flat
    // Behind the skyline everything goes out. The picture fills the lower 1/1.3 of the canvas.
    const skyline = height > width ? [.4, .455] : [.375, .425], edge = skyline.map(part => canvas.height * ((part + .3) / 1.3 - 1));
    const reach = height > width ? width * .235 : height * .128;
    const [tail, star, haze] = programs, all = [...shells, ...rockets];
    const use = ({ p, u }, vao) => { gl.useProgram(p); gl.bindVertexArray(vao); gl.uniform2f(u.view, canvas.width, canvas.height); gl.uniform1f(u.dpr, ratio); gl.uniform4f(u.horizon, edge[0], edge[1], 0, 0); return u; };
    let u = use(haze, vaos.haze);
    for (const one of shells) {
      if (!one.main) continue;
      gl.uniform2f(u.from, one.x + 6 * one.age, one.y + 5 * one.age);
      gl.uniform1f(u.reach, reach * one.size * (1.5 + .12 * one.age));
      gl.uniform3fv(u.tip, one.colour[0].map(part => part * .8 + .2));
      gl.uniform1f(u.age, one.age);
      gl.uniform1f(u.seed, one.seed);
      gl.uniform1f(u.power, .3 * shine(one) / (.6 + .25 * (one.colour[0][0] + one.colour[0][1] + one.colour[0][2])));
      gl.uniform1f(u.smoke, .085 * Math.min(1, one.age / .8) * Math.max(0, 1 - one.age / (one.life * 1.15 + 1.2)));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    const put = one => {
      gl.uniform2f(u.from, one.x, one.y);
      gl.uniform2f(u.to, one.tx || 0, one.ty || 0);
      gl.uniform4f(u.fly, one.reach * reach * one.size, one.k, one.fall * reach / 150, one.tail);
      gl.uniform4f(u.look, one.w * (wide.matches ? 1 : .74), one.glitter, one.fill, one.flicker);
      gl.uniform1f(u.age, one.age);
      gl.uniform1f(u.life, one.life);
      gl.uniformMatrix3fv(u.turn, false, one.turn);
      const turned = one.later ? Math.min(1, Math.max(0, one.age / one.life * 8 - 2.6)) : 0;
      gl.uniform3fv(u.tip, one.colour[0].map((part, index) => turned ? part + (one.later[index] - part) * turned : part));
      if (u.tail) gl.uniform3fv(u.tail, one.colour[1]);
      return Math.ceil(one.n * Math.max(detail * (wide.matches ? 1 : .75), one.n < 2 ? 1 : 0));
    };
    u = use(tail, vaos.tail);
    for (const one of all) {
      if (one.age > one.life * 1.13) continue;
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, JOINTS * 2, put(one));
    }
    u = use(star, vaos.star);
    for (const one of all) if (one.age < one.life * 1.13) gl.drawArrays(gl.POINTS, 0, put(one));
  }
  // Reduced motion / data saver: three finished bursts, no animation.
  function drawStill() {
    rockets = []; shells = [];
    const points = height > width ? [[.16, .5], [.5, .46], [.84, .51]] : [[.3, .4], [.52, .37], [.9, .38]];
    points.forEach(([x, y], index) => { shell(['chrysanthemum', 'willow', 'chrysanthemum'][index], width * x, height * y, .95, COLOURS[[0, 5, 1][index]]); shells[index].age = [.95, 1.5, 1][index]; });
    draw();
    shells = [];
  }
  function tick(now) {
    frame = 0;
    if (calm() || document.hidden || !visible) return;
    const gap = (now - (last || now)) / 1000;
    const dt = Math.min(.04, gap);
    last = now;
    // A device that keeps missing frames gets lighter shells, then fewer pixels.
    slow = slow * .97 + (gap > .03 ? .03 : 0);
    if (slow > .5 && detail > .5) { detail -= .25; slow = 0; resize(); }
    if (now >= nextAuto) {
      if (untilFinale-- <= 0) {
        untilFinale = Math.round(random(5, 8));
        volley(wide.matches ? 5 : 3);
        nextAuto = now + random(4200, 5200);
      } else {
        const point = skyPoint();
        launch(point.x, point.y, random(.75, 1.08));
        nextAuto = now + (opening-- > 0 ? random(400, 800) : random(1300, 2500));
      }
    }
    step(dt);
    draw();
    run();
  }
  function run() { if (programs && !frame && !calm() && !document.hidden && visible) frame = requestAnimationFrame(tick); }
  function pause() {
    cancelAnimationFrame(frame);
    frame = 0; last = 0;
    timers.forEach(clearTimeout);
    timers = [];
    rockets = []; shells = [];
    if (calm()) drawStill(); else draw();
  }
  function volley(count = 6) {
    window.nyHang?.shake(count > 6 ? 1.6 : .35);
    if (calm()) { drawStill(); return; }
    for (let index = 0; index < count; index++) {
      timers.push(setTimeout(() => { const point = skyPoint(); launch(point.x, point.y, random(.85, 1.15)); }, index * 170));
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
    diagnostics() { return { mode: 'new-year-terrace', members: 7, rockets: rockets.length, shells: shells.length, detail, calm: calm() }; },
    // For the lake: where the light comes from (part of the width), and its colour.
    lights() { return shells.filter(one => one.main).map(one => ({ x: one.x / width, power: shine(one) * one.size, colour: one.colour[0] })); }
  };
  if (gl) {
    build();
    canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); programs = null; pause(); });
    canvas.addEventListener('webglcontextrestored', () => { build(); resize(); run(); });
  }
  resize();
  countdown();
  run();
})();
