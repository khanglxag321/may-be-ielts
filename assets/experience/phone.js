/* Phone version: behaviour that only makes sense on a small touch screen (see phone.css). */
(() => {
  const phone = matchMedia('(max-width: 700px)'), body = document.body, q = (s, r = document) => r.querySelector(s), all = (s, r = document) => [...r.querySelectorAll(s)];
  const add = (tag, cls, html) => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };

  /* The top bar leaves while reading on and returns on the way up */
  const menu = q('.hamburger'), open = () => menu && menu.getAttribute('aria-expanded') === 'true';
  let last = scrollY, turn = scrollY; document.addEventListener('touchstart', () => {}, { passive: true }); // lets iPhones show the pressed state
  addEventListener('scroll', () => {
    const y = Math.max(0, scrollY), down = y > last; if (down !== (last > turn)) turn = last; last = y;
    if (y < 120 || open()) body.classList.remove('ph-read'); else if (phone.matches && Math.abs(y - turn) > 12) body.classList.toggle('ph-read', down);
  }, { passive: true });
  q('header')?.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) body.classList.remove('ph-read'); });

  /* What moves on its own rests while its section is out of sight: the page scrolls lighter on every device */
  const rest = new IntersectionObserver(list => list.forEach(e => e.target.classList.toggle('ph-rest', !e.isIntersecting)), { rootMargin: '60px' });
  all('.p27-sky, .en-cast, .en-direct, .cc-screen, .cc-play').forEach(e => rest.observe(e));

  /* Benefits: one tile for each, with its own picture and every detail in view. Nothing to open. */
  const inView = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('ph-wait'); inView.unobserve(e.target); } }), { threshold: .3 });
  all('#features .p27-desk').forEach(desk => {
    const table = q('.p27-table', desk), rows = [...q('.p27-kit', desk).children], things = [...table.children];
    rows.forEach((row, i) => {
      const thing = things[i], b = q('h3 button', row); b.classList.add('ph-wide'); b.after(add('span', 'ph-only ph-name', b.innerHTML)); row.dataset.kind = thing.classList[1].slice(4); thing.setAttribute('aria-hidden', 'true');
      thing.addEventListener('click', e => { if (phone.matches && !e.target.closest('.p27-lap i')) q('[data-go]', row)?.click(); });
      row.classList.add('ph-wait'); inView.observe(row);
    });
    const place = () => things.forEach((t, i) => phone.matches ? rows[i].prepend(t) : table.append(t)); phone.addEventListener('change', place); place();
  });

  /* Teachers: say that the Bees can be touched */
  const team = q('#lecturers .section-subtitle'); if (team) team.innerHTML = `<span class="ph-wide">${team.innerHTML}</span><span class="ph-only">Em chạm vào từng bé Bee để xem điểm IELTS và cách dạy của thầy cô.</span>`;

  /* Sign-up: step 1 is named before the Bees and the list, both belong to it */
  const form = q('#registrationForm'), first = form && q('.en-step', form);
  if (first) { const home = document.createComment('step 1'); first.before(home); const place = () => phone.matches ? form.prepend(first) : home.after(first); phone.addEventListener('change', place); place(); }

  /* Hall of Fame: lanterns in full rows, one result at a time */
  const hof = q('#halloffame'), trio = hof && q('.p27-trio', hof);
  if (trio) {
    const rows = [[6, 0, [46, 42, 48, 44, 40, 46]], [5, 68, [44, 48, 42, 46, 44]], [6, 136, [42, 46, 44, 48, 42, 44]]]; let k = 0; const far = all('.p27-lamp.far', hof);
    rows.forEach(([n, top, w]) => { for (let i = 0; i < n; i++, k++) { const s = far[k].style; s.setProperty('--px', `${(i + .5) / n * 100}%`); s.setProperty('--py', `${top + (i % 2 ? 9 : 0)}px`); s.setProperty('--pw', `${w[i]}px`); } });
    const pairs = [...trio.children], steps = add('div', 'ph-only ph-steps', `<button type="button" aria-label="Kết quả trước">←</button><span aria-hidden="true">${pairs.map(() => '<i></i>').join('')}</span><button type="button" aria-label="Kết quả tiếp theo">→</button>`), dots = all('i', steps);
    const at = () => Math.round(trio.scrollLeft / (trio.clientWidth || 1)), mark = () => dots.forEach((d, i) => d.classList.toggle('on', i === at()));
    all('button', steps).forEach((b, i) => b.addEventListener('click', () => trio.scrollTo({ left: (at() + (i ? 1 : -1) + pairs.length) % pairs.length * trio.clientWidth, behavior: 'smooth' })));
    trio.addEventListener('scroll', mark, { passive: true }); trio.after(steps); dots[0].classList.add('on');
    const text = q('.section-subtitle', hof), cut = text.textContent.indexOf('. ') + 1;
    if (cut) text.innerHTML = `<span class="ph-wide">${text.textContent}</span><span class="ph-only">Mỗi ngọn đèn là một bạn đạt Writing 8.0. Em chạm vào đèn để xem tin nhắn báo điểm.</span>`;
    const view = q('.p27-view', hof); let x = 0, y = 0, one = false;
    view.addEventListener('touchstart', e => { one = e.touches.length === 1; x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
    view.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y; if (one && (window.visualViewport?.scale || 1) < 1.05 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) q(`[data-step="${dx < 0 ? 1 : -1}"]`, view).click(); });
  }

  /* Questions: the answer opens right under the question that was touched */
  all('.p27-asks, .o27-asks').forEach(list => {
    const chat = list.parentElement, log = q('.p27-log, .o27-log', chat), more = q('.p27-more a, .o27-more a', chat), asks = all('button', list), ans = add('div', 'ph-ans', ''); ans.id = 'ph-answer';
    const show = b => { asks.forEach(o => o.setAttribute('aria-expanded', o === b)); if (!b) return ans.remove(); ans.innerHTML = [...log.children].filter(p => !p.matches('.me')).map(p => `<p>${p.innerHTML}</p>`).join(''); b.after(ans); };
    list.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !phone.matches) return; const top = b.getBoundingClientRect().top; show(b.getAttribute('aria-expanded') === 'true' ? null : b); scrollBy({ top: b.getBoundingClientRect().top - top, behavior: 'instant' }); });
    if (more) { const m = more.cloneNode(true); m.className = 'ph-only ph-more'; list.append(m); }
    const start = () => { if (phone.matches) show(asks[0]); else { ans.remove(); asks.forEach(b => b.removeAttribute('aria-expanded')); } }; phone.addEventListener('change', start); start();
  });
})();
