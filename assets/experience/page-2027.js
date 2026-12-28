(() => {
  const q = s => document.querySelector(s), make = (cls, html) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; return d; };
  const press = (list, on) => list.forEach(b => b.setAttribute('aria-pressed', b === on));

  /* Benefits: a desk with the things a student gets */
  const features = q('#features'); features.classList.add('p27-on');
  const BEES = ['100% 50%', '100% 0%', '0% 0%', '50% 0%', '0% 100%'];
  const stamps = (n, cols, first, title) => `<div class="p27-o p27-card" style="--n:${cols}"><b>${title}</b><div>${Array.from({ length: n }, (_, i) => `<i${i >= first ? ' class="alt"' : ''} style="--k:${i};--bee:${BEES[i % 5]}"></i>`).join('')}</div></div>`;
  const laptop = '<div class="p27-o p27-lap"><div><img src="assets/page27/maybe-study-film-s.webp" alt=""><i></i></div></div>', coupon = '<div class="p27-o p27-coupon">Học lại chỉ<b>30%</b>học phí gốc</div>';
  const open = (id, text) => `<button type="button" data-go="${id}">${text}</button>`, study = `${open('studyDialog', 'Xem phim giới thiệu')}<a href="https://maybestudy.com/demo/" target="_blank" rel="noopener">Dùng thử miễn phí</a>`;
  // each benefit: figure, rest of the title, description, small facts, links, the thing on the desk, its place [x, y, turn, layer, size when picked]
  const kits = {
    writing: [
      ['15', 'buổi, đi hết các dạng bài', 'Mỗi cặp gồm Task 1, Task 2 rồi một buổi luyện cả hai. Học xong có thể thi ngay.', [['5', 'cặp dạng bài'], ['3', 'buổi mỗi cặp']], open('curriculumDialog', 'Xem lộ trình 15 buổi'), stamps(15, 5, 10, 'Thẻ học Writing · 15 buổi'), [28, 408, -5, 4, 1.6]],
      ['20', 'bài được sửa từng câu', 'Giáo viên chấm thẳng trên Google Docs, sửa tới đâu giải thích tới đó.', [['15', 'bài theo buổi'], ['5', 'bài sau khóa']], open('feedbackDialog', 'Xem bài chấm thật'), '<div class="p27-o p27-sheet" lang="en"><b lang="vi">Task 1 · đã chấm</b>In terms of India, electricity from fossil fuel <del>contributed to</del> <ins>accounted for</ins> 82% of the entire quantity of electricity produced. <del>next</del> <ins>Next</ins> came hydro power and nuclear power, accounting for 14% and 4%, in that order.</div>', [26, 44, -7, 1, 1.7]],
      ['4', 'kỹ năng trong tài khoản Maybe Study', 'Kèm Writing Package trị giá 3.000.000đ:', [['100', 'video lên ý'], ['100', 'outline'], ['100', 'bài mẫu']], study, laptop, [190, 84, 2, 2, 1.32]],
      ['8', 'cuốn tài\u00a0liệu Writing', 'Em đọc cả ba loại trong tài khoản Maybe Study. Playbook được tặng vào cuối khóa.', [['3', '<span><strong>Playbook</strong> ôn lại từng dạng bài</span>'], ['2', '<span><strong>Cấu trúc thực chiến</strong> đưa ngữ pháp vào\u00a0bài</span>'], ['3', '<span><strong>Samples</strong> bài mẫu Task\u00a01 và Task\u00a02</span>']], open('playbookDialog', 'Mở xem từng cuốn'), `<div class="p27-o p27-books">${['bach', 'mau-task2', 'cttc-nhi'].map(n => `<img class="${n}" src="assets/page27/playbook-${n}.webp?v=20261228-1" alt="">`).join('')}</div>`, [368, 372, 3, 5, 1.6]],
      ['30%', 'học phí khi học lại', 'Chưa thi vội thì học lại lớp cùng trình độ. Lên lớp Master của thầy Bách cũng được giảm 30%.', [], '', coupon, [524, 26, 9, 3, 2.1]]],
    speaking: [
      ['18', 'buổi học và luyện nói', '', [['8', 'buổi 90 phút với giáo viên Speaking 8.0–\u20608.5'], ['10', 'buổi 60 phút luyện nói cùng mentor 7.0–\u20607.5']], '', stamps(18, 6, 8, 'Thẻ học Speaking · 18 buổi'), [34, 418, -5, 4, 1.6]],
      ['1', 'tài khoản ELSA Premium', 'Em được cấp ELSA Speech Analyzer Premium và hướng dẫn cách dùng để tự luyện ngoài giờ.', [], '', `<div class="p27-o p27-elsa">ELSA<small>Speech Analyzer Premium</small><div>${[34, 70, 112, 60, 96, 128, 74, 40, 62].map((h, k) => `<i style="--h:${h};--k:${k}"></i>`).join('')}</div></div>`, [470, 262, 7, 5, 1.5]],
      ['4', 'kỹ năng trong tài khoản Maybe Study', 'Kèm Writing Package trị giá 3.000.000đ và kho ôn tập.', [], study, laptop, [110, 92, -2, 2, 1.32]],
      ['30%', 'học phí khi học lại', 'Chưa thi vội thì học lại lớp cùng trình độ. Em cũng có thể đăng ký thêm giờ luyện cùng mentor.', [], '', coupon, [522, 28, 9, 3, 2.1]]]
  };
  const scale = new ResizeObserver(list => list.forEach(e => e.contentRect.width && e.target.firstElementChild.style.setProperty('--s', e.contentRect.width / 720)));
  const arrive = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('p27-wait'); arrive.unobserve(e.target); } }), { threshold: .25 });
  for (const [skill, kit] of Object.entries(kits)) {
    const desk = make('p27 p27-desk', `<ul class="p27-kit">${kit.map(([n, name, text, facts, links], i) => `<li><h3><button type="button" aria-expanded="false" aria-controls="p27-${skill}-${i}"><b>${n}</b> <span>${name}</span></button></h3><div class="p27-fold" id="p27-${skill}-${i}"><div>${text ? `<p>${text}</p>` : ''}${facts.length ? `<ul class="p27-facts">${facts.map(f => `<li><b>${f[0]}</b> ${f[1]}</li>`).join('')}</ul>` : ''}${links ? `<div class="p27-links">${links}</div>` : ''}</div></div></li>`).join('')}</ul><div class="p27-stage p27-wait" aria-hidden="true"><div class="p27-table">${kit.map(k => k[5]).join('')}</div></div>`);
    const rows = [...desk.querySelectorAll('.p27-kit > li')], things = [...desk.querySelectorAll('.p27-o')], stage = desk.querySelector('.p27-stage');
    // the open row and the thing in front always match; front = false keeps the whole desk in view
    const pick = (i, front = true) => { stage.classList.toggle('p27-front', front && i >= 0); rows.forEach((r, n) => { r.classList.toggle('on', n === i); r.querySelector('h3 button').setAttribute('aria-expanded', n === i); }); things.forEach((t, n) => t.classList.toggle('on', n === i)); };
    things.forEach((t, i) => { const [x, y, r, z, big] = kit[i][6]; t.style.cssText += `;--x:${x}px;--y:${y}px;--r:${r}deg;--z:${z};--big:${big}`; t.addEventListener('click', () => pick(t.classList.contains('on') && stage.classList.contains('p27-front') ? -1 : i)); });
    rows.forEach((r, i) => r.querySelector('h3 button').addEventListener('click', () => pick(r.classList.contains('on') ? -1 : i)));
    pick(0, false);
    q(`#features-${skill} .features-grid`).after(desk); scale.observe(stage); arrive.observe(stage);
  }
  features.addEventListener('click', e => { if (e.target.closest('.p27-lap i')) return q('[data-privilege-open="studyDialog"]').click(); const b = e.target.closest('[data-go]'); if (b) q(`[data-privilege-open="${b.dataset.go}"]`).click(); });

  /* Schedule: both prices, real deadline and real seats, all read from the existing rules and rows */
  const schedule = q('#schedule'); schedule.classList.add('p27-on');
  const DAY = 864e5, today = () => MaybeSchedule.todayInVietnam(), days = iso => Math.round((Date.parse(iso) - Date.parse(today())) / DAY), dm = iso => iso.slice(8) + '/' + iso.slice(5, 7), vnd = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.') + 'đ';
  const same = (a, b) => MaybeSchedule.normalizeCode(a) === MaybeSchedule.normalizeCode(b);
  const priceOf = row => { // null when the class has no two-step price
    const info = MaybeSchedule.parse(row.MaLop), start = MaybeSchedule.date(row.KhaiGiang, info?.month || today().slice(0, 7));
    if (!info || info.program !== 'write') return null;
    const p = MaybeSchedule.tuitionPlan(start, row.MaLop, row.HocPhiUuDai, row.HocPhiGoc, today());
    return p && p.middle === null ? { ...p, start, deal: p.active === 0, left: days(p.fullStartIso) } : null;
  };
  const opens = iso => { const n = days(iso); return n === 1 ? 'Khai giảng ngày mai' : n > 1 && n <= 10 ? `Khai giảng sau ${n} ngày` : ''; };
  const nearest = () => registrationRows.map(priceOf).filter(x => x && x.deal).sort((a, b) => a.left - b.left)[0];
  const priceTag = (row, card) => {
    const p = priceOf(row); if (!p) return null;
    if (card && p.deal) { const near = opens(p.start), own = p.left !== nearest()?.left && `Giá ưu đãi đến hết ${dm(p.earlyIso)}`; return make('p27-price hot', `<b>${vnd(p.lowest)}<s>${vnd(p.original)}</s></b>${near || own ? `<small${near ? ' class="near"' : ''}>${near || own}</small>` : ''}`); } // the red band above already tells the deadline
    if (!p.deal) return make('p27-price', `<b>${vnd(p.original)}</b><small class="near">${opens(p.start)}</small>`);
    return make('p27-price hot', `<em>${p.left === 1 ? 'Ngày cuối giá ưu đãi' : `Ưu đãi còn ${p.left} ngày`}</em><b>${vnd(p.lowest)}<s>${vnd(p.original)}</s></b><small>Từ ${dm(p.fullStartIso)} tăng ${vnd(p.original - p.lowest)}</small>`);
  };
  const seats = (left, all) => make('p27-seats' + (left && left <= 3 ? ' few' : ''), `<b>${!left ? 'Hết chỗ' : left <= 3 ? `Chỉ còn ${left} chỗ` : `Còn ${left}/${all} chỗ`}</b><div aria-hidden="true">${Array.from({ length: all }, (_, i) => `<i${i < all - left ? ' class="x"' : ''}></i>`).join('')}</div>`);
  const dress = () => schedule.querySelectorAll('tr[data-experience-class]').forEach(tr => {
    const [code, who] = decodeURIComponent(tr.dataset.experienceClass).split('|'), row = registrationRows.find(r => same(r.MaLop, code) && r.GiangVien === who);
    const fee = tr.querySelector('.schedule-fee');
    if (row && !fee.querySelector('.p27-price')) {
      const full = fee.querySelector('.speaking-price > strong')?.textContent, near = opens(MaybeSchedule.date(row.KhaiGiang, MaybeSchedule.parse(row.MaLop)?.month));
      const tag = /^MBSpeak/i.test(row.MaLop) && full ? make('p27-price', `<b>${full}</b><small>Đã học Writing: <strong>${fee.querySelector('.speaking-offer strong').textContent}</strong></small>${near ? `<small class="near">${near}</small>` : ''}`) : priceTag(row, true);
      if (tag) { fee.prepend(tag); fee.classList.add('p27-priced'); }
    }
    const cell = tr.querySelector('td:last-child'), stack = cell.querySelector('.cf-slot-stack') || cell, m = (cell.getAttribute('aria-label') || '').match(/(\d+) trên (\d+)/);
    if (stack.querySelector('.p27-seats')) return;
    const left = m ? +m[1] : 0, all = m ? +m[2] : 0;
    stack.prepend(seats(left, all));
  });
  schedule.querySelectorAll('tbody').forEach(b => new MutationObserver(() => refresh()).observe(b, { childList: true })); new MutationObserver(() => refresh()).observe(q('#registerTeacher'), { childList: true });
  const band = make('p27-deal', ''), bar = make('p27-bar', ''); band.hidden = true;
  schedule.querySelector('.schedule-filter-shell').before(band); document.body.append(bar);
  const deals = () => { // the nearest price deadline among the classes still open
    const p = nearest(), last = p && new Date(Date.parse(p.fullStartIso) - DAY).toISOString().slice(0, 10);
    band.hidden = !p; band.style.display = p ? '' : 'none';
    if (p) band.innerHTML = `<b>${p.left}<small>ngày</small></b><p><strong>Giá ưu đãi ${vnd(p.lowest)} cho lớp Writing tháng ${+p.start.slice(5, 7)}</strong>Đăng ký đến hết ${dm(last)}, sau đó là ${vnd(p.original)}.</p>`;
    bar.innerHTML = p ? `<span>Writing <b>${vnd(p.lowest)}</b> <i>còn ${p.left} ngày ưu đãi</i></span><a href="#schedule">Chọn lớp</a>` : '<span>Lớp sắp khai giảng còn chỗ</span><a href="#schedule">Chọn lớp</a>';
  };
  const refresh = () => { dress(); deals(); }; setTimeout(refresh);
  /* One head: the skill sits beside the title, the count is only said aloud where the tickets show it anyway */
  schedule.querySelector('.section-heading').append(schedule.querySelector('.schedule-skill-tabs'));
  const say = q('#scheduleFilterResult'), count = () => say.classList.toggle('p27-count', /^\d+ lớp/.test(say.textContent)); new MutationObserver(count).observe(say, { childList: true, characterData: true, subtree: true }); count();
  /* "Xem lớp": the summary a student checks before enrolling, with the same price and seats as the ticket */
  const sheet = q('#classFlowDialog'), brief = () => {
    if (!sheet.open) return;
    const code = sheet.querySelector('.schedule-code'), who = sheet.querySelector('.cf-teacher').textContent, plain = code && code.textContent.trim();
    const row = plain && registrationRows.find(r => same(r.MaLop, plain) && r.GiangVien === who), box = sheet.querySelector('.cf-pricing'), tag = row && priceTag(row);
    box.querySelectorAll('.p27-price, .p27-seats').forEach(n => n.remove()); box.classList.toggle('p27-brief', !!tag);
    if (tag) box.querySelector('.cf-price-label').before(tag);
    const m = sheet.querySelector('.cf-availability strong').textContent.match(/(\d+) \/ (\d+)/);
    if (m) sheet.querySelector('.cf-availability').after(seats(+m[1], +m[2]));
  };
  new MutationObserver(brief).observe(sheet, { attributes: true, attributeFilter: ['open'] }); document.addEventListener('maybe:schedule-updated', () => queueMicrotask(brief));
  sheet.classList.add('p27-sum');

  /* Phones: the teachers stand in the open instead of behind the filter button */
  const who = q('#scheduleTeacherFilter'), row27 = make('p27-who', ''), shell = schedule.querySelector('.schedule-filter-shell'); row27.setAttribute('role', 'group'); row27.setAttribute('aria-label', 'Chọn giáo viên'); shell.prepend(row27);
  const people = () => { row27.innerHTML = [...who.children].filter(b => !b.hidden).map(b => `<button type="button" data-w="${b.dataset.teacherFilter}" aria-pressed="${b.getAttribute('aria-pressed')}">${b.textContent.trim().replace('Lan Trinh', 'Cici')}</button>`).join(''); };
  row27.addEventListener('click', e => { const b = e.target.closest('button'); if (b) who.querySelector(`[data-teacher-filter="${b.dataset.w}"]`).click(); });
  new MutationObserver(people).observe(who, { subtree: true, attributes: true, attributeFilter: ['aria-pressed', 'hidden'] }); people();

  const quiet = new Set(), hush = new IntersectionObserver(list => { list.forEach(e => quiet[e.isIntersecting ? 'add' : 'delete'](e.target)); bar.classList.toggle('show', !quiet.size); }, { rootMargin: '-5% 0px' });
  ['#hero', '#recordings', '#schedule', '#register', 'footer'].forEach(s => q(s) && hush.observe(q(s))); // these already hold a button of their own

  setTimeout(() => (innerWidth <= 700 ? ['#lecturers', '#halloffame', '#faq'] : ['.p27-albums']).forEach(s => hush.observe(q(s))));

  /* Hall of Fame: one lantern for each 8.0 */
  const hof = q('#halloffame'), pic = n => `assets/hall-of-fame/hd/result-${n}.webp`;
  const lamp = (cls, style, text, label, i) => `<button type="button" class="p27-lamp ${cls}" data-light="${i}" aria-label="${label}" style="${style}"><span><img src="assets/page27/den-troi-${i % 3 + 1}.webp" alt="" width="444" height="572" loading="lazy" decoding="async"><b>${text}</b></span></button>`;
  const trio = [['040', '5.5', 'Từ 19/10 đến 20/12/2024', 14], ['041', '7.0', 'Từ 17/03 đến 19/05/2025', 50], ['048', '6.5', 'So với lần thi trước', 86]];
  const far = ['110', '058', '057', '056', '055', '053', '052', '051', '050', '049', '047', '046', '045', '043', '042', '038', '036'];
  const spots = [[3, 4, 50], [31, 2, 58], [37, 21, 44], [64, 3, 60], [69, 24, 42], [98, 3, 54], [30, 37, 56], [67, 44, 58], [0, 33, 42], [99, 32, 46], [42, 7, 38], [59, 17, 38], [27, 21, 38], [75, 11, 42], [71, 62, 44], [64, 70, 48], [-2, 62, 40]];
  const wall = make('p27', `
    <div class="p27-sky p27-wait">${far.map((n, i) => lamp('far', `--x:${spots[i][0]}%;--y:${spots[i][1]}%;--w:${spots[i][2]}px;--t:${4 + i % 5}s;--d:-${i * .7}s;transition-delay:${i * 45}ms`, '8.0', 'Writing 8.0, xem tin nhắn báo điểm', i + 3)).join('')}
    <div class="p27-trio">${trio.map((r, i) => `<div class="p27-pair">${lamp('near', `--x:${r[3]}%;--y:${[76, 52, 76][i]}px;--w:${[158, 178, 158][i]}px;--t:${6 + i}s;--d:-${i * 2}s`, `8.0<small>từ ${r[1]}</small>`, `Writing từ ${r[1]} lên 8.0, xem tin nhắn báo điểm`, i)}<button type="button" class="p27-letter" data-light="${i}" style="--x:${r[3]}%"><img src="assets/page27/thu-${r[0]}-net.webp" alt="Tin nhắn báo điểm Writing 8.0" loading="lazy"><span>${r[2]}</span></button></div>`).join('')}</div></div>
    <div class="p27-albums"><button type="button" data-a="high"><b>24+</b><span>bạn đạt Writing 8.0 trở lên<small>Xem album</small></span></button><button type="button" data-a="lower"><b>150+</b><span>bạn đạt Writing <span style="white-space:nowrap">6.5–7.5</span><small>Xem album</small></span></button><a href="#schedule">Chọn lớp của em</a></div>`);
  const view = document.createElement('dialog'); view.className = 'p27-view'; view.setAttribute('aria-label', 'Tin nhắn báo điểm Writing 8.0'); view.innerHTML = '<img alt="Tin nhắn báo điểm Writing 8.0 của học viên"><div><button type="button" data-step="-1">Trước</button><button type="button" data-step="1">Tiếp</button><button type="button" data-step="0">Đóng</button></div>';
  const lights = [...trio.map(r => r[0]), ...far]; let lit = 0; const light = i => { lit = (i + lights.length) % lights.length; view.firstElementChild.src = pic(lights[lit]); };
  view.addEventListener('click', e => { const s = e.target.dataset.step; if (s === '0' || e.target === view) view.close(); else if (s) light(lit + +s); });
  wall.addEventListener('click', e => { const l = e.target.closest('[data-light]'), a = e.target.closest('[data-a]'); if (l) { light(+l.dataset.light); view.showModal(); } if (a) hof.querySelector(`[data-hof-album="${a.dataset.a}"]`).click(); });
  hof.classList.add('p27-on'); hof.append(view); hof.querySelector('.hof-grid').after(wall); arrive.observe(wall.querySelector('.p27-sky'));
  hof.querySelector('.section-subtitle').textContent = 'Mỗi ngọn đèn 8.0 là một bạn đạt Writing 8.0, bấm vào để xem tin nhắn báo điểm. Những đốm sáng phía xa là hơn 150 bạn đạt 6.5 đến 7.5.';

  /* FAQ */
  const faq = q('#faq'), items = [1, 2, 3, 4, 5, 6].map(n => [q(`#faq-question-${n} span`).textContent.trim(), [...q(`#faq-answer-${n} .faq-answer-inner`).children].map(p => p.innerHTML)]);
  const chat = make('p27 p27-chat', `<div class="p27-asks">${items.map(i => `<button type="button">${i[0]}</button>`).join('')}</div><div class="p27-win"><div class="p27-top"><span class="p27-ava" aria-hidden="true"></span>may(be)ielts.</div><div class="p27-log" aria-live="polite"></div><div class="p27-more"><a class="p27-btn alt" href="#register">Hỏi điều khác</a></div></div>`);
  const ab = [...chat.querySelectorAll('.p27-asks button')], ask = i => { press(ab, ab[i]); chat.querySelector('.p27-log').innerHTML = `<p class="me">${items[i][0]}</p>${items[i][1].map((h, n) => `<p class="bee" style="--n:${n + 1}">${h}</p>`).join('')}`; };
  ab.forEach((b, i) => b.addEventListener('click', () => { ask(i); if (innerWidth < 1000) chat.querySelector('.p27-win').scrollIntoView({ block: 'center', behavior: 'smooth' }); })); ask(0);
  faq.classList.add('p27-on'); faq.querySelector('.faq-list').after(chat);

  /* Registration: one ticket. The list picks class and teacher in one press, the Bees on the edge narrow it to one teacher, the stub takes the student's details.
     The two selects stay in the form (hidden) and keep the values that are sent. */
  const reg = q('#register'), form = q('#registrationForm'), teacher = q('#registerTeacher'), course = q('#course'), guide = q('#enrollment-guide'), st = q('#registerStatus'), box = id => q('#' + id).closest('.form-group'); reg.classList.add('en-on');
  const TEAM = { bach: ['Hồ Bách', '100% 50%', 'bach'], nhi: ['Tuệ Nhi', '100% 0%', 'nhi'], khang: ['Gia Khang', '0% 0%', 'khang'], cici: ['Cici', '50% 0%', 'cici'], kem: ['Kem', '0% 100%', 'quynh'] }, LEVEL = { bach: 'Master Writing 6.5 → 7.5+', nhi: 'Writing 6.0 → 7.0–7.5+', khang: 'Writing 5.0 → 6.5–7.0+' }; // the schedule's own headings
  const esc = v => String(v ?? '').replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), key = v => MaybeSchedule.teacher(v), nameOf = v => TEAM[key(v)]?.[0] || v, WAIT = 'Chờ lịch mới | ';
  const step = (n, text) => { const h = document.createElement('h3'); h.className = 'en-step'; h.innerHTML = `<b>Bước ${n}</b><span>${text}</span>`; return h; };

  /* Two ways, one is enough: a real switch, so only one of them is ever on screen */
  const ways = make('en-ways', '<p id="en-ways">Có 2 cách đăng ký, em chọn một cách là đủ:</p><div role="tablist" aria-labelledby="en-ways"><button type="button" role="tab" id="en-tab-form" aria-controls="en-form"><b>Gửi form</b><span>Team nhắn em trước</span></button><button type="button" role="tab" id="en-tab-chat" aria-controls="enrollment-guide"><b>Nhắn giáo viên</b><span>Không cần gửi form</span></button></div>');
  const tabs = [...ways.querySelectorAll('button')], panels = [form.parentNode, guide]; panels[0].id = 'en-form';
  const way = n => tabs.forEach((t, i) => { t.setAttribute('aria-selected', i === n); t.tabIndex = i === n ? 0 : -1; panels[i].hidden = i !== n; });
  panels.forEach((p, i) => { p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', tabs[i].id); });
  tabs.forEach((t, i) => { t.addEventListener('click', () => way(i)); t.addEventListener('keydown', e => { if (/^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); way(1 - i); tabs[1 - i].focus(); } }); });
  document.addEventListener('click', e => { const a = e.target.closest('a[href="#register"], a[href="#enrollment-guide"]'); if (!a) return; const chat = a.hash !== '#register'; way(+chat); if (chat) { e.preventDefault(); reg.scrollIntoView({ behavior: 'smooth' }); } });
  q('.register-copy > .section-subtitle').replaceWith(ways); way(+(location.hash === '#enrollment-guide'));

  const cast = make('en-cast', ''), body = make('en-body', ''), stub = make('en-stub', ''), ticket = make('en-ticket', ''), note = make('en-note', ''), cards = make('en-cards', ''), swap = make('en-swap', '<button type="button">Đổi lớp khác</button>'), face = make('en-face', ''), fields = make('en-fields', ''), old = form.querySelector('.register-course-fields');
  const pass = make('en-stub', `<p class="en-brand">may(be)ielts.</p><dl><div><dt>Học viên</dt><dd data-f="name"></dd></div><div class="en-day"><dt>Khai giảng</dt><dd data-f="day"></dd></div><div><dt>Lịch học</dt><dd data-f="when"></dd></div><div><dt>Lớp</dt><dd data-f="code"></dd></div><div><dt>Học phí</dt><dd data-f="fee"></dd></div></dl>`); // the stub that comes back stamped
  cast.setAttribute('role', 'group'); cast.setAttribute('aria-label', 'Xem lớp theo giáo viên'); cards.setAttribute('role', 'group'); cards.setAttribute('aria-label', 'Chọn lớp'); face.setAttribute('aria-live', 'polite'); teacher.tabIndex = course.tabIndex = -1;
  ['name', 'phone', 'fb-link', 'email'].forEach(id => fields.append(box(id))); old.classList.add('en-real'); old.append(...old.querySelectorAll('label, select'));
  body.append(old, step(1, 'Chọn lớp em muốn học'), note, cards, swap, q('#registerScheduleNotice')); const after = form.querySelector('.register-form-note'); after.textContent = 'Gửi xong là được rồi, em không cần nhắn thêm. Team sẽ liên hệ qua Facebook hoặc Zalo để tư vấn và hướng dẫn em đặt cọc.';
  stub.append(face, step(2, 'Điền thông tin của em'), fields, q('#registerSubmitButton'), st, after); ticket.append(body, stub); form.prepend(cast, ticket);

  const picked = on => reg.classList.toggle('en-picked', on);
  let chose = false; sheet.querySelector('.cf-choose').addEventListener('click', () => { chose = true; way(0); });
  sheet.addEventListener('close', () => setTimeout(() => { // the class is already chosen: land on the ticket
    if (!chose) return; chose = false; only = ''; picked(!!course.value); deal();
    if (innerWidth <= 1000) ticket.scrollIntoView({ block: 'start', behavior: 'instant' }); // a long smooth scroll is slow on weak phones
  }, 60));

  const small = matchMedia('(max-width: 600px)'), valueOf = r => MaybeSchedule.normalizeCode(r.MaLop) + ' | ' + r.GiangVien, rowOf = v => registrationRows.find(r => valueOf(r) === v), startOf = r => MaybeSchedule.date(r.KhaiGiang, MaybeSchedule.parse(r.MaLop)?.month) || '', dot = iso => dm(iso).replace('/', '.'), dayOf = r => startOf(r) ? dot(startOf(r)) : r.KhaiGiang;
  const when = r => r.LichHoc.replace(/:00/g, '').replace(/ \+ Thứ /g, ' + ').replace(' (', ', ').replace(')', '').replace(/ (AM|PM) - /, ' - '), level = r => /^MBSpeak/i.test(r.MaLop) ? 'Speaking 5.0 → 6.5–7.0+' : LEVEL[key(r.GiangVien)] || 'Writing', skill = r => level(r).match(/^\D+/)[0].trim();
  let only = '', all = false, shown = '', shownFace = '';
  const fill = () => {
    const row = rowOf(course.value), wait = course.value.startsWith(WAIT), fee = row && priceOf(row), who = nameOf(teacher.value), price = row && (fee ? vnd(fee.deal ? fee.lowest : fee.original) : row.HocPhiGoc), till = fee?.deal && fee.earlyIso < startOf(row) ? dm(fee.earlyIso) : ''; // a deadline after the first lesson would only confuse
    if (!row) picked(false); // the class filled up or the form was sent
    ticket.dataset.t = row || wait ? key(teacher.value) : only ? key(only) : '';
    const html = row ? `<b>${esc(dayOf(row))}</b><p><strong>${skill(row)}, ${esc(who)}</strong>${esc(when(row))}<br>${esc(price)}${till ? ` đến hết ${till}` : ''}</p>` : wait ? `<p><strong>Chờ lớp mới của ${esc(who)}</strong>Có lịch, giáo viên sẽ báo em.</p>` : '<p><strong>Vé của em đang trống</strong>Em chọn một lớp trong danh sách nhé.</p>';
    if (html !== shownFace) { shownFace = html; face.innerHTML = html; face.classList.remove('in'); if (row || wait) { void face.offsetWidth; face.classList.add('in'); } } // an empty stub has nothing to play, so no early layout while the page loads
    const v = { name: q('#name').value.trim(), day: wait ? 'Báo em khi có lịch' : row && dayOf(row), when: row && when(row), code: wait ? `Lớp mới của ${who}` : row && `${MaybeSchedule.normalizeCode(row.MaLop)}, ${who}`, fee: price };
    pass.classList.toggle('en-long', !row); pass.querySelectorAll('[data-f]').forEach(d => { d.textContent = v[d.dataset.f] || ''; d.parentNode.hidden = !d.textContent; });
    if (fee?.deal) pass.querySelector('[data-f="fee"]').innerHTML += ` <s>${vnd(fee.original)}</s>${till ? `<small>Ưu đãi đến hết ${till}</small>` : ''}`;
    cards.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === course.value));
    cast.classList.toggle('some', !!only); cast.querySelectorAll('button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.v === only); b.classList.toggle('on', b.dataset.v === (only || teacher.value)); });
    line.textContent = `Em chào thầy cô ạ. ${row ? `Em muốn đăng ký lớp ${skill(row)} khai giảng ngày ${dayOf(row).replace('.', '/')} (${when(row)}), nhờ mình hướng dẫn em đặt cọc với ạ.` : 'Em muốn tìm lớp IELTS phù hợp với mình, nhờ mình tư vấn giúp em với ạ.'}`;
  };
  const card = r => {
    const p = priceOf(r), left = parseSlotNumber(r.TongSlot) - parseSlotNumber(r.HocVien);
    return `<button type="button" data-v="${esc(valueOf(r))}" data-t="${key(r.GiangVien)}"><b>${esc(dayOf(r))}</b><span class="en-c"><strong>${level(r)}</strong><span><q>${esc(nameOf(r.GiangVien))}</q>, ${esc(when(r))}</span></span><span class="en-p"><strong>${p ? vnd(p.deal ? p.lowest : p.original) : esc(r.HocPhiGoc)}</strong>${p?.deal ? `<s>${vnd(p.original)}</s>` : ''}</span><span class="en-s${left <= 3 ? ' few' : ''}">${left <= 3 ? 'Chỉ còn' : 'Còn'} ${left} chỗ</span><i aria-hidden="true"></i></button>`;
  };
  const deal = () => { // the nearest classes first; one teacher's classes on top when a Bee is pressed
    const list = registrationRows.slice().sort((a, b) => startOf(a).localeCompare(startOf(b))), room = small.matches ? 4 : 6, mine = only ? list.filter(r => String(r.GiangVien).trim() === only) : [], who = nameOf(only);
    const cut = (from, n) => from.filter((r, i) => i < n || valueOf(r) === course.value); let html = '';
    if (teacher.disabled) html = q('#registerScheduleNotice').hidden ? '<p>Đang tải các lớp còn chỗ…</p>' : '';
    else if (!only) html = cut(list, all ? list.length : room).map(card).join('') + (list.length > room ? `<button type="button" class="en-more" aria-expanded="${all}">${all ? 'Thu gọn danh sách' : `Xem cả ${list.length} lớp còn chỗ`}</button>` : '');
    else {
      html = mine.map(card).join('') || `<button type="button" class="en-wait" data-v="${esc(WAIT + only)}" data-t="${key(only)}"><span class="en-c"><strong>${esc(who)} chưa có lớp mở</strong><span>Chọn mục này, có lịch mới giáo viên sẽ báo em.</span></span><i aria-hidden="true"></i></button>`;
      const others = small.matches ? [] : cut(list.filter(r => !mine.includes(r)), Math.max(0, room - Math.max(1, mine.length))); if (others.length) html += `<p class="en-else">Lớp của giáo viên khác</p>${others.map(card).join('')}`;
    }
    if (html !== shown) { shown = html; cards.innerHTML = html; }
    const tell = teacher.disabled ? '' : only ? `Đang xem lớp của ${esc(who)}. <button type="button">Xem tất cả</button>` : 'Bấm một bé Bee để xem riêng lớp của giáo viên đó.'; if (note.innerHTML !== tell) note.innerHTML = tell; fill();
  };
  const set = (el, v) => { el.value = v; el.dispatchEvent(new Event('change', { bubbles: true })); };
  const choose = v => { const who = v.startsWith(WAIT) ? v.slice(WAIT.length) : String(rowOf(v)?.GiangVien || '').trim(); if (teacher.value !== who) set(teacher, who); set(course, v); };
  const browse = v => { only = v; all = false; if (v && !teacher.value && !registrationRows.some(r => String(r.GiangVien).trim() === v)) choose(WAIT + v); else if (course.value.startsWith(WAIT) && course.value !== WAIT + v) set(teacher, ''); deal(); };
  cast.addEventListener('click', e => { const b = e.target.closest('button'); if (b) browse(b.dataset.v === only ? '' : b.dataset.v); });
  note.addEventListener('click', e => { if (e.target.closest('button')) { browse(''); cards.querySelector('button')?.focus({ preventScroll: true }); } });
  cards.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.v) { choose(b.dataset.v); if (small.matches && course.value && rowOf(course.value)) next(true); return; } all = !all; deal(); cards.querySelector('.en-more')?.focus({ preventScroll: all }); });
  // phones: once a class is chosen the list folds to that class, so step 2 is right there on the same screen
  const next = on => { picked(on); deal(); form.scrollIntoView({ block: 'start', behavior: 'instant' }); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) ticket.animate?.([{ opacity: .2, transform: `translateY(${on ? 22 : -14}px)` }, { opacity: 1, transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2, .8, .3, 1)' }); };
  swap.firstChild.addEventListener('click', () => { if (small.matches) return next(false); picked(false); deal(); });

  /* The other way: write to the teacher. The links are the ones on the teachers' own cards. */
  const line = document.createElement('blockquote'), copy = document.createElement('button'), direct = make('en-direct', Object.entries(TEAM).map(([t, [name, bee, id]], i) => {
    const links = [['facebook.com', 'Facebook'], ['zalo.me', 'Zalo']].map(([host, label]) => { const a = q(`#teacher-${id} a[href*="${host}"]`); return a ? `<a href="${esc(a.href)}" target="_blank" rel="noopener noreferrer" aria-label="${label} của ${name}">${label}</a>` : ''; }).join('');
    return links && `<div data-t="${t}" style="--bee:${bee};--i:${i}"><i aria-hidden="true"></i><b>${name}</b><span>${links}</span></div>`;
  }).join('')), talk = make('en-body', ''), steps = make('en-stub', ''), slate = make('en-ticket', ''), hint = document.createElement('p');
  copy.type = 'button'; copy.textContent = 'Sao chép tin nhắn'; copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(line.textContent); copy.textContent = 'Đã sao chép, em dán vào tin nhắn nhé'; }
    catch { getSelection().selectAllChildren(line); copy.textContent = 'Em sao chép phần đang được bôi nhé'; }
    setTimeout(() => { copy.textContent = 'Sao chép tin nhắn'; }, 3500);
  });
  hint.className = 'en-hint'; hint.textContent = 'Em đã gửi form rồi thì không cần nhắn thêm.'; const lost = document.createElement('h4'); lost.textContent = 'Chưa biết nhắn gì? Em dùng câu này nhé.'; talk.append(lost, line, copy, hint);
  guide.querySelector('h3').textContent = 'Đăng ký qua tin nhắn có 4 bước'; steps.append(guide.querySelector('h3'), guide.querySelector('ol')); slate.append(talk, steps); guide.replaceChildren(direct, slate); reg.querySelector('.register-layout').after(guide);

  /* Fields: a tick when one looks right, plain words when it does not. The form's own rules still decide what is sent. */
  const own = 'Chưa có link? <a href="https://www.facebook.com/me" target="_blank" rel="noopener noreferrer">Mở trang của em</a>, sao chép địa chỉ rồi dán.';
  const LOOK = {
    name: ['họ tên', v => v.length > 1, 'Em điền họ tên nhé.'], phone: ['số điện thoại', v => v.replace(/\D/g, '').length > 8, 'Số còn thiếu, em xem lại nhé.'],
    'fb-link': ['link Facebook', v => { const l = normalizeFacebookLink(v); return !!l && !/^\/(me|home\.php)?\/?$/.test(new URL(l).pathname); }, 'Đây chưa phải link trang cá nhân. Link đúng có dạng facebook.com/ten-cua-em.', own], email: ['email', v => /^\S+@\S+\.\S+$/.test(v), 'Email chưa đúng, ví dụ ten@gmail.com.']
  };
  const looks = {}, KEEP = 'maybe:form', typed = Object.keys(LOOK), keep = () => { try { sessionStorage.setItem(KEEP, JSON.stringify([course.value, ...typed.map(id => q('#' + id).value)])); } catch { /* private mode */ } };
  for (const [id, [what, good, wrong, idle = '']] of Object.entries(LOOK)) {
    const f = q('#' + id), g = box(id), tip = document.createElement('small'); tip.id = id + '-hint'; tip.innerHTML = idle; tip.setAttribute('aria-live', 'polite'); g.append(tip); f.setAttribute('aria-describedby', tip.id);
    const look = looks[id] = strict => { const v = f.value.trim(), ok = !!v && good(v), bad = strict && !ok; g.classList.toggle('ok', ok); g.classList.toggle('bad', bad); f.setAttribute('aria-invalid', bad); const text = bad ? v ? wrong : `Em điền ${what} nhé.` : idle; if (tip.dataset.s !== text) { tip.dataset.s = text; tip.innerHTML = text; } };
    f.addEventListener('input', () => { look(false); keep(); }); f.addEventListener('blur', () => look(!!f.value.trim()));
  }
  if (navigator.clipboard?.readText) { // phones: one press instead of holding the field
    const f = q('#fb-link'), b = document.createElement('button'); b.type = 'button'; b.className = 'en-paste'; b.textContent = 'Dán link'; f.after(b);
    b.addEventListener('click', async () => { f.focus(); try { const t = (await navigator.clipboard.readText()).trim(); if (t) { f.value = t.slice(0, 500); f.dispatchEvent(new Event('input', { bubbles: true })); looks['fb-link'](true); } } catch { /* not allowed here: the field has the focus, the student pastes by hand */ } });
  }
  /* What is missing, said once next to the button; the page goes to the first gap */
  let lack = null, asked = '';
  form.addEventListener('invalid', e => { e.preventDefault(); if (!lack) { lack = new Set(); setTimeout(() => {
    const miss = [...lack], none = miss.includes(teacher) || miss.includes(course), gap = miss.filter(f => LOOK[f.id]); lack = null; gap.forEach(f => looks[f.id](true));
    const empty = [none && 'lớp muốn học', ...gap.filter(f => f.validity.valueMissing).map(f => LOOK[f.id][0])].filter(Boolean);
    st.textContent = asked = empty.length ? `Em còn thiếu ${empty.join(', ')}.` : 'Em xem lại ô đang báo lỗi nhé.'; st.className = 'register-status is-error';
    if (none) { cards.classList.remove('ask'); void cards.offsetWidth; cards.classList.add('ask'); cards.scrollIntoView({ block: innerWidth > 980 ? 'nearest' : 'center', behavior: 'smooth' }); } else gap[0]?.focus();
  }); } lack.add(e.target); }, true);
  const calm = () => { if (asked && st.textContent === asked) { st.textContent = ''; st.className = 'register-status'; } asked = ''; };

  form.addEventListener('input', () => { calm(); fill(); }); form.addEventListener('change', () => { calm(); queueMicrotask(() => { fill(); keep(); }); });
  form.addEventListener('reset', () => setTimeout(() => { only = ''; all = false; try { sessionStorage.removeItem(KEEP); } catch { /* private mode */ } typed.forEach(id => looks[id](false)); deal(); }));
  /* Leaving for the Facebook app can make a phone reload this page: what was typed comes back. Kept in this tab only, gone once it is sent or the tab is closed. */
  let back = ''; try { const s = JSON.parse(sessionStorage.getItem(KEEP) || '[]'); back = s[0] || ''; typed.forEach((id, i) => { const f = q('#' + id); if (s[i + 1] && !f.value) { f.value = s[i + 1]; looks[id](false); } }); } catch { /* nothing kept */ }
  const people27 = () => {
    cast.innerHTML = [...teacher.options].filter(o => o.value).map((o, i) => `<button type="button" data-v="${esc(o.value)}" data-t="${key(o.value)}" style="--bee:${(TEAM[key(o.value)] || TEAM.bach)[1]};--i:${i}"><i aria-hidden="true"></i><span>${esc(nameOf(o.value))}</span></button>`).join('');
    if (back && !teacher.disabled) { const v = back; back = ''; if (!course.value && rowOf(v)) choose(v); } deal();
  };
  new MutationObserver(people27).observe(teacher, { childList: true }); new MutationObserver(deal).observe(course, { childList: true }); new MutationObserver(deal).observe(q('#registerScheduleNotice'), { attributes: true, attributeFilter: ['hidden'] }); small.addEventListener('change', deal); people27();

  /* Sent: the stub tears off and comes back stamped */
  const done = q('#registerSuccessDialog'), slip = make('en-slip', ''); done.classList.add('en-done'); done.firstElementChild.prepend(slip); let sent = '';
  form.addEventListener('submit', () => { fill(); sent = pass.outerHTML; slip.dataset.t = ticket.dataset.t; }, true);
  document.addEventListener('maybe:registration-accepted', () => { slip.innerHTML = sent + '<strong>Đã gửi</strong>'; });
})();
