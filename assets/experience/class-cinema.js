(() => {
  const people = [
    { key: 'bach', name: 'Hồ Bách', row: 'teacher-bach', clips: [['Task 1', 'bach-1', '1 giờ 44 phút'], ['Task 2', 'bach-2', '1 giờ 54 phút'], ['Speaking', 'bach-speaking', '1 giờ 13 phút']] },
    { key: 'nhi', name: 'Tuệ Nhi', row: 'teacher-nhi', clips: [['Task 1', 'nhi-1', '1 giờ 59 phút'], ['Task 2', 'nhi-2', '1 giờ 42 phút']] },
    { key: 'kane', name: 'Gia Khang', row: 'teacher-khang', clips: [['Task 1', 'khang-1', '2 giờ 1 phút'], ['Task 2', 'khang-2', '1 giờ 42 phút']] }
  ];
  const section = document.querySelector('#recordings'), box = document.createElement('div'); box.className = 'cc';
  box.innerHTML = `<div class="cc-screen"></div><div class="cc-people">${people.map((p, i) => `<div class="cc-person" data-t="${p.key}"><div class="cc-who"><img src="${document.querySelector(`#${p.row} .portrait-frame img`).src}" alt="">${p.name}</div><div class="cc-tasks" role="group" aria-label="Bài học của ${p.name}">${p.clips.map((c, j) => `<button type="button" data-i="${i}" data-j="${j}">${c[0]}</button>`).join('')}</div><span class="cc-bee" aria-hidden="true"></span></div>`).join('')}</div><div class="cc-next"><span></span><a href="#schedule">Xem lớp còn chỗ</a></div>`;
  const next = box.querySelector('.cc-next'); next.lastElementChild.addEventListener('click', () => { const p = people[now[0]]; showTeacherSchedule(p.key === 'kane' ? 'khang' : p.key, p.clips[now[1]][0] === 'Speaking' ? 'speaking' : 'writing'); });
  let now = [0, 0];
  const screen = box.firstElementChild, buttons = [...box.querySelectorAll('.cc-tasks button')], hush = document.querySelector('#ccPlaying');
  const mark = (i, j) => { now = [i, j]; next.firstElementChild.textContent = `Hợp cách dạy của ${people[i].name}?`; buttons.forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === i && +b.dataset.j === j)); box.querySelectorAll('.cc-person').forEach((p, k) => p.classList.toggle('on', k === i)); };
  const play = (i, j) => {
    mark(i, j); const p = people[i], f = document.createElement('iframe');
    f.src = recordings[p.key].videos[j].url.replace('preload=auto', 'autoplay=true');
    f.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media'; f.allowFullscreen = true; f.title = `${p.clips[j][0]}, lớp của ${p.name}`;
    screen.replaceChildren(f); if (hush) hush.style.display = 'block'; // the background music watches this node
    document.dispatchEvent(new CustomEvent('maybe:trial', { detail: p.key })); // meta-pixel.js, only after consent
  };
  const poster = (i, j) => {
    mark(i, j); const p = people[i], c = p.clips[j];
    screen.innerHTML = `<button type="button" class="cc-poster" aria-label="Phát ${c[0]}, lớp của ${p.name}"><img src="assets/recordings/${c[1]}.webp" alt=""><span class="cc-play"><i><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 3.500v17a1 1 0 0 0 1.500.86l14-8.500a1 1 0 0 0 0-1.720l-14-8.500A1 1 0 0 0 5 3.500z"/></svg></i><span><b>${p.name} · ${c[0]}</b><small>${c[2]}</small></span></span></button>`;
    screen.firstElementChild.addEventListener('click', () => { play(i, j); screen.firstElementChild.focus(); });
  };
  buttons.forEach(b => b.addEventListener('click', () => play(+b.dataset.i, +b.dataset.j)));
  // Pointing at a teacher or a lesson shows its cover, unless a video is already playing.
  const peek = (i, j) => { if (!screen.querySelector('iframe') && (now[0] !== i || now[1] !== j)) poster(i, j); };
  box.querySelectorAll('.cc-person').forEach((p, i) => p.addEventListener('pointerenter', e => e.pointerType === 'mouse' && now[0] !== i && peek(i, 0)));
  buttons.forEach(b => b.addEventListener('pointerenter', e => e.pointerType === 'mouse' && peek(+b.dataset.i, +b.dataset.j)));
  section.classList.add('cc-on'); section.querySelector('.teacher-grid').after(box); poster(0, 0);
})();
