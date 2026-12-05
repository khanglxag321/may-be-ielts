(() => {
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}}),{threshold:.04,rootMargin:'0px 0px -12px 0px'});
 if(!reduced.matches)document.querySelectorAll('.section-heading,.feature-card,.teacher-recording-card,.lecturer-row,.hof-cat-card,.faq-item,.register-box').forEach((el,i)=>{el.classList.add('reveal');el.style.setProperty('--delay',(i%3)*55+'ms');observer.observe(el);});
 let viewportWidth = innerWidth;
 let viewportHeight = innerHeight;
 let scrollPosition = scrollY;
 const progress=document.createElement('div');progress.className='scroll-progress';progress.setAttribute('aria-hidden','true');document.body.append(progress);
 const nav=document.querySelectorAll('.nav-links a[href^="#"]'),sections=[...document.querySelectorAll('section[id]')];let scrollFrame=false,currentNavSection;
 let sectionPositions = [];
 let scrollRange = 1;
 let measureFrame = 0;

 function measureSections() {
  measureFrame = 0;
  const offset = scrollY;
  scrollPosition = offset;
  sectionPositions = sections.map(section => {
   const rect = section.getBoundingClientRect();
   return { section, top: rect.top + offset, bottom: rect.bottom + offset };
  });
  scrollRange = Math.max(1, document.documentElement.scrollHeight - viewportHeight);
  updateProgress();
 }

 function scheduleSectionMeasurement() {
  if (!measureFrame) measureFrame = requestAnimationFrame(measureSections);
 }

 getBeeReadingSection = function () {
  const probe = scrollPosition + viewportHeight * .42;
  const hit = sectionPositions.find(item => item.top <= probe && item.bottom >= probe);
  if (hit) return hit.section;
  return sectionPositions.reduce((nearest, item) => {
   const distance = Math.abs((item.top + item.bottom) / 2 - probe);
   return !nearest || distance < nearest.distance ? { section: item.section, distance } : nearest;
  }, null)?.section || null;
 };

 const sectionObserver = new ResizeObserver(scheduleSectionMeasurement);
 sections.forEach(section => sectionObserver.observe(section));
 addEventListener('resize', () => {
  viewportWidth = innerWidth;
  viewportHeight = innerHeight;
  scheduleSectionMeasurement();
 }, { passive: true });
 measureSections();

 function updateProgress() {
  scrollFrame = false;
  let id = 'hero';
  const probe = scrollPosition + viewportHeight * .35;
  for (const item of sectionPositions) {
   if (item.top < probe) id = item.section.id;
  }
  progress.style.setProperty('--progress', scrollPosition / scrollRange);
  if (id !== currentNavSection) {
   currentNavSection = id;
   nav.forEach(link => link.toggleAttribute('aria-current', link.hash === '#' + id));
  }
 }
 addEventListener('scroll', () => {
  scrollPosition = scrollY;
  if (!scrollFrame) {
   scrollFrame = true;
   requestAnimationFrame(updateProgress);
  }
 }, { passive: true });
 const guide=document.getElementById('beeGuide'),audio=document.getElementById('beeGuideAudio'),world=document.getElementById('beeWorld');
 const guideAvatar = document.getElementById('beeGuideToggle');
 const guideArtwork = guide.querySelector('.pu-guide-art');
 let guideSize = guide.clientWidth || 112;
 let launched=false,intro=false,ready=false,flightFrame=0,promptTimer=0,position={x:viewportWidth/2,y:viewportHeight/2,scale:1},lastState='',pending=['hello',null],touring=false,mount=null,portalTransition=false,portalSequence=0,returning=false,scrollTick=0;
 let orbitEpoch=performance.now(),orbitBase={x:0,y:0},orbitLast=0,hoverPaused=false,touchTimer=0,touchedRecording=false;
 const coarse=matchMedia('(pointer:coarse)');
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const ease=t=>t*t*t*(t*(t*6-15)+10);
 function avatarSize(){return guideSize;}
 function heroAnchor(){return window.beeWorld?.guideAnchor?.()||null;}
 function familyViewportState(){
  // Keep Pu at home while the reader is still within the hero.
  const bottom=(document.getElementById('hero')||world).getBoundingClientRect().bottom;
  return {depart:bottom<viewportHeight*.45,home:bottom>viewportHeight*.6};
 }
 function inView(el){if(!el?.isConnected)return false;const r=el.getBoundingClientRect();return r.bottom>110&&r.top<viewportHeight-40&&r.width>0;}
 function closest(selector, root = document) {
  return [...root.querySelectorAll(selector)]
   .map(element => ({ element, rect: element.getBoundingClientRect() }))
   .filter(({ rect }) => rect.bottom > 110 && rect.top < viewportHeight - 40 && rect.width > 0)
   .sort((a, b) => Math.abs(a.rect.top - viewportHeight * .34) - Math.abs(b.rect.top - viewportHeight * .34))[0]?.element;
 }
 function isRecording(){return document.getElementById('recordingModal').style.display==='block';}
 function resolveFrame(state,target){
  if(isRecording())return viewportWidth<=600?document.querySelector('.recording-guide-ledge'):document.querySelector('#recordingModal .recording-player');
  if(inView(target)&&!target.closest('#recordingModal'))return target.closest('.lecturer-row,.teacher-recording-card,.feature-card,.hof-cat-card,.faq-item,.register-box')||target;
  const s=getBeeReadingSection();if(!s)return null;
  const selectors={features:'.feature-card',recordings:'.teacher-recording-card',lecturers:'.lecturer-row',schedule:'.table-responsive,.schedule-filter-shell',halloffame:'.hof-cat-card',faq:'.faq-item',register:'.register-box'};
  return selectors[s.id]?closest(selectors[s.id],s):null;
 }
 function obstacles(root){
  const rects=[];
  const selector='.section-title,.section-subtitle,#schedule .category-header,#schedule .speaking-meta,.feature-card h3,.feature-card p,.teacher-recording-card h3,.teacher-recording-card .aim,.lecturer-info h3,.lecturer-info p,.lecturer-score,.faq-question,.faq-answer-inner,.hof-cat-card h3,.hof-cat-card p,label,button,a.btn,input,select,video,iframe,.teacher-media img,.recording-mascot-v4 img,figcaption,th,td,.recording-conversion';
  for(const el of root.querySelectorAll(selector)){
   if(el.closest('#beeGuide')||!inView(el)||getComputedStyle(el).visibility==='hidden')continue;
   if(el.matches('button,a.btn,input,select,video,iframe,img,.recording-conversion'))rects.push(el.getBoundingClientRect());
   else{const range=document.createRange();range.selectNodeContents(el);rects.push(...range.getClientRects());}
  }
  return rects.filter(r=>r.width>0&&r.height>0);
 }
 function overlap(a,b){return Math.max(0,Math.min(a.right,b.right+4)-Math.max(a.left,b.left-4))*Math.max(0,Math.min(a.bottom,b.bottom+4)-Math.max(a.top,b.top-4));}
 function destination(state,target){
  const frame=resolveFrame(state,target),small=viewportWidth<=600,size=small?94:112;
  if(isRecording()&&small){const r=frame.getBoundingClientRect();return {x:clamp(r.right-48,size/2+24,viewportWidth-size/2-24),y:r.top+r.height*.52,size,scale:1,frame,kind:'hover',facing:1,orbitX:10,orbitY:6,slot:'video-below'};}
  const section=frame?.closest('section')||getBeeReadingSection(),root=isRecording()?document.getElementById('recordingModal'):(section||document),r=frame?.getBoundingClientRect();
  const sides={hero:'right',features:'right',recordings:'left',lecturers:'right',schedule:'right',halloffame:'right',faq:'left',register:'right'};
  const preferred=isRecording()?'right':(frame?.dataset.beeGuideSide||sides[section?.id]||'right');
  const aim=r?{x:r.left+r.width*.5,y:clamp(r.top+r.height*.28,150,viewportHeight-140)}:{x:viewportWidth*.5,y:viewportHeight*.5};
  const candidates=[];
  const add=(x,y,side,slot,orbitX=small?10:28,orbitY=small?7:12)=>candidates.push({x,y,side,slot,orbitX,orbitY});
  if(r){
   const y=clamp(r.top+Math.min(130,r.height*.30),160,viewportHeight-130);
   const gap=small?10:28;
   add(r.right+size*.5+gap+14,y,'right','right');add(r.left-size*.5-gap-14,y,'left','left');
   add(r.right-size*.48,r.top+size*.29,'right','corner-right');add(r.left+size*.48,r.top+size*.29,'left','corner-left');
   add(r.right-size*.50,r.top-size*.54-16,'right','above-right');add(r.left+size*.50,r.top-size*.54-16,'left','above-left');
   add(r.right-size*.50,r.bottom+size*.54+14,'right','below-right');add(r.left+size*.50,r.bottom+size*.54+14,'left','below-left');
  }
  const container=section?.querySelector('.container')?.getBoundingClientRect(),heading=section?.querySelector('.section-heading')?.getBoundingClientRect();
  if(container&&heading){add(container.right-size*.65,heading.top+size*.65,'right','heading-right',small?10:36);add(container.left+size*.65,heading.top+size*.65,'left','heading-left',small?10:36);}
  const gutter=small?size/2+20:size/2+26;
  add(viewportWidth-gutter,clamp(aim.y,190,viewportHeight-150),'right','page-right',small?8:14,small?9:18);
  add(gutter,clamp(aim.y,190,viewportHeight-150),'left','page-left',small?8:14,small?9:18);
  const blocks=obstacles(root),topLimit=small?126:138;
  for(const c of candidates){
   const padX=size*.5+c.orbitX+12,padY=size*.5+c.orbitY;
   const rawX=c.x,rawY=c.y;c.x=clamp(c.x,padX,viewportWidth-padX);c.y=clamp(c.y,topLimit+padY,viewportHeight-padY-48);
   const box={left:c.x-size*.43-c.orbitX,right:c.x+size*.43+c.orbitX,top:c.y-size*.43-c.orbitY,bottom:c.y+size*.43+c.orbitY};
   const ink=blocks.reduce((sum,b)=>sum+overlap(box,b),0)/(size*size);
   c.score=ink*2000+Math.hypot(c.x-aim.x,c.y-aim.y)*.045+(c.side===preferred?0:24)+Math.hypot(c.x-rawX,c.y-rawY)*.12;
  }
  const chosen=candidates.sort((a,b)=>a.score-b.score)[0];
  return {...chosen,size,scale:1,frame,kind:'hover',facing:aim.x<chosen.x?1:-1};
 }
 function captionLayout(){
  if(guide.classList.contains('is-flying'))return;const size=avatarSize()*position.scale,r={left:position.x-size/2,right:position.x+size/2,top:position.y-size/2,bottom:position.y+size/2};
  const prompt=document.getElementById('beeGuidePrompt'),pw=Math.min(viewportWidth<=600?252:264,viewportWidth-26),left=clamp(r.right-pw,13,viewportWidth-pw-13)-r.left;
  prompt.style.left=left+'px';prompt.style.right='auto';const dismiss=guide.querySelector('.bee-prompt-dismiss');dismiss.style.left=(left+pw-30)+'px';dismiss.style.right='auto';guide.dataset.caption=r.top<180?'below':'above';
  const panel=document.getElementById('beeGuidePanel'),panelWidth=Math.min(328,viewportWidth-26);panel.style.left=(clamp(r.right-panelWidth,13,viewportWidth-panelWidth-13)-r.left)+'px';panel.style.right='auto';
 }
 function draw(p,tilt=0){
  position={x:p.x,y:p.y,scale:p.scale};const size=avatarSize();guide.style.transform=`translate3d(${p.x-size/2}px,${p.y-size/2}px,0) scale(${p.scale})`;
  guideAvatar.style.transform = `rotate(${tilt}deg)`;
 }
 function hidePrompt() {
  if (!guide.classList.contains('has-prompt')) return;
  guide.classList.remove('has-prompt');
  document.getElementById('beeGuidePrompt').setAttribute('aria-hidden', 'true');
 }
 function showPrompt(){
  if(guide.classList.contains('is-open')||isRecording())return;captionLayout();
  const g=guide.getBoundingClientRect(),w=Math.min(viewportWidth<=600?252:264,viewportWidth-26),x=clamp(g.right-w,13,viewportWidth-w-13),y=guide.dataset.caption==='below'?g.bottom+6:g.top-87;
  const root=mount?.frame?.closest('section')||getBeeReadingSection()||document;
  if(obstacles(root).some(r=>overlap({left:x,top:y,right:x+w,bottom:y+84},r)>0))return;
  guide.classList.add('has-prompt');document.getElementById('beeGuidePrompt').setAttribute('aria-hidden','false');clearTimeout(promptTimer);promptTimer=setTimeout(hidePrompt,5500);
 }
 function gesture(name){if(guide.dataset.gesture!==name)guide.dataset.gesture=name;}
 function adopt(to) {
  mount = to;
  if (guideSize !== to.size) {
   guideSize = to.size;
   guide.style.width = to.size + 'px';
   guide.style.height = to.size + 'px';
  }
  guideArtwork.style.transform = `scaleX(${to.facing || 1})`;
  guide.dataset.mount = to.kind;
  guide.dataset.slot = to.slot || 'home';
  guide.dataset.anchorTarget = to.frame?.className || 'none';
 }
 function attach(to){adopt(to);if(reduced.matches){draw({...to,scale:1});captionLayout();}}
 function startOrbit(to){orbitBase={x:to.x,y:to.y};orbitEpoch=performance.now();gesture(to.frame?'point':'glide');}
 function fly(to,{duration=1500,jump=false,complete}={}){
  cancelAnimationFrame(flightFrame);clearTimeout(touchTimer);hidePrompt();guide.classList.add('is-flying');guide.dataset.flight=jump?'launch':'section';gesture('fly');adopt(to);
  const finish=()=>{guide.classList.remove('is-flying');guide.dataset.flight='landed';startOrbit(to);captionLayout();showPrompt();complete?.();requestAnimationFrame(updateAttachment);};
  if(reduced.matches){draw(to);finish();return;}
  const from={...position},start=performance.now(),dx=to.x-from.x,dy=to.y-from.y,curve=Math.min(jump?170:95,40+Math.hypot(dx,dy)*.12),side=dx<0?-1:1;
  const c1={x:from.x+dx*.25-side*curve*.35,y:from.y+dy*.12-curve},c2={x:to.x-dx*.18+side*curve*.24,y:to.y-dy*.20-curve*.65};
  function frame(now){
   const progress=clamp((now-start)/duration,0,1),t=ease(progress),u=1-t,arc=Math.sin(Math.PI*t);
   const point={x:u*u*u*from.x+3*u*u*t*c1.x+3*u*t*t*c2.x+t*t*t*to.x,y:u*u*u*from.y+3*u*u*t*c1.y+3*u*t*t*c2.y+t*t*t*to.y,scale:from.scale+(to.scale-from.scale)*t+arc*.045};
   point.x=clamp(point.x,avatarSize()*point.scale*.35,viewportWidth-avatarSize()*point.scale*.35);point.y=Math.max(100,point.y);
   draw(point,side*Math.sin(progress*Math.PI*2)*7);
   if(progress<1)flightFrame=requestAnimationFrame(frame);else finish();
  }flightFrame=requestAnimationFrame(frame);
 }
 function orbit(now){
  requestAnimationFrame(orbit);const dt=now-orbitLast;if(dt<(viewportWidth<=820||coarse.matches?32:15))return;orbitLast=now;
  if(!launched||intro||returning||portalTransition||document.hidden||guide.classList.contains('is-open')||guide.classList.contains('is-flying')||mount?.kind!=='hover')return;
  if(reduced.matches)return;
  if(hoverPaused)return;
  const follow=1-Math.exp(-Math.min(dt,80)/145);orbitBase.x+=(mount.x-orbitBase.x)*follow;orbitBase.y+=(mount.y-orbitBase.y)*follow;
  const age=(now-orbitEpoch)/1000,phase=age*Math.PI*2/10.5,quiet=guide.classList.contains('has-prompt')?.55:1;
  draw({x:orbitBase.x+Math.sin(phase)*(mount.orbitX||18)*quiet,y:orbitBase.y+Math.sin(phase*2)*(mount.orbitY||10)*quiet,scale:1+Math.sin(phase)*.012},Math.sin(phase)*2.8);
  const beat=age%14;gesture(mount.frame&&beat<2.8?'point':beat>10.5&&beat<12.4?'wave':'glide');
  if(guide.classList.contains('has-prompt'))captionLayout();
 }
 requestAnimationFrame(orbit);
 function pauseHover(){hoverPaused=true;}
 function resumeHover(){hoverPaused=false;orbitBase={x:position.x,y:position.y};orbitEpoch=performance.now();}
 guide.addEventListener('pointerenter',pauseHover);guide.addEventListener('pointerleave',resumeHover);guide.addEventListener('focusin',pauseHover);guide.addEventListener('focusout',resumeHover);
 typeBeeGuidePrompt=function(text){clearTimeout(beeGuideTypeTimer);document.getElementById('beeGuidePrompt').textContent=String(text||'');guide.classList.remove('is-typing');};
 moveBeeGuideForState=function(state,target){
  pending=[state,target];if(!launched||intro||portalTransition||returning||guide.classList.contains('is-flying'))return;
  const changed=state!==lastState;lastState=state;guide.dataset.context=state;if(guide.classList.contains('is-open'))return;
  const to=destination(state,target);if(changed||to.frame!==mount?.frame||to.slot!==mount?.slot)fly(to);else attach(to);
 };
 const originalToggle=toggleBeeGuide;
 toggleBeeGuide=function(force,manual=false){
  if((force===true||force===undefined)&&!launched)launch();originalToggle(force,manual);
  if(guide.classList.contains('is-open')){cancelAnimationFrame(flightFrame);clearTimeout(touchTimer);intro=false;returning=false;guide.classList.remove('is-flying');hidePrompt();gesture('wave');mount=null;guide.dataset.panel='above';const size=avatarSize();draw({x:viewportWidth-size/2-12,y:viewportHeight-size/2-50,scale:1});captionLayout();}
  else if(launched)moveBeeGuideForState(...pending);
 };
 function launch(){
  if(launched||returning)return;launched=true;intro=true;guide.classList.add('is-launched');const to=destination(...pending);adopt(to);
  const anchor=heroAnchor(),inHero=anchor&&anchor.y>100&&anchor.y<viewportHeight;
  if(inHero)draw({x:anchor.x,y:anchor.y,scale:anchor.size/avatarSize()*1.17});else draw({x:viewportWidth/2,y:145,scale:1.18});
  window.beeWorld?.depart?.();
  fly(to,{duration:inHero?2300:1500,jump:!!inHero,complete:()=>{intro=false;lastState=pending[0];guide.dataset.context=lastState;updateAttachment();}});
 }
 function returnHome(){
  const anchor=heroAnchor();if(!launched||returning||!anchor||isRecording()||touring||guide.dataset.voicePreview)return;returning=true;intro=true;hidePrompt();
  fly({x:anchor.x,y:anchor.y,scale:anchor.size/avatarSize()*1.17,size:avatarSize(),frame:null,kind:'home',facing:1},{duration:1100,complete:()=>{window.beeWorld?.return?.();guide.classList.remove('is-launched','is-flying','has-prompt');launched=false;intro=false;returning=false;lastState='';mount=null;guide.dataset.flight='home';gesture('wave');if(familyViewportState().depart)requestAnimationFrame(updateAttachment);}});
 }
 function updateAttachment(){
  const family=familyViewportState();
  if(family.depart&&!launched&&ready)launch();else if(family.home&&launched&&!intro&&!guide.classList.contains('is-open'))returnHome();
  if(!launched||intro||returning||portalTransition||guide.classList.contains('is-open')||guide.classList.contains('is-flying')||mount?.kind==='side')return;
  lastState=pending[0];guide.dataset.context=lastState;const to=destination(...pending);
  if(to.frame!==mount?.frame||to.slot!==mount?.slot||Math.hypot(to.x-position.x,to.y-position.y)>210)fly(to,{duration:1450});else attach(to);
 }
 let followAt=0,followTimer=0;
 function scrollFollow(){hidePrompt();if(scrollTick||followTimer)return;const wait=Math.max(0,100-(performance.now()-followAt));followTimer=setTimeout(()=>{followTimer=0;scrollTick=requestAnimationFrame(()=>{scrollTick=0;followAt=performance.now();updateAttachment();});},wait);}
 addEventListener('bee-world-ready',()=>{ready=true;if(launched){window.beeWorld?.depart?.();return;}guide.dataset.flight='home';if(familyViewportState().depart)launch();},{once:true});
 addEventListener('scroll',scrollFollow,{passive:true});document.getElementById('recordingModal').addEventListener('scroll',scrollFollow,{passive:true});
 addEventListener('resize',()=>{if(ready&&!intro)updateAttachment();},{passive:true});
 addEventListener('bee-greet-team',()=>{if(launched&&!intro)fly(destination(...pending),{duration:1500,jump:true});});
 guide.querySelector('.bee-prompt-dismiss').addEventListener('click',hidePrompt);
 const originalOpenRecording=openRecording,originalCloseRecording=closeRecording;
 openRecording=function(teacher){
  if(touring)stopTour();const sequence=++portalSequence;portalTransition=true;originalOpenRecording(teacher);intro=false;returning=false;
  if(!launched){launched=true;guide.classList.add('is-launched');const start=heroAnchor();if(start)draw({x:clamp(start.x,100,viewportWidth-100),y:clamp(start.y,150,viewportHeight-100),scale:1});window.beeWorld?.depart?.();}
  cancelAnimationFrame(flightFrame);clearTimeout(touchTimer);guide.classList.remove('is-flying','is-front','is-portal-arriving');hidePrompt();
  setTimeout(()=>{
   if(sequence!==portalSequence)return;if(!isRecording()){portalTransition=false;return;}
   guide.classList.add('is-front','is-portal-arriving');guide.dataset.layer='foreground';portalTransition=false;
   const hover=destination(...pending),player=document.querySelector('#recordingModal .recording-player'),r=player.getBoundingClientRect();
   const canTouch=!touchedRecording&&!reduced.matches&&viewportWidth>600&&viewportWidth-r.right>hover.size*.94;
   if(canTouch){
    touchedRecording=true;const touch={...hover,x:r.right+hover.size*.404,y:clamp(r.top+115,180,viewportHeight-160)-hover.size*.07,kind:'side',facing:1,slot:'brief-touch'};
    fly(touch,{duration:1450,complete:()=>{gesture('lean');touchTimer=setTimeout(()=>{if(sequence===portalSequence&&isRecording())fly(destination(...pending),{duration:1000,complete:()=>guide.classList.remove('is-portal-arriving')});},850);}});
   }else fly(hover,{duration:1500,complete:()=>{guide.classList.remove('is-portal-arriving');guide.dataset.context=pending[0];}});
  },reduced.matches?0:180);
 };
 closeRecording=function(){
  portalSequence++;portalTransition=true;clearTimeout(touchTimer);guide.classList.remove('is-front','is-portal-arriving');guide.dataset.layer='page';originalCloseRecording();portalTransition=false;
  if(launched)fly(destination(...pending),{duration:1450,complete:()=>updateAttachment()});
 };
 window.beeGuideStage={metrics(){const r=guide.getBoundingClientRect();return {launched,frame:mount?.frame?.className,gesture:guide.dataset.gesture,mount:mount?.kind,slot:mount?.slot,orbit:mount?{x:mount.orbitX,y:mount.orbitY}:null,carrier:{x:r.x,y:r.y,width:r.width,height:r.height},foreground:guide.classList.contains('is-front')};}};

 const introButton=document.getElementById('heroPuIntro');
 const tourStart=document.getElementById('beeTourStart'),tourStop=document.getElementById('beeTourStop');
 let tourController;
 function playHello(){
  if(touring)stopTour();
  if(audio&&!audio.paused){setBeeVoiceEnabled(false);return;}
  setBeeVoiceEnabled(true);
  window.connectPuAudio?.();
  activateBeeGuide('hello',false,null,{voice:false});
  guide.dataset.voicePreview='hello';
  if(!launched)launch();
  beePlayedVoiceTracks.delete(BEE_VOICE_TRACKS.hello);
  playBeeVoiceForState('hello',BEE_GUIDE_STATES.hello.prompt).then(started=>{
   if(!started&&beeVoiceCurrentTrack!==BEE_VOICE_TRACKS.hello)delete guide.dataset.voicePreview;
  });
 }
 introButton.addEventListener('click',playHello);
 document.getElementById('beeGuideToggle').addEventListener('click',()=>window.connectPuAudio?.());
 document.addEventListener('pointerdown',()=>{if(beeVoiceEnabled)window.connectPuAudio?.();},{once:true,passive:true});
 ['playing','ended','pause'].forEach(event=>audio.addEventListener(event,()=>{
  const playing=!audio.paused&&!audio.ended&&beeVoiceCurrentTrack===BEE_VOICE_TRACKS.hello;
  introButton.classList.toggle('is-playing',playing);
  introButton.setAttribute('aria-pressed',String(playing));
  if(guide.dataset.voicePreview&&!playing&&(audio.ended||!beeVoiceEnabled||beeGuideCurrentState!=='hello')){
   delete guide.dataset.voicePreview;
   updateAttachment();
  }
 }));
 function stopTour(){
  tourController?.abort();
  touring=false;
  stopBeeVoice();
  tourStop.hidden=true;
  tourStart.innerHTML='Dẫn mình đi <span>↗</span>';
  guide.dataset.tour='stopped';
 }
 tourStop.addEventListener('click',stopTour);
 function waitForTour(signal,ms,waitForVoice=false){
  return new Promise(resolve=>{
   if(signal.aborted){resolve();return;}
   const listeners=new AbortController();
   const finish=()=>{
    clearTimeout(timer);
    listeners.abort();
    resolve();
   };
   const timer=setTimeout(finish,ms);
   const options={once:true,signal:listeners.signal};
   signal.addEventListener('abort',finish,options);
   if(waitForVoice){
    audio.addEventListener('ended',finish,options);
    audio.addEventListener('error',finish,options);
    audio.addEventListener('pause',()=>{if(!beeVoiceEnabled)finish();},options);
   }
  });
 }
 async function narrateTourStop(state,section,signal){
  const target=section.querySelector('.section-heading')||section.querySelector('.hero-heading');
  activateBeeGuide(state,false,target,{voice:false});
  if(!launched)launch();
  const { message }=getBeeGuideState(state);
  typeBeeGuidePrompt(message);
  if(!beeVoiceEnabled){await waitForTour(signal,4200);return;}
  beePlayedVoiceTracks.delete(BEE_VOICE_TRACKS[state]);
  const started=await playBeeVoiceForState(state,message);
  if(signal.aborted)return;
  if(!started){await waitForTour(signal,4200);return;}
  if(!audio.ended&&!audio.paused)await waitForTour(signal,15000,true);
  if(!beeVoiceEnabled)await waitForTour(signal,2500);
 }
 tourStart.addEventListener('click',async()=>{
  if(touring){stopTour();return;}
  delete guide.dataset.voicePreview;
  if(beeVoiceEnabled)window.connectPuAudio?.();
  tourController=new AbortController();
  const { signal }=tourController;
  touring=true;
  tourStop.hidden=false;
  tourStart.textContent='Đang dẫn đường…';
  guide.dataset.tour='playing';
  toggleBeeGuide(false);
  for(const [id,state] of Object.entries(BEE_TOUR_SECTIONS)){
   const section=document.getElementById(id);
   if(id!=='hero'){
    section.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
    await waitForTour(signal,reduced.matches?100:720);
   }
   if(signal.aborted)return;
   guide.dataset.tourSection=id;
   await narrateTourStop(state,section,signal);
   if(signal.aborted)return;
  }
  stopTour();
 });
 addEventListener('wheel',()=>{if(touring)stopTour();},{passive:true});addEventListener('touchstart',e=>{if(touring&&!e.target.closest('#beeGuide'))stopTour();},{passive:true});
 addEventListener('keydown',e=>{if(touring&&['Escape','ArrowDown','ArrowUp','PageDown','PageUp','Home','End'].includes(e.key))stopTour();});
 const teacherStreams = [...document.querySelectorAll('video.teacher-preview-stream')];
 const phoneLayout = matchMedia('(max-width: 600px), (max-width: 960px) and (pointer: coarse) and (max-height: 500px)');
 const visibleStreams = new Set();
 const dataConnection = navigator.connection;
 function automaticPreviewAllowed() {
  return !phoneLayout.matches && !reduced.matches && !dataConnection?.saveData;
 }
 function hydrateTeacherPoster(video) {
  if (!phoneLayout.matches && video.dataset.poster && !video.hasAttribute('poster')) {
   video.poster = video.dataset.poster;
  }
 }

 function hydrateTeacherPreview(video) {
  hydrateTeacherPoster(video);
  if (!automaticPreviewAllowed() || !video.dataset.src || video.getAttribute('src')) return;
  video.src = video.dataset.src;
  video.preload = 'metadata';
  video.load();
 }

 function playTeacherPreview(video) {
  if (!automaticPreviewAllowed() || document.hidden || !visibleStreams.has(video)) return;
  hydrateTeacherPreview(video);
  video.muted = true;
  video.play().catch(() => {});
 }

 const warmVideos = new IntersectionObserver(entries => {
  for (const entry of entries) {
   if (!entry.isIntersecting) continue;
   hydrateTeacherPreview(entry.target);
   warmVideos.unobserve(entry.target);
  }
 }, { rootMargin: navigator.connection?.saveData ? '0px' : '300px 0px' });

 const videos = new IntersectionObserver(entries => {
  for (const entry of entries) {
   if (entry.isIntersecting && automaticPreviewAllowed()) {
    visibleStreams.add(entry.target);
    playTeacherPreview(entry.target);
   } else {
    visibleStreams.delete(entry.target);
    entry.target.pause();
   }
  }
 }, { threshold: .02 });

 function syncTeacherPreviews() {
  warmVideos.disconnect();
  videos.disconnect();
  visibleStreams.clear();
  for (const video of teacherStreams) {
   video.pause();
   if (phoneLayout.matches) video.removeAttribute('poster');
   else hydrateTeacherPoster(video);
   if (!automaticPreviewAllowed()) {
    if (video.hasAttribute('src')) {
     video.removeAttribute('src');
     video.load();
    }
   } else {
    warmVideos.observe(video);
    videos.observe(video);
   }
  }
 }

 for (const video of teacherStreams) {
  video.autoplay = false;
  video.muted = true;
  video.defaultMuted = true;
  video.loop = true;
  video.playsInline = true;
  video.addEventListener('loadeddata', () => playTeacherPreview(video));
 }
 phoneLayout.addEventListener('change', syncTeacherPreviews);
 reduced.addEventListener('change', syncTeacherPreviews);
 dataConnection?.addEventListener?.('change', syncTeacherPreviews);
 syncTeacherPreviews();
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){document.querySelectorAll('video').forEach(v=>v.pause());if(touring)stopTour();}
  else visibleStreams.forEach(playTeacherPreview);
 });

 document.querySelectorAll('.hof-cat-card').forEach(card=>{card.setAttribute('role','button');card.tabIndex=0;card.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();card.click();}});});
 document.addEventListener('keydown',event=>{if(event.key==='Escape'){if(document.getElementById('mediaModal').style.display==='block')closeModal();if(document.getElementById('recordingModal').style.display==='block')closeRecording();toggleBeeGuide(false,true);hidePrompt();}});
})();
