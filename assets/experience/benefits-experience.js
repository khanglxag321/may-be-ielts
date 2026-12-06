(() => {
 'use strict';
 function initialize(){
  const features=document.getElementById('features');
  const hub=document.getElementById('studyHub');
  if(!features||!hub||window.MaybeBenefitsExperience)return;
  const skillTabs=[...features.querySelectorAll('.benefit-skill-tabs [role="tab"]')];
  const hubTabs=[...hub.querySelectorAll('.study-hub-tabs [role="tab"]')];
  if(skillTabs.length!==2||hubTabs.length!==3)return;
  const skills=['writing','speaking'];
  const areas=['skills','package','resources'];
  const compact=matchMedia('(max-width:820px), (max-width:1024px) and (pointer:coarse)');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const heading=hub.querySelector('.study-hub-heading');
  const paragraph=heading?.querySelector('p:not(.eyebrow)');
  const tags=heading?.querySelector('.study-hub-tags');
  const moving=[paragraph,tags].filter(Boolean).map(node=>{
   const marker=document.createComment('Maybe Study intro position');
   node.before(marker);return {node,marker};
  });
  const about=document.createElement('div');about.className='benefits-experience-about';about.hidden=true;hub.append(about);
  let applying=false,pending=false,lastPanel='',animation=null;

  const selectedIndex=tabs=>Math.max(0,tabs.findIndex(tab=>tab.getAttribute('aria-selected')==='true'));
  const getState=()=>({skill:skills[selectedIndex(skillTabs)],study:areas[selectedIndex(hubTabs)],compact:compact.matches});
  function layout(){
   hub.classList.toggle('benefits-experience-compact',compact.matches);
   about.hidden=!compact.matches;
   for(const {node,marker} of moving){
    if(compact.matches)about.append(node);
    else marker.after(node);
   }
  }
  function animateCurrent(){
   const panelId=hubTabs[selectedIndex(hubTabs)].getAttribute('aria-controls');
   if(panelId===lastPanel)return;
   lastPanel=panelId;animation?.cancel();
   const panel=document.getElementById(panelId);
   if(!reduced.matches&&!hub.closest('[hidden]')&&panel?.animate){
    animation=panel.animate([{opacity:.35,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:200,easing:'cubic-bezier(.2,.75,.2,1)'});
   }
  }
  function writeUrl(){
   if(applying)return;
   const state=getState(),url=new URL(location.href);
   url.searchParams.set('maybe-skill',state.skill);
   url.searchParams.set('maybe-study',state.study);
   if(url.hash==='#features-speaking'||url.hash==='#features-writing')url.hash=state.skill==='speaking'?'features-speaking':'features-writing';
   if(url.href!==location.href)history.replaceState(history.state,'',url.href);
  }
  function scheduleSync(){
   if(pending||applying)return;
   pending=true;queueMicrotask(()=>{
    pending=false;if(applying)return;
    animateCurrent();writeUrl();
   });
  }
  function readUrl({initial=false}={}){
   const url=new URL(location.href);
   let skill=url.searchParams.get('maybe-skill');
   const area=url.searchParams.get('maybe-study');
   // Explicit skill anchors retain the source site's existing meaning.
   if(url.hash==='#features-speaking')skill='speaking';
   else if(url.hash==='#features-writing')skill='writing';
   if(!skills.includes(skill)&&!areas.includes(area)){lastPanel=hubTabs[selectedIndex(hubTabs)].getAttribute('aria-controls');return;}
   const savedX=scrollX,savedY=scrollY;
   applying=true;
   if(skills.includes(skill)&&skills[selectedIndex(skillTabs)]!==skill)skillTabs[skills.indexOf(skill)].click();
   if(areas.includes(area)&&areas[selectedIndex(hubTabs)]!==area)hubTabs[areas.indexOf(area)].click();
   lastPanel=hubTabs[selectedIndex(hubTabs)].getAttribute('aria-controls');
   applying=false;
   // Restoring state does not issue scrollIntoView or add browser history entries.
   if(!initial&&(scrollX!==savedX||scrollY!==savedY))scrollTo({left:savedX,top:savedY,behavior:'instant'});
  }
  const observer=new MutationObserver(scheduleSync);
  [...skillTabs,...hubTabs].forEach(tab=>observer.observe(tab,{attributes:true,attributeFilter:['aria-selected']}));
  const onHash=()=>{readUrl();scheduleSync();};
  const onPop=()=>readUrl();
  compact.addEventListener('change',layout);
  window.addEventListener('hashchange',onHash);
  window.addEventListener('popstate',onPop);
  reduced.addEventListener('change',()=>{if(reduced.matches)animation?.cancel();});
  layout();readUrl({initial:true});
  window.MaybeBenefitsExperience={getState,destroy(){observer.disconnect();compact.removeEventListener('change',layout);window.removeEventListener('hashchange',onHash);window.removeEventListener('popstate',onPop);animation?.cancel();for(const {node,marker} of moving){marker.after(node);marker.remove();}about.remove();hub.classList.remove('benefits-experience-compact');delete window.MaybeBenefitsExperience;}};
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initialize,{once:true});else initialize();
})();
