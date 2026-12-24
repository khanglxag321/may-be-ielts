(() => {
  const q = s => document.querySelector(s), make = (cls, html) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; return d; };
  const press = (list, on) => list.forEach(b => b.setAttribute('aria-pressed', b === on));

  /* Benefits: a desk with the things a student gets */
  const features = q('#features'); features.classList.add('p27-on');
  const BEES = ['100% 50%', '100% 0%', '0% 0%', '50% 0%', '0% 100%'];
  const stamps = (n, cols, first, title) => `<div class="p27-o p27-card" style="--n:${cols}"><b>${title}</b><div>${Array.from({ length: n }, (_, i) => `<i${i >= first ? ' class="alt"' : ''} style="--k:${i};--bee:${BEES[i % 5]}"></i>`).join('')}</div></div>`;
  const laptop = '<div class="p27-o p27-lap"><div><img src="assets/page27/study-skills.webp" alt=""></div></div>', coupon = '<div class="p27-o p27-coupon">Học lại chỉ<b>30%</b>học phí gốc</div>';
  const open = (id, text) => `<button type="button" data-go="${id}">${text}</button>`, demo = `<a href="https://maybestudy.com/demo/" target="_blank" rel="noopener">Dùng thử miễn phí</a>${open('studyDialog', 'Xem video 1 phút 45')}`;
  const kits = {
    writing: [
      ['15 buổi, đi hết các dạng bài', '5 cặp dạng bài, mỗi cặp 3 buổi: Task 1, Task 2 rồi luyện cả hai. Học xong có thể thi ngay.', open('curriculumDialog', 'Xem lộ trình 15 buổi'), stamps(15, 5, 10, 'Thẻ học Writing · 15 buổi'), [28, 408, -5, 4, 1.7]],
      ['20 bài được sửa từng câu', '15 bài theo buổi và 5 bài sau khóa, chấm thẳng trên Google Docs.', open('feedbackDialog', 'Xem bài chấm thật'), '<div class="p27-o p27-sheet" lang="en"><b lang="vi">Task 1 · đã chấm</b>In terms of India, electricity from fossil fuel <del>contributed to</del> <ins>accounted for</ins> 82% of the entire quantity of electricity produced. <del>next</del> <ins>Next</ins> came hydro power and nuclear power, accounting for 14% and 4%, in that order.</div>', [26, 44, -7, 1, 1.75]],
      ['Tài khoản Maybe Study', 'Luyện đủ 4 kỹ năng, kèm Writing Package trị giá 3.000.000đ: 100 video lên ý, 100 outline, 100 bài mẫu.', demo, laptop, [190, 84, 2, 2, 1.45]],
      ['Writing Playbook của giáo viên', 'Cuốn tổng hợp dạng bài và công thức, tặng cuối khóa để ôn trước ngày thi.', open('playbookDialog', 'Xem vài trang mẫu'), `<div class="p27-o p27-books">${['nhi', 'bach', 'khang'].map((n, i) => `<img src="assets/page27/playbook-${n}.webp" alt="" style="--i:${i}">`).join('')}</div>`, [368, 388, 3, 5, 1.7]],
      ['Học lại chỉ 30% học phí', 'Chưa thi vội thì học lại lớp cùng trình độ. Lên lớp Master của thầy Bách cũng được giảm 30%.', '', coupon, [524, 26, 9, 3, 2.2]]],
    speaking: [
      ['18 buổi học và luyện nói', '8 buổi 90 phút với giáo viên Speaking 8.0–8.5, thêm 10 buổi 60 phút luyện nói cùng mentor 7.0–7.5.', '', stamps(18, 6, 8, 'Thẻ học Speaking · 18 buổi'), [34, 418, -5, 4, 1.7]],
      ['ELSA Speech Analyzer Premium', 'Em được cấp tài khoản và hướng dẫn cách dùng để tự luyện ngoài giờ.', '', `<div class="p27-o p27-elsa">ELSA<small>Speech Analyzer Premium</small><div>${[34, 70, 112, 60, 96, 128, 74, 40, 62].map((h, k) => `<i style="--h:${h};--k:${k}"></i>`).join('')}</div></div>`, [470, 262, 7, 5, 1.55]],
      ['Tài khoản Maybe Study', 'Luyện đủ 4 kỹ năng, kèm Writing Package trị giá 3.000.000đ và kho ôn tập.', demo, laptop, [110, 92, -2, 2, 1.45]],
      ['Học lại chỉ 30% học phí', 'Chưa thi vội thì học lại lớp cùng trình độ. Em cũng có thể đăng ký thêm giờ luyện cùng mentor.', '', coupon, [522, 28, 9, 3, 2.2]]]
  };
  const scale = new ResizeObserver(list => list.forEach(e => e.contentRect.width && e.target.firstElementChild.style.setProperty('--s', e.contentRect.width / 720)));
  const arrive = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('p27-wait'); arrive.unobserve(e.target); } }), { threshold: .25 });
  for (const [skill, kit] of Object.entries(kits)) {
    const desk = make('p27 p27-desk', `<ul class="p27-kit">${kit.map(k => `<li><h3>${k[0]}</h3><p>${k[1]}</p>${k[2] ? `<div>${k[2]}</div>` : ''}</li>`).join('')}</ul><div class="p27-stage p27-wait" aria-hidden="true"><div class="p27-table">${kit.map(k => k[3]).join('')}</div></div>`);
    const rows = [...desk.querySelectorAll('.p27-kit li')], things = [...desk.querySelectorAll('.p27-o')], stage = desk.querySelector('.p27-stage');
    const pick = i => { rows.forEach((r, n) => r.classList.toggle('on', n === i)); things.forEach((t, n) => t.classList.toggle('on', n === i)); };
    things.forEach((t, i) => { const [x, y, r, z, big] = kit[i][4]; t.style.cssText += `;--x:${x}px;--y:${y}px;--r:${r}deg;--z:${z};--big:${big}`; });
    [rows, things].forEach(set => set.forEach((el, i) => { el.addEventListener('pointerenter', e => e.pointerType === 'mouse' && pick(i)); el.addEventListener('click', () => { stage.classList.add('p27-phone-pick'); pick(i); }); }));
    rows.forEach((r, i) => r.addEventListener('focusin', () => pick(i)));
    q(`#features-${skill} .features-grid`).after(desk); scale.observe(stage); arrive.observe(stage);
  }
  features.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) q(`[data-privilege-open="${b.dataset.go}"]`).click(); });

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
  const priceTag = row => {
    const p = priceOf(row); if (!p) return null;
    if (!p.deal) return make('p27-price', `<b>${vnd(p.original)}</b><small class="near">${opens(p.start)}</small>`);
    return make('p27-price hot', `<em>${p.left === 1 ? 'Ngày cuối giá ưu đãi' : `Ưu đãi còn ${p.left} ngày`}</em><b>${vnd(p.lowest)}<s>${vnd(p.original)}</s></b><small>Từ ${dm(p.fullStartIso)} tăng ${vnd(p.original - p.lowest)}</small>`);
  };
  const seats = (left, all) => make('p27-seats' + (left && left <= 3 ? ' few' : ''), `<b>${!left ? 'Hết chỗ' : left <= 3 ? `Chỉ còn ${left} chỗ` : `Còn ${left}/${all} chỗ`}</b><div aria-hidden="true">${Array.from({ length: all }, (_, i) => `<i${i < all - left ? ' class="x"' : ''}></i>`).join('')}</div>`);
  const dress = () => schedule.querySelectorAll('tr[data-experience-class]').forEach(tr => {
    const [code, who] = decodeURIComponent(tr.dataset.experienceClass).split('|'), row = registrationRows.find(r => same(r.MaLop, code) && r.GiangVien === who);
    const fee = tr.querySelector('.schedule-fee');
    if (row && !fee.querySelector('.p27-price')) {
      const tag = /^MBSpeak/i.test(row.MaLop) && fee.querySelector('.speaking-price') ? make('p27-price hot', `<em>Giá cho học viên Writing</em><b>${fee.querySelector('.speaking-offer strong').textContent}<s>${fee.querySelector('.speaking-price > strong').textContent}</s></b><small>${opens(MaybeSchedule.date(row.KhaiGiang, MaybeSchedule.parse(row.MaLop)?.month)) || 'Chưa học Writing: ' + fee.querySelector('.speaking-price > strong').textContent}</small>`) : priceTag(row);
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
    const p = registrationRows.map(priceOf).filter(x => x && x.deal).sort((a, b) => a.left - b.left)[0], last = p && new Date(Date.parse(p.fullStartIso) - DAY).toISOString().slice(0, 10);
    band.hidden = !p; band.style.display = p ? '' : 'none';
    if (p) band.innerHTML = `<b>${p.left}<small>ngày</small></b><div><strong>Giá ưu đãi ${vnd(p.lowest)} cho lớp Writing tháng ${+p.start.slice(5, 7)}</strong><p>Áp dụng đến hết ${dm(last)}. Từ ${dm(p.fullStartIso)} học phí là ${vnd(p.original)}.</p></div><a href="#register">Đăng ký giá ưu đãi</a>`;
    bar.innerHTML = p ? `<span>Writing <b>${vnd(p.lowest)}</b> <i>còn ${p.left} ngày ưu đãi</i></span><a href="#schedule">Chọn lớp</a>` : '<span>Lớp sắp khai giảng còn chỗ</span><a href="#schedule">Chọn lớp</a>';
  };
  const refresh = () => { dress(); deals(); }; setTimeout(refresh);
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

  setTimeout(() => hush.observe(q('.p27-albums')));

  /* Hall of Fame: one lantern for each 8.0 */
  const hof = q('#halloffame'), pic = n => `assets/hall-of-fame/result-${n}.jpg`;
  const lamp = (cls, style, text, label, i) => `<button type="button" class="p27-lamp ${cls}" data-light="${i}" aria-label="${label}" style="${style}"><span><img src="assets/page27/den-troi-${i % 3 + 1}.webp" alt="" width="444" height="572" loading="lazy" decoding="async"><b>${text}</b></span></button>`;
  const trio = [['040', '5.5', 'Từ 19/10 đến 20/12/2024', 14], ['041', '7.0', 'Từ 17/03 đến 19/05/2025', 50], ['048', '6.5', 'So với lần thi trước', 86]];
  const far = ['110', '058', '057', '056', '055', '053', '052', '051', '050', '049', '047', '046', '045', '043', '042', '038', '036'];
  const spots = [[3, 4, 50], [31, 2, 58], [37, 21, 44], [64, 3, 60], [69, 24, 42], [98, 3, 54], [30, 37, 56], [67, 44, 58], [0, 33, 42], [99, 32, 46], [42, 7, 38], [59, 17, 38], [27, 21, 38], [75, 11, 42], [71, 62, 44], [64, 70, 48], [-2, 62, 40]];
  const wall = make('p27', `
    <div class="p27-sky p27-wait">${far.map((n, i) => lamp('far', `--x:${spots[i][0]}%;--y:${spots[i][1]}%;--w:${spots[i][2]}px;--t:${4 + i % 5}s;--d:-${i * .7}s;transition-delay:${i * 45}ms`, '8.0', 'Writing 8.0, xem tin nhắn báo điểm', i + 3)).join('')}
    <div class="p27-trio">${trio.map((r, i) => `<div class="p27-pair">${lamp('near', `--x:${r[3]}%;--y:${[76, 52, 76][i]}px;--w:${[158, 178, 158][i]}px;--t:${6 + i}s;--d:-${i * 2}s`, `8.0<small>từ ${r[1]}</small>`, `Writing từ ${r[1]} lên 8.0, xem tin nhắn báo điểm`, i)}<button type="button" class="p27-letter" data-light="${i}" style="--x:${r[3]}%"><img src="assets/page27/thu-${r[0]}.webp" alt="Tin nhắn báo điểm Writing 8.0" loading="lazy"><span>${r[2]}</span></button></div>`).join('')}</div></div>
    <div class="p27-albums"><button type="button" data-a="high"><b>24+</b><span>bạn đạt Writing 8.0 trở lên<small>Xem album</small></span></button><button type="button" data-a="lower"><b>150+</b><span>bạn đạt Writing 6.5–7.5<small>Xem album</small></span></button><a href="#schedule">Chọn lớp của em</a></div>`);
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

  /* Registration */
  const reg = q('#register'), form = q('#registrationForm'), teacher = q('#registerTeacher'), course = q('#course'); reg.classList.add('p27-on');
  reg.querySelector('.register-layout').after(q('#enrollment-guide')); q('.enrollment-contact').remove();
  const group = id => q('#' + id).closest('.form-group'); form.insertBefore(form.querySelector('.register-course-fields'), group('name')); group('phone').after(group('email'));
  ['name', 'fb-link', 'phone', 'email'].forEach(id => group(id).classList.add('p27-half'));
  const pass = make('p27 p27-pass', `<div><dl><div><dt>Học viên</dt><dd data-f="name"></dd></div><div><dt>Lớp</dt><dd data-f="code"></dd></div><div><dt>Giáo viên</dt><dd data-f="teacher"></dd></div><div><dt>Lịch học</dt><dd data-f="when"></dd></div><div><dt>Khai giảng</dt><dd data-f="start"></dd></div><div class="p27-fee"><dt>Học phí</dt><dd data-f="fee"></dd></div></dl></div><div class="p27-stub"><span aria-hidden="true"></span>may(be)<br>ielts.</div>`), swap = make('p27-swap', '<p>Em xem lại lớp, đúng rồi thì điền thông tin nhé.</p><button type="button">Đổi lớp khác</button>');
  pass.setAttribute('aria-label', 'Lớp em đang chọn'); reg.querySelector('.register-copy').append(pass, swap);
  const picked = on => reg.classList.toggle('p27-picked', on);
  let chose = false; sheet.querySelector('.cf-choose').addEventListener('click', () => { chose = true; });
  sheet.addEventListener('close', () => setTimeout(() => { // land on the ticket, not past it
    if (!chose) return; chose = false; picked(!!course.value); fill();
    if (innerWidth <= 1000) { pass.scrollIntoView({ block: 'start', behavior: 'instant' }); pass.classList.remove('p27-new'); void pass.offsetWidth; pass.classList.add('p27-new'); } // a long smooth scroll is slow on weak phones
  }, 60));
  swap.lastChild.addEventListener('click', () => { picked(false); chips.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
  const BEE = { bach: '100% 50%', nhi: '100% 0%', khang: '0% 0%', cici: '50% 0%', kem: '0% 100%', 'binh-an': '0% 50%' };
  teacher.tabIndex = -1; const chips = make('p27-pickt', ''); chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'Chọn giáo viên'); teacher.before(chips);
  const LABEL = { 'Lan Trinh': 'Cici' };
  const fill = () => {
    const key = MaybeSchedule.teacher(teacher.value) || 'bach', row = registrationRows.find(r => MaybeSchedule.normalizeCode(r.MaLop) + ' | ' + r.GiangVien === course.value);
    const wait = course.value.startsWith('Chờ lịch mới | '), fee = row && priceOf(row), v = { name: q('#name').value.trim(), teacher: LABEL[teacher.value] || teacher.value, code: wait ? 'Chờ lịch mới' : row && MaybeSchedule.normalizeCode(row.MaLop), when: row && row.LichHoc.replace(/:00/g, '').replace(' (', ', ').replace(')', '').replace(/ (AM|PM) - /, ' - '), start: wait ? 'Báo em khi có lịch' : row && row.KhaiGiang, fee: fee ? fee.deal ? `${vnd(fee.lowest)}, ưu đãi đến hết ${dm(fee.earlyIso)}` : vnd(fee.original) : row && row.HocPhiGoc };
    const empty = { name: 'Tên của em', teacher: 'Chưa chọn', code: 'Chưa chọn', when: '…', start: '…', fee: '…' };
    pass.dataset.t = key; pass.classList.toggle('full', !!row); if (!row) picked(false); // the class filled up or the form was sent
    pass.querySelectorAll('[data-f]').forEach(d => { d.textContent = v[d.dataset.f] || empty[d.dataset.f]; d.classList.toggle('no', !v[d.dataset.f]); });
    chips.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === teacher.value));
  };
  const deal = () => {
    chips.innerHTML = [...teacher.options].filter(o => o.value).map(o => `<button type="button" data-v="${o.value}" style="--bee:${BEE[MaybeSchedule.teacher(o.value)] || BEE.bach}"><i aria-hidden="true"></i>${LABEL[o.value] || o.value}</button>`).join('') || '<span>Đang tải giáo viên…</span>'; fill();
  };
  chips.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; teacher.value = b.dataset.v; teacher.dispatchEvent(new Event('change', { bubbles: true })); });
  form.addEventListener('input', fill); form.addEventListener('change', () => queueMicrotask(fill)); form.addEventListener('reset', () => setTimeout(fill));
  new MutationObserver(deal).observe(teacher, { childList: true }); new MutationObserver(fill).observe(course, { childList: true }); deal();
})();
