/* Static, read-only snapshot. No Google account, API key or remote document request. */
(() => {
  const dialog = document.getElementById('feedbackDialog');
  const heading = document.getElementById('feedbackTitle');
  const home = document.getElementById('cvHome');
  const reader = document.getElementById('cvReader');
  const paper = document.getElementById('cvPaper');
  const notes = document.getElementById('cvNotes');
  const status = document.getElementById('cvStatus');
  const subtitle = document.getElementById('cvSubtitle');
  const legend = document.getElementById('cvLegend');
  const modes = [...document.querySelectorAll('#cvModes button')];
  const HOME = [heading.textContent, subtitle.textContent];
  const LEGENDS = {
    before: 'Bài gốc của học viên, chưa sửa.',
    marked: '<span class="cv-add">Giáo viên thêm</span><span class="cv-delete">Giáo viên bỏ</span><span class="cv-anchor">Có nhận xét<sup class="cv-pin">1</sup></span>',
    after: 'Bài viết sau khi nhận hết phần sửa trong câu.'
  };
  let samples, current, lastChoice;
  new ResizeObserver(entries=>{
    dialog.style.setProperty('--cv-header-height',entries[0].target.getBoundingClientRect().height+'px');
  }).observe(dialog.querySelector('.privilege-dialog-head'));
  const el = (tag, text, className) => {
    const n = document.createElement(tag);
    if (text !== undefined) n.textContent = text;
    if (className) n.className = className;
    return n;
  };
  const teacher = s => `${s.theme === 'nhi' ? 'Cô' : 'Thầy'} ${s.teacher}`;
  async function load() {
    if (samples) return samples;
    const response = await fetch('assets/correction-samples.json?v=20261031');
    if (!response.ok) throw new Error('Không tải được bài mẫu.');
    samples = await response.json();
    return samples;
  }
  // Words struck out and the words that replace them are one correction.
  const edits = s => s.paragraphs.reduce((sum, p) => {
    let inside = false;
    for (const r of p.runs) {
      const edited = Boolean(r.insert?.length || r.delete?.length);
      if (edited && !inside && r.text.trim()) { sum++; inside = true; } else if (!edited) inside = false;
    }
    return sum;
  }, 0);
  const tally = s => `${edits(s)} chỗ sửa · ${s.comments.length} nhận xét`;
  // A few real corrected lines from the essay, as the cover of its card.
  function preview(s) {
    const box = el('span', undefined, 'cv-peek');
    box.setAttribute('aria-hidden', 'true');
    const p = s.paragraphs.filter(p => p.runs.every(r => !r.image))
      .sort((a, b) => score(b) - score(a))[0];
    function score(p) { return p.runs.some(r => r.insert?.length) && p.runs.some(r => r.delete?.length) ? p.runs.filter(r => r.insert?.length || r.delete?.length).length : -1; }
    let i = Math.max(0, p.runs.findIndex(r => r.insert?.length || r.delete?.length) - 1), room = 230;
    for (; i < p.runs.length && room > 0; i++) {
      const r = p.runs[i];
      let text = box.childNodes.length ? r.text : r.text.replace(/^[\s,.;:]+/, '');
      if (!text) continue;
      if (!box.childNodes.length && text.length > 60) text = '… ' + text.slice(-55).replace(/^\S*\s/, '');
      box.append(el('span', text, r.insert?.length ? 'cv-add' : r.delete?.length ? 'cv-delete' : ''));
      room -= text.length;
    }
    return box;
  }
  function setMode(mode) {
    reader.dataset.mode = mode;
    legend.innerHTML = LEGENDS[mode];
    modes.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mode === mode)));
  }
  function selectNote(id, fromText = true) {
    if (reader.dataset.mode !== 'marked') setMode('marked');
    const note = document.getElementById(`cv-note-${id}`);
    if (!note) return;
    dialog.querySelectorAll('.cv-active').forEach(n => n.classList.remove('cv-active'));
    note.classList.add('cv-active');
    note.open = true;
    paper.querySelectorAll('[data-note]').forEach(n => {
      if (n.dataset.note.split(' ').includes(id)) n.classList.add('cv-active');
    });
    if (fromText) {
      if (window.matchMedia('(min-width: 801px)').matches) {
        notes.scrollTop += note.getBoundingClientRect().top - notes.getBoundingClientRect().top - 2;
      } else {
        note.scrollIntoView({block:'start',behavior:'auto'});
      }
      note.querySelector('summary').focus({preventScroll:true});
    } else {
      const anchor = [...paper.querySelectorAll('[data-note]')].find(n => n.dataset.note.split(' ').includes(id));
      if (anchor) { anchor.scrollIntoView({block:'center',behavior:'auto'}); anchor.focus({preventScroll:true}); }
    }
  }
  function render(s) {
    current = s;
    dialog.classList.add('cv-reading');
    dialog.dataset.teacher = s.theme;
    setMode('marked');
    reader.className = `cv-theme-${s.theme}`;
    heading.textContent = `${teacher(s)} · Writing Task ${s.task}`;
    subtitle.textContent = tally(s);
    const pinned = new Set();
    paper.replaceChildren(); notes.replaceChildren();
    for (const p of s.paragraphs) {
      const paragraph = el('p',undefined,p.heading && p.heading !== 'NORMAL_TEXT' ? 'cv-heading' : '');
      if(p.align) paragraph.style.textAlign=p.align.toLowerCase().replace('justified','justify').replace('start','left').replace('end','right');
      for (const r of p.runs) {
        if (r.image) {
          const image = el('img'); image.src = r.image; image.alt = `Biểu đồ đề Writing Task ${s.task} — ${teacher(s)}`;
          image.loading = 'lazy'; paragraph.append(image); continue;
        }
        const end = r.start + r.text.length;
        const cuts = new Set([r.start,end]);
        for (const c of s.comments) if(c.start < end && c.end > r.start) { cuts.add(Math.max(c.start,r.start)); cuts.add(Math.min(c.end,end)); }
        const points = [...cuts].sort((a,b)=>a-b);
        for(let j=0;j<points.length-1;j++) {
          const start = points[j], stop = points[j+1];
          const cs = s.comments.filter(c=>c.start < stop && c.end > start);
          const n = el('span',r.text.slice(start-r.start,stop-r.start));
          if(r.style?.bold) n.style.fontWeight = '700';
          if(r.style?.italic) n.style.fontStyle = 'italic';
          if(r.style?.background && !cs.length) {const bg=r.style.background;n.style.backgroundColor=`rgb(${[bg.red||0,bg.green||0,bg.blue||0].map(v=>Math.round(v*255)).join(',')})`;}
          const decorations = [];
          if(r.style?.underline) decorations.push('underline');
          if(r.style?.strikethrough) decorations.push('line-through');
          if(decorations.length) n.style.textDecoration = decorations.join(' ');
          if(r.style?.color && !r.insert.length && !r.delete.length) {
            const rgb=r.style.color; n.style.color=`rgb(${[rgb.red||0,rgb.green||0,rgb.blue||0].map(v=>Math.round(v*255)).join(',')})`;
          }
          if(r.insert.length) { n.classList.add('cv-add'); n.title='Đề xuất thêm từ bản gốc'; }
          if(r.delete.length) { n.classList.add('cv-delete'); n.title='Đề xuất xóa từ bản gốc'; }
          if(cs.length) {
            n.classList.add('cv-anchor'); n.dataset.note = cs.map(c=>c.id).join(' ');
            n.tabIndex=0; n.setAttribute('role','button'); n.setAttribute('aria-label',`Xem nhận xét ${s.comments.indexOf(cs[0])+1}: ${n.textContent}`);
            n.title = 'Bấm để đọc nhận xét';
            n.addEventListener('click',()=>selectNote(cs[0].id));
            n.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectNote(cs[0].id);}});
          }
          paragraph.append(n);
          for(const c of cs) if(!pinned.has(c.id)) { pinned.add(c.id); const pin=el('sup',String(s.comments.indexOf(c)+1),'cv-pin'); pin.setAttribute('aria-hidden','true'); n.prepend(pin); }
        }
      }
      paper.append(paragraph);
    }
    s.comments.forEach((c,i)=>{
      const box=el('details',undefined,'cv-note'); box.id=`cv-note-${c.id}`; box.open=true;
      const summary=el('summary');
      const face=el('span',undefined,'cv-bee'); face.setAttribute('aria-hidden','true');
      summary.append(face,el('span',teacher(s)),el('b',`Nhận xét ${i+1}/${s.comments.length}`));
      const quote=el('details',undefined,'cv-quote');
      quote.append(el('summary','Đoạn được nhận xét'),el('blockquote',c.quote));
      box.append(summary,quote,el('div',c.content,'cv-note-body'));
      for(const r of c.replies||[]) box.append(el('div',r.content,'cv-note-body cv-note-reply'));
      const jump=el('button','Xem trong bài');jump.type='button';jump.addEventListener('click',()=>selectNote(c.id,false));box.append(jump);
      notes.append(box);
    });
    home.hidden=true;reader.hidden=false;dialog.scrollTop=0;
    document.getElementById('cvBack').focus({preventScroll:true});
  }
  async function init() {
    try {
      const data = await load();
      const grid = document.getElementById('cvTeachers');grid.replaceChildren();
      ['bach','nhi','khang'].forEach(theme=>{
        const pair=data.filter(s=>s.theme===theme), card=el('article',undefined,`cv-teacher cv-theme-${theme}`);
        const face=el('span',undefined,'cv-bee');face.setAttribute('aria-hidden','true');card.append(face,el('h3',teacher(pair[0])));
        pair.forEach(s=>{
          const button=el('button',undefined,'cv-choice');button.type='button';
          button.append(preview(s),el('strong',`Writing Task ${s.task}`),el('small',tally(s)));
          button.addEventListener('click',()=>{lastChoice=button;render(s);});card.append(button);
        });grid.append(card);
      }); status.textContent='';
    } catch(e) { status.textContent='Chưa tải được bài mẫu. Em vui lòng thử lại.';const retry=el('button','Thử lại');retry.type='button';retry.addEventListener('click',init);status.append(retry); }
  }
  function showChooser() {
    dialog.classList.remove('cv-reading');
    delete dialog.dataset.teacher;
    reader.hidden=true;home.hidden=false;[heading.textContent,subtitle.textContent]=HOME;dialog.scrollTop=0;lastChoice?.focus();
  }
  document.getElementById('cvBack').addEventListener('click',showChooser);
  modes.forEach(button=>button.addEventListener('click',()=>setMode(button.dataset.mode)));
  dialog.addEventListener('cancel',event=>{
    if(!reader.hidden){event.preventDefault();showChooser();}
  });
  document.getElementById('cvAllNotes').addEventListener('click',()=>{
    if(current?.comments.length) selectNote(current.comments[0].id);
  });
  let ready;
  const opener = document.querySelector('[data-privilege-open="feedbackDialog"]');
  opener.addEventListener('click',()=>{ready ||= init();});

  // A shared link such as /#bai-sua-khang opens that teacher's Task 2 essay straight away.
  const footer = el('div', undefined, 'cv-cta');
  const toSchedule = el('button'); toSchedule.type = 'button';
  footer.append(toSchedule); footer.hidden = true; dialog.append(footer);
  toSchedule.addEventListener('click', () => {
    const theme = toSchedule.dataset.teacher, schedule = document.getElementById('schedule');
    dialog.addEventListener('close', () => {
      document.getElementById('schedule-tab-writing')?.click();
      document.querySelector(`#scheduleTeacherFilter [data-teacher-filter="${theme}"]`)?.click();
      setTimeout(() => schedule.scrollIntoView({block:'start'}), 60);
    }, {once:true});
    dialog.close();
  });
  async function openFromLink() {
    const theme = /^#bai-sua-(khang|nhi|bach)$/.exec(location.hash)?.[1];
    if (!theme || dialog.open) return;
    opener.click();
    // The cookie question must stay answerable above the open essay.
    const cookie = document.getElementById('maybe-cookie');
    if (cookie && !cookie.hidden) {
      dialog.append(cookie);
      dialog.addEventListener('close', () => document.body.append(cookie), {once:true});
    }
    await ready;
    const sample = samples?.find(s => s.theme === theme && s.task === 2);
    if (!sample || !dialog.open) return;
    lastChoice = document.querySelectorAll(`.cv-teacher.cv-theme-${theme} .cv-choice`)[1];
    render(sample);
    toSchedule.dataset.teacher = theme;
    toSchedule.textContent = `Xem lịch lớp ${teacher(sample).replace(/^./, c => c.toLowerCase())}`;
    footer.hidden = false;
    dialog.addEventListener('close', () => { footer.hidden = true; }, {once:true});
  }
  window.addEventListener('hashchange', openFromLink);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', openFromLink);
  else openFromLink();
})();
