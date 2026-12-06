/* MAYBE Hall of Fame: image browsing stays inside the original album.
 * No gallery data is duplicated; links rendered by the existing album are used.
 */
(() => {
  'use strict';
  const album = document.getElementById('hof-dialog');
  const grid = album?.querySelector('.hof-dialog-grid');
  if (!album || !grid || document.getElementById('hof-photo-viewer')) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const viewer = document.createElement('dialog');
  viewer.id = 'hof-photo-viewer';
  viewer.className = 'hof-photo-viewer';
  viewer.setAttribute('aria-labelledby', 'hof-photo-title');
  viewer.setAttribute('aria-describedby', 'hof-photo-position');
  viewer.innerHTML = `
    <div class="hof-photo-shell">
      <header class="hof-photo-header">
        <div class="hof-photo-heading"><h2 id="hof-photo-title">Kết quả học viên</h2><p id="hof-photo-position" role="status" aria-live="polite"></p></div>
        <button class="hof-photo-close" type="button" aria-label="Đóng ảnh, quay lại album"><span aria-hidden="true">×</span><span>Về album</span></button>
      </header>
      <div class="hof-photo-stage">
        <img class="hof-photo-image" alt="" decoding="async" draggable="false">
        <p class="hof-photo-status" role="status">Đang mở ảnh…</p>
      </div>
      <footer class="hof-photo-toolbar">
        <button type="button" class="hof-photo-previous" aria-label="Ảnh trước"><span aria-hidden="true">←</span><span>Ảnh trước</span></button>
        <span class="hof-photo-hint">Vuốt để xem tiếp</span>
        <button type="button" class="hof-photo-next" aria-label="Ảnh tiếp theo"><span>Ảnh tiếp</span><span aria-hidden="true">→</span></button>
      </footer>
    </div>`;
  document.body.append(viewer);
  const image = viewer.querySelector('.hof-photo-image');
  const status = viewer.querySelector('.hof-photo-status');
  const previous = viewer.querySelector('.hof-photo-previous');
  const next = viewer.querySelector('.hof-photo-next');
  const close = viewer.querySelector('.hof-photo-close');
  const stage = viewer.querySelector('.hof-photo-stage');
  const shell = viewer.querySelector('.hof-photo-shell');
  const heading = viewer.querySelector('#hof-photo-title');
  const position = viewer.querySelector('#hof-photo-position');
  const hint = viewer.querySelector('.hof-photo-hint');
  let links = [];
  let index = 0;
  let openingIndex = 0;
  let opener = null;
  let savedGridScroll = 0;
  let savedAlbumScroll = 0;
  let loadToken = 0;
  let closing = false;
  let gesture = null;
  let backdropPressed = false;
  let animation;

  const animate = (frames, options) => {
    animation?.cancel();
    if (reduced.matches || !image.animate) return null;
    animation = image.animate(frames, {duration: 240, easing: 'cubic-bezier(.22,.75,.2,1)', ...options});
    return animation;
  };
  const isOutsideImage = target => target === viewer || target === shell || target === stage;

  function decorate() {
    [...grid.querySelectorAll('a[href]')].forEach((link, i) => {
      link.setAttribute('aria-haspopup', 'dialog');
      link.setAttribute('aria-controls', viewer.id);
      link.setAttribute('aria-label', `Xem ảnh kết quả ${i + 1}`);
      const thumb = link.querySelector('img');
      if (thumb) { thumb.loading = 'lazy'; thumb.decoding = 'async'; }
    });
  }

  async function showPhoto(targetIndex, source = null, direction = 0) {
    if (targetIndex < 0 || targetIndex >= links.length || closing) return;
    const token = ++loadToken;
    animation?.cancel();
    index = targetIndex;
    const link = links[index];
    const thumb = link.querySelector('img');
    heading.textContent = album.querySelector('#hof-dialog-title')?.textContent || 'Kết quả học viên';
    position.textContent = `Ảnh ${index + 1} / ${links.length}`;
    previous.disabled = index === 0;
    next.disabled = index === links.length - 1;
    image.hidden = true;
    status.hidden = false;
    status.textContent = 'Đang mở ảnh…';
    image.alt = thumb?.alt || 'Kết quả IELTS của học viên MAYBE';
    image.src = link.href;
    try {
      if (image.decode) await image.decode();
      else if (!image.complete) await new Promise((resolve, reject) => {
        image.addEventListener('load', resolve, {once:true});
        image.addEventListener('error', reject, {once:true});
      });
    } catch {
      if (token === loadToken) status.textContent = 'Ảnh chưa tải được. Em thử chuyển ảnh rồi mở lại nhé.';
      return;
    }
    if (token !== loadToken || !viewer.open || closing) return;
    if (!image.naturalWidth) {
      status.textContent = 'Ảnh chưa tải được. Em thử chuyển ảnh rồi mở lại nhé.';
      return;
    }
    image.hidden = false;
    status.hidden = true;
    if (reduced.matches) return;
    requestAnimationFrame(() => {
      if (token !== loadToken || !viewer.open || closing) return;
      const destination = image.getBoundingClientRect();
      if (source?.width && destination.width && destination.height) {
        const dx = source.x + source.width / 2 - destination.x - destination.width / 2;
        const dy = source.y + source.height / 2 - destination.y - destination.height / 2;
        animate([{transform:`translate(${dx}px,${dy}px) scale(${source.width / destination.width},${source.height / destination.height})`,opacity:.3},{transform:'none',opacity:1}], {duration:270});
      } else {
        animate([{transform:`translateX(${direction * 20}px)`,opacity:.35},{transform:'none',opacity:1}], {duration:200});
      }
    });
  }

  function openPhoto(link) {
    links = [...grid.querySelectorAll('a[href]')];
    const selected = links.indexOf(link);
    if (selected < 0) return;
    opener = link;
    openingIndex = selected;
    savedGridScroll = grid.scrollTop;
    savedAlbumScroll = album.scrollTop;
    const rect = link.querySelector('img')?.getBoundingClientRect();
    closing = false;
    viewer.showModal();
    close.focus({preventScroll:true});
    showPhoto(selected, rect);
    document.getElementById('beeGuideAudio')?.pause();
  }

  function finishClose() {
    loadToken++;
    animation?.cancel();
    if (viewer.open) viewer.close();
    closing = false;
  }

  function closePhoto() {
    if (!viewer.open || closing) return;
    closing = true;
    loadToken++;
    if (reduced.matches || image.hidden) { finishClose(); return; }
    const source = opener?.querySelector('img')?.getBoundingClientRect();
    const current = image.getBoundingClientRect();
    let finalTransform = 'scale(.98)';
    if (index === openingIndex && source?.width && current.width && source.bottom > 0 && source.top < innerHeight) {
      const dx = source.x + source.width / 2 - current.x - current.width / 2;
      const dy = source.y + source.height / 2 - current.y - current.height / 2;
      finalTransform = `translate(${dx}px,${dy}px) scale(${source.width / current.width},${source.height / current.height})`;
    }
    const motion = animate([{transform:'none',opacity:1},{transform:finalTransform,opacity:0}],{duration:160});
    if (!motion) finishClose();
    else motion.finished.then(finishClose,finishClose);
  }

  viewer.addEventListener('close', () => {
    loadToken++;
    animation?.cancel();
    image.removeAttribute('src');
    image.hidden = true;
    closing = false;
    if (album.open) {
      opener?.focus({preventScroll:true});
      grid.scrollTop = savedGridScroll;
      album.scrollTop = savedAlbumScroll;
    }
    gesture = null;
  });
  viewer.addEventListener('cancel', event => {event.preventDefault();closePhoto();});
  close.addEventListener('click',closePhoto);
  previous.addEventListener('click',()=>showPhoto(index-1,null,-1));
  next.addEventListener('click',()=>showPhoto(index+1,null,1));
  viewer.addEventListener('keydown',event=>{
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showPhoto(index + (event.key === 'ArrowLeft' ? -1 : 1),null,event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  viewer.addEventListener('pointerdown',event=>{
    backdropPressed = event.isPrimary && event.button === 0 && isOutsideImage(event.target);
  });
  viewer.addEventListener('click',event=>{
    const dismiss = backdropPressed && isOutsideImage(event.target);
    backdropPressed = false;
    if (dismiss) closePhoto();
  });
  stage.addEventListener('pointerdown',event=>{
    if (event.pointerType === 'mouse' || !event.isPrimary) return;
    gesture={id:event.pointerId,x:event.clientX,y:event.clientY,time:performance.now()};
  },{passive:true});
  stage.addEventListener('pointerup',event=>{
    if (!gesture || event.pointerId !== gesture.id) return;
    const dx=event.clientX-gesture.x,dy=event.clientY-gesture.y,elapsed=performance.now()-gesture.time;
    gesture=null;
    if (Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*1.5 && elapsed<800) {
      backdropPressed=false;
      showPhoto(index+(dx<0?1:-1),null,dx<0?1:-1);
    }
  },{passive:true});
  stage.addEventListener('pointercancel',()=>{gesture=null;backdropPressed=false;},{passive:true});
  grid.addEventListener('click',event=>{
    const link=event.target.closest('a[href]');
    if (!link || !grid.contains(link) || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    event.stopPropagation();
    openPhoto(link);
  },true);
  album.addEventListener('close',()=>{if(viewer.open)finishClose();});
  new MutationObserver(decorate).observe(grid,{childList:true});
  const syncHint=()=>{hint.textContent=matchMedia('(pointer:coarse)').matches?'Vuốt để xem tiếp':'Dùng phím ← → để xem tiếp';};
  syncHint();
  matchMedia('(pointer:coarse)').addEventListener('change',syncHint);
  decorate();
  window.MaybeHofGallery={open:openPhoto,close:closePhoto,next:()=>showPhoto(index+1,null,1),previous:()=>showPhoto(index-1,null,-1),getState:()=>({open:viewer.open,index:index+1,total:links.length,albumOpen:album.open})};
})();
