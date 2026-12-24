/* Far lanterns rise over Hồ Gươm and light up the water. In the Hall of Fame there are 150, one for each 6.5 to 7.5. */
/* The lake moves: the picture is drawn again below the waterline, bent by small waves. Shore and tower stay still. */
const lakeWater = shore => {
  const TOP = .38, cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
  if (!gl) return null; // the still picture stays
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p; varying vec2 v; void main() { v = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision highp float; varying vec2 v; uniform sampler2D pic; uniform float t, isle;
    float h(vec2 p) { p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13 + p.y); }
    float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
    float wave(vec2 q) { return n(q + vec2(t * .22, -t * .6)) * .5 + n(q * vec2(1.9, 2.1) + vec2(-t * .35, -t * 1.1)) * .3 + n(q * vec2(4.1, 4.3) + vec2(t * .5, -t * 1.7)) * .2 - .5; }
    float edge(float x) { return mix(.405, .5, smoothstep(isle, isle + .02, x) * (1. - smoothstep(.455, .475, x))); }
    void main() {
      vec2 u = vec2(v.x, mix(${TOP}, 1., v.y)); float e = edge(u.x), d = (u.y - .405) / .595;
      vec3 c = texture2D(pic, u).rgb;
      if (u.y > e) {
        float far = d + .16, in_ = smoothstep(0., .045, u.y - e); vec2 q = vec2((u.x - .5) * 13. / far, 30. * log(far));
        float a = wave(q), b = wave(q * vec2(.7, .8) + 19.7);
        vec2 s = u + in_ * vec2(a * (.010 + .016 * d), b * (.016 + .026 * d)); s.y = max(s.y, edge(s.x) + .004);
        c = texture2D(pic, clamp(s, .001, .999)).rgb;
        float crest = smoothstep(.08, .32, a + b * .3) * in_;
        c *= 1. + in_ * a * .8; c += crest * (vec3(.03, .055, .13) * (.5 + .5 * d) + c * .35);
      }
      gl_FragColor = vec4(c, 1.);
    }`));
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); gl.useProgram(pr); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const T = gl.getUniformLocation(pr, 't'), I = gl.getUniformLocation(pr, 'isle'), small = matchMedia('(max-width: 700px)'), pic = new Image(); let ready = false;
  pic.onload = () => { gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, pic); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, x]) => gl.texParameteri(gl.TEXTURE_2D, k, x)); gl.uniform1f(I, small.matches ? -1 : .2); ready = true; };
  const load = () => { ready = false; pic.src = `assets/page27/ho-guom-dem${small.matches ? '-m' : ''}.webp`; };
  small.addEventListener('change', load); cv.addEventListener('webglcontextlost', () => cv.remove());
  cv.style.cssText = `top: ${TOP * 100}%; height: ${100 - TOP * 100}%; opacity: 0`; shore.append(cv);
  return now => {
    if (!pic.src) load(); if (!ready || gl.isContextLost()) return;
    const w = Math.min(1900, Math.round(cv.clientWidth * Math.min(devicePixelRatio || 1, 1.5))), h = Math.round(w * cv.clientHeight / cv.clientWidth);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    gl.uniform1f(T, now / 1000 % 3600); gl.drawArrays(gl.TRIANGLES, 0, 3); cv.style.opacity = 1;
  };
};
const nightSky = (hof, { count = 150, keep = '.section-heading', wide = .72, water = false } = {}) => {
  const lake = document.createElement('div'); lake.className = 'hn-lake'; lake.setAttribute('aria-hidden', 'true'); lake.innerHTML = '<i></i><canvas></canvas>'; hof.prepend(lake);
  const shore = lake.firstElementChild, cv = lake.lastElementChild, g = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const flow = water && !still && lakeWater(shore); let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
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
  const tick = now => { if (!on) return; if (now - last > 30) { last = now; draw(now); if (flow) flow(now); } requestAnimationFrame(tick); };
  new IntersectionObserver(e => { const was = on; on = e[0].isIntersecting && !document.hidden && !still; if (e[0].isIntersecting && !pic.src) { pic.src = 'assets/page27/den-troi-1.webp'; lake.classList.add('go'); } if (on && !was) requestAnimationFrame(tick); }, { rootMargin: '200px' }).observe(lake);
  document.addEventListener('visibilitychange', () => { const r = lake.getBoundingClientRect(), was = on; on = !document.hidden && !still && r.bottom > 0 && r.top < innerHeight; if (on && !was) requestAnimationFrame(tick); });
  new ResizeObserver(size).observe(lake); size();
};
document.querySelectorAll('#halloffame.p27-on').forEach(e => nightSky(e, { water: true }));
