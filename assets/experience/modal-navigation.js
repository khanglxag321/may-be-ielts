/* One browser-Back step closes the top viewing layer before the page moves.
 * Entries keep the current URL and preserve the site's existing history.state.
 * Components retain ownership of animation, focus restoration and playback.
 */
(() => {
  'use strict';
  if (window.MaybeModalNavigation) return;
  const MARKER = '__maybeModalNavigationV2';
  const session = `maybe-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`;
  const descriptors = [];
  const registered = new WeakSet();
  const ignoredUntilClosed = new Set();
  const stack = [];
  let sequence = 0;
  let pendingTraversal = false;
  let handlingPop = false;
  let previousRestoration = null;
  let restorationFrame = 0;
  let reconcileFrame = 0;
  let stateObserver;

  function currentMarker() {
    const state = history.state;
    const marker = state && typeof state === 'object' ? state[MARKER] : null;
    return marker?.session === session ? marker : null;
  }

  function entryState(marker) {
    const state = history.state;
    const objectState = state && typeof state === 'object' && !Array.isArray(state);
    return objectState ? {...state, [MARKER]:marker}
      : {[MARKER]:marker, __maybeModalOriginalState:state};
  }

  function holdScrollRestoration() {
    cancelAnimationFrame(restorationFrame);
    restorationFrame = 0;
    if (previousRestoration === null) previousRestoration = history.scrollRestoration;
    history.scrollRestoration = 'manual';
  }

  function releaseScrollRestoration() {
    if (stack.length || pendingTraversal || handlingPop || ignoredUntilClosed.size || previousRestoration === null) return;
    // Keep history traversal's own scroll restoration out of a component's
    // intentional close -> form/timetable smooth scroll in this same task.
    cancelAnimationFrame(restorationFrame);
    restorationFrame = requestAnimationFrame(() => {
      restorationFrame = requestAnimationFrame(() => {
        restorationFrame = 0;
        if (stack.length || pendingTraversal || ignoredUntilClosed.size || previousRestoration === null) return;
        history.scrollRestoration = previousRestoration;
        previousRestoration = null;
      });
    });
  }

  function isOpen(descriptor) {
    const element = descriptor.element;
    if (!element.isConnected) return false;
    if (descriptor.native) return element.open;
    if (descriptor.id === 'tuitionModal') return element.classList.contains('open');
    return element.style.display === 'block';
  }

  function closeLayer(descriptor) {
    const id = descriptor.id;
    try {
      if (id === 'classFlowDialog' && window.MaybeClassFlow?.close) return window.MaybeClassFlow.close();
      if (id === 'experienceFilterDialog' && window.maybeExperienceFilters?.close) return window.maybeExperienceFilters.close();
      if (id === 'hof-photo-viewer' && window.MaybeHofGallery?.close) return window.MaybeHofGallery.close();
      if (id === 'recordingModal' && typeof window.closeRecording === 'function') return window.closeRecording();
      if (id === 'mediaModal' && typeof window.closeModal === 'function') return window.closeModal();
      if (id === 'tuitionModal' && typeof window.closeTuitionModal === 'function') return window.closeTuitionModal();
      if (descriptor.native) return descriptor.element.close();
    } catch (error) {
      console.warn('Không đóng được bảng bằng trình điều khiển hiện tại:', id, error);
      if (descriptor.native && descriptor.element.open) descriptor.element.close();
    }
  }

  function register(element) {
    if (registered.has(element)) return;
    const native = element.tagName === 'DIALOG';
    const id = element.id;
    if (!native && !['recordingModal','mediaModal','tuitionModal'].includes(id)) return;
    registered.add(element);
    const descriptor = {element, native, id:id || `native-dialog-${descriptors.length+1}`};
    descriptors.push(descriptor);
    stateObserver?.observe(element,{attributes:true,attributeFilter:native?['open']:id==='tuitionModal'?['class']:['style']});
    element.addEventListener('close', scheduleReconcile);
  }

  function discover() {
    document.querySelectorAll('dialog,#recordingModal,#mediaModal,#tuitionModal').forEach(register);
  }

  function pushLayer(descriptor) {
    holdScrollRestoration();
    const token = `${session}:${++sequence}`;
    const marker = {session, token, id:descriptor.id};
    try {
      history.pushState(entryState(marker), '', location.href);
      stack.push({descriptor, token});
    } catch (error) {
      console.warn('Chưa thể đồng bộ nút quay lại cho bảng:', descriptor.id, error);
      releaseScrollRestoration();
    }
  }

  function reconcile() {
    reconcileFrame = 0;
    discover();
    for (const descriptor of ignoredUntilClosed) {
      if (!isOpen(descriptor)) ignoredUntilClosed.delete(descriptor);
    }
    if (pendingTraversal || handlingPop) return;

    // A parent can close a nested child in its close event. Only consume a
    // contiguous closed top segment, never a still-open layer's entry.
    let closedCount = 0;
    for (let i=stack.length-1; i>=0 && !isOpen(stack[i].descriptor); i--) closedCount++;
    if (closedCount) {
      const top = stack[stack.length-1];
      const marker = currentMarker();
      stack.splice(stack.length-closedCount, closedCount);
      if (marker?.token === top.token) {
        holdScrollRestoration();
        pendingTraversal = true;
        history.go(-closedCount);
        return;
      }
      // A route/hash/state change outside this controller wins. Do not undo it.
    }

    for (const descriptor of descriptors) {
      if (!isOpen(descriptor) || ignoredUntilClosed.has(descriptor) || stack.some(entry=>entry.descriptor===descriptor)) continue;
      pushLayer(descriptor);
    }
    releaseScrollRestoration();
  }

  function scheduleReconcile() {
    if (reconcileFrame) return;
    reconcileFrame = requestAnimationFrame(reconcile);
  }

  function onPopState() {
    const marker = currentMarker();
    if (!stack.length && !pendingTraversal) return;
    holdScrollRestoration();
    pendingTraversal = false;
    handlingPop = true;
    const destination = marker ? stack.findIndex(entry=>entry.token===marker.token) : -1;
    const closing = stack.splice(destination+1);
    for (const entry of closing.reverse()) {
      if (!isOpen(entry.descriptor)) continue;
      ignoredUntilClosed.add(entry.descriptor);
      closeLayer(entry.descriptor);
    }
    handlingPop = false;
    scheduleReconcile();
    releaseScrollRestoration();
  }

  function initialize() {
    // Observe only overlay state, not every animated Bee/style write on the page.
    stateObserver = new MutationObserver(reconcile);
    discover();
    const observer = new MutationObserver(records=>{
      let relevant = false;
      for (const record of records) {
        if (record.type === 'childList') {
          for (const node of record.addedNodes) {
            if (node.nodeType !== 1) continue;
            if (node.matches?.('dialog,#recordingModal,#mediaModal,#tuitionModal') || node.querySelector?.('dialog,#recordingModal,#mediaModal,#tuitionModal')) relevant = true;
          }
        }
      }
      if (relevant) {
        // Register an opening entry in the same microtask checkpoint, before
        // another user action can ask the browser to navigate backwards.
        reconcile();
      }
    });
    observer.observe(document.body,{subtree:true,childList:true});
    window.addEventListener('popstate',onPopState);
    reconcile();
    window.MaybeModalNavigation = Object.freeze({
      getState:()=>({stack:stack.map(entry=>({id:entry.descriptor.id,token:entry.token,open:isOpen(entry.descriptor)})),pendingTraversal,closing:[...ignoredUntilClosed].map(item=>item.id),scrollRestoration:history.scrollRestoration,marker:currentMarker()})
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',initialize,{once:true});
  else initialize();
})();
