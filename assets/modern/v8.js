(() => {
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}}),{threshold:.04,rootMargin:'0px 0px -12px 0px'});
 if(!reduced.matches)document.querySelectorAll('.section-heading,.feature-card,.teacher-recording-card,.lecturer-row,.hof-cat-card,.faq-item,.register-box').forEach((el,i)=>{el.classList.add('reveal');el.style.setProperty('--delay',(i%3)*55+'ms');observer.observe(el);});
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

 const sectionObserver = new ResizeObserver(scheduleSectionMeasurement);
 sections.forEach(section => sectionObserver.observe(section));
 addEventListener('resize', () => {
  viewportHeight = innerHeight;
  scheduleSectionMeasurement();
 }, { passive: true });
 scheduleSectionMeasurement();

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
  if(document.hidden){document.querySelectorAll('video').forEach(v=>v.pause());}
  else visibleStreams.forEach(playTeacherPreview);
 });

 document.querySelectorAll('.hof-cat-card').forEach(card=>{card.setAttribute('role','button');card.tabIndex=0;card.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();card.click();}});});
 document.addEventListener('keydown',event=>{if(event.key==='Escape'){if(document.getElementById('mediaModal').style.display==='block')closeModal();if(document.getElementById('recordingModal').style.display==='block')closeRecording();}});
})();
