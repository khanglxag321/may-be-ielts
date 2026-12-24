/* New Year terrace, alive: the seven Bees are drawn from photographs, straight on the page (WebGL), so they stay as sharp
   as the picture and move at the speed of the screen. Only for the Tet season; without WebGL the still picture remains. */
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
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || net.saveData || /2g/.test(net.effectiveType || '')) return; // the picture stays. Not for '3g': browsers guess that now and then on good lines

  /* ---- where everything is. Bees move in the 1920 x 1080 space of the wide photograph; the atlas keeps the pixels of the original ---- */
  const { sin, cos, PI, exp, min, max, abs, random } = Math, TAU = 2 * PI, T = 10.32, ATLAS = [2048, 1192];
  const px = x => ((x + .5) * .939706 + 163.5 + .5) / 1.4166667 - .5, py = y => ((y + .5) * .939869 + 91.5 + .5) / 1.4166667 - .5; // original photograph -> that space
  //            atlas x, y, w, h, place in the photograph          feet          neck          face         eyes (inside the box): x, y, half width, half height
  const BEES = {
    purple: { at: [1318, 4, 400, 578, 2112, 365], feet: [1682, 684], neck: [1641, 518], face: [1642, 466], eyes: [138, 223.5, 15, 27.5, 239, 228.5, 17.5, 29.5] },
    rose: { at: [790, 626, 384, 541, 1778, 379], feet: [1440, 690], neck: [1422, 514], face: [1422, 468], eyes: [143, 214, 15, 28, 245.5, 218, 16.5, 28], arm: [1492, 548, 1 / 30, -1488 / 30, 1 / 14, -526 / 14] },
    pink: { at: [409, 626, 373, 555, 1464, 368], feet: [1190, 690], neck: [1207, 516], face: [1210, 466], eyes: [133, 226, 15, 28, 234.5, 224.5, 15.5, 28.5] },
    green: { at: [4, 626, 397, 562, 1120, 377], feet: [960, 690], neck: [992, 518], face: [990, 474], eyes: [147.5, 230.5, 14.5, 28.5, 249.5, 225.5, 14.5, 29.5], arm: [932, 556, -1 / 40, 934 / 40, 1 / 12, -528 / 12] },
    yellow: { at: [856, 4, 454, 608, 1968, 757], feet: [1560, 965], neck: [1560, 785], face: [1555, 728], eyes: [148.5, 229, 17.5, 31, 259, 227.5, 18.5, 31.5] },
    peach: { at: [430, 4, 418, 610, 1222, 749], feet: [1068, 965], neck: [1068, 783], face: [1068, 728], eyes: [159.5, 239.5, 17.5, 32.5, 267.5, 238, 16.5, 33] },
    blue: { at: [4, 4, 418, 614, 1596, 754], feet: [1313, 968], neck: [1312, 785], face: [1311, 728], eyes: [147.5, 235, 23.5, 32, 264, 231, 25, 32] }
  };
  const ALWAYS = [0, 1], PROPS = { // things that swing: hinge, where they give way, how far the end lags
    lamp: { at: [1216, 626, 135, 248, 2410, 762], of: 'purple', arm: [1757, 576, ...ALWAYS, 1 / 14, -576 / 14], len: 150, free: true },
    tassel: { at: [1534, 626, 80, 140, 2412, 456], of: 'purple', arm: [1743, 374, ...ALWAYS, 1 / 26, -374 / 26], len: 76 },
    arm: { at: [1359, 626, 167, 170, 2255, 1030], of: 'yellow', arm: [1632, 806, 1 / 34, -1628 / 34, ...ALWAYS], len: 1 }
  };
  const ORDER = ['purple', 'tassel', 'lamp', 'rose', 'pink', 'green', 'yellow', 'arm', 'peach', 'blue'];
  const STICK = [1182, 626, 26, 300], FLAME = .39, TORCHES = [ // hand end, flame, far end, in the photograph
    { of: 'green', hand: [1150, 752], fire: [1103, 635], end: [1077, 559], tail: [1175, 812] }, { of: 'rose', hand: [2103.5, 752], fire: [2139, 640], end: [2161.5, 568] }].map(t => ({ ...t, ...Object.fromEntries(['hand', 'fire', 'end', 'tail'].filter(k => t[k]).map(k => [k, [px(t[k][0]), py(t[k][1])]])) }));

  /* ---- how each one behaves ---- */
  const ss = x => (x = min(1, max(0, x))) * x * (3 - 2 * x), rad = PI / 180;
  const win = (t, a, b, i = .5, o = .6) => ss((t - a) / i) * (1 - ss((t - b + o) / o)); // ease in at a, back by b
  const cyc = (t, k, ph) => sin(TAU * k * t / T + ph) - sin(ph);
  const hop = (t, a, amp) => { const x = t - a; return x < 0 || x > 1.1 ? 0 : -amp * sin(TAU * x / .55) * exp(-2.6 * x) * ss(x / .12) * ss((1.1 - x) / .2); }; // squash, stretch, settle
  const POSES = { // lean, head turn (degrees), face shift, squash, arm (degrees)
    yellow(t, p) { const w = win(t, .5, 3.1) + .85 * win(t, 6, 8.2); p.arm = w * (-9 + 15 * sin(TAU * 1.75 * (t - .5))); p.head = .9 * cyc(t, 2, .4) + w * (3.6 + .9 * sin(TAU * 1.75 * (t - .7))); p.lean = .7 * cyc(t, 2, .4) - 1.2 * w; p.fx = -3 * w + 2.5 * win(t, 4, 5.4); p.sq = .006 * cyc(t, 3, 0) + hop(t, .5, .022); },
    peach(t, p) { const a = win(t, 1.3, 3.6, .6, .8); p.head = cyc(t, 2, 2.2) - 3.8 * a + 3 * win(t, 7, 9.2, .7, .8); p.lean = .8 * cyc(t, 2, 2); p.fx = 6 * win(t, 1.1, 3.4) - 4 * win(t, 7, 9); p.fy = 2 * a; p.sq = .007 * cyc(t, 3, 1.7) + hop(t, 4.75, .026) + hop(t, 5.35, .02); },
    blue(t, p) { p.head = .7 * cyc(t, 1, 1) + 3.2 * win(t, 2.2, 4.6, .8, .9) - 2.4 * win(t, 6.4, 8.4, .8, .9); p.lean = .55 * cyc(t, 2, 4.2); p.fx = 5 * win(t, 2, 4.4, .6, .8) - 5 * win(t, 6.2, 8.2, .6, .8); p.fy = 5 * win(t, 8.75, 9.7, .3, .5); p.sq = .007 * cyc(t, 3, 3.1); },
    green(t, p) { const a = win(t, 3.3, 6.2, .6, .8); p.arm = 1.6 * cyc(t, 3, .5) + a * 5.5 * sin(TAU * .95 * (t - 3.3)); p.head = 1.1 * cyc(t, 2, 3.9) - 3.6 * a; p.lean = .9 * cyc(t, 2, 3.6); p.fx = -6 * a + 3 * win(t, .6, 2.4); p.fy = 1.5 * a; p.sq = .007 * cyc(t, 3, 4.4) + hop(t, 7.6, .024); },
    pink(t, p) { p.head = 1.3 * cyc(t, 3, .9) - 2.6 * win(t, 2.4, 4.2, .6, .7) + 2.4 * win(t, 7.6, 9.4, .6, .7); p.lean = cyc(t, 3, .5); p.fx = -5.5 * win(t, 2.3, 4.1) + 5.5 * win(t, 7.5, 9.3); p.sq = .007 * cyc(t, 4, 2.6) + hop(t, 5, .024) + hop(t, 5.55, .02); },
    rose(t, p) { const a = win(t, 6.6, 9.6, .7, .9); p.arm = 1.4 * cyc(t, 2, 1.9) + 3.2 * a * sin(TAU * .8 * (t - 6.6)); p.head = cyc(t, 2, 5.3) + 3.4 * a + 2.2 * win(t, 1, 2.8, .6, .8); p.lean = .9 * cyc(t, 2, 5); p.fx = 5 * a; p.fy = 1.5 * a; p.sq = .007 * cyc(t, 3, 5.5); },
    purple(t, p) { const a = win(t, 4, 6.3, .7, .8), b = win(t, 7.4, 9.7, .7, .8); p.head = .9 * cyc(t, 2, .2) - 3 * a - 1.6 * b + 2.4 * win(t, .9, 2.6, .6, .8); p.lean = .8 * cyc(t, 2, 6); p.fx = -5.5 * a - 4 * b + 3 * win(t, .9, 2.6); p.sq = .007 * cyc(t, 3, .9); }
  };
  const turn = (q, c, a) => { const s = sin(a), k = cos(a), u = q[0] - c[0], v = q[1] - c[1]; return [c[0] + k * u - s * v, c[1] + s * u + k * v]; };
  const settle = (q, b, p) => { const h = b.feet[1] - q[1], x = b.feet[0] + (q[0] - b.feet[0]) * (1 - .7 * p.sq * ss(h / 120)), y = b.feet[1] - h * (1 + p.sq), a = p.lean * ss((b.feet[1] - y) / 170); return [x + a * (b.feet[1] - y), y + a * (x - b.feet[0]) * .9]; };

  /* ---- shaders ---- */
  const VIEW = 'uniform vec3 vx, vy; vec4 seen(vec2 q) { return vec4(dot(vx, vec3(q, 1.)), dot(vy, vec3(q, 1.)), 0., 1.); }';
  const BODY = [`#version 300 es
    in vec2 g; out vec2 uv; ${VIEW} uniform vec4 box, src, hinge, eps; uniform vec3 give, move_; uniform vec2 feet, neck, face, look, off; uniform bool whole, loose;
    float ss(float x) { x = clamp(x, 0., 1.); return x * x * (3. - 2. * x); }
    vec2 turn(vec2 q, vec2 c, float a) { float s = sin(a), k = cos(a); q -= c; return c + vec2(k * q.x - s * q.y, s * q.x + k * q.y); }
    void main() {
      uv = src.xy + g * src.zw; vec2 q = box.xy + g * box.zw; float lag = clamp((q.y - hinge.y) / give.z, 0., 1.);
      q = turn(q, hinge.xy, (give.x + give.y * lag * lag) * ss(q.x * hinge.z + eps.x) * ss(q.y * hinge.w + eps.y));
      if (!loose) {
        if (whole) { vec2 d = (q - face) / vec2(74., 62.); d *= d; q += look * exp(-.8 * dot(d, d)); q = turn(q, neck, move_.y * ss((neck.y + 24. - q.y) / 46.)); }
        float h = feet.y - q.y; q = vec2(feet.x + (q.x - feet.x) * (1. - .7 * move_.z * ss(h / 120.)), feet.y - h * (1. + move_.z)); h = feet.y - q.y;
        float a = move_.x * ss(h / 170.); q += vec2(a * h, a * (q.x - feet.x) * .9);
      }
      gl_Position = seen(q + off);
    }`, `#version 300 es
    precision highp float; in vec2 uv; out vec4 o; uniform sampler2D pic; uniform vec2 size, soft; uniform vec4 eyeL, eyeR; uniform float lid, brow;
    float ss(float a, float b, float x) { return smoothstep(a, b, x); }
    vec2 lash(vec2 p, vec4 e, float side) { float down = 15. * lid * brow; vec2 d = p - e.xy - vec2(side * 1.35 * e.z, -.6 * e.w + down); return p - vec2(0., down * exp(-dot(d, d) / 520.)); } // lashes come down with the lid
    vec3 shut(vec3 c, vec2 p, vec4 e, float side) { // a lid of fur (taken from between the eyes) closes to one dark stitch
      vec2 d = p - e.xy, h = e.zw, k; float bend = h.x > 20. ? 5. : 13., sd; k = max(abs(d) - (h - bend), 0.); sd = length(k) - bend; float on = 1. - ss(1., 4., sd); if (sd > 14.) return c;
      float x = d.x / h.x, y = d.y - 4. * lid * (1. - 1.5 * x * x), end = h.y * .26, up = mix(-h.y - 4., end, lid), lo = mix(h.y + 4., end, lid), near = abs(y - up);
      vec2 from = vec2((eyeL.x + eyeR.x) * .5, e.y - 4.); vec3 fur = textureLod(pic, (from + d * vec2(.9, .8)) * soft.x / size, 0.).rgb;
      vec3 tone = textureLod(pic, (e.xy + vec2(-side * (h.x + 10.), 4.)) * soft.x / size, 3.).rgb + textureLod(pic, (e.xy + vec2(0., h.y + 11.)) * soft.x / size, 3.).rgb; fur *= tone * .5 / max(textureLod(pic, from * soft.x / size, 3.).rgb, .02);
      float open = ss(up - .9, up + .9, y) * (1. - ss(lo - .9, lo + .9, y)), in_ = 1. - ss(h.x - 1.5, h.x + 2.5, abs(d.x));
      c = mix(c, fur * (1. - .3 * exp(-near / 5.) * in_), on * (1. - open)); return mix(c, vec3(.055, .05, .06), (1. - ss(1.7, 3.1, near)) * in_ * ss(.1, .45, lid));
    }
    vec4 cubic(vec2 p) { // Catmull-Rom: keeps the fur crisp while it moves by parts of a pixel
      vec2 c = floor(p - .5) + .5, f = p - c, a = f * (-.5 + f * (1. - .5 * f)), b = 1. + f * f * (-2.5 + 1.5 * f), d = f * (.5 + f * (2. - 1.5 * f)), e = f * f * (-.5 + .5 * f), m = b + d;
      vec2 t0 = (c - 1.) / size, t1 = (c + d / m) / size, t2 = (c + 2.) / size;
      vec4 r = textureLod(pic, t1, 0.) * m.x * m.y + textureLod(pic, vec2(t1.x, t0.y), 0.) * m.x * a.y + textureLod(pic, vec2(t0.x, t1.y), 0.) * a.x * m.y + textureLod(pic, vec2(t2.x, t1.y), 0.) * e.x * m.y + textureLod(pic, vec2(t1.x, t2.y), 0.) * m.x * e.y;
      return clamp(r / (m.x * m.y + m.x * a.y + a.x * m.y + e.x * m.y + m.x * e.y), 0., 1.);
    }
    void main() { vec2 p = uv; if (lid > 0.) p = lash(lash(p, eyeL, -1.), eyeR, 1.); p *= soft.x; o = soft.y > .5 ? cubic(p) : texture(pic, p / size, -.6); if (lid > 0.) o.rgb = shut(shut(o.rgb, uv, eyeL, -1.), uv, eyeR, 1.); o.rgb = min(o.rgb, o.aaa); }`];
  const FIRE = [`#version 300 es
    in vec2 q, k; in vec4 c; out vec2 uv; out vec4 col; ${VIEW} void main() { uv = k; col = c; gl_Position = seen(q); }`, `#version 300 es
    precision highp float; in vec2 uv; in vec4 col; out vec4 o; uniform sampler2D pic; uniform float kind;
    void main() {
      if (kind < .5) o = texture(pic, uv, -.5);
      else { float a = col.a < 0. ? pow(max(0., 1. - length(uv)), 2.6) * -col.a : exp(-uv.y * uv.y * 5.) * smoothstep(-1., -.2, uv.x) * (1. - smoothstep(.82, 1., uv.x)) * col.a; o = vec4(col.rgb * a, 0.); }
    }`];
  const WATER = [`#version 300 es
    in vec2 g; out vec2 v; uniform vec4 lake; void main() { v = lake.xy + g * lake.zw; gl_Position = vec4(v.x * 2. - 1., 1. - v.y * 2., 0., 1.); }`, `#version 300 es
    precision highp float; in vec2 v; out vec4 o; uniform sampler2D pic; uniform vec4 lake, lit[4]; uniform float t; // lit: fireworks over the lake (place, colour)
    float h(vec2 p) { p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13 + p.y); }
    float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
    float wave(vec2 q) { return n(q + vec2(t * .2, -t * .5)) * .5 + n(q * vec2(1.9, 2.1) + vec2(-t * .32, -t * .95)) * .3 + n(q * vec2(4.1, 4.3) + vec2(t * .45, -t * 1.5)) * .2 - .5; }
    float shore(float x) { return mix(mix(.549, .531, smoothstep(.125, .13, x)), .5875, smoothstep(.174, .182, x) * (1. - smoothstep(.408, .414, x))); }
    float wall(float x) { return .6665 - max(0., x - .087) * .0905 - .004; }
    void main() {
      float e = shore(v.x), w = wall(v.x), in_ = smoothstep(e, e + .02, v.y) * (1. - smoothstep(w - .012, w, v.y)); if (in_ <= 0.) discard;
      float d = (v.y - .52) / .15, far = d + .2; vec2 q = vec2((v.x - .3) * 26. / far, 26. * log(far)); float a = wave(q), b = wave(q * vec2(.7, .8) + 19.7);
      vec2 s = v + in_ * vec2(a * (.003 + .006 * d), b * (.004 + .009 * d)); s.y = clamp(s.y, shore(s.x) + .003, wall(s.x));
      vec3 c = texture(pic, (s - lake.xy) / lake.zw).rgb; c *= 1. + a * .7; c += smoothstep(.1, .34, a + b * .3) * (vec3(.015, .028, .06) + c * .3);
      for (int i = 0; i < 4; i++) { float far_ = (v.x - lit[i].x) / (.05 + .03 * d); c += lit[i].yzw * exp(-far_ * far_) * (.16 + smoothstep(-.06, .3, a + b * .45)); } o = vec4(c * in_, in_);
    }`];

  const cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  if (!gl) return; // the still picture stays
  const link = (src, ins) => {
    const p = gl.createProgram(); src.forEach((s, i) => { const sh = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(sh, s); gl.compileShader(sh); gl.attachShader(p, sh); });
    ins.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u };
  };
  const NX = 40, NY = 56, pts = [], ids = []; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { pts.push(i / NX, j / NY); if (i < NX && j < NY) { const k = j * (NX + 1) + i; ids.push(k, k + 1, k + NX + 1, k + 1, k + NX + 2, k + NX + 1); } }
  const data = new Float32Array(8 * 6 * 700); let body, fire, water, mesh, quads, live;
  const make = () => { // everything the graphics card holds; made again if the card drops it
    body = link(BODY, ['g']); fire = link(FIRE, ['q', 'k', 'c']); water = link(WATER, ['g']); if (!body || !fire || !water) return false;
    mesh = gl.createVertexArray(); gl.bindVertexArray(mesh); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ids), gl.STATIC_DRAW);
    quads = gl.createVertexArray(); live = gl.createBuffer(); gl.bindVertexArray(quads); gl.bindBuffer(gl.ARRAY_BUFFER, live); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW); [[2, 0], [2, 8], [4, 16]].forEach(([n, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, o); });
    return true;
  };
  if (!make()) return;
  const texture = (img, mip) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, mip); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); if (mip) gl.generateMipmap(gl.TEXTURE_2D); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v)); return x; };

  /* ---- the sparklers ---- */
  const sparks = []; let count = 0;
  const vert = (x, y, u, v, r, g, b, a) => { const o = count++ * 8; data[o] = x; data[o + 1] = y; data[o + 2] = u; data[o + 3] = v; data[o + 4] = r; data[o + 5] = g; data[o + 6] = b; data[o + 7] = a; };
  const quad = (p, c) => { if (count + 6 > 4200) return; [0, 1, 2, 1, 3, 2].forEach(i => vert(p[i][0], p[i][1], p[i][2], p[i][3], ...c)); };
  const streak = (x0, y0, x1, y1, w, c) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w; quad([[x0 + nx, y0 + ny, -1, 1], [x1 + nx, y1 + ny, 1, 1], [x0 - nx, y0 - ny, -1, -1], [x1 - nx, y1 - ny, 1, -1]], c); };
  const glow = (x, y, r, c) => quad([[x - r, y - r, -1, -1], [x + r, y - r, 1, -1], [x - r, y + r, -1, 1], [x + r, y + r, 1, 1]], c);
  const burn = (f, x, y, dt, amp) => {
    f.due = min(24, (f.due || 0) + dt * 430 * amp);
    while (f.due > 1) { f.due--; const a = random() * TAU, v = 330 + random() ** 2 * 620; sparks.push({ x: x + cos(a) * 3, y: y + sin(a) * 3, u: cos(a) * v, v: sin(a) * v, age: 0, life: .05 + random() ** 1.6 * .15, w: .55 + random() * .75, len: .02 + random() * .024, star: random() < .16 }); }
    f.beat = (f.beat || 1) + ((.82 + random() * .36) - (f.beat || 1)) * min(1, dt * 26); const k = f.beat * amp;
    glow(x, y, 150, [1, .50, .16, -.30 * k]); glow(x, y, 46, [1, .68, .30, -.85 * k]); glow(x, y, 15, [1, .95, .8, -2.2 * k]);
  };
  const fly = dt => {
    for (let i = sparks.length; i--;) {
      const s = sparks[i]; s.age += dt; const f = s.age / s.life;
      if (f >= 1) { sparks[i] = sparks[sparks.length - 1]; sparks.pop(); if (s.star) for (let n = 0, m = 4 + random() * 4; n < m; n++) { const a = random() * TAU, v = 70 + random() * 170; sparks.push({ x: s.x, y: s.y, u: cos(a) * v + s.u * .12, v: sin(a) * v + s.v * .12, age: 0, life: .06 + random() * .08, w: .6, len: .05 }); } continue; }
      const drag = exp(-dt * 3.2); s.u *= drag; s.v = s.v * drag + 420 * dt; s.x += s.u * dt; s.y += s.v * dt;
      const l = min(s.age, s.len), hot = 1 - f; streak(s.x - s.u * l, s.y - s.v * l, s.x, s.y, s.w * (.6 + .6 * hot), [1, .60 + .36 * hot, .22 + .56 * hot, (.35 + 1.15 * hot) * min(1, s.age / .012)]);
    }
  };

  /* ---- blinking: each in her own time, never two at once ---- */
  const names = Object.keys(BEES), lids = Object.fromEntries(names.map((n, i) => [n, { next: 1.2 + i * .83 + random() * .5, from: -9, twice: false }])); let lastBlink = -9;
  const lid = (n, s) => { const l = lids[n]; if (s >= l.next) { if (s - lastBlink < .34) l.next = s + .2 + random() * .4; else { l.from = lastBlink = s; l.twice = !l.twice && random() < .16; l.next = s + (l.twice ? .36 : 2.6 + random() * 4.2); } } const x = s - l.from; return x < .075 ? ss(x / .075) : x < .115 ? 1 : 1 - ss((x - .115) / .15); };

  /* ---- drawing ---- */
  const tall = matchMedia('(max-width: 899px) and (orientation: portrait)'), family = hero.querySelector('.eve-family-layer'), still = room.querySelector('.eve-scene-image'), ground = new Image();
  cv.className = 'eve-live'; cv.setAttribute('aria-hidden', 'true'); ground.className = 'eve-ground'; ground.alt = '';
  let bees, lake, scale = 1, res = 1, clock = 0, last = 0, begun = 0, raf = 0, seen = true, ready = false, slow = 0, frames = 0, was = 0, loads = 0, view;
  const LAKE = [0, .51, .492, .165];
  const look = () => { // 1920 space -> clip space, for the wide picture and for the phone's
    const m = tall.matches ? [.750438 * 1.4166667, -.001824 * 1.4166667, -786.143 + .3, -.001674 * 1.4166667, .767165 * 1.4166667, 542.8704 + .3, 1200, 1800] : [1, 0, 0, 0, 1, 0, 1920, 1080], [a, b, c, d, e, f, w, h] = m;
    view = [[2 * a / w, 2 * b / w, 2 * (c + .5) / w - 1], [-2 * d / h, -2 * e / h, 1 - 2 * (f + .5) / h]];
  };
  const size = () => {
    const d = min(devicePixelRatio || 1, tall.matches ? 3 : 2), w = min(tall.matches ? 1200 : 2900, Math.round(cv.clientWidth * d)) * res, h = w * cv.clientHeight / (cv.clientWidth || 1);
    if (abs(cv.width - w) > 1 || abs(cv.height - h) > 1) { cv.width = w; cv.height = h; gl.viewport(0, 0, cv.width, cv.height); } look();
  };
  const p = Object.fromEntries(names.map(n => [n, {}]));
  const lit = new Float32Array(16), shining = () => { // the four brightest shells, from new-year-scene.js
    const all = (window.beeWorld?.lights?.() || []).sort((a, b) => b.power - a.power); lit.fill(0);
    all.slice(0, 4).forEach((l, i) => lit.set([l.x, ...l.colour.map(c => c * l.power * .7)], i * 4)); return lit;
  };
  const draw = (s, dt, amp) => {
    const t = s % T; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (lake && !tall.matches) { gl.useProgram(water.p); gl.bindVertexArray(mesh); gl.bindTexture(gl.TEXTURE_2D, lake); gl.uniform4f(water.u.lake, ...LAKE); gl.uniform1f(water.u.t, s % 3600); gl.uniform4fv(water.u['lit[0]'], shining()); gl.drawElements(gl.TRIANGLES, ids.length, gl.UNSIGNED_SHORT, 0); }
    for (const n of names) { const q = p[n]; q.lean = q.head = q.fx = q.fy = q.sq = q.arm = 0; POSES[n](t, q); q.lean *= rad * amp; q.head *= rad * amp; q.arm *= rad * amp; q.fx *= amp; q.fy *= amp; q.sq *= amp; }
    const swing = TAU * s / T, U = body.u;
    const paint = name => {
      const o = BEES[name] || PROPS[name], who = PROPS[name]?.of || name, b = BEES[who], q = p[who], [ax, ay, w, h, x, y] = o.at, x0 = px(x - .5), y0 = py(y - .5), arm = o.arm || [0, 0, 0, 0, 0, 0];
      gl.uniform4f(U.box, x0, y0, px(x + w - .5) - x0, py(y + h - .5) - y0); gl.uniform4f(U.src, ax, ay, w, h); gl.uniform4f(U.hinge, arm[0], arm[1], arm[2], arm[4]); gl.uniform4f(U.eps, arm[3], arm[5], 0, 0);
      let a = q.arm, tail = 0, off = [0, 0];
      if (name === 'lamp') { a = rad * amp * (4.2 * sin(4 * swing) + 1.8 * sin(3 * swing)); tail = rad * amp * -2.6 * cos(4 * swing); const e = settle([1757, 576], b, q); off = [e[0] - 1757, e[1] - 576]; }
      if (name === 'tassel') { a = rad * amp * (5 * sin(5 * swing) + 2.4 * sin(3 * swing)) - q.head * .8; tail = rad * amp * -3 * cos(5 * swing); }
      gl.uniform3f(U.give, a, tail, o.len || 1); gl.uniform3f(U.move_, q.lean, q.head, q.sq); gl.uniform2f(U.look, name === who ? q.fx : 0, name === who ? q.fy : 0); gl.uniform2f(U.off, ...off);
      gl.uniform2f(U.feet, ...b.feet); gl.uniform2f(U.neck, ...b.neck); gl.uniform2f(U.face, ...b.face); gl.uniform1i(U.whole, name === who || name === 'tassel' ? 1 : 0); gl.uniform1i(U.loose, o.free ? 1 : 0);
      const e = o.eyes; gl.uniform1f(U.lid, e ? lid(who, s) * amp : 0); if (e) { gl.uniform1f(U.brow, who === 'green' || who === 'blue' ? 0 : 1); gl.uniform4f(U.eyeL, ax + e[0], ay + e[1], e[2], e[3]); gl.uniform4f(U.eyeR, ax + e[4], ay + e[5], e[6], e[7]); }
      gl.drawElements(gl.TRIANGLES, ids.length, gl.UNSIGNED_SHORT, 0);
    };
    const bodies = () => { gl.useProgram(body.p); gl.bindVertexArray(mesh); gl.bindTexture(gl.TEXTURE_2D, bees); };
    const flush = kind => { gl.useProgram(fire.p); gl.bindVertexArray(quads); gl.bindTexture(gl.TEXTURE_2D, bees); gl.uniform3f(fire.u.vx, ...view[0]); gl.uniform3f(fire.u.vy, ...view[1]); gl.uniform1f(fire.u.kind, kind); gl.bindBuffer(gl.ARRAY_BUFFER, live); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, count * 8)); gl.drawArrays(gl.TRIANGLES, 0, count); count = 0; };
    bodies(); gl.uniform3f(U.vx, ...view[0]); gl.uniform3f(U.vy, ...view[1]); gl.uniform2f(U.size, ATLAS[0] * scale, ATLAS[1] * scale); gl.uniform2f(U.soft, scale, cv.width * .47 / (tall.matches ? 1200 : 1920) * (tall.matches ? 1.5 : 1.4166667) > .62 * scale ? 1 : 0);
    const wire = (n, f, from, to, v0, v1) => { // a piece of the burnt stick, from one end to the other
      const b = BEES[n], go = z => settle(turn(z, b.arm, p[n].arm), b, p[n]), h = go(from), e = go(to), l = Math.hypot(e[0] - h[0], e[1] - h[1]), nx = (h[1] - e[1]) / l * 8.6, ny = (e[0] - h[0]) / l * 8.6, [sx, sy, sw, sh] = STICK, u0 = sx / ATLAS[0], u1 = (sx + sw) / ATLAS[0]; v0 = (sy + sh * v0) / ATLAS[1]; v1 = (sy + sh * v1) / ATLAS[1];
      f.now = go(f.fire); quad([[e[0] + nx, e[1] + ny, u0, v0], [e[0] - nx, e[1] - ny, u1, v0], [h[0] + nx, h[1] + ny, u0, v1], [h[0] - nx, h[1] - ny, u1, v1]], [1, 1, 1, 1]); flush(0); bodies();
    };
    for (const n of ORDER) { const f = TORCHES.find(z => z.of === n); if (f?.tail) wire(n, f, f.tail, f.hand, .8, .99); paint(n); if (f) wire(n, f, f.hand, f.end, 0, 1); }
    for (const k of TORCHES) burn(k, k.now[0], k.now[1], dt, 1); fly(dt); flush(1);
  };
  const tick = ms => {
    raf = 0; if (!seen || document.hidden || !ready || gl.isContextLost()) { last = 0; return; }
    if (tall.matches && last && ms - last < 10) { raf = requestAnimationFrame(tick); return; } // 60 a second is plenty on a phone's battery
    const gap = last ? ms - last : 16; last = ms; const dt = min(.05, gap / 1000); clock += dt; begun ||= clock;
    if (was !== -1 && gap < 200 && ++frames > 40 && (slow += gap, frames === 130)) { // a weak computer gets fewer pixels, not fewer frames
      const avg = slow / 90; frames = slow = 0;
      if (was && avg > was * .9) { res = min(1, res / .8); was = -1; size(); } // it did not help (a 30 Hz screen, a battery saver): sharp again
      else if (avg > 19.5 && res > .6) { was = avg; res *= .8; size(); } else was = 0;
    }
    draw(clock, dt, ss((clock - begun - .5) / 1.4)); if (!hero.classList.contains('eve-alive')) hero.classList.add('eve-alive'); raf = requestAnimationFrame(tick);
  };
  const run = () => { if (!raf && ready && seen && !document.hidden) raf = requestAnimationFrame(tick); };
  const wait = ms => new Promise(yes => setTimeout(yes, ms)), decoded = i => Promise.race([i.decode ? i.decode().catch(() => {}) : null, wait(1500)]); // some browsers never answer decode()
  const fetchImage = (src, left = 3) => new Promise((yes, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => decoded(i).then(() => yes(i)); i.onerror = () => left ? wait(6000 / left).then(() => fetchImage(src, left - 1)).then(yes, no) : no(); i.src = src; });
  const load = async () => {
    const mine = ++loads; ready = false; hero.classList.remove('eve-alive'); hero.dataset.eve = tall.matches ? 'tall' : 'wide';
    const big = !tall.matches && room.clientWidth * min(2, devicePixelRatio || 1) > 1750; scale = big ? 1 : .72; const floor = `assets/page27/eve-nen${tall.matches ? '-doc' : ''}.webp`;
    try {
      const [atlas, shore] = await Promise.all([fetchImage(`assets/page27/eve-bee-${big ? '1' : 'm'}.webp`), tall.matches ? null : fetchImage(still.currentSrc || still.src).catch(() => null), fetchImage(floor).then(() => { if (mine === loads) { ground.src = floor; return decoded(ground); } })]); if (mine !== loads || gl.isContextLost()) return;
      if (bees) gl.deleteTexture(bees); bees = texture(atlas, true); scale = atlas.naturalWidth / ATLAS[0];
      if (shore) { const W = shore.naturalWidth, H = shore.naturalHeight, c = document.createElement('canvas'); c.width = LAKE[2] * W; c.height = LAKE[3] * H; c.getContext('2d').drawImage(shore, -LAKE[0] * W, -LAKE[1] * H); if (lake) gl.deleteTexture(lake); lake = texture(c, false); }
    } catch { return; } // the still picture stays
    size(); begun = 0; ready = true; run();
  };
  const start = () => {
    room.append(ground); family.append(cv); load(); tall.addEventListener('change', load); new ResizeObserver(size).observe(cv); document.addEventListener('visibilitychange', () => { last = 0; run(); });
    new IntersectionObserver(e => { seen = e[0].isIntersecting; last = 0; run(); }).observe(hero); let lost = 0;
    cv.addEventListener('webglcontextlost', e => { if (++lost < 4) e.preventDefault(); ready = false; hero.classList.remove('eve-alive'); }); cv.addEventListener('webglcontextrestored', () => { bees = lake = null; if (make()) load(); });
  };
  const soon = () => (window.requestIdleCallback || setTimeout)(start, { timeout: 1500 }); // after the page itself
  document.readyState === 'complete' ? soon() : addEventListener('load', soon, { once: true });
})();
