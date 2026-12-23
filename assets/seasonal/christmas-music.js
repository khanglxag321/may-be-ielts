/* Quiet seasonal music. User gesture first; dialogue and video always lead. */
(() => {
  'use strict';
  if (window.maybeChristmasMusic) return;
  const normalSource = 'assets/seasonal/new-year/auld-lang-syne-2027.mp3';
  const quietSource = 'assets/seasonal/new-year/auld-lang-syne-2027-soft.mp3';
  const storageKey = 'maybe-christmas-music';
  const normalGain = .07;
  const duckGain = .007;
  const connection = navigator.connection;
  let preference = null;
  try { preference = localStorage.getItem(storageKey); } catch { /* Optional storage. */ }
  let requested = preference === null ? !connection?.saveData : preference === 'on';
  let unlocked = false;
  let blocked = false;
  let lastReason = 'gesture';
  let intent = 0;
  let context;
  let outputGain;
  let graphAttempted = false;
  let usingQuietSource = false;
  let pauseTimer = 0;
  let fallbackTimer = 0;
  let announcementTimer = 0;
  let pendingPlay = null;
  let currentGain = 0;
  let targetGain = 0;

  const controls = document.querySelector('.season-music-controls') || document.querySelector('.world-controls');
  if (!controls) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.id = 'christmasMusicToggle';
  button.className = 'season-music-toggle';
  button.setAttribute('aria-pressed', 'false');
  button.innerHTML = '<svg class="season-music-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 18V5l11-2v13M9 8l11-2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="6" cy="18" rx="3" ry="2.5" fill="currentColor"/><ellipse cx="17" cy="16" rx="3" ry="2.5" fill="currentColor"/></svg><span>Nhạc năm mới</span><span class="season-music-state" aria-hidden="true">Tắt</span>';
  const stateLabel = button.querySelector('.season-music-state');
  const announcement = document.createElement('span');
  announcement.className = 'season-music-announcement';
  announcement.setAttribute('role', 'status');
  announcement.setAttribute('aria-live', 'polite');
  controls.append(button, announcement);

  function newAudio() {
    const element = document.createElement('audio');
    element.id = 'christmasMusicAudio';
    element.loop = true;
    element.preload = 'none';
    element.setAttribute('playsinline', '');
    element.setAttribute('aria-hidden', 'true');
    element.hidden = true;
    element.volume = 0;
    document.body.append(element);
    for (const event of ['playing', 'pause', 'ended', 'error']) {
      element.addEventListener(event, () => {
        if (element !== audio) return;
        if (event === 'error') { blocked = true; lastReason = 'error'; }
        updateButton();
      });
    }
    return element;
  }
  let audio = newAudio();

  function activeVoice() {
    const voice = document.getElementById('beeGuideAudio');
    return !!voice && !voice.paused && !voice.ended && !voice.muted && voice.volume > 0;
  }
  const modalCandidates = [...document.querySelectorAll('#recordingModal,dialog,[data-music-pause="true"]')]
    .filter(element => element.id === 'recordingModal' || element.dataset.musicPause === 'true' || element.querySelector('video,iframe'));
  function mediaBlocking() {
    if (modalCandidates.some(element => element.tagName === 'DIALOG' ? element.open : getComputedStyle(element).display !== 'none')) return true;
    return [...document.querySelectorAll('video,audio')].some(element =>
      element !== audio && element.id !== 'beeGuideAudio' && !element.paused && !element.ended && !element.muted && element.volume > 0);
  }
  function reason() {
    if (!requested) return 'off';
    if (!unlocked) return 'gesture';
    if (document.hidden) return 'hidden';
    if (mediaBlocking()) return 'video';
    if (usingQuietSource && activeVoice()) return 'voice';
    return null;
  }
  function announce(message) {
    clearTimeout(announcementTimer);
    announcement.textContent = '';
    announcementTimer = setTimeout(() => { announcement.textContent = message; }, 20);
  }
  function updateButton() {
    const playing = requested && !audio.paused && !lastReason;
    button.setAttribute('aria-pressed', String(playing));
    button.dataset.musicState = playing ? (activeVoice() ? 'ducked' : 'playing') : lastReason || 'paused';
    stateLabel.textContent = playing ? 'Bật' : requested && unlocked && !blocked ? 'Tạm dừng' : 'Tắt';
    if (!unlocked) button.title = 'Phát nhạc năm mới nhẹ sau khi em chạm vào trang.';
    else if (lastReason === 'video') button.title = 'Nhạc tạm dừng khi xem video. Bấm để tắt nhạc năm mới.';
    else if (blocked) button.title = 'Bấm để phát lại nhạc năm mới.';
    else button.title = requested ? 'Tắt nhạc năm mới' : 'Bật nhạc năm mới';
    button.setAttribute('aria-label', !unlocked || blocked || !requested ? 'Bật nhạc năm mới' : 'Tắt nhạc năm mới');
  }

  function setGain(value, duration = .5) {
    targetGain = value;
    clearTimeout(fallbackTimer);
    if (outputGain && context?.state === 'running') {
      if (audio.volume !== 1) audio.volume = 1;
      const parameter = outputGain.gain;
      const now = context.currentTime;
      if (typeof parameter.cancelAndHoldAtTime === 'function') parameter.cancelAndHoldAtTime(now);
      else { parameter.cancelScheduledValues(now); parameter.setValueAtTime(parameter.value, now); }
      parameter.linearRampToValueAtTime(value, now + Math.max(.005, duration));
      currentGain = value;
      return;
    }
    // The fallback file is already quiet, so no uncontrolled loud playback on iOS.
    const desiredVolume = usingQuietSource ? value / normalGain : value;
    const start = audio.volume;
    const started = performance.now();
    const milliseconds = Math.max(0, duration * 1000);
    const step = () => {
      const progress = milliseconds ? Math.min(1, (performance.now() - started) / milliseconds) : 1;
      audio.volume = Math.max(0, Math.min(1, start + (desiredVolume - start) * progress));
      currentGain = value * progress;
      if (progress < 1) fallbackTimer = setTimeout(step, 25);
    };
    step();
  }
  function prepareAudio() {
    if (graphAttempted) return;
    clearTimeout(fallbackTimer);
    graphAttempted = true;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    try {
      if (!AudioContext) throw new Error('Web Audio unavailable');
      context = new AudioContext();
      const gain = context.createGain();
      gain.gain.value = 0;
      const source = context.createMediaElementSource(audio);
      source.connect(gain);
      gain.connect(context.destination);
      outputGain = gain;
      audio.volume = 1;
      audio.src = normalSource;
    } catch {
      try { context?.close(); } catch { /* Native fallback remains usable. */ }
      context = undefined;
      outputGain = undefined;
      const old = audio;
      old.pause();
      old.removeAttribute('src');
      audio = newAudio();
      old.remove();
      usingQuietSource = true;
      audio.src = quietSource;
      audio.volume = 0;
    }
  }
  function stop(immediate = false) {
    ++intent;
    pendingPlay = null;
    clearTimeout(pauseTimer);
    if (audio.paused) { setGain(0, 0); updateButton(); return; }
    setGain(0, immediate ? .005 : .45);
    const token = intent;
    if (immediate) { audio.pause(); updateButton(); return; }
    pauseTimer = setTimeout(() => {
      if (token !== intent) return;
      audio.pause();
      updateButton();
    }, 470);
  }
  function sync() {
    lastReason = reason();
    if (lastReason) {
      stop(lastReason === 'hidden' || lastReason === 'video' || lastReason === 'voice');
      updateButton();
      return;
    }
    clearTimeout(pauseTimer);
    if (pendingPlay) { updateButton(); return; }
    if (!audio.paused) {
      setGain(activeVoice() ? duckGain : normalGain, activeVoice() ? .12 : .7);
      updateButton();
      return;
    }
    prepareAudio();
    if (usingQuietSource && activeVoice()) {
      lastReason = 'voice';
      stop(true);
      updateButton();
      return;
    }
    const token = ++intent;
    const resumeAttempt = context?.state === 'suspended' ? context.resume() : Promise.resolve();
    let attempt;
    try { attempt = audio.play(); } catch { blocked = true; lastReason = 'blocked'; updateButton(); return; }
    pendingPlay = Promise.all([Promise.resolve(attempt), resumeAttempt]);
    pendingPlay.then(() => {
      if (token !== intent) { if (reason()) audio.pause(); return; }
      pendingPlay = null;
      const currentReason = reason();
      if (currentReason) { lastReason = currentReason; stop(true); return; }
      if (context && context.state !== 'running') { blocked = true; lastReason = 'blocked'; audio.pause(); updateButton(); return; }
      blocked = false;
      lastReason = null;
      setGain(activeVoice() ? duckGain : normalGain, .6);
      updateButton();
    }, () => {
      if (token !== intent) return;
      pendingPlay = null;
      blocked = true;
      lastReason = 'blocked';
      updateButton();
    });
    updateButton();
  }
  function unlock() {
    unlocked = true;
    blocked = false;
    if (requested) sync();
  }
  button.addEventListener('click', () => {
    const turnOff = requested && unlocked && !blocked;
    unlocked = true;
    requested = !turnOff;
    blocked = false;
    try { localStorage.setItem(storageKey, requested ? 'on' : 'off'); } catch { /* Still works for this visit. */ }
    sync();
    announce(requested ? 'Đã bật nhạc năm mới ở mức nền nhỏ.' : 'Đã tắt nhạc năm mới.');
  });
  document.addEventListener('click', event => {
    if (!event.isTrusted || button.contains(event.target) || unlocked) return;
    unlock();
  }, true);
  document.addEventListener('keydown', event => {
    if (!event.isTrusted || unlocked || button.contains(event.target) || !['Enter', ' '].includes(event.key)) return;
    if (event.target.closest('input,textarea,select,[contenteditable="true"]')) return;
    unlock();
  }, true);
  for (const event of ['play', 'playing', 'pause', 'ended', 'volumechange', 'emptied']) {
    document.addEventListener(event, nativeEvent => {
      if (!(nativeEvent.target instanceof HTMLMediaElement) || nativeEvent.target === audio) return;
      sync();
    }, true);
  }
  const observer = new MutationObserver(sync);
  for (const modal of modalCandidates) {
    observer.observe(modal, { attributes: true, attributeFilter: ['open', 'style', 'class'] });
    modal.addEventListener('close', sync);
  }
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', () => { lastReason = 'hidden'; stop(true); });
  window.addEventListener('pageshow', sync);
  window.maybeChristmasMusic = {
    getState: () => ({ requested, unlocked, playing: !audio.paused, reason: lastReason, ducked: activeVoice(), targetGain, currentGain, elementVolume: audio.volume, fallback: usingQuietSource, source: audio.currentSrc || audio.getAttribute('src') || '', context: context?.state || 'native' })
  };
  updateButton();
})();
