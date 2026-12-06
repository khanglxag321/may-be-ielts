/* Class recordings: accessible modal, remembered clip and contextual timetable.
 * Existing open/close functions still own the player URLs and Bee lifecycle.
 * No history writes: modal-navigation.js coordinates browser Back separately.
 */
(() => {
 'use strict';
 function initialize(){
  const modal=document.getElementById('recordingModal');
  const content=modal?.querySelector('.recording-modal-content');
  const header=modal?.querySelector('.recording-header');
  const title=document.getElementById('recordingTitle');
  const tabs=document.getElementById('recordingTabs');
  const player=modal?.querySelector('.recording-player');
  const frame=document.getElementById('recordingFrame');
  const conversion=modal?.querySelector('.recording-conversion');
  const cta=conversion?.querySelector('a');
  if(!modal||!content||!header||!tabs||!player||!frame||!cta||typeof window.openRecording!=='function'||typeof window.closeRecording!=='function')return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const originalOpen=window.openRecording;
  const originalClose=window.closeRecording;
  const remembered=new Map();
  const savedInert=new Map();
  let teacher='',activeIndex=0,opened=false,opener=null,bodyOverflow='',openingMotion;
  modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-labelledby','recordingTitle');modal.setAttribute('aria-hidden','true');
  modal.tabIndex=-1;modal.classList.add('has-recording-experience');
  content.tabIndex=-1;
  const oldClose=header.querySelector('.recording-close');
  const close=document.createElement('button');close.type='button';close.className='recording-close';close.setAttribute('aria-label','Đóng lớp học thử');close.textContent='×';
  if(oldClose)oldClose.replaceWith(close);else header.append(close);
  const actions=document.createElement('div');actions.className='recording-header-actions';close.before(actions);actions.append(close);
  const voice=document.getElementById('beeGuideVoiceToggle');
  let voiceProxy;
  function syncVoice(){
   if(!voiceProxy||!voice)return;
   const enabled=voice.getAttribute('aria-pressed')==='true';
   voiceProxy.setAttribute('aria-pressed',String(enabled));voiceProxy.setAttribute('aria-label',enabled?'Tắt giọng Bee':'Bật giọng Bee');voiceProxy.title=voiceProxy.getAttribute('aria-label');
  }
  if(voice){
   voiceProxy=document.createElement('button');voiceProxy.type='button';voiceProxy.className='recording-voice-control';
   voiceProxy.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9h4l5-4v14l-5-4H4z"/><path class="recording-voice-wave" d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/><path class="recording-voice-off" d="m17 10 4 4m0-4-4 4"/></svg>';
   actions.prepend(voiceProxy);voiceProxy.addEventListener('click',()=>{voice.click();syncVoice();});
   new MutationObserver(syncVoice).observe(voice,{attributes:true,attributeFilter:['aria-pressed','aria-label']});syncVoice();
  }
  const label=document.createElement('p');label.className='recording-watch-label';label.id='recordingWatchLabel';title.after(label);
  const titleGroup=document.createElement('div');titleGroup.className='recording-title-group';title.before(titleGroup);titleGroup.append(title,label);
  modal.setAttribute('aria-describedby',label.id);
  const body=document.createElement('div');body.className='recording-watch-body';tabs.before(body);body.append(tabs,player);
  const ledge=content.querySelector('.recording-guide-ledge');if(ledge)body.append(ledge);
  tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Chọn bản ghi lớp học');
  player.id='recordingPlayerPanel';player.setAttribute('role','tabpanel');
  frame.tabIndex=0;
  cta.textContent='Xem lớp của giáo viên này';cta.href='#schedule';cta.removeAttribute('onclick');

  const videosFor=key=>typeof recordings!=='undefined'?recordings[key]?.videos||[]:[];
  const skillFor=()=>teacher==='bach'&&/speaking/i.test(videosFor(teacher)[activeIndex]?.name||'')?'speaking':'writing';
  const teacherKey=()=>({bach:'bach',nhi:'nhi',kane:'khang'})[teacher]||teacher;
  function updateSelection(index){
   activeIndex=index;remembered.set(teacher,index);
   [...tabs.querySelectorAll('button')].forEach((button,i)=>{
    const selected=i===index;button.classList.toggle('active',selected);button.setAttribute('aria-selected',String(selected));button.tabIndex=selected?0:-1;
   });
   const current=tabs.querySelectorAll('button')[index];
   if(current)player.setAttribute('aria-labelledby',current.id);
   const video=videosFor(teacher)[index];const skill=skillFor();
   label.textContent=(video?.name||'Bản ghi lớp học')+' · '+(skill==='speaking'?'Speaking':'Writing');
   frame.title='Bản ghi '+(video?.name||'lớp học')+' của '+title.textContent;
   cta.setAttribute('aria-label','Xem lớp '+(skill==='speaking'?'Speaking':'Writing')+' của '+title.textContent);
  }
  function mountTabs(){
   const buttons=[...tabs.querySelectorAll('button')];
   buttons.forEach((button,index)=>{
    button.type='button';button.id='recordingClipTab-'+index;button.setAttribute('role','tab');button.setAttribute('aria-controls',player.id);
    const action=button.onclick;
    button.onclick=function(event){action?.call(this,event);updateSelection(index);};
    button.addEventListener('keydown',event=>{
     const delta={ArrowLeft:-1,ArrowRight:1}[event.key];
     const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:delta?(index+delta+buttons.length)%buttons.length:-1;
     if(next<0)return;event.preventDefault();buttons[next].click();buttons[next].focus({preventScroll:true});buttons[next].scrollIntoView({block:'nearest',inline:'nearest',behavior:'auto'});
    });
   });
   const saved=remembered.get(teacher)||0;const index=Math.min(saved,Math.max(0,buttons.length-1));
   // Restore only the clip choice. Do not trigger the original progress voice
   // twice, and do not imply that playback time was restored.
   if(index&&videosFor(teacher)[index])frame.src=videosFor(teacher)[index].url;
   updateSelection(index);
  }
  function lockBackground(){
   savedInert.clear();
   for(const child of document.body.children){
    if(child===modal||['SCRIPT','STYLE','LINK','SVG'].includes(child.tagName))continue;
    savedInert.set(child,child.inert);child.inert=true;
   }
   document.documentElement.classList.add('recording-experience-open');
  }
  function unlockBackground(){
   for(const [node,inert] of savedInert){if(node.isConnected)node.inert=inert;}
   savedInert.clear();document.documentElement.classList.remove('recording-experience-open');
  }
  function finishClose(){
   if(!opened)return;
   opened=false;openingMotion?.cancel();modal.setAttribute('aria-hidden','true');unlockBackground();document.body.style.overflow=bodyOverflow;
   const visibleOpener=opener?.isConnected&&opener.getClientRects().length&&!opener.closest('[hidden]');
   const focusTarget=visibleOpener?opener:document.querySelector(`[data-bee-recording="${teacher}"] > button`);
   if(focusTarget?.getClientRects().length)focusTarget.focus({preventScroll:true});
   document.dispatchEvent(new CustomEvent('maybe:recording-close',{detail:{teacher,index:activeIndex}}));
  }
  window.openRecording=function(key){
   const wasOpen=opened;
   if(!wasOpen){bodyOverflow=document.body.style.overflow;opener=document.activeElement;}
   teacher=key;
   const result=originalOpen.apply(this,arguments);
   opened=true;modal.dataset.recordingTeacher=key;modal.setAttribute('aria-hidden','false');mountTabs();
   if(!wasOpen)lockBackground();
   body.scrollTop=0;modal.scrollTop=0;syncVoice();close.focus({preventScroll:true});
   openingMotion?.cancel();
   if(!reduced.matches)openingMotion=content.animate([{opacity:.35,transform:'translateY(12px) scale(.99)'},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:230,easing:'cubic-bezier(.2,.8,.2,1)'});
   document.dispatchEvent(new CustomEvent('maybe:recording-open',{detail:{teacher,index:activeIndex}}));
   return result;
  };
  window.closeRecording=function(){
   const result=originalClose.apply(this,arguments);finishClose();return result;
  };
  close.addEventListener('click',()=>window.closeRecording());
  cta.addEventListener('click',event=>{
   event.preventDefault();const key=teacherKey(),skill=skillFor();window.closeRecording();
   if(typeof window.showTeacherSchedule==='function')window.showTeacherSchedule(key,skill);
   document.getElementById('schedule')?.scrollIntoView({behavior:reduced.matches?'auto':'smooth',block:'start'});
   document.getElementById(skill==='speaking'?'schedule-tab-speaking':'schedule-tab-writing')?.focus({preventScroll:true});
  });
  const controls=()=>[...modal.querySelectorAll('button,a[href],iframe,[tabindex]')].filter(node=>!node.disabled&&node.tabIndex>=0&&node.getClientRects().length&&getComputedStyle(node).visibility!=='hidden');
  document.addEventListener('keydown',event=>{
   if(!opened||modal.style.display!=='block')return;
   if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();window.closeRecording();return;}
   if(event.key!=='Tab')return;
   const list=controls(),first=list[0],last=list.at(-1);if(!first){event.preventDefault();modal.focus();return;}
   if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
   else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
   else if(!modal.contains(document.activeElement)){event.preventDefault();first.focus();}
  },true);
  document.addEventListener('focusin',event=>{
   if(opened&&modal.style.display==='block'&&!modal.contains(event.target))close.focus({preventScroll:true});
  },true);
  new MutationObserver(()=>{if(opened&&modal.style.display!=='block')finishClose();}).observe(modal,{attributes:true,attributeFilter:['style']});
  document.querySelectorAll('.teacher-recording-card.recording-pending').forEach(card=>{
   if(card.querySelector('.recording-experience-status'))return;
   const status=document.createElement('p');status.className='recording-experience-status';status.textContent='Bản ghi đang chuẩn bị';card.querySelector('button')?.before(status);
  });
  window.MaybeRecordingExperience=Object.freeze({getState:()=>({open:opened,teacher,index:activeIndex,skill:skillFor(),remembered:Object.fromEntries(remembered)}),close:()=>window.closeRecording()});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initialize,{once:true});else initialize();
})();
