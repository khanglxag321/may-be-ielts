/* Quiet sounds for the New Year props and fireworks. They follow the sound
   switch in christmas-music.js: silent before the first tap, during videos,
   in a hidden tab and whenever the visitor turns the sound off. */
(() => {
  'use strict';
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  const folder = document.currentScript.src.replace(/ny-sound\.js.*$/, 'am-thanh/');
  if (!AudioContext) return;
  const SOUNDS = {
    phao: { files: ['phao-1', 'phao-2', 'phao-3'], gain: .045, gap: 420 },
    so: { files: ['so-1', 'so-2', 'so-3', 'so-4'], gain: .06, gap: 45 },
    den: { files: ['den'], gain: .035, gap: 260 },
    bao: { files: ['bao'], gain: .055, gap: 260 },
    bong: { files: ['bong'], gain: .025, gap: 90 }
  };
  const buffers = new Map(), last = {};
  let context, active = 0;
  const allowed = () => {
    const state = window.maybeChristmasMusic?.getState();
    return !!state && state.requested && state.unlocked && !['off', 'gesture', 'hidden', 'video'].includes(state.reason);
  };
  function load(name) {
    if (!buffers.has(name)) {
      buffers.set(name, null);
      fetch(`${folder}${name}.mp3`).then(reply => { if (!reply.ok) throw new Error(reply.status); return reply.arrayBuffer(); })
        .then(data => new Promise((done, fail) => context.decodeAudioData(data, done, fail)?.catch(() => {})))
        .then(buffer => buffers.set(name, buffer), () => { /* The page works without it. */ });
    }
    return buffers.get(name);
  }
  // Browsers only open audio from a real tap or key press.
  function open(event) {
    if (!event.isTrusted || !allowed()) return;
    if (!context) {
      try { context = new AudioContext(); } catch { return; }
      const wanted = Object.keys(SOUNDS).filter(kind => kind === 'phao' ? document.querySelector('.ny-sky') : document.querySelector(`.ny-hang-${kind}`));
      wanted.forEach(kind => SOUNDS[kind].files.forEach(load));
    }
    if (context.state === 'suspended') context.resume().catch(() => {});
  }
  document.addEventListener('click', event => setTimeout(open, 0, event));
  document.addEventListener('keydown', event => setTimeout(open, 0, event));

  window.nySound = {
    play(kind, { index, strength = 1, pan = 0, delay = 0, pitch = 1 } = {}) {
      const sound = SOUNDS[kind];
      if (!sound || !context || context.state !== 'running' || active > 9 || !allowed()) return false;
      const now = performance.now(), key = kind === 'so' ? kind + index : kind;
      if (now - (last[key] || -1e4) < sound.gap) return false;
      const buffer = load(sound.files[index === undefined ? Math.floor(Math.random() * sound.files.length) : index % sound.files.length]);
      if (!buffer) return false;
      last[key] = now;
      const source = context.createBufferSource(), gain = context.createGain();
      source.buffer = buffer;
      source.playbackRate.value = pitch;
      gain.gain.value = sound.gain * Math.max(.2, Math.min(1.2, strength));
      let out = source.connect(gain);
      if (context.createStereoPanner) { const side = context.createStereoPanner(); side.pan.value = Math.max(-.7, Math.min(.7, pan)); out = out.connect(side); }
      out.connect(context.destination);
      active++;
      source.onended = () => { active--; };
      source.start(context.currentTime + delay);
      return true;
    },
    state: () => ({ context: context?.state || 'none', allowed: allowed(), active, ready: [...buffers].filter(([, buffer]) => buffer).map(([name]) => name) })
  };
})();
