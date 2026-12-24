// MAYBE IELTS | website only. Never pass student or form data to Meta.
(() => {
  'use strict';
  const id = '1252043821102006';
  const key = 'maybe:meta-consent:v1';
  const ui = document.getElementById('maybe-cookie');
  const settings = document.getElementById('maybe-cookie-settings');
  if (!ui || !settings || window.maybePixelReady) return;
  window.maybePixelReady = true;
  let enabled = false;
  let started = false;
  const read = () => {
    try { return localStorage.getItem(key); } catch { return null; }
  };
  function choose(value, persist = true) {
    if (persist) {
      try { localStorage.setItem(key, value); } catch { /* session only */ }
    }
    ui.hidden = true;
    if (value === 'yes') {
      if (!enabled) start();
      return;
    }
    enabled = false;
    if (started) {
      try { window.fbq('consent', 'revoke'); } catch {}
    }
    for (const name of ['_fbp', '_fbc']) {
      for (const domain of ['', '; Domain=maybeielts.com']) {
        document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax' + domain;
      }
    }
  }
  function start() {
    enabled = true;
    if (started) {
      window.fbq('consent', 'grant');
      return;
    }
    started = true;
    if (!window.fbq) {
      const q = window.fbq = function() {
        q.callMethod ? q.callMethod.apply(q, arguments) : q.queue.push(arguments);
      };
      window._fbq = window._fbq || q;
      q.push = q;
      q.loaded = true;
      q.version = '2.0';
      q.queue = [];
      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://connect.facebook.net/en_US/fbevents.js';
      document.head.appendChild(script);
    }
    window.fbq('set', 'autoConfig', false, id);
    window.fbq('init', id);
    send('PageView');
    observe();
  }
  const seen = new Set();
  function send(name, data = {}, once = false) {
    if (!enabled) return;
    const token = name + JSON.stringify(data);
    if (once && seen.has(token)) return;
    if (once) seen.add(token);
    const standard = ['PageView','Contact','Lead'].includes(name);
    try { window.fbq(standard ? 'trackSingle' : 'trackSingleCustom', id, name, data); } catch {}
  }
  function teacher(value) {
    const tag = value === 'kane' ? 'khang' : value;
    return ['khang','bach','nhi','binh-an','cici','kem'].includes(tag) ? {teacher:tag} : {};
  }
  function observe() {
    const schedule = document.querySelector('#schedule');
    const trial = document.querySelector('#recordingModal');
    const detail = document.querySelector('#classFlowDialog');
    const tuition = document.querySelector('#tuitionModal');
    const hall = document.querySelector('#halloffame');
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting || document.hidden) continue;
          if (entry.target === schedule) send('ViewSchedule', {}, true);
          if (entry.target === hall) send('ViewHallOfFame', {}, true);
        }
      }, {rootMargin:'-15% 0px -15% 0px'});
      if (schedule) observer.observe(schedule);
      if (hall) observer.observe(hall);
    }
    function check() {
      if (detail?.open) send('ViewTuition', teacher(detail.dataset.teacher), true);
      if (tuition?.getAttribute('aria-hidden') === 'false' && tuition.getClientRects().length)
        send('ViewTuition', {}, true);
      if (trial?.getAttribute('aria-hidden') === 'false' && trial.getClientRects().length)
        send('OpenTrialLesson', teacher(trial.dataset.recordingTeacher), true);
    }
    const watcher = new MutationObserver(check);
    for (const node of [trial,detail,tuition]) {
      if (node) watcher.observe(node,{attributes:true,attributeFilter:['open','aria-hidden','style','data-recording-teacher','data-teacher']});
    }
    check();
    document.addEventListener('click', e => {
      const link = e.target.closest('a[href]');
      if (!link || !enabled) return;
      const host = link.hostname;
      const channel = host === 'zalo.me' ? 'zalo' : host === 'm.me' ? 'messenger' :
        (/^(www\.)?facebook\.com$/.test(host) && link.closest('.lecturer-row,.tp-stage,#classFlowDialog')) ? 'facebook' : null;
      if (!channel) return;
      const row = link.closest('.lecturer-row,.tp-stage,#classFlowDialog');
      send('Contact', {channel,...teacher(row?.dataset.teacher || row?.id.replace('teacher-',''))});
    },true);
    document.addEventListener('maybe:trial', e => send('OpenTrialLesson', teacher(e.detail), true));
    document.addEventListener('maybe:registration-accepted', () => send('Lead'));
  }
  settings.onclick = () => {ui.hidden = false; ui.querySelector('button').focus({preventScroll:true});};
  ui.querySelector('[data-no]').onclick = () => choose('no');
  ui.querySelector('[data-yes]').onclick = () => choose('yes');
  window.addEventListener('storage', e => {
    if (e.key === key || e.key === null) choose(read() === 'yes' ? 'yes' : 'no', false);
  });
  const choice = read();
  if (choice === 'yes') start();
  else if (choice !== 'no') ui.hidden = false;
})();
