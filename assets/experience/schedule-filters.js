/* Mobile schedule filters: a draft is applied only after confirmation.
   The original controls, listeners and schedule data stay in place. */
(() => {
  'use strict';
  function initialize() {
    const section = document.getElementById('schedule');
    const shell = section?.querySelector('.schedule-filter-shell');
    const originalTeachers = section?.querySelector('#scheduleTeacherFilter');
    const originalDay = section?.querySelector('#scheduleDayFilter');
    const originalSort = section?.querySelector('#scheduleSort');
    if (!shell || !originalTeachers || !originalDay || !originalSort || !window.HTMLDialogElement || document.getElementById('experienceFilterDialog')) return;

    const mobile = matchMedia('(max-width: 820px), (max-width: 1024px) and (pointer: coarse)');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const summary = document.createElement('div');
    summary.className = 'experience-filter-summary';
    summary.innerHTML = '<div class="experience-filter-current"><strong></strong><span></span></div><button type="button" class="experience-filter-trigger" aria-haspopup="dialog" aria-controls="experienceFilterDialog"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2" fill="currentColor" stroke="none"/><circle cx="16" cy="12" r="2" fill="currentColor" stroke="none"/><circle cx="10" cy="18" r="2" fill="currentColor" stroke="none"/></svg>Lọc lớp</button>';
    shell.prepend(summary);
    shell.classList.add('has-experience-filter');
    const trigger = summary.querySelector('button');
    const dialog = document.createElement('dialog');
    dialog.id = 'experienceFilterDialog';
    dialog.className = 'experience-filter-dialog';
    dialog.setAttribute('aria-labelledby', 'experienceFilterTitle');
    dialog.setAttribute('aria-describedby', 'experienceFilterDescription');
    dialog.innerHTML = '<div class="experience-filter-head"><span class="experience-filter-handle" aria-hidden="true"></span><div class="experience-filter-heading"><h2 id="experienceFilterTitle">Lọc lớp Writing</h2><button type="button" class="experience-filter-close" aria-label="Đóng bộ lọc"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div><p id="experienceFilterDescription">Chọn giáo viên và lịch học phù hợp với em.</p></div><div class="experience-filter-body"><fieldset><legend>Giáo viên</legend><div class="experience-filter-teachers"></div></fieldset><div class="experience-filter-day"><label for="experienceFilterDay">Ngày học</label><select id="experienceFilterDay"></select></div><div class="experience-filter-sort"><label for="experienceFilterSort">Sắp xếp</label><select id="experienceFilterSort"></select></div></div><div class="experience-filter-actions"><button type="button" class="experience-filter-cancel">Hủy</button><button type="button" class="experience-filter-apply">Áp dụng bộ lọc</button></div>';
    document.body.append(dialog);
    const draftTeachers = dialog.querySelector('.experience-filter-teachers');
    const draftDay = dialog.querySelector('#experienceFilterDay');
    const draftSort = dialog.querySelector('#experienceFilterSort');
    const dayField = dialog.querySelector('.experience-filter-day');
    let openingSkill = '';
    let closing = false;
    let closeAnimation;
    let restoringFocus = true;
    const getSkill = () => section.querySelector('[data-schedule-skill][aria-selected="true"]')?.dataset.scheduleSkill || 'writing';
    const buttons = () => [...originalTeachers.querySelectorAll('[data-teacher-filter]')];
    const selectedTeacher = () => buttons().find(button => button.getAttribute('aria-pressed') === 'true');
    const visibleTeachers = () => buttons().filter(button => !button.hidden);
    const optionLabel = select => select.selectedOptions[0]?.textContent || '';

    function syncSummary() {
      summary.querySelector('strong').textContent = selectedTeacher()?.textContent.trim() || 'Chọn giáo viên';
      const parts = [];
      if (getSkill() === 'writing') parts.push(optionLabel(originalDay));
      parts.push(originalSort.value === 'date' ? 'Khai giảng gần nhất' : 'Theo mã lớp');
      summary.querySelector('.experience-filter-current > span').textContent = parts.filter(Boolean).join(' · ');
      trigger.setAttribute('aria-label', `Lọc lớp ${getSkill() === 'speaking' ? 'Speaking' : 'Writing'}`);
      if (dialog.open && openingSkill !== getSkill()) dismiss(false);
    }

    function copyOptions(source, target) {
      target.replaceChildren(...[...source.options].map(option => new Option(option.textContent, option.value)));
      target.value = source.value;
    }

    function setDraftTheme(key) {
      dialog.dataset.teacher = key || 'bach';
    }

    function open() {
      if (!mobile.matches || dialog.open || closing) return;
      openingSkill = getSkill();
      dialog.querySelector('h2').textContent = `Lọc lớp ${openingSkill === 'speaking' ? 'Speaking' : 'Writing'}`;
      const selected = selectedTeacher()?.dataset.teacherFilter;
      draftTeachers.replaceChildren();
      visibleTeachers().forEach(button => {
        const label = document.createElement('label');
        label.className = 'experience-filter-choice';
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = 'experience-filter-teacher';
        input.value = button.dataset.teacherFilter;
        input.checked = input.value === selected;
        const text = document.createElement('span');
        text.textContent = button.textContent.trim();
        label.append(input, text);
        draftTeachers.append(label);
      });
      copyOptions(originalDay, draftDay);
      copyOptions(originalSort, draftSort);
      dayField.hidden = openingSkill !== 'writing';
      setDraftTheme(selected);
      restoringFocus = true;
      trigger.setAttribute('aria-expanded', 'true');
      document.documentElement.classList.add('experience-filter-open');
      dialog.showModal();
      if (!reduced.matches) dialog.animate([{transform:'translateY(28px)',opacity:.55},{transform:'translateY(0)',opacity:1}],{duration:240,easing:'cubic-bezier(.2,.7,.2,1)'});
    }

    function finishClose() {
      closeAnimation = undefined;
      if (dialog.open) dialog.close();
      closing = false;
    }

    function dismiss(animate = true) {
      if (!dialog.open || closing) return;
      closing = true;
      if (animate && !reduced.matches) {
        closeAnimation = dialog.animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(22px)',opacity:0}],{duration:170,easing:'cubic-bezier(.4,0,1,1)'});
        closeAnimation.finished.catch(() => {}).then(finishClose);
      } else finishClose();
    }

    function apply() {
      if (!dialog.open || closing || openingSkill !== getSkill()) return;
      const key = draftTeachers.querySelector('input:checked')?.value;
      const original = visibleTeachers().find(button => button.dataset.teacherFilter === key);
      if (!original) return;
      // All mutations flow through the original site's change handlers.
      original.click();
      if (openingSkill === 'writing') {
        originalDay.value = draftDay.value;
        originalDay.dispatchEvent(new Event('change', {bubbles:true}));
      }
      originalSort.value = draftSort.value;
      originalSort.dispatchEvent(new Event('change', {bubbles:true}));
      syncSummary();
      document.dispatchEvent(new CustomEvent('maybe:filters-applied', {detail:{skill:openingSkill,teacher:key,day:openingSkill === 'writing' ? originalDay.value : 'all',sort:originalSort.value}}));
      dismiss();
    }

    trigger.addEventListener('click', open);
    dialog.querySelector('.experience-filter-close').addEventListener('click', () => dismiss());
    dialog.querySelector('.experience-filter-cancel').addEventListener('click', () => dismiss());
    dialog.querySelector('.experience-filter-apply').addEventListener('click', apply);
    draftTeachers.addEventListener('change', event => setDraftTheme(event.target.value));
    dialog.addEventListener('cancel', event => {event.preventDefault(); dismiss();});
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dismiss();
    });
    dialog.addEventListener('close', () => {
      closeAnimation?.cancel();
      closeAnimation = undefined;
      closing = false;
      document.documentElement.classList.remove('experience-filter-open');
      trigger.setAttribute('aria-expanded', 'false');
      if (restoringFocus && mobile.matches && trigger.isConnected) trigger.focus({preventScroll:true});
    });
    const onMobileChange = () => {
      if (!mobile.matches && dialog.open) {restoringFocus = false; dismiss(false);}
    };
    mobile.addEventListener('change', onMobileChange);
    originalDay.addEventListener('change', syncSummary);
    originalSort.addEventListener('change', syncSummary);
    const observer = new MutationObserver(syncSummary);
    observer.observe(originalTeachers, {subtree:true,attributes:true,attributeFilter:['aria-pressed','hidden']});
    section.querySelectorAll('[data-schedule-skill]').forEach(tab => observer.observe(tab, {attributes:true,attributeFilter:['aria-selected']}));
    trigger.setAttribute('aria-expanded', 'false');
    syncSummary();
    window.maybeExperienceFilters = {open,close:() => dismiss(),getState:() => ({open:dialog.open,skill:getSkill(),teacher:selectedTeacher()?.dataset.teacherFilter,mobile:mobile.matches}),destroy() {
      restoringFocus = false;
      closeAnimation?.cancel();
      if (dialog.open) dialog.close();
      observer.disconnect();
      mobile.removeEventListener('change',onMobileChange);
      originalDay.removeEventListener('change',syncSummary);
      originalSort.removeEventListener('change',syncSummary);
      summary.remove();dialog.remove();shell.classList.remove('has-experience-filter');
      document.documentElement.classList.remove('experience-filter-open');
      delete window.maybeExperienceFilters;
    }};
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',initialize,{once:true});
  else initialize();
})();
