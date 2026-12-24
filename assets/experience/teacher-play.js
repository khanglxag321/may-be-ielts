(() => {
  const HOOK = '<svg class="tp-hook" viewBox="0 0 34 52" fill="none" aria-hidden="true"><defs><linearGradient id="tpm" x1="0" x2="1"><stop stop-color="#79828f"/><stop offset=".42" stop-color="#f6f8fa"/><stop offset="1" stop-color="#7b8592"/></linearGradient></defs><rect x="3" y="2" width="28" height="9" rx="3" fill="url(#tpm)"/><path d="M17 11v7" stroke="url(#tpm)" stroke-width="7"/><path d="M17 19c-7 0-9 5-9 11s3 14 9 14 9-7 9-12" stroke="url(#tpm)" stroke-width="4.500" stroke-linecap="round"/></svg>';
  const section = document.querySelector('#lecturers');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const read = row => {
    const info = row.querySelector('.lecturer-info'), photo = row.querySelector('.portrait-frame img'), cert = row.querySelector('.certificate-frame img');
    const badge = info.querySelector('.lecturer-badge').textContent.trim(), name = info.querySelector('.lecturer-name').textContent.trim();
    const scores = info.querySelector('.lecturer-score').textContent.split('|').map(s => s.trim().match(/^(.+) ([\d.]+)$/)).map(m => [m[1], m[2]]);
    const dl = `<dl class="tp-scores">${scores.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
    for (const a of info.querySelectorAll('.social-links a')) {
      const label = a.href.includes('facebook') ? 'Facebook' : a.href.includes('tiktok') ? 'TikTok' : '';
      if (label) a.insertAdjacentHTML('beforeend', `<span>${label}</span>`);
    }
    const stats = row.querySelector('.teacher-stats');
    if (stats) { stats.insertAdjacentHTML('afterbegin', '<small>Clip TikTok nổi bật</small>'); info.querySelector('.social-links').after(stats); }
    const speaking = row.classList.contains('lecturer-row-speaking');
    return { id: row.id.replace('teacher-', ''), row, info, photo, cert, badge, name, scores, dl, skill: speaking ? 'Speaking' : 'Writing',
      photoSrc: photo.dataset.stage || photo.dataset.full || photo.src, certSrc: (cert.srcset.match(/(\S+) 960w/) || [0, cert.src])[1] };
  };
  const zoom = (d, key, cls, alt) => `<button type="button" class="tp-zoom ${cls}" data-zoom="${key}" aria-label="${alt}"><img loading="lazy" decoding="async" ${key === 'cert' ? `srcset="${d.cert.srcset}" sizes="(max-width: 700px) 130px, 380px" ` : ''}src="${d[key + 'Src']}" alt=""></button>`;
  const wire = (root, d) => root.querySelectorAll('[data-zoom]').forEach(b => b.addEventListener('click', () => { const img = d[b.dataset.zoom]; (img.closest('a') || img).click(); }));
  const stash = (d, node) => { const keep = document.createElement('div'); keep.hidden = true; keep.append(...d.row.childNodes); d.row.append(node, keep); };
  const looks = {
    badge(d) {
      d.row.classList.add('tp', 'tp-badge', `tp-${d.id}`);
      const wall = document.createElement('div'); wall.className = 'tp-wall';
      const main = d.scores.find(s => s[0] === d.skill);
      wall.innerHTML = `<div class="tp-charm" aria-hidden="true"><span class="tp-bee"></span></div>
        <div class="tp-hang"><span class="tp-strap" aria-hidden="true">may(be)ielts.</span>${HOOK}
        <button type="button" class="tp-card" aria-pressed="false" aria-label="Lật thẻ của ${d.name}"><span class="tp-turn">
          <span class="tp-face tp-front"><img src="${d.photoSrc}" alt=""><b>${d.name}</b><span>Giáo viên ${d.skill}</span><em>${main[1]}</em></span>
          <span class="tp-face tp-back"><img src="${d.certSrc}" alt=""></span></span></button></div>
        <button type="button" class="tp-flip">Xem bảng điểm</button>`;
      d.info.querySelector('.lecturer-score').insertAdjacentHTML('afterend', d.dl);
      stash(d, wall); wall.after(d.info);
      const card = wall.querySelector('.tp-card'), flip = wall.querySelector('.tp-flip');
      const turn = () => { const on = card.getAttribute('aria-pressed') !== 'true'; card.setAttribute('aria-pressed', on); flip.textContent = on ? 'Xem ảnh giáo viên' : 'Xem bảng điểm'; };
      card.addEventListener('click', turn); flip.addEventListener('click', turn);
      // Two damped pendulums: the badge and, on a shorter cord, the Bee.
      const p = [{ a: 0, v: 0, k: 16, c: 1.1, n: '--a', max: 13 }, { a: 0, v: 0, k: 25, c: .9, n: '--b', max: 20 }];
      let frame = 0, last = 0, x = null;
      const step = now => {
        const dt = Math.min(.032, (now - last) / 1000 || .016); last = now;
        for (const q of p) { q.v += (-q.k * q.a - q.c * q.v) * dt; q.a = Math.max(-q.max, Math.min(q.max, q.a + q.v * dt)); wall.style.setProperty(q.n, q.a.toFixed(2) + 'deg'); }
        frame = p.some(q => Math.abs(q.a) > .03 || Math.abs(q.v) > .1) ? requestAnimationFrame(step) : 0;
      };
      const push = f => { if (calm.matches) return; p[0].v += f; p[1].v += f * 1.7; if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); } };
      wall.addEventListener('pointermove', e => { if (x !== null) push(Math.max(-9, Math.min(9, (x - e.clientX) * .35))); x = e.clientX; });
      wall.addEventListener('pointerleave', () => { x = null; });
      new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { push(30); o.disconnect(); } }), { threshold: .4 }).observe(wall);
    },
    mag(d) {
      d.row.classList.add('tp', 'tp-mag', `tp-${d.id}`);
      const spread = document.createElement('div'); spread.className = 'tp-spread';
      const mast = d.badge.startsWith('may(') ? d.badge : d.name, main = d.scores.find(s => s[0] === d.skill);
      spread.innerHTML = `<div class="tp-cover" style="--mast:${Math.min(20, 150 / mast.length).toFixed(1)}cqw">${zoom(d, 'photo', '', `Xem ảnh ${d.name}`)}<span class="tp-mast" aria-hidden="true">${mast}</span>
          <div class="tp-lines"><strong>${d.name}</strong>Giáo viên ${d.skill}</div></div>
        <div class="tp-story"><div class="tp-num"><strong>${main[1]}</strong><span>IELTS<br>${d.skill}</span></div>${zoom(d, 'cert', 'tp-insert', `Xem bảng điểm của ${d.name}`)}</div><span class="tp-bee" aria-hidden="true"></span>`;
      stash(d, spread); spread.querySelector('.tp-story').append(d.info); wire(spread, d);
      d.info.querySelector('.lecturer-name').insertAdjacentHTML('afterend', `<p style="margin:0 0 14px;font-weight:700;color:var(--d)">${d.scores.map(s => s.join(' ')).join(' · ')}</p>`);
    },
    roster(all) {
      const box = document.createElement('div');
      box.innerHTML = `<div class="tp-stage"></div><div class="tp-picks">${all.map((d, i) => `<button type="button" class="tp-pick tp tp-${d.id}" data-i="${i}"><span class="tp-bee" aria-hidden="true"></span><small>${d.skill}</small><span>${d.name.replace(/^Cô /, '')}</span></button>`).join('')}</div>`;
      const stage = box.firstElementChild, picks = [...box.querySelectorAll('.tp-pick')];
      all.forEach(d => {
        d.pics = document.createElement('div'); d.pics.className = 'tp-pics tp-in';
        d.pics.innerHTML = zoom(d, 'photo', 'tp-photo', `Xem ảnh ${d.name}`) + zoom(d, 'cert', 'tp-sheet', `Xem bảng điểm của ${d.name}`);
        d.info.querySelector('.lecturer-score').insertAdjacentHTML('afterend', d.dl); d.info.classList.add('tp-in'); wire(d.pics, d);
      });
      const show = i => { box.className = `tp-roster tp tp-${all[i].id}`; stage.dataset.teacher = all[i].id === 'quynh' ? 'kem' : all[i].id; stage.replaceChildren(all[i].pics, all[i].info); picks.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); section.style.setProperty('--now', getComputedStyle(box).getPropertyValue('--t')); };
      picks.forEach((b, i) => b.addEventListener('click', () => show(i)));
      section.querySelector('.teacher-group-nav').hidden = true; section.querySelector('.teacher-group-nav').style.display = 'none';
      section.querySelectorAll('#writing-team, #speaking-team').forEach(n => { n.style.display = 'none'; });
      section.querySelector('.teacher-group-nav').after(box); show(0);
    }
  };
  window.teacherPlay = look => {
    section.classList.add('tp-on');
    const all = [...section.querySelectorAll('.lecturer-row')].map(read);
    const order = ['bach', 'nhi', 'khang', 'binh-an', 'cici', 'quynh']; all.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
    look === 'roster' ? looks.roster(all) : all.forEach(looks[look]);
  };
})();
