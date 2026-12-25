/* The two "look inside" windows: real screens of Maybe Study and a book that opens for the Writing Playbook. */
(() => {
  const q = s => document.querySelector(s), study = q('#studyDialog'), books = q('#playbookDialog'), small = matchMedia('(max-width: 820px)');
  if (!study || !books) return;
  const close = d => { const b = d.querySelector('[data-privilege-close]'); b.classList.add('rm-close'); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'; return b; };

  /* Maybe Study: four real screens; the intro video (last in commit 3d90b48) returns once it is recorded again */
  const views = [['phong-hoc', 'Phòng học', 'Bài đang học và kết quả của em'], ['reading', 'Reading và Listening', 'Mỗi kỹ năng 20 đề đầy đủ'], ['writing', 'Writing', 'Lên outline, xem bài mẫu, sửa bài'], ['speaking', 'Speaking', 'Phân tích câu hỏi, luyện trả lời']];
  const x1 = close(study), room = document.createElement('div'); room.className = 'rm-cinema';
  room.innerHTML = `<div class="rm-screen">${views.map(([k, n]) => `<picture><source media="(max-width: 820px)" srcset="assets/page27/study-${k}-m.webp" width="780" height="832"><img src="assets/page27/study-${k}.webp" width="1600" height="1000" alt="Màn hình ${n} trên Maybe Study" loading="lazy" decoding="async"></picture>`).join('')}</div><div class="rm-side"><h2 id="studyTitle">maybe<span>(study).</span></h2><p>Nơi học viên Maybe tự luyện đủ bốn kỹ năng.</p>
    <ol>${views.map(([, n, t]) => `<li><button type="button"><span>${n}<small>${t}</small></span></button></li>`).join('')}</ol>
    <div class="rm-go"><a class="main" href="https://maybestudy.com/" target="_blank" rel="noopener">Vào maybestudy.com</a><small>Đăng nhập bằng Google với email em đã đăng ký lớp.</small></div></div>`;
  study.replaceChildren(room, x1); study.classList.add('rm', 'rm-study');
  const shots = [...room.querySelectorAll('picture')], tabs = [...room.querySelectorAll('ol button')];
  const look = i => { shots.forEach((p, n) => p.classList.toggle('on', n === i)); tabs.forEach((b, n) => { b.classList.toggle('on', n === i); b.setAttribute('aria-pressed', n === i); }); };
  tabs.forEach((b, i) => b.addEventListener('click', () => look(i))); look(0);

  /* Writing Playbook */
  const data = {
    bach: ['Thầy Bách', 'Trang 16 trên 22', 'Task 2: nối cho đủ lập luận', ['Bốn câu tự hỏi để phát triển một ý', 'Khung câu phản biện dùng được ngay', 'Ví dụ lấy từ bài đã học trên lớp', 'Đoạn thầy Bách giảng lại, dài 1 phút 50']],
    nhi: ['Cô Nhi', 'Trang 5 trên 22', 'Task 1: Dynamic Chart', ['Cách paraphrase đề mà giữ đúng nghĩa', 'Cách tìm xu hướng và điểm nổi bật', 'Khung viết overview kèm câu mẫu', 'Đoạn cô Nhi giảng lại, dài 3 phút 49']],
    khang: ['Thầy Khang', 'Trang 19 trên 28', 'Task 2: từ đề đến outline', ['Cách đọc đúng câu hỏi trước khi viết', 'Hướng đi cho từng nhóm dạng bài', 'Lên outline trong 8 đến 10 phút', 'Đoạn thầy Khang giảng lại, dài 1 phút 07']]
  };
  const img = (k, s) => `assets/page27/sach-${k}-${s}.webp`, x2 = close(books), desk = document.createElement('div'); desk.className = 'rm-desk';
  desk.innerHTML = `<div class="rm-shelf"><h2 id="playbookTitle">The Writing Playbook</h2><p id="playbookIntro">Cuốn ôn tập tặng học viên vào cuối khóa. Mỗi giáo viên có một phiên bản riêng, bám sát bài đã giảng.</p><div role="group" aria-label="Chọn cuốn của giáo viên">${Object.keys(data).map(k => `<button type="button" data-k="${k}"><img src="${img(k, 'cover')}" alt="" loading="lazy" decoding="async"><span>${data[k][0]}</span></button>`).join('')}</div></div>
    <div class="rm-stage"><div class="rm-book"><button type="button" class="rm-page" aria-label="Phóng to trang mẫu"><img alt=""><span>Phóng to</span></button><button type="button" class="rm-cover" aria-label="Mở sách"><span class="rm-front"><img alt=""></span><span class="rm-back"><small></small><b></b><span class="rm-list"></span></span></button></div></div>
    <div class="rm-note"></div><div class="rm-zoom" hidden><button type="button">Quay lại sách</button><div><img alt=""></div></div>`;
  books.replaceChildren(desk, x2); books.classList.add('rm', 'rm-books');
  const book = desk.querySelector('.rm-book'), page = desk.querySelector('.rm-page'), cover = desk.querySelector('.rm-cover'), zoom = desk.querySelector('.rm-zoom'), pick = [...desk.querySelectorAll('[data-k]')]; let now = '', timer = 0;
  const turn = on => { book.classList.toggle('open', on); cover.setAttribute('aria-label', on ? 'Gập sách lại' : 'Mở sách'); page.tabIndex = on ? 0 : -1; };
  const show = k => {
    const [who, no, title, list] = data[k]; now = k; desk.dataset.k = k; clearTimeout(timer); pick.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); zoom.hidden = true;
    book.classList.add('still'); turn(false); void book.offsetWidth; book.classList.remove('still');
    page.firstElementChild.src = img(k, 'sample'); page.firstElementChild.alt = `Trang mẫu trong cuốn của ${who}: ${title}`; cover.querySelector('img').src = img(k, 'cover'); cover.querySelector('img').alt = `Bìa The Writing Playbook của ${who}`;
    cover.querySelector('small').textContent = no; cover.querySelector('b').textContent = title; cover.querySelector('.rm-list').innerHTML = list.map(t => `<span>${t}</span>`).join('');
    desk.querySelector('.rm-note').innerHTML = `<small>${no}</small><b>${title}</b><ul>${list.map(t => `<li>${t}</li>`).join('')}</ul>`;
    timer = setTimeout(() => turn(true), 850);
  };
  pick.forEach(b => b.addEventListener('click', () => b.dataset.k === now ? turn(!book.classList.contains('open')) : show(b.dataset.k)));
  cover.addEventListener('click', () => { clearTimeout(timer); turn(!book.classList.contains('open')); });
  page.addEventListener('click', () => { const i = zoom.querySelector('img'); i.src = `assets/playbook-preview/${now}-sample.webp`; i.alt = page.firstElementChild.alt; zoom.hidden = false; zoom.lastElementChild.scrollTo(small.matches ? 38 : 0, 0); zoom.firstElementChild.focus(); });
  zoom.firstElementChild.addEventListener('click', () => { zoom.hidden = true; page.focus(); });
  books.addEventListener('cancel', e => { if (!zoom.hidden) { e.preventDefault(); zoom.hidden = true; } });
  new MutationObserver(() => { if (books.open) show(now || 'bach'); }).observe(books, { attributes: true, attributeFilter: ['open'] });
})();
