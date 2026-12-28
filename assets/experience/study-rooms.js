/* The two "look inside" windows: a small cinema for Maybe Study and a shelf of Writing books that open. */
(() => {
  const q = s => document.querySelector(s), study = q('#studyDialog'), books = q('#playbookDialog'), small = matchMedia('(max-width: 820px)');
  if (!study || !books) return;
  const close = d => { const b = d.querySelector('[data-privilege-close]'); b.classList.add('rm-close'); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'; return b; };

  /* Maybe Study: the film, as large as the window allows */
  const x1 = close(study), room = document.createElement('div'); room.className = 'rm-cinema';
  room.innerHTML = `<div class="rm-screen"><video id="studyVideo" controls playsinline preload="none" width="1920" height="1080" poster="assets/page27/maybe-study-film.webp" data-video-src="assets/page27/maybe-study-film-${small.matches ? 720 : 1080}.mp4" aria-label="Phim giới thiệu Maybe Study"><track kind="captions" srclang="vi" label="Tiếng Việt" src="assets/page27/maybe-study-film.vtt"></video></div><div class="rm-side"><div><div class="rm-name"><h2 id="studyTitle">may(be)<span>study.</span></h2><a class="rm-sound" href="https://www.boson.ai/higgs-audio" target="_blank" rel="noopener"><svg viewBox="0 0 20 16" aria-hidden="true"><path d="M2 6v4M6 3v10M10 1v14M14 4v8M18 6v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span><span>Giọng đọc: </span>Higgs Audio, Boson AI</span></a></div><p>Mọi thứ IELTS, cộng vào một. Đây là nơi em học khi vào lớp Maybe.</p></div>
    <div class="rm-go"><a class="main" href="https://maybestudy.com/demo/" target="_blank" rel="noopener">Dùng thử miễn phí</a><a href="https://maybestudy.com/" target="_blank" rel="noopener">Vào maybestudy.com</a></div></div>`;
  study.replaceChildren(room, x1); study.classList.add('rm', 'rm-study');
  const film = room.querySelector('video');
  new MutationObserver(() => { if (study.open) film.play().catch(() => {}); }).observe(study, { attributes: true, attributeFilter: ['open'] }); // the visitor asked to watch

  /* The Writing shelf: eight books of three kinds. Samples can be leafed through: seven essays, then the contents page. */
  const kinds = {
    playbook: ['Playbook', 'Ôn lại từng dạng bài đã học.'],
    cttc: ['Cấu trúc thực chiến', 'Đưa ngữ pháp vào bài viết.'],
    mau: ['Samples', 'Mở đọc thử 7 bài mẫu.']
  };
  // key: kind, teacher colour, name on the shelf, full name, page shown, heading, what is inside, lies flat
  const data = {
    bach: ['playbook', 'bach', 'Thầy Bách', 'The Writing Playbook của thầy Bách', 'Trang 16 trên 22', 'Task 2: nối cho đủ lập luận', ['Bốn câu tự hỏi để phát triển một ý', 'Khung câu phản biện dùng được ngay', 'Ví dụ lấy từ bài đã học trên lớp', 'Đoạn thầy Bách giảng lại, dài 1 phút 50']],
    nhi: ['playbook', 'nhi', 'Cô Nhi', 'The Writing Playbook của cô Nhi', 'Trang 5 trên 22', 'Task 1: Dynamic Chart', ['Cách paraphrase đề mà giữ đúng nghĩa', 'Cách tìm xu hướng và điểm nổi bật', 'Khung viết overview kèm câu mẫu', 'Đoạn cô Nhi giảng lại, dài 3 phút 49']],
    khang: ['playbook', 'khang', 'Thầy Khang', 'The Writing Playbook của thầy Khang', 'Trang 19 trên 28', 'Task 2: từ đề đến outline', ['Cách đọc đúng câu hỏi trước khi viết', 'Hướng đi cho từng nhóm dạng bài', 'Lên outline trong 8 đến 10 phút', 'Đoạn thầy Khang giảng lại, dài 1 phút 07']],
    'cttc-nhi': ['cttc', 'nhi', 'Cô Nhi', 'Cấu trúc thực chiến của cô Nhi', 'Trang 6 trên 50', 'Công thức nằm ngay trong bài mẫu', ['18 bài Task 1 và 15 cặp đoạn Task 2', 'Chỉ rõ câu nào dùng công thức nào', 'Có thêm trang lỗi ngữ pháp thường gặp'], 1],
    'cttc-khang': ['cttc', 'khang', 'Thầy Khang', 'Cấu trúc thực chiến của thầy Khang', 'Trang 34 trên 49', 'Đoạn gốc và bản viết lại', ['18 bài Task 1 và 15 cặp đoạn Task 2', 'Đặt hai bản cạnh nhau để thấy chỗ đổi', 'Giải thích từng công thức ở cuối trang'], 1],
    'mau-task1': ['mau', 'khang', 'Task 1', 'Writing Task 1 Samples của thầy Khang', 'Mở đọc thử 3 bài', '141 bài mẫu Task 1', ['73 bài Dynamic, 38 bài Static', '16 bài Mixed charts, 9 Maps, 5 Process', 'Tô màu theo tiêu chí chấm để dễ học'], 1],
    'mau-task2': ['mau', 'khang', 'Task 2', 'Writing Task 2 Samples của thầy Khang', 'Mở đọc thử 2 bài', '126 bài mẫu Task 2', ['Chia theo 12 chủ đề', 'Bài nào cũng có dàn ý đi trước', 'Cụm từ đáng học được giải nghĩa sau bài']],
    'mau-bach': ['mau', 'bach', 'Task 1 + 2', 'Writing Task 1 + 2 Samples của thầy Bách', 'Mở đọc thử 2 bài', '103 đề trong 52 ngày luyện', ['Bài mẫu đầy đủ cho 7 ngày đầu', 'Dàn ý từ ngày 8 đến ngày 32', 'Đề luyện tập từ ngày 33 đến ngày 52', 'Tra nhanh theo dạng bài']]
  };
  // pages open to visitors, in reading order; every other book shows one page
  const leaves = {
    'mau-task1': [[6, 'Malaysia & Dubai', 'Line graph'], [82, 'Salt consumption', 'Bar chart'], [138, 'A hydroelectric dam', 'Maps'], [3, 'Mục lục', '141 bài mẫu']],
    'mau-task2': [[99, 'Private schools', 'Đề và dàn ý'], [100, 'Private schools', 'Dàn ý, tiếp theo'], [101, 'Private schools', 'Bài mẫu'], [71, 'Main function of university', 'Đề và dàn ý'], [72, 'Main function of university', 'Dàn ý, tiếp theo'], [73, 'Main function of university', 'Bài mẫu'], [74, 'Main function of university', 'Cụm từ đáng học'], [4, 'Mục lục', '126 bài mẫu, 12 chủ đề']],
    'mau-bach': [[22, 'Film production', 'Task 1, Bar chart'], [13, 'Wealth and satisfaction', 'Task 2, đề và dàn ý'], [14, 'Wealth and satisfaction', 'Task 2, bài mẫu'], [3, 'Mục lục', '103 đề, 52 ngày']]
  };
  const img = (k, s) => `assets/page27/sach-${k}-${s}.webp?v=${k.includes('-') ? '20261228-1' : '20261227-7'}`, x2 = close(books), desk = document.createElement('div'); desk.className = 'rm-desk';
  const arrow = (step, d, name) => `<button type="button" data-step="${step}" aria-label="${name}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`, arrows = `${arrow(-1, 'M15 5l-7 7 7 7', 'Trang trước')}<p aria-live="polite"></p>${arrow(1, 'M9 5l7 7-7 7', 'Trang sau')}`;
  desk.innerHTML = `<div class="rm-shelf"><h2 id="playbookTitle">Tủ sách Writing</h2><p id="playbookIntro">8 cuốn, em đọc trong tài khoản Maybe Study. Playbook được tặng vào cuối khóa.</p>${Object.entries(kinds).map(([kind, [name, why]]) => `<div class="rm-kind" role="group" aria-label="${name}"><h3>${name}<small>${why}</small></h3><div>${Object.keys(data).filter(k => data[k][0] === kind).map(k => `<button type="button" data-k="${k}"><img src="assets/page27/sach-${k}-nho.webp?v=20261228-1" alt="" loading="lazy" decoding="async"><span>${data[k][2]}</span></button>`).join('')}</div></div>`).join('')}</div>
    <div class="rm-stage"><div class="rm-book"><button type="button" class="rm-page" aria-label="Phóng to trang trong sách"><img alt=""><span>Phóng to</span></button><button type="button" class="rm-cover" aria-label="Mở sách"><span class="rm-front"><img alt=""></span><span class="rm-back"><small></small><b></b><span class="rm-list"></span></span></button></div><div class="rm-leaf" role="group" aria-label="Lật trang">${arrows}</div></div>
    <div class="rm-note"></div><div class="rm-zoom" hidden><button type="button">Quay lại sách</button><nav class="rm-leaf" aria-label="Lật trang">${arrows}</nav><div><img alt=""></div></div>`;
  books.replaceChildren(desk, x2); books.classList.add('rm', 'rm-books');
  const book = desk.querySelector('.rm-book'), page = desk.querySelector('.rm-page'), cover = desk.querySelector('.rm-cover'), zoom = desk.querySelector('.rm-zoom'), pick = [...desk.querySelectorAll('button[data-k]')]; let now = '', timer = 0, at = 0;
  const turn = on => { book.classList.toggle('open', on); cover.setAttribute('aria-label', on ? 'Gập sách lại' : 'Mở sách'); page.tabIndex = on ? 0 : -1; };
  const file = () => leaves[now] ? leaves[now][at][0] : 'sample', big = () => `assets/playbook-preview/${now}-${file()}.webp?v=${now.includes('-') ? '20261228-1' : '20261227-7'}`;
  const leaf = n => { // put page n of the open book on the desk, and in the large view when that is open
    const all = leaves[now], [, , , full, , title] = data[now]; at = n; desk.classList.toggle('many', !!all);
    const small = page.firstElementChild, name = all ? `${all[n][1]}, ${all[n][2]}` : title; small.src = img(now, file()); small.alt = `Một trang trong cuốn ${full}: ${name}`;
    if (!zoom.hidden) { const i = zoom.querySelector('img'); i.src = big(); i.alt = small.alt; zoom.lastElementChild.scrollTo(0, 0); aside(); }
    if (!all) return;
    desk.querySelectorAll('.rm-leaf').forEach(l => { l.querySelector('p').innerHTML = `<b>${all[n][1].replace('&', '&amp;')}</b><span>${all[n][2]} · ${n + 1}/${all.length}</span>`; l.querySelectorAll('button').forEach(b => { b.disabled = !all[n + +b.dataset.step]; }); });
    if (all[n + 1]) new Image().src = img(now, all[n + 1][0]);
  };
  const aside = () => zoom.lastElementChild.scrollTo(!small.matches ? 0 : data[now][7] ? 22 : 38, 0); // past the paper margin
  desk.addEventListener('click', e => { const b = e.target.closest('[data-step]'); if (!b) return; clearTimeout(timer); if (zoom.hidden) turn(true); leaf(at + +b.dataset.step); if (b.disabled) b.parentElement.querySelector('button:not(:disabled)').focus(); });
  desk.addEventListener('keydown', e => { const n = at + ({ ArrowRight: 1, ArrowLeft: -1 }[e.key] || 0); if (n !== at && leaves[now]?.[n] && !e.target.closest('.rm-zoom > div')) { turn(true); leaf(n); } });
  const show = k => {
    const [, who, , full, no, title, list, flat] = data[k]; now = k; desk.dataset.who = who; clearTimeout(timer); pick.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); zoom.hidden = true;
    book.classList.add('still'); book.classList.toggle('flat', !!flat); turn(false); void book.offsetWidth; book.classList.remove('still');
    leaf(0); cover.querySelector('img').src = img(k, 'cover'); cover.querySelector('img').alt = `Bìa ${full}`;
    cover.querySelector('small').textContent = no; cover.querySelector('b').textContent = title; cover.querySelector('.rm-list').innerHTML = list.map(t => `<span>${t}</span>`).join('');
    desk.querySelector('.rm-note').innerHTML = `<small>${no}</small><b>${title}</b><ul>${list.map(t => `<li>${t}</li>`).join('')}</ul>`;
    timer = setTimeout(() => turn(true), 850);
  };
  pick.forEach(b => b.addEventListener('click', () => b.dataset.k === now ? turn(!book.classList.contains('open')) : show(b.dataset.k)));
  cover.addEventListener('click', () => { clearTimeout(timer); turn(!book.classList.contains('open')); });
  page.addEventListener('click', () => { zoom.classList.toggle('flat', !!data[now][7]); zoom.hidden = false; const i = zoom.querySelector('img'); i.src = big(); i.alt = page.firstElementChild.alt; aside(); zoom.firstElementChild.focus(); });
  zoom.firstElementChild.addEventListener('click', () => { zoom.hidden = true; page.focus(); });
  books.addEventListener('cancel', e => { if (!zoom.hidden) { e.preventDefault(); zoom.hidden = true; } });
  new MutationObserver(() => { if (books.open) show(now || 'bach'); }).observe(books, { attributes: true, attributeFilter: ['open'] });
})();
