/* Enhancements around the original 1-1 page. Mentor cards are still rendered by its original template. */
(() => {
 'use strict';
 const mentors=Array.isArray(window.MAYBE_MENTORS)?window.MAYBE_MENTORS:[];
 const API='https://script.google.com/macros/s/AKfycbyV2EXMoRm0WUXYHvkCBzZbjBkbFQ0swVYNBf70Ae6SsNt_CXnv7nCqHaPYFNm-n1oZ/exec';
 const days=['Thứ 2','Thứ 3','Thứ 4','Thứ 5','Thứ 6','Thứ 7','Chủ nhật'];
 const leaders={writing:{name:'cô Bình An',target:'#contact-writing'},speaking:{name:'cô Lan Trinh',target:'#contact-speaking'}};
 const truth=new Map(mentors.map(m=>[m.id,{status:'loading',capacity:false}]));
 const grid=document.getElementById('mentorGrid'),schedule=document.getElementById('scheduleModal'),certificate=document.getElementById('certificateModal');
 const originalRender=window.renderMentors,originalSwitch=window.switchTab;
 const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const normalize=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[đĐ]/g,'d').toLowerCase().replace(/[^a-z0-9]/g,'');
 const nonBlank=value=>value!==undefined&&value!==null&&String(value).trim()!=='';
 let skill='writing',activeMentor=null,selectedDay=0,pendingLoad=null,sequence=0;
 const openers=new WeakMap();

 function updateCapacity(){
  grid.querySelectorAll('[data-mentor-id]').forEach(card=>{
   const m=mentors.find(item=>item.id===card.dataset.mentorId),state=truth.get(m.id),capacity=card.querySelector('.capacity-wrap');
   if(state.status!=='ready'||!state.capacity){
    capacity.innerHTML=`<div class="capacity-header"><span>${state.status==='loading'?'Đang kiểm tra lịch trống…':'Lịch trống chưa được xác nhận'}</span></div><p class="capacity-sync-note">${state.status==='loading'?'Bạn vẫn có thể xem hồ sơ và chứng chỉ.':'Nhắn '+leaders[m.role].name+' để được hỗ trợ chọn giờ học.'}</p>`;return;
   }
   const full=m.currentStudents>=m.maxStudents;
   capacity.innerHTML=`<div class="capacity-header"><span>Học viên: ${m.currentStudents} / ${m.maxStudents}</span><span class="status-text ${full?'full':'ok'}">${full?'HIỆN ĐÃ ĐỦ LỊCH':'ĐANG NHẬN HỌC VIÊN'}</span></div><div class="capacity-bar"><div class="capacity-fill ${full?'full':''}" style="width:${Math.min(100,m.currentStudents/m.maxStudents*100)}%"></div></div>`;
  });
 }
 window.renderMentors=function(){
  originalRender();
  const visible=mentors.filter(m=>m.role===skill);
  grid.querySelectorAll('.mentor-card').forEach((card,i)=>{
   const m=visible[i];if(!m)return;card.dataset.mentorId=m.id;
   card.querySelector('.credential-btn')?.setAttribute('aria-label','Xem bằng IELTS của '+m.name);
   card.querySelector('.schedule-btn')?.setAttribute('aria-label','Xem lịch trống của '+m.name);
  });updateCapacity();
 };
 const tabButtons=[...document.querySelectorAll('.tabs .tab-btn')];
 const tabList=document.querySelector('.tabs');tabList.setAttribute('role','tablist');tabList.setAttribute('aria-label','Kỹ năng của mentor');
 grid.setAttribute('role','tabpanel');grid.tabIndex=-1;
 function syncTabs(){tabButtons.forEach((button,i)=>{const active=(i===0?'writing':'speaking')===skill;button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1;});grid.setAttribute('aria-labelledby','oneon1-tab-'+skill);}
 tabButtons.forEach((button,i)=>{const key=i===0?'writing':'speaking';button.id='oneon1-tab-'+key;button.type='button';button.setAttribute('role','tab');button.setAttribute('aria-controls','mentorGrid');button.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const next=e.key==='Home'?'writing':e.key==='End'?'speaking':skill==='writing'?'speaking':'writing';const target=tabButtons[next==='writing'?0:1];window.switchTab(next,target);target.focus({preventScroll:true});});});
 window.switchTab=function(next,button){skill=next;originalSwitch(next,button||tabButtons[next==='writing'?0:1]);syncTabs();};syncTabs();

 async function loadPublicSchedule(){
  if(pendingLoad)return pendingLoad;
  const token=++sequence,controller=new AbortController(),timer=setTimeout(()=>controller.abort(),14000);
  mentors.forEach(m=>truth.set(m.id,{status:'loading',capacity:false}));updateCapacity();
  pendingLoad=(async()=>{
   try{
    const response=await fetch(`${API}?action=getPublicMentors&_=${Date.now()}`,{redirect:'follow',cache:'no-store',signal:controller.signal});
    if(!response.ok)throw new Error('Schedule HTTP '+response.status);
    const result=await response.json();if(!result.success||!Array.isArray(result.mentors))throw new Error('Public schedule unavailable');if(token!==sequence)return;
    const byName=new Map(result.mentors.map(m=>[normalize(m.name),m]));
    mentors.forEach(m=>{
     const live=byName.get(normalize(m.name));if(!live){truth.set(m.id,{status:'unconfirmed',capacity:false});return;}
     const availabilityValid=live.availability&&typeof live.availability==='object'&&days.every((_,i)=>Array.isArray(live.availability[i]));
     const current=Number(live.currentStudents),maximum=Number(live.maxStudents);
     const capacity=nonBlank(live.currentStudents)&&nonBlank(live.maxStudents)&&Number.isFinite(current)&&current>=0&&Number.isFinite(maximum)&&maximum>0;
     truth.set(m.id,{status:availabilityValid?'ready':'unconfirmed',capacity});
     m.mentorId=live.mentorId;m.updatedAt=live.scheduleConfirmedAt||'';m.timeSlots=Array.isArray(live.timeSlots)?live.timeSlots:[];m.availability=availabilityValid?live.availability:{};
     if(capacity){m.currentStudents=current;m.maxStudents=maximum;}
    });
   }catch(error){if(token!==sequence)return;console.warn('Không thể đồng bộ lịch mentor:',error.message);mentors.forEach(m=>truth.set(m.id,{status:'error',capacity:false}));}
   finally{clearTimeout(timer);pendingLoad=null;if(token===sequence){updateCapacity();if(schedule.open&&activeMentor)renderSchedule(activeMentor);}}
  })();return pendingLoad;
 }
 window.loadLiveScheduleData=loadPublicSchedule;

 function showDialog(dialog){
  if(dialog.open)return;openers.set(dialog,document.activeElement);document.body.style.overflow='hidden';dialog.style.display='';dialog.showModal();dialog.querySelector('.modal-close').focus({preventScroll:true});
 }
 [schedule,certificate].forEach(dialog=>{
  let startedOutside=false;dialog.addEventListener('pointerdown',e=>startedOutside=e.target===dialog);dialog.addEventListener('click',e=>{if(e.target===dialog&&startedOutside)dialog.close();startedOutside=false;});
  dialog.addEventListener('close',()=>{if(!document.querySelector('dialog[open]'))document.body.style.overflow='';if(dialog===certificate)document.getElementById('certificateImage').removeAttribute('src');if(dialog===schedule)activeMentor=null;const opener=openers.get(dialog);if(!document.querySelector('dialog[open]')&&opener?.isConnected&&opener.getClientRects().length)opener.focus({preventScroll:true});});
 });
 window.openCertificate=function(id){const m=mentors.find(item=>item.id===id);if(!m)return;document.getElementById('certificateTitle').textContent='Chứng chỉ IELTS của '+m.name;const image=document.getElementById('certificateImage');image.src=m.certificate;image.alt='Chứng chỉ IELTS của '+m.name;showDialog(certificate);};
 window.closeCertificateModal=()=>{if(certificate.open)certificate.close();};
 const dayTabs=document.createElement('div');dayTabs.className='oneon1-day-tabs';dayTabs.setAttribute('role','tablist');dayTabs.setAttribute('aria-label','Chọn ngày trong tuần');dayTabs.hidden=true;schedule.querySelector('.timetable-container').before(dayTabs);
 function updatedText(value){const date=new Date(value);if(!value||Number.isNaN(date.getTime()))return 'Lịch chưa có thời điểm xác nhận';return 'Cập nhật '+new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(date);}
 function renderSchedule(m){
  if(!m||m.id!==activeMentor?.id)return;
  const state=truth.get(m.id),target=document.getElementById('liveScheduleGrid'),meta=document.getElementById('scheduleUpdatedAt');dayTabs.hidden=true;
  const ready=state.status==='ready'&&m.timeSlots?.length;
  target.classList.toggle('oneon1-empty',!ready);meta.textContent=state.status==='ready'?updatedText(m.updatedAt):state.status==='loading'?'Đang kiểm tra lịch trống…':'Liên hệ leader để xác nhận lịch học';
  if(!ready){
   const title=state.status==='loading'?'Đang kiểm tra lịch trống…':state.status==='error'?'Chưa tải được lịch trống.':'Lịch của mentor này chưa được xác nhận.';
   target.innerHTML=`<div class="oneon1-schedule-state" role="status"><h4>${title}</h4><p>Nhắn ${leaders[m.role].name} để được hỗ trợ chọn giờ học phù hợp.</p>${state.status==='error'?'<button class="oneon1-schedule-retry" type="button">Thử tải lại lịch</button>':''}</div>`;
   target.querySelector('.oneon1-schedule-retry')?.addEventListener('click',()=>{loadPublicSchedule();if(schedule.open)renderSchedule(activeMentor);});return;
  }
  dayTabs.hidden=false;
  dayTabs.innerHTML=days.map((day,i)=>`<button class="oneon1-day-tab" type="button" role="tab" id="oneon1-day-${i}" aria-controls="oneon1-day-panel-${i}" aria-selected="${selectedDay===i}" tabindex="${selectedDay===i?0:-1}" data-day="${i}">${i===6?'CN':day}<small>${m.availability[i].length} khung trống</small></button>`).join('');
  target.innerHTML=days.map((day,i)=>{const available=new Set(m.availability[i]);return `<div class="day-col ${selectedDay===i?'is-selected':''}" id="oneon1-day-panel-${i}" aria-labelledby="oneon1-day-${i}"><div class="day-header">${day}</div>${m.timeSlots.map(slot=>`<div class="time-slot ${available.has(slot.timeSlotId)?'available':'unavailable'}"><span class="slot-time">${escape(slot.startTime)} - ${escape(slot.endTime)}</span><span class="slot-status">${available.has(slot.timeSlotId)?'Còn trống':'Đã kín'}</span></div>`).join('')}</div>`;}).join('');
 }
 function selectDay(day,focus=false){selectedDay=day;dayTabs.querySelectorAll('[data-day]').forEach(button=>{const active=Number(button.dataset.day)===day;button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1;if(active&&focus){button.focus({preventScroll:true});button.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});}});schedule.querySelectorAll('.day-col').forEach((column,i)=>column.classList.toggle('is-selected',i===day));}
 dayTabs.addEventListener('click',e=>{const button=e.target.closest('[data-day]');if(button)selectDay(Number(button.dataset.day));});
 dayTabs.addEventListener('keydown',e=>{if(!e.target.closest('[data-day]')||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();selectDay(e.key==='Home'?0:e.key==='End'?6:(selectedDay+(e.key==='ArrowRight'?1:6))%7,true);});
 window.openSchedule=function(id){const m=mentors.find(item=>item.id===id);if(!m)return;activeMentor=m;selectedDay=Math.max(0,days.findIndex((_,i)=>(m.availability?.[i]||[]).length));const leader=leaders[m.role];document.getElementById('scheduleTitle').textContent='Lịch trống của '+m.name;document.getElementById('scheduleContact').href=document.querySelector(leader.target+' .leader-zalo').href;document.getElementById('scheduleContactLabel').textContent='Nhắn '+leader.name+' để hỏi lịch';renderSchedule(m);showDialog(schedule);};
 window.closeScheduleModal=()=>{if(schedule.open)schedule.close();};

 document.querySelectorAll('.faq-item').forEach((item,i)=>{const button=item.querySelector('.faq-question'),answer=item.querySelector('.faq-answer');answer.id='oneon1-faq-answer-'+i;button.setAttribute('aria-controls',answer.id);button.addEventListener('click',()=>{const open=button.getAttribute('aria-expanded')!=='true';button.setAttribute('aria-expanded',String(open));answer.hidden=!open;item.classList.toggle('active',open);});});
 const menuButton=document.querySelector('.oneon1-menu-toggle'),menu=document.getElementById('oneon1Navigation'),music=document.querySelector('.season-music-controls'),footerHost=document.querySelector('.oneon1-seasonal-note');
 function closeMenu(focus=false){menu.classList.remove('is-open');menuButton.setAttribute('aria-expanded','false');menuButton.setAttribute('aria-label','Mở menu');if(focus)menuButton.focus();}
 menuButton.addEventListener('click',()=>{const open=menuButton.getAttribute('aria-expanded')!=='true';menu.classList.toggle('is-open',open);menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open?'Đóng menu':'Mở menu');if(open)menu.querySelector('a').focus({preventScroll:true});});
 menu.addEventListener('click',e=>{const link=e.target.closest('a');if(!link)return;closeMenu();const target=document.querySelector(link.hash);if(target){target.tabIndex=-1;target.focus({preventScroll:true});}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menuButton.getAttribute('aria-expanded')==='true'){e.preventDefault();closeMenu(true);}});
 document.addEventListener('click',e=>{if(!e.target.closest('header'))closeMenu();});
 const compact=matchMedia('(max-width:768px)');function placeMusic(){if(music)(compact.matches?menu:footerHost).append(music);if(!compact.matches)closeMenu();}compact.addEventListener('change',placeMusic);placeMusic();
 const lights=document.querySelector('.oneon1-holiday-lights');for(let i=0;i<18;i++){const bulb=document.createElement('i');bulb.style.setProperty('--bulb-x',`${(i+.5)/18*100}%`);bulb.style.setProperty('--bulb-angle',`${i%2?8:-8}deg`);lights.append(bulb);}
 const greeting=document.querySelector('.oneon1-seasonal-note p');greeting.innerHTML='Chúc em năm 2027 <span>nhiều điều có thể.</span>';
 window.renderMentors();
})();
