/* The 15-session roadmap as a game map. Content follows assets/docs/maybe-ielts-lo-trinh-15-buoi.pdf:
   when that PDF changes, change STAGES too. */
(() => {
  'use strict';
  const dialog = document.getElementById('curriculumDialog');
  const world = document.getElementById('rmWorld');
  const panel = document.getElementById('rmPanel');
  if (!dialog || !world || !panel) return;

  const T1 = 'Task 1', T2 = 'Task 2', PR = 'Practice';
  // bee: [column, row] in bee-atlas; spots: island positions on the wide and the tall map, in map units.
  const STAGES = [
    { color: '#2c6bff', deep: '#1746c4', soft: '#e8efff', bee: [2, 1], titles: ['Dynamic Chart', 'Agree or Disagree'], sessions: [
      [T1, 'Dynamic Chart', ['Viết Introduction bằng cách paraphrase đúng dữ liệu và mốc thời gian.', 'Viết Overview: xu hướng chính, điểm cao - thấp và thay đổi nổi bật.', 'Chia Body, sắp xếp đối tượng có chủ đích và dùng công thức tăng - giảm, so sánh.']],
      [T2, 'Agree / Disagree', ['Chọn mức độ đồng ý và giữ thesis nhất quán trong toàn bài.', 'Lên outline theo Acknowledge - Counter để xử lý ý kiến đối lập.', 'Phát triển Body bằng nguyên nhân, hệ quả, ví dụ và viết bài trực tiếp trên lớp.']],
      [PR, 'Áp dụng và sửa lỗi', ['Task 1 là trọng tâm: lên outline và sửa tư duy chọn số liệu.', 'Chốt Overview cần cover gì; chia Body và sắp xếp đối tượng để so sánh hiệu quả.', 'Áp dụng bộ công thức thực chiến vào phần so sánh.']]] },
    { color: '#ff6b5b', deep: '#c63a2c', soft: '#ffeeeb', bee: [2, 0], titles: ['Static Chart', 'Discuss Both Views'], sessions: [
      [T1, 'Static Chart', ['Viết Introduction bằng cách paraphrase đúng nội dung biểu đồ.', 'Phân tích điểm chung và điểm riêng để viết Overview - dạng này không có một công thức cố định.', 'Với Static nhiều đối tượng: tập trung ranking, chia Body và dùng công thức highlight thứ hạng.']],
      [T2, 'Discuss Both Views', ['Xử lý bài theo Acknowledge - Counter; đây là hướng triển khai trọng tâm.', 'Nhận biết thêm một vài cách viết khác nhưng không dùng làm hướng chính.', 'Lên outline, sửa tư duy và viết bài trực tiếp trên lớp.']],
      [PR, 'Áp dụng và sửa lỗi', ['Static ít đối tượng: tập trung độ chênh lệch (gap), không tập trung ranking.', 'Lên outline và sửa cách chọn gap lớn nhất, nhỏ nhất.', 'Dùng bộ công thức thực chiến để nêu và so sánh gap.']]] },
    { color: '#3fc49a', deep: '#14805f', soft: '#e6f8f1', bee: [0, 0], titles: ['Mixed Chart', 'Advantages & Disadvantages'], sessions: [
      [T1, 'Mixed Chart', ['Xử lý gọn Mixed Chart: liên kết hai biểu đồ và chọn dữ liệu cần cover.', 'Viết trực tiếp hai bài Mixed Chart ngay trên lớp.', 'Chữa trực tiếp để quen với time pressure và cách chia Body.']],
      [T2, 'Advantages / Disadvantages', ['Dùng Counter-argument làm hướng triển khai trọng tâm.', 'Nhận diện các lỗi tư duy thường gặp khi cân nhắc lợi ích và bất lợi.', 'Lên outline, sửa tư duy và viết bài trực tiếp trên lớp.']],
      [PR, 'Áp dụng và sửa lỗi', ['Viết trực tiếp hai bài Mixed Chart trên lớp.', 'Sửa cách chọn dữ liệu, viết Overview và chia Body.', 'Rèn tốc độ làm bài dưới time pressure.']]] },
    { color: '#9a87f5', deep: '#5b45b8', soft: '#f0edff', bee: [0, 1], titles: ['Map', 'Positive or Negative Development'], sessions: [
      [T1, 'Map', ['Nắm cách viết Maps gọn, đúng và đủ: Introduction, Overview và Body.', 'Chia Body theo khu vực hoặc nhóm thay đổi; áp dụng được cho nhiều đề Maps.', 'Dùng bộ công thức thực chiến về vị trí, thay đổi và đối tượng giữ nguyên.']],
      [T2, 'Positive / Negative', ['Lên outline để xác định lập trường và sửa các lỗi tư duy thường gặp.', 'Áp dụng kỹ thuật Counter-argument khi triển khai Body.', 'Viết một bài hoàn chỉnh trực tiếp trên lớp.']],
      [PR, 'Áp dụng và sửa lỗi', ['Lên outline hai bài Maps và sửa cách sắp xếp đối tượng cho mạch lạc.', 'Chốt cách chia Body phù hợp với từng sơ đồ.', 'Viết trực tiếp một bài Maps trên lớp.']]] },
    { color: '#f5c02e', deep: '#96690a', soft: '#fff6d9', bee: [0, 2], titles: ['Process', 'Two-part Question'], sessions: [
      [T1, 'Process', ['Học cách xử lý hai nhóm chính: Man-made Process và Natural Process.', 'Viết Introduction, Overview; nhóm các giai đoạn và chia Body hợp lý.', 'Dùng công thức thực chiến, câu bị động và từ nối trình tự.']],
      [T2, 'Two-part Question', ['Học template nền tảng cho các câu hỏi Causes, Problems và Solutions.', 'Lên hai outline để sửa tư duy và phân bổ hai phần của đề.', 'Viết một bài hoàn chỉnh trực tiếp trên lớp.']],
      [PR, 'Áp dụng và sửa lỗi', ['Xử lý một số dạng Task 1 lạ, gồm Process như quá trình tiến hóa của chân ngựa.', 'Chữa cách đọc hình và sắp xếp các bước ở những đề ít gặp.', 'Tổng kết các lưu ý quan trọng trước khi thi.']]] }
  ];
  // bends: [after stop, x, y] takes the road round an island instead of across its Bee.
  const WIDE = { width: 900, height: 690, spots: [[150, 500], [450, 545], [748, 475], [748, 205], [450, 240], [150, 165]], flip: [3, 4], bends: [[8, 888, 352]] };
  const TALL = { width: 390, height: 1470, spots: [[140, 125], [250, 372], [140, 619], [250, 866], [140, 1113], [235, 1340]], flip: [1, 3], bends: [[2, 374, 290], [5, 16, 537], [8, 374, 784], [11, 16, 1031], [14, 374, 1256]] };
  const NODES = [[62, 121], [125, 134], [188, 121]]; // on a 250 x 190 island

  const small = matchMedia('(max-width: 900px)');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const two = n => String(n).padStart(2, '0');
  const beeStyle = ([c, r]) => `--c:${c};--r:${r}`;

  /* --- drawing --- */
  const box = (x, y, w, h, d, front, side, top) =>
    `<path d="M${x} ${y}h${w}v${-h}h${-w}z" fill="${front}"/><path d="M${x + w} ${y}l${d} ${-d * .6}v${-h}l${-d} ${d * .6}z" fill="${side}"/><path d="M${x} ${y - h}l${d} ${-d * .6}h${w}l${-d} ${d * .6}z" fill="${top}"/>`;
  const tree = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="1" rx="10" ry="3.5" fill="#0002"/><path d="M-2 0h4v-9h-4z" fill="#7a5134"/><circle cx="0" cy="-17" r="10.5" fill="#2f9d6c"/><circle cx="-3.5" cy="-20.500" r="5.500" fill="#59c08d"/></g>`;
  const cog = (x, y, r, fill, hole) => {
    let teeth = '';
    for (let i = 0; i < 8; i++) teeth += `<rect x="${-r * .2}" y="${-r * 1.28}" width="${r * .4}" height="${r * .5}" rx="${r * .09}" transform="rotate(${i * 45})"/>`;
    return `<g transform="translate(${x} ${y})"><g class="rm-cog" fill="${fill}">${teeth}<circle r="${r}"/><circle r="${r * .42}" fill="${hole}"/></g></g>`;
  };
  const PROPS = [
    // a line graph that is a mountain range
    `<path d="M128 100 146 66 160 80 184 36 202 62 226 100z" fill="#12379b"/><path d="M184 36 202 62 226 100h-34z" fill="#0d2a7a"/><path d="M184 36l-10 18 8-3 5 6 6-8 4 3z" fill="#fff"/><path d="M146 66l-6 11 6-2 5 3 2-5z" fill="#fff"/><path d="M126 78 146 54 160 67 184 24 204 45 226 18" fill="none" stroke="#ffd84d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><g fill="#fff" stroke="#ffd84d" stroke-width="2.500"><circle cx="146" cy="54" r="4"/><circle cx="160" cy="67" r="4"/><circle cx="184" cy="24" r="4"/><circle cx="204" cy="45" r="4"/><circle cx="226" cy="18" r="4"/></g>`,
    // a bar chart that is a skyline
    box(130, 101, 17, 34, 7, '#fff', '#e9c4bd', '#fff6f4') + box(155, 101, 17, 72, 7, '#ffd84d', '#d9a51c', '#ffe992') + box(180, 101, 17, 50, 7, '#fff', '#e9c4bd', '#fff6f4') + box(205, 101, 17, 24, 7, '#b43a2d', '#8c2a1f', '#d4574a')
      + '<g fill="#c63a2c55"><path d="M134 74h3.500v5H134zM140 74h3.500v5H140zM134 85h3.500v5H134zM140 85h3.500v5H140zM184 58h3.500v5H184zM190 58h3.500v5H190zM184 69h3.500v5H184zM190 69h3.500v5H190zM184 80h3.500v5H184zM190 80h3.500v5H190z"/></g><g fill="#a8740a77"><path d="M159 36h3.500v5H159zM165 36h3.500v5H165zM159 47h3.500v5H159zM165 47h3.500v5H165zM159 58h3.500v5H159zM165 58h3.500v5H165zM159 69h3.500v5H159zM165 69h3.500v5H165z"/></g>',
    // pie and bars together
    `<path d="M126 68v12c0 13 15 23 34 23s34-10 34-23V68z" fill="#0f6a4f"/><ellipse cx="160" cy="68" rx="34" ry="22" fill="#fff"/><path d="M160 68V46c19 0 34 10 34 22z" fill="#ffd84d"/><path d="M160 68h34c0 9-8 17-20 20z" fill="#ff8b7d"/>` + box(203, 100, 11, 30, 5, '#fff', '#bfe3d6', '#fff') + box(220, 100, 11, 52, 5, '#ffd84d', '#d9a51c', '#ffe992'),
    // an unfolded village map
    `<path d="M124 98 142 54l26 9 24-11 30 9 6 37-32-6-26 9-24-8z" fill="#fff"/><path d="M142 54l26 9-2 38-20-7-22 4z" fill="#f3eee0"/><path d="M192 52l30 9 6 37-32-6z" fill="#f3eee0"/><path d="M130 86c20-10 26 6 44-6s28 0 52-6" fill="none" stroke="#7fb4ff" stroke-width="6" stroke-linecap="round"/><path d="M152 58l6 38M206 58l4 34" stroke="#cdbf9c" stroke-width="3" stroke-dasharray="5 4"/>` + tree(140, 78, .6) + tree(216, 84, .6) + `<path d="M183 72c-10-13-14-19-14-26a14 14 0 0 1 28 0c0 7-4 13-14 26z" fill="#ff6b5b"/><circle cx="183" cy="46" r="5.500" fill="#fff"/>`,
    // a small works: parts go in, boxes come out
    cog(150, 62, 17, '#8a5d08', '#ffe9a3') + cog(182, 44, 12, '#fff', '#e6b325') + `<path d="M126 92h98v9h-98z" fill="#5d4210"/><g fill="#c9b07a"><circle cx="134" cy="101" r="5"/><circle cx="158" cy="101" r="5"/><circle cx="182" cy="101" r="5"/><circle cx="206" cy="101" r="5"/></g>` + box(166, 92, 15, 14, 5, '#ff8b7d', '#c63a2c', '#ffb1a7') + box(196, 92, 15, 14, 5, '#7fe0c2', '#3a9d80', '#b5f0de')
  ];
  const ground = (id, color, deep) => `<ellipse cx="125" cy="168" rx="112" ry="18" fill="#04102f" opacity=".32"/>
    <path d="M6 108c0 38 48 68 119 68s119-30 119-68c0-8-238-8-238 0z" fill="${deep}"/><path d="M6 108c0 38 48 68 119 68 8 0 16-.4 23-1.100C90 168 44 146 36 108z" fill="#fff" opacity=".1"/>
    <path d="M6 106c-2-24 26-32 48-40 22-9 44-16 76-15 38 0 60 10 84 21 20 9 34 20 30 36-4 26-52 46-119 46S8 134 6 106z" fill="${color}"/>
    <path d="M18 104c0-19 24-26 44-34 20-8 40-13 67-12 34 0 54 9 75 19 17 8 29 16 27 29" fill="none" stroke="#fff" stroke-width="3" opacity=".35" stroke-linecap="round"/>`;
  const island = (stage, i) => `<svg viewBox="0 0 250 190" aria-hidden="true">${ground(i, stage.color, stage.deep)}${i === 3 ? '' : tree(236 - 14, 116, .8)}${tree(26, 108, .9)}${PROPS[i]}</svg>`;
  const goal = `<svg viewBox="0 0 250 190" aria-hidden="true">${ground('g', '#fff', '#a9b7d8')}
    ${box(62, 122, 44, 24, 14, '#dfe7fb', '#b7c5ea', '#f3f6ff')}${box(150, 122, 44, 18, 14, '#dfe7fb', '#b7c5ea', '#f3f6ff')}${box(104, 122, 48, 44, 14, '#ffd84d', '#d9a51c', '#ffe992')}
    <text x="128" y="110" text-anchor="middle" font-family="Space Grotesk,sans-serif" font-weight="700" font-size="21" fill="#0f1b4c">7.0+</text>
    <path d="M133 74V6" stroke="#0f1b4c" stroke-width="4" stroke-linecap="round"/><path class="rm-flag" d="M135 8c16-7 26 7 46 0v28c-20 7-30-7-46 0z" fill="#ff6b5b"/><path d="M151 16l2.600 5.300 5.800.8-4.200 4.100 1 5.800-5.200-2.800-5.200 2.800 1-5.800-4.200-4.100 5.800-.8z" fill="#fff"/></svg>`;

  /* --- map --- */
  let layout, nodes = [], stops = [], current = -1, travel = 0, travelled = 0;
  const seen = new Set();

  function points() {
    const list = [];
    layout.spots.forEach(([x, y], s) => {
      const left = x - 125, top = y - 95;
      if (s === 5) { list.push([left + 204, top + 118]); return; }
      const own = layout.flip.includes(s) ? [...NODES].reverse() : NODES;
      own.forEach(([nx, ny]) => list.push([left + nx, top + ny]));
    });
    return list;
  }
  // One smooth road through every stop; `stops` keeps how far along it each one lies.
  function road(list) {
    const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const way = list.flatMap((point, i) => {
      const bend = layout.bends.find(([after]) => after === i);
      return bend ? [{ point, stop: true }, { point: bend.slice(1) }] : [{ point, stop: true }];
    });
    const at = i => way[Math.min(way.length - 1, Math.max(0, i))].point;
    let d = `M${list[0]}`;
    stops = [0];
    for (let i = 0; i < way.length - 1; i++) {
      const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2), k = .18;
      d += `C${p1[0] + (p2[0] - p0[0]) * k} ${p1[1] + (p2[1] - p0[1]) * k} ${p2[0] - (p3[0] - p1[0]) * k} ${p2[1] - (p3[1] - p1[1]) * k} ${p2[0]} ${p2[1]}`;
      probe.setAttribute('d', d);
      if (way[i + 1].stop) stops.push(probe.getTotalLength());
    }
    return d;
  }

  function build() {
    layout = small.matches ? TALL : WIDE;
    const list = points(), d = road(list);
    world.style.setProperty('--mw', layout.width);
    world.style.setProperty('--mh', layout.height);
    const at = (x, y) => `--x:${x};--y:${y}`;
    let html = '';
    STAGES.forEach((stage, s) => {
      const [x, y] = layout.spots[s];
      html += `<div class="rm-island" style="${at(x, y)};--stage:${stage.color};--deep:${stage.deep};--i:${s}">${island(stage, s)}<span class="rm-bee" style="${beeStyle(stage.bee)}"></span></div>
        <button type="button" class="rm-label" data-stage="${s}" style="${at(x, y + 99)};--stage:${stage.color};--deep:${stage.deep}"><b>Chặng ${s + 1}</b><span>${stage.titles[0]}</span><span>+ ${stage.titles[1]}</span></button>`;
    });
    const [gx, gy] = layout.spots[5];
    html += `<div class="rm-island rm-goal" style="${at(gx, gy)};--i:5">${goal}</div><button type="button" class="rm-label rm-label-goal" data-goal style="${at(gx, gy + 86)}"><b>Về đích</b><span>Thêm 5 task sau khóa</span></button>`;
    html += `<svg class="rm-road" viewBox="0 0 ${layout.width} ${layout.height}" aria-hidden="true"><path d="${d}" class="rm-road-edge"/><path d="${d}" class="rm-road-dots"/></svg>`;
    for (let n = 0; n < 15; n++) {
      const stage = STAGES[Math.floor(n / 3)], [kind, topic] = stage.sessions[n % 3];
      html += `<button type="button" class="rm-node${kind === PR ? ' rm-node-practice' : ''}" data-node="${n}" style="${at(...list[n])};--stage:${stage.color};--deep:${stage.deep}" aria-label="Buổi ${n + 1}, ${kind}: ${topic}"><span>${n + 1}</span></button>`;
    }
    html += `<span class="rm-pu" aria-hidden="true"><span></span></span>`;
    world.innerHTML = html;
    nodes = [...world.querySelectorAll('.rm-node')];
    placePu(stops[Math.max(0, current)]);
    paint();
  }

  function placePu(length) {
    const p = world.querySelector('.rm-road-edge').getPointAtLength(length);
    const pu = world.querySelector('.rm-pu');
    pu.style.setProperty('--x', p.x);
    pu.style.setProperty('--y', p.y);
    travelled = length;
  }
  function walk(to) {
    cancelAnimationFrame(travel);
    const from = travelled, end = stops[to], pu = world.querySelector('.rm-pu');
    if (calm.matches || Math.abs(end - from) < 1) { placePu(end); return; }
    const time = Math.min(1700, 380 + Math.abs(end - from) * 1.6);
    let start;
    pu.classList.add('is-walking');
    const step = now => {
      start ??= now;
      const t = Math.min(1, (now - start) / time), e = t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
      placePu(from + (end - from) * e);
      if (t < 1) travel = requestAnimationFrame(step); else pu.classList.remove('is-walking');
    };
    travel = requestAnimationFrame(step);
  }
  function paint() {
    nodes.forEach((node, n) => {
      node.classList.toggle('is-current', n === current);
      node.classList.toggle('is-seen', seen.has(n));
      node.toggleAttribute('aria-current', n === current);
    });
    const count = document.getElementById('rmCount');
    count.textContent = `${seen.size}/15`;
    count.parentElement.style.setProperty('--done', seen.size / 15);
  }

  /* --- side panel --- */
  const overview = `<div class="rm-card-head rm-head-start"><p>Tổng quan</p><h3>5 chặng, 15 buổi</h3></div>
    <div class="rm-card-body"><dl class="rm-facts"><div><dt>15</dt><dd>buổi chuyên sâu</dd></div><div><dt>5</dt><dd>cặp Task 1 + Task 2</dd></div><div><dt>20</dt><dd>task được chấm chữa*</dd></div><div><dt>1,5 - 2</dt><dd>tháng dự kiến</dd></div></dl>
    <p>Tập trung vào cách đọc đề, triển khai bài và tự rà lỗi. Chặng nào cũng đi theo một nhịp:</p>
    <ol class="rm-rhythm"><li><i class="rm-key"></i>Task 1</li><li><i class="rm-key"></i>Task 2</li><li><i class="rm-key rm-key-practice"></i>Practice: áp dụng và sửa lỗi</li></ol>
    <p class="rm-small">*15 homework theo buổi + 5 task sau khóa.</p></div>
    <div class="rm-card-foot"><button type="button" class="rm-next" data-node="0">Bắt đầu từ buổi 1 →</button></div>`;
  const finish = `<div class="rm-card-head rm-head-start"><p>Về đích</p><h3>Hướng tới 7.0+</h3></div>
    <div class="rm-card-body"><p>Hết 15 buổi, em đã đi qua 5 cặp dạng bài và có 15 homework được chấm chữa.</p><p><strong>Sau khóa còn 5 task nữa</strong> được giáo viên chấm chữa, tổng cộng là 20 task.</p>
    <p class="rm-small">Mục tiêu điểm số phụ thuộc nền tảng đầu vào và mức độ hoàn thành bài tập.</p></div>
    <div class="rm-card-foot"><button type="button" class="rm-prev" data-stage="4">← Chặng 5</button><a class="rm-next" href="#schedule" data-rm-schedule>Xem lịch khai giảng</a></div>`;
  function stageCard(s) {
    const stage = STAGES[s];
    return `<div class="rm-card-head"><span class="rm-bee" style="${beeStyle(stage.bee)}"></span><p>Chặng ${s + 1} / 5 · Buổi ${two(s * 3 + 1)} - ${two(s * 3 + 3)}</p><h3>${stage.titles[0]} <span>+ ${stage.titles[1]}</span></h3></div>
      <div class="rm-card-body">${stage.sessions.map(([kind, topic, lines], i) => `<section class="rm-session${kind === PR ? ' rm-session-practice' : ''}" data-session="${s * 3 + i}"><h4><b>${s * 3 + i + 1}</b><span><small>${kind}</small>${topic}</span></h4><ul>${lines.map(l => `<li>${l}</li>`).join('')}</ul></section>`).join('')}</div>
      <div class="rm-card-foot">${s ? `<button type="button" class="rm-prev" data-stage="${s - 1}">← Chặng ${s}</button>` : ''}${s < 4 ? `<button type="button" class="rm-next" data-stage="${s + 1}">Chặng ${s + 2} →</button>` : '<button type="button" class="rm-next" data-goal>Về đích →</button>'}</div>`;
  }
  let shown = null;
  function show(key, html, stage) {
    if (shown !== key) {
      const body = panel.querySelector('.rm-card');
      body.innerHTML = html;
      body.style.cssText = stage ? `--stage:${stage.color};--deep:${stage.deep};--soft:${stage.soft}` : '';
      if (!calm.matches) body.animate([{ opacity: .3, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
      shown = key;
    }
    panel.classList.add('is-open');
  }
  function reveal(x, y) {
    if (!small.matches) return;
    // keep the chosen island in the strip of map above the sheet
    const view = world.parentElement, unit = world.clientWidth / layout.width;
    view.scrollTo({ top: Math.max(0, y * unit - view.clientHeight * .17), behavior: calm.matches ? 'auto' : 'smooth' });
  }
  function openNode(n, focus = true) {
    const s = Math.floor(n / 3);
    current = n;
    seen.add(n);
    show(`s${s}`, stageCard(s), STAGES[s]);
    paint();
    walk(n);
    panel.querySelectorAll('.rm-session').forEach(section => section.classList.toggle('is-current', +section.dataset.session === n));
    const body = panel.querySelector('.rm-card-body'), section = panel.querySelector('.rm-session.is-current');
    body.scrollTo({ top: n % 3 ? section.offsetTop - 12 : 0, behavior: calm.matches || !focus ? 'auto' : 'smooth' });
    reveal(...layout.spots[s]);
  }
  function openGoal() {
    current = 15;
    show('goal', finish);
    paint();
    walk(15);
    reveal(...layout.spots[5]);
  }
  function openStage(s) {
    openNode(s * 3);
    for (let i = 0; i < 3; i++) seen.add(s * 3 + i); // the card lists all three sessions
    paint();
  }
  dialog.addEventListener('click', event => {
    const target = event.target.closest('[data-node],[data-stage],[data-goal],[data-rm-schedule],.rm-sheet-close');
    if (!target) return;
    if (target.matches('.rm-sheet-close')) { panel.classList.remove('is-open'); (nodes[current] || world.querySelector('[data-goal]'))?.focus({ preventScroll: true }); return; }
    if (target.matches('[data-rm-schedule]')) {
      // Closing steps the browser history back and returns focus to the card; travel after that.
      event.preventDefault();
      dialog.close();
      setTimeout(() => document.getElementById('schedule').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }), 260);
      return;
    }
    const inPanel = panel.contains(target);
    if (target.dataset.node) openNode(+target.dataset.node);
    else if (target.dataset.stage) openStage(+target.dataset.stage);
    else openGoal();
    // the pressed button was replaced with the card, so keep the keyboard inside the panel
    if (inPanel) panel.focus({ preventScroll: true });
  });
  dialog.addEventListener('cancel', event => {
    if (small.matches && panel.classList.contains('is-open')) { event.preventDefault(); panel.classList.remove('is-open'); }
  });
  small.addEventListener('change', () => { if (layout) build(); });

  let ready = false;
  document.querySelectorAll('[data-privilege-open="curriculumDialog"]').forEach(button => button.addEventListener('click', () => {
    if (!ready) { ready = true; build(); }
    if (current < 0) { show('start', overview); if (small.matches) panel.classList.remove('is-open'); }
  }));
})();
