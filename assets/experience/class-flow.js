(() => {
 'use strict';
 const bridge=window.MaybeEnrollment;
 const schedule=document.getElementById('schedule');
 const form=document.getElementById('registrationForm');
 if(!bridge||!schedule||!form)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let currentKey='', trigger=null, selectedKey='', closing=false, visualAnimation=null;
 const dialog=document.createElement('dialog');
 dialog.id='classFlowDialog';dialog.className='class-flow-dialog';
 dialog.setAttribute('aria-labelledby','classFlowTitle');
 dialog.innerHTML=`<div class="cf-panel"><header class="cf-head"><div class="cf-topline"><span class="cf-program"></span><span class="cf-teacher"></span></div><div class="cf-code"><h2 id="classFlowTitle"></h2></div><p class="cf-subtitle"></p><button class="cf-close" type="button" aria-label="Đóng chi tiết lớp">×</button></header><div class="cf-body"><section class="cf-schedule"><h3 class="cf-section-title">Lịch học của em</h3><p class="cf-meeting"></p><dl class="cf-dates"><div class="cf-date"><dt>Khai giảng</dt><dd class="cf-start"></dd></div><div class="cf-date"><dt>Kết thúc</dt><dd class="cf-end"></dd></div></dl><div class="cf-contact"></div></section><section class="cf-pricing"><h3 class="cf-section-title">Học phí & chỗ học</h3><p class="cf-price-label"></p><p class="cf-price"></p><p class="cf-price-period"></p><div class="cf-speaking-offer" hidden></div><details class="cf-fee-options"><summary></summary><ul></ul></details><div class="cf-availability"><strong></strong><span></span></div></section></div><p class="cf-error" role="status" hidden></p><footer class="cf-actions"><p>Nhắn giáo viên hoặc gửi thông tin để được hướng dẫn đặt cọc <b>10% học phí</b>.</p><button class="cf-choose" type="button">Ghi danh lớp này</button></footer></div>`;
 document.body.append(dialog);
 const el=selector=>dialog.querySelector(selector);
 const topAvailability=document.createElement('span');topAvailability.className='cf-top-availability';el('.cf-topline').append(topAvailability);
 const summary=document.createElement('div');summary.className='cf-selection';summary.hidden=true;
 summary.innerHTML='<p class="cf-selection-label">Lớp em đã chọn</p><p class="cf-selection-name"></p><p class="cf-selection-meta"></p><button class="cf-selection-change" type="button">Đổi lớp</button>';
 form.prepend(summary);
 const formVisibility=new IntersectionObserver(entries=>{
  const visible=entries.some(entry=>entry.isIntersecting);
  document.documentElement.classList.toggle('experience-enrollment-in-view',visible);
 },{threshold:0});
 formVisibility.observe(form);
 const money=value=>Number.isFinite(Number(value))?Number(value).toLocaleString('vi-VN')+'đ':String(value||'Chưa cập nhật');
 const text=(selector,value)=>{el(selector).textContent=value;};
 function originTransform(){
  const source=trigger?.closest('tr')||trigger;
  if(!source?.isConnected)return 'translateY(16px) scale(.98)';
  const a=source.getBoundingClientRect(),b=el('.cf-panel').getBoundingClientRect();
  const x=Math.max(-innerWidth*.2,Math.min(innerWidth*.2,a.x+a.width/2-b.x-b.width/2));
  const y=Math.max(-innerHeight*.35,Math.min(innerHeight*.35,a.y+a.height/2-b.y-b.height/2));
  const sx=Math.max(.78,Math.min(1,a.width/b.width)),sy=Math.max(.72,Math.min(1,a.height/b.height));
  return `translate(${x}px,${y}px) scale(${sx},${sy})`;
 }
 function fullDate(value,row){
  const month=window.MaybeSchedule?.parse(row.MaLop)?.month||'2026-12';
  const iso=window.MaybeSchedule?.date(value,month);
  if(!iso)return String(value||'Đang cập nhật');
  return iso.split('-').reverse().join('.');
 }
 function meeting(value){
  const match=String(value||'').match(/^(.*?)\s*\((.*?)\)\s*$/);
  const p=el('.cf-meeting');p.replaceChildren();
  if(!match){p.textContent=value||'Đang cập nhật';return;}
  p.append(document.createTextNode(match[1]));const time=document.createElement('span');time.textContent=match[2].replace(/:00/g,'').replace(/\s+(AM|PM)\s*-\s*/i,' - ');p.append(time);
 }
 function contacts(teacher){
  const ids={bach:'teacher-bach',nhi:'teacher-nhi',khang:'teacher-khang','binh-an':'teacher-binh-an',cici:'teacher-cici',kem:'teacher-quynh'};
  const profile=document.getElementById(ids[teacher]);const box=el('.cf-contact');box.replaceChildren();
  for(const [pattern,label,icon] of [['facebook.com','Facebook','fa-brands fa-facebook-f'],['zalo.me','Zalo','fa-regular fa-comment-dots']]){
   const source=[...(profile?.querySelectorAll('a[href]')||[])].find(a=>a.href.includes(pattern));if(!source)continue;
   const a=document.createElement('a');a.href=source.href;a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label',label+' của '+teacher);
   const i=document.createElement('i');i.className=icon;i.setAttribute('aria-hidden','true');a.append(i,document.createTextNode(label));box.append(a);
  }
 }
 function pricing(info){
  const {row,program,tuition,speakingPolicy}=info;
  const list=el('.cf-fee-options ul');list.replaceChildren();el('.cf-fee-options').open=false;
  const offer=el('.cf-speaking-offer');offer.hidden=true;
  if(program==='speak'){
   text('.cf-price-label','Học phí tiêu chuẩn');text('.cf-price',speakingPolicy?money(speakingPolicy.original):row.HocPhiGoc||'Đang cập nhật');text('.cf-price-period','Toàn bộ khóa học');
   const special=speakingPolicy?money(speakingPolicy.lowest):row.HocPhiUuDai;
   if(special){offer.hidden=false;const amount=document.createElement('strong');amount.textContent=special;offer.replaceChildren(document.createTextNode('Dành cho học viên đăng ký lớp Writing'),amount);}
   el('.cf-fee-options').hidden=true;
  }else if(tuition){
   const active=tuition.stages[tuition.activeStage];text('.cf-price-label','Học phí đang áp dụng');text('.cf-price',active.price);text('.cf-price-period',active.date);
   el('.cf-fee-options').hidden=false;el('.cf-fee-options summary').textContent=`Xem ${tuition.stages.length} mức học phí`;
   tuition.stages.forEach((stage,index)=>{const li=document.createElement('li');li.dataset.current=String(index===tuition.activeStage);const meta=document.createElement('span');meta.className='cf-stage-meta';meta.append(document.createTextNode(stage.title));const date=document.createElement('small');date.textContent=stage.date;meta.append(date);const price=document.createElement('strong');price.textContent=stage.price;li.append(meta,price);list.append(li);});
  }else{
   text('.cf-price-label','Học phí');text('.cf-price',row.HocPhiUuDai||row.HocPhiGoc||'Đang cập nhật');text('.cf-price-period',row.HocPhiGoc?'Giá gốc: '+row.HocPhiGoc:'');el('.cf-fee-options').hidden=true;
  }
  text('.cf-availability strong',info.remaining+' / '+info.capacity);text('.cf-availability span','chỗ còn lại');
 }
 function open(key,source){
  const info=bridge.describe(key);if(!info)return;
  currentKey=key;trigger=source||document.activeElement;
  dialog.dataset.teacher=info.teacher;
  text('.cf-program',info.program==='speak'?'Speaking':'Writing');text('.cf-teacher',info.row.GiangVien);
  topAvailability.textContent=info.available?`Còn ${info.remaining}/${info.capacity} chỗ`:'Đã đủ học viên';
  el('#classFlowTitle').innerHTML=MaybeSchedule.codeMarkup(info.row.MaLop);
  const category=source?.closest('[data-schedule-category]')?.querySelector('.category-header');text('.cf-subtitle',category?.textContent||'Lớp học tại may(be)ielts.');
  meeting(info.row.LichHoc);text('.cf-start',fullDate(info.row.KhaiGiang,info.row));text('.cf-end',fullDate(info.row.KetThuc,info.row));contacts(info.teacher);pricing(info);
  el('.cf-error').hidden=true;el('.cf-choose').disabled=!info.available;el('.cf-choose').textContent=info.available?'Ghi danh lớp này':'Lớp đã đủ học viên';
  closing=false;dialog.scrollTop=0;dialog.showModal();document.documentElement.classList.add('class-flow-open');document.getElementById('beeGuideAudio')?.pause();
  if(!reduced.matches){visualAnimation?.cancel();visualAnimation=el('.cf-panel').animate([{opacity:.25,transform:originTransform()},{opacity:1,transform:'translate(0,0) scale(1)'}],{duration:280,easing:'cubic-bezier(.2,.8,.2,1)'});}
  el('.cf-close').focus({preventScroll:true});
 }
 function cleanup(restore=true){document.documentElement.classList.remove('class-flow-open');closing=false;if(restore&&trigger?.isConnected)trigger.focus({preventScroll:true});}
 async function close(restore=true){
  if(!dialog.open||closing)return;closing=true;
  if(!reduced.matches){visualAnimation?.cancel();visualAnimation=el('.cf-panel').animate([{opacity:1,transform:'translate(0,0) scale(1)'},{opacity:0,transform:restore?originTransform():'translateY(10px)'}],{duration:restore?190:150,easing:'ease-out'});await visualAnimation.finished.catch(()=>{});}
  dialog.close();cleanup(restore);
 }
 el('.cf-close').addEventListener('click',()=>close());
 dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
 dialog.addEventListener('close',()=>{if(document.documentElement.classList.contains('class-flow-open'))cleanup();});
 dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)close();}});
 function showSelection(){
  const course=document.getElementById('course').value;const rows=bridge.getClasses();
  const row=rows.find(r=>MaybeSchedule.normalizeCode(r.MaLop)+' | '+r.GiangVien===course);
  summary.hidden=!row;if(!row){selectedKey='';decorate();return;}
  const key=bridge.key(row),info=bridge.describe(key);selectedKey=key;
  summary.querySelector('.cf-selection-name').textContent=MaybeSchedule.normalizeCode(row.MaLop);
  summary.querySelector('.cf-selection-meta').textContent=row.GiangVien+' · '+String(row.LichHoc).replace(/:00/g,'')+' · Khai giảng '+fullDate(row.KhaiGiang,row);
  if(info&&!info.available){summary.querySelector('.cf-selection-meta').textContent='Lớp đã đủ học viên. Em chọn lại lớp khác nhé.';}
  decorate();
 }
 el('.cf-choose').addEventListener('click',async()=>{
  const result=bridge.select(currentKey);
  if(!result.ok){text('.cf-error',result.reason);el('.cf-error').hidden=false;el('.cf-choose').disabled=true;return;}
  showSelection();await close(false);
  form.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
  summary.tabIndex=-1;summary.focus({preventScroll:true});
  if(!reduced.matches)summary.animate([{opacity:.5,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],{duration:260,easing:'ease-out'});
 });
 summary.querySelector('button').addEventListener('click',()=>{schedule.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});const chosen=schedule.querySelector('tr.cf-selected .cf-detail-trigger');chosen?.focus({preventScroll:true});});
 for(const id of ['registerTeacher','course'])document.getElementById(id).addEventListener('change',()=>queueMicrotask(showSelection));
 form.addEventListener('reset',()=>queueMicrotask(showSelection));
 document.addEventListener('maybe:schedule-updated',()=>{
  showSelection();
  if(!dialog.open)return;
  const info=bridge.describe(currentKey);
  if(!info){
   text('.cf-error','Lớp này đã khai giảng hoặc không còn nhận đăng ký. Em chọn một lớp sắp mở nhé.');
   el('.cf-error').hidden=false;el('.cf-choose').disabled=true;
   el('.cf-choose').textContent='Lớp đã ngừng nhận đăng ký';
   topAvailability.textContent='Đã ngừng nhận đăng ký';
  }else{
   pricing(info);el('.cf-choose').disabled=!info.available;
   el('.cf-choose').textContent=info.available?'Ghi danh lớp này':'Lớp đã đủ học viên';
   topAvailability.textContent=info.available?`Còn ${info.remaining}/${info.capacity} chỗ`:'Đã đủ học viên';
  }
 });
 function decorate(){
  for(const tr of schedule.querySelectorAll('tr[data-experience-class]')){
   const key=tr.dataset.experienceClass;const info=bridge.describe(key);if(!info)continue;
   tr.classList.toggle('cf-selected',key===selectedKey);
   let button=tr.querySelector('.cf-detail-trigger');if(button){button.textContent=key===selectedKey?'Đã chọn · Xem lớp':'Xem lớp';continue;}
   const cell=tr.querySelector('td:last-child');if(!cell)continue;
   const stack=document.createElement('div');stack.className='cf-slot-stack';while(cell.firstChild)stack.append(cell.firstChild);cell.append(stack);
   button=document.createElement('button');button.className='cf-detail-trigger';button.type='button';button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-controls','classFlowDialog');button.setAttribute('aria-label','Xem lớp '+MaybeSchedule.normalizeCode(info.row.MaLop)+' của '+info.row.GiangVien);button.textContent=key===selectedKey?'Đã chọn · Xem lớp':'Xem lớp';button.addEventListener('click',()=>open(key,button));stack.append(button);
  }
 }
 const observer=new MutationObserver(()=>decorate());
 for(const body of schedule.querySelectorAll('tbody'))observer.observe(body,{childList:true});
 new MutationObserver(()=>{if(selectedKey)showSelection();}).observe(document.getElementById('course'),{childList:true});
 decorate();
 window.MaybeClassFlow=Object.freeze({open,close,getState:()=>({currentKey,selectedKey,open:dialog.open,preview:false})});
})();
