/* may(be)1on1 2027: one mentor on stage at a time. The original page still draws every card and keeps its live seats and timetable. */
(() => {
  const q = s => document.querySelector(s), grid = q('#mentorGrid'), all = window.MAYBE_MENTORS || [], over = (new URLSearchParams(location.search).get('ngay') ? new Date(new URLSearchParams(location.search).get('ngay') + 'T12:00:00+07:00') : new Date()) >= new Date('2027-02-21T00:00:00+07:00');
  if (over) { document.body.classList.add('tet-over'); window.maybeChristmasMusic = { getState: () => null }; document.querySelectorAll('.ny-hangs, .season-music-footer').forEach(e => e.remove()); }
  nightSky(q('#hero'), { count: over ? 0 : 54, keep: '.hero-content', wide: .6 });

  const row = document.createElement('div'); row.className = 'o27-row'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Chọn mentor'); grid.after(row);
  const chosen = { writing: Math.max(0, all.filter(m => m.role === 'writing').findIndex(m => m.id === 'le-thanh-binh')), speaking: 0 }, lead = { writing: ['cô Bình An', '#contact-writing'], speaking: ['cô Lan Trinh', '#contact-speaking'] };
  let skill = 'writing', busy = false, near = false;
  new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); near = true; const p = grid.querySelector('.on .o27-cert img'); if (p && !p.src) p.src = p.dataset.src; }, { rootMargin: '600px' }).observe(grid);
  const pick = (i, by) => {
    const cards = [...grid.querySelectorAll('.mentor-card')], n = cards.length; if (!n) return; i = (i + n) % n; chosen[skill] = i;
    cards.forEach((c, k) => { c.classList.toggle('on', k === i); if (k === i) { const p = c.querySelector('.o27-cert img'); if (p && !p.src && near) p.src = p.dataset.src; } });
    [...row.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    if (by) { const b = row.children[i]; row.scrollTo({ left: b.offsetLeft - (row.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }); if (innerWidth < 900 && by === 'row') { const t = q('.tabs').getBoundingClientRect(); scrollTo({ top: scrollY + t.top - 84, behavior: 'smooth' }); } }
  };
  const dress = () => {
    const list = all.filter(m => m.role === skill);
    grid.querySelectorAll('.mentor-card').forEach((card, i) => {
      const m = list[i]; if (!m || card.dataset.o27) return; card.dataset.o27 = 1;
      const img = card.querySelector('.mentor-img'), fit = () => { if (img.naturalWidth) card.style.setProperty('--ratio', Math.min(1.1, Math.max(.72, img.naturalWidth / img.naturalHeight))); }; img.complete ? fit() : img.addEventListener('load', fit);
      card.querySelector('.mentor-portrait').insertAdjacentHTML('beforeend', `<button type="button" class="o27-cert" aria-label="Xem bằng IELTS của ${m.name}"><img data-src="assets/page27/bang-${m.id}.webp" alt=""></button>`);
      card.querySelector('.o27-cert').addEventListener('click', () => openCertificate(m.id));
      card.querySelector('.mentor-scores').innerHTML = `<div><b>${m.overallScore}</b>Overall</div><div><b>${m.skillScore}</b>${m.role === 'writing' ? 'Writing' : 'Speaking'}</div>`;
      const go = card.querySelector('.schedule-btn'), ask = card.querySelector('.mentor-actions .profile-link'), zalo = q(lead[m.role][1] + ' .leader-zalo');
      go.innerHTML = 'Xem lịch trống<span aria-hidden="true">→</span>'; ask.textContent = 'Nhắn ' + lead[m.role][0]; if (zalo) { ask.href = zalo.href; ask.target = '_blank'; ask.rel = 'noopener noreferrer'; }
    });
    row.innerHTML = list.map(m => `<button type="button"><i style="background-image:url(${m.image});background-position:${m.thumb || m.imagePosition || '50% 20%'}${m.id === 'nhu-quynh' ? ';background-size:200%;background-position:100% 42%' : ''}"></i><span>${m.name.split(' ').slice(-2).join(' ')}</span></button>`).join('');
    [...row.children].forEach((b, i) => { b.setAttribute('aria-label', 'Xem mentor ' + list[i].name); b.addEventListener('click', () => pick(i, 'row')); });
    pick(chosen[skill]);
  };
  const draw = window.renderMentors, change = window.switchTab;
  window.switchTab = (next, b) => { skill = next; busy = true; change(next, b); busy = false; dress(); row.scrollLeft = 0; };
  window.renderMentors = () => { draw(); if (!busy) dress(); };
  dress();
  let x0 = 0, y0 = 0; grid.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  grid.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) pick(chosen[skill] + (dx < 0 ? 1 : -1), 'swipe'); });

  document.querySelectorAll('.mentor-contact-actions .leader-zalo').forEach(a => a.append(' Nhắn Zalo'));

  /* FAQ as a chat, like the main page */
  const box = q('.o27-chat'), log = box.querySelector('.o27-log'), asks = [...box.querySelectorAll('.o27-asks button')], text = [...box.querySelectorAll('template')].map(t => t.innerHTML);
  const ask = (i, by) => { asks.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); log.innerHTML = `<p class="me">${asks[i].textContent}</p>${text[i]}`; if (by && innerWidth < 900) box.querySelector('.o27-win').scrollIntoView({ block: 'center', behavior: 'smooth' }); };
  asks.forEach((b, i) => b.addEventListener('click', () => ask(i, true))); ask(0);
})();
