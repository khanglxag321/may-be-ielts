const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const S=require('./class-schedule.js');
assert.equal(S.make('bach','write',1,'2026-11'),'MBWrite01+ nov26');
assert.equal(S.make('khang','write',9,'2027-01'),'MBWrite09 jan27');
assert.equal(S.make('nhi','write',2,'2026-10'),'MBWrite02 oct26');
assert.equal(S.make('bach','speak',0,'2026-10'),'MBSpeak oct26');
assert(S.validate('nhi','speak','MBSpeak OCT26'));
assert(S.validate('nhi','write','MBWrite06 OCT26'));
assert.equal(S.validate('bach','write','MBWrite01+ oct26'),'');
assert.equal(S.date('06.01','2026-11'),'2027-01-06');
assert.equal(S.date('28.10','2026-11'),'2026-10-28');
const full={MaLop:'MBWrite06 oct26',GiangVien:'Gia Khang',KhaiGiang:'15.10',TongSlot:8,HocVien:8};
const open={...full,MaLop:'MBWrite09 OCT26',HocVien:4};
assert.deepEqual(S.visible([full,open],'2026-10-01'),[full,open]);
assert.deepEqual(S.visible([full,open],'2026-10-15'),[],'Opening day is no longer a recruitment day');
assert.deepEqual(S.visible([full,open],'2027-03-01'),[],'Full past cohorts must not reappear');
const next={...open,MaLop:'MBWrite09 NOV26',KhaiGiang:'15.11'};
assert.deepEqual(S.visible([full,open,next],'2026-10-01'),[full,open,next]);
assert.deepEqual(S.visible([full,open,next],'2026-10-15'),[next]);
const badSpeak={...open,MaLop:'MBSpeak NOV26',GiangVien:'Tuệ Nhi'};
assert.deepEqual(S.visible([full,badSpeak],'2026-10-01'),[full]);
const speak={...badSpeak,GiangVien:'Hồ Bách'};
assert.deepEqual(S.visible([full,speak],'2026-10-01'),[full,speak]);
const nhiToday={...open,MaLop:'MBWrite03 dec26',GiangVien:'Tuệ Nhi',KhaiGiang:'10.12.2026',TongSlot:18,HocVien:6};
const nhiFuture={...nhiToday,MaLop:'MBWrite05 dec26',KhaiGiang:'22.12.2026'};
const futureFull={...nhiFuture,HocVien:18};
assert.deepEqual(S.visible([nhiToday,nhiFuture,futureFull],'2026-12-10'),[nhiFuture,futureFull]);
assert(S.isUpcoming(nhiToday,'2026-12-09'));
assert(!S.isUpcoming(nhiToday,'2026-12-10'));
assert(!S.isUpcoming(nhiToday,'2026-12-11'));
assert.equal(S.todayInVietnam(new Date('2026-12-09T16:59:59.999Z')),'2026-12-09');
assert.equal(S.todayInVietnam(new Date('2026-12-09T17:00:00.000Z')),'2026-12-10');
assert.equal(S.todayInVietnam(new Date('2026-12-31T17:00:00.000Z')),'2027-01-01');
assert(S.isUpcoming({...nhiToday,MaLop:'MBWrite02 jan27',KhaiGiang:'02.01'},'2026-12-31'));
// Old codes carry no cohort month and no year: they must stay in the past on every day of the new year.
for(const [MaLop,KhaiGiang] of [['MBWrite71','22.06'],['MBWrite85+','21.07'],['MBSpeak08','22.07'],['MBWrite96','26.08'],['MBWrite99','19.09']])
 for(let m=1;m<=12;m++)assert(!S.isUpcoming({...nhiToday,MaLop,KhaiGiang},`2027-${String(m).padStart(2,'0')}-02`),`${MaLop} must not reopen in month ${m}`);
assert(S.isUpcoming({...nhiToday,MaLop:'MBWrite71',KhaiGiang:'22.06.2027'},'2027-01-02'),'A written year is always respected');
assert(!S.isUpcoming({...nhiToday,MaLop:'MBWrite02 dec25',KhaiGiang:'20.12'},'2026-12-10'),'Cohort year takes precedence over visitor year');
for(const KhaiGiang of ['', 'không rõ', '31.02.2027', '2027-02-31']) {
 assert(!S.isUpcoming({...nhiFuture,KhaiGiang},'2026-12-10'),'Invalid opening dates are not recruitable');
}
const old=(code,days,time,end,start='2026-09-01')=>({teacher:'khang',program:'write',code,days,time,start,end,sessions:15});
const schedule=[old('MBWrite90',[1,4],'8–10PM','2026-10-12'),old('MBWrite06 OCT26',[1,4],'8–10PM','2026-12-10','2026-10-15'),old('MBWrite98',[1,4],'2–4PM','2026-11-09'),old('MBWrite99',[3,6],'2–4PM','2026-11-14'),old('MBWrite08 OCT26',[2,5],'2–4PM','2026-11-27','2026-10-02')];
const november=S.continuationCandidates(schedule,'khang','2026-11',2,'2026-10-01');
assert.deepEqual(november.map(item=>item.start),['2026-11-12','2026-11-18']);
assert(!november.some(item=>item.source.code==='MBWrite90'),'already-replaced and October successors excluded');
assert(!november.some(item=>item.source.code==='MBWrite08 OCT26'),'December 1 is not a November opening');
assert.equal(S.continuationCandidates([...schedule,old('MBWrite06 NOV26',[1,4],'2–4PM','2027-01-07','2026-11-12')],'khang','2026-11',2).length,1);
assert(S.allowedSlot('khang',[3,6],'6–8PM'));
assert(!S.allowedSlot('khang',[3,6],'8–10PM'));
assert(S.allowedSlot('nhi',[3,6],'8–10PM'));
for(const file of ['index.html','team/admin.html','team/students.html','team/index.html']){
 const html=fs.readFileSync(file,'utf8');
 for(const [,attrs,body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
  if(!/\bsrc=|application\/ld\+json|importmap/.test(attrs))new vm.Script(body,{filename:file});
 }
}
// Render production public table logic with a minimal DOM, checking registration.
const html=fs.readFileSync('index.html','utf8');
const nodes=Object.fromEntries(['course','tbody-foundation','tbody-master-write','tbody-speaking'].map(id=>[id,{innerHTML:'',children:[],appendChild(n){this.children.push(n)}}]));
const context={MaybeSchedule:S,vietnamTodayIso:()=>"2026-10-01",document:{getElementById:id=>nodes[id],createElement:()=>({}),querySelectorAll:()=>[]},parseSlotNumber:Number,buildTuitionPlan:()=>'',teacherFilterKey:S.teacher};
vm.createContext(context);
vm.runInContext(html.slice(html.indexOf('    function renderPublicTables'),html.indexOf('    // Tự động chạy khi website vừa load xong')),context);
context.renderPublicTables([full,open].map(row=>({...row,LichHoc:'Thứ 2 + 5 (8 - 10 PM)',KetThuc:'10.12'})));
assert(nodes['tbody-foundation'].innerHTML.includes('Full slot'));
assert.equal(nodes.course.children.length,0, "schedule table must not change registration options");

console.log('PASS: naming, teacher ranges, Speaking restriction, year rollover, Vietnam-day expiry, future full-class display, registration exclusion, inline JavaScript syntax');

assert(S.codeMarkup('MBWrite04 NOV26').includes('cohort-11'));
assert(S.codeMarkup('MBWrite04 NOV26').includes('nov26'));
assert(S.dateMarkup('06.01','2026-11').includes('2027'));
assert(S.dateMarkup('28.10.2026','2026-11').includes('28.10'));

// Exercise the current two-step teacher/course controls without touching schedule filters.
const mockSelect=()=>({value:'',children:[],disabled:false,form:{addEventListener(){}},
 get options(){return this.children},
 replaceChildren(...options){this.children=options;this.value=options[0]?.value||''},
 add(option){this.children.push(option)},addEventListener(){}});
const teacherSelect=mockSelect(),courseSelect=mockSelect();
const regContext={MaybeSchedule:S,registrationTeacher:teacherSelect,registrationCourse:courseSelect,registrationRows:[],
 Option:function(text,value){this.textContent=text;this.value=value},
 classHasAvailableSlots:S.available,teacherFilterKey:v=>S.teacher(v)||'other',comparePublicClasses:(a,b)=>a.MaLop.localeCompare(b.MaLop)};
vm.createContext(regContext);
vm.runInContext(html.slice(html.indexOf('    function updateRegistrationCourseOptions'),html.indexOf('    function renderPublicTables')),regContext);
const registrationRows=[full,open,{...open,MaLop:'MBWrite02 nov26',GiangVien:'Tuệ Nhi'},{...open,MaLop:'MBSpeak oct26',GiangVien:'Hồ Bách'}];
regContext.renderRegistrationCourses(registrationRows);
assert.equal(teacherSelect.options.length,6);
assert.deepEqual(new Set(teacherSelect.options.slice(1).map(o=>o.value)),new Set(['Gia Khang','Tuệ Nhi','Hồ Bách','Lan Trinh','Quỳnh Kem']));
teacherSelect.value='Hồ Bách';regContext.updateRegistrationCourseOptions();
assert.equal(courseSelect.options.length,2);
assert.equal(courseSelect.options[1].value,'MBSpeak oct26 | Hồ Bách');
courseSelect.value='MBSpeak oct26 | Hồ Bách';
context.renderPublicTables([]);
assert.equal(courseSelect.value,'MBSpeak oct26 | Hồ Bách');
regContext.renderRegistrationCourses(registrationRows);
assert.equal(courseSelect.value,'MBSpeak oct26 | Hồ Bách');
console.log('PASS: all teachers in registration, full classes excluded, selection independent of schedule filters');

// Writing 01.2027 keeps the early price through the whole of 15/01 (Vietnam).
const jan=today=>S.tuitionPlan('2027-01-07','MBWrite02 jan27','4.500.000','4.800.000',today);
assert.equal(jan('2027-01-15').active,0);
assert.equal(jan('2027-01-15').earlyIso,'2027-01-15');
assert.equal(jan('2027-01-16').active,1);
console.log('PASS: January 2027 price changes on 16/01');

// Maybe Team must read a sheet row exactly as the public site does, on any day of the year.
const team=fs.readFileSync(__dirname+'/../team/admin.html','utf8');
for(const today of ['2026-12-31','2027-01-02','2027-07-02']){
 const c={MaybeSchedule:S,teachers:{nhi:1,khang:1},teacherIdFromName:S.teacher,todayIso:()=>today,parseSheetSchedule:()=>({})};
 vm.createContext(c);vm.runInContext(team.slice(team.indexOf('function sheetRowToItem'),team.indexOf('function sheetSchedule(')),c);
 const item=row=>c.sheetRowToItem({GiangVien:'Gia Khang',...row});
 const old=item({MaLop:'MBWrite75',KhaiGiang:'22.06',KetThuc:'10.08'});assert.deepEqual([old.start,old.end],['2026-06-22','2026-08-10']);
 const next=item({MaLop:'MBWrite06 jan27',KhaiGiang:'21.01',KetThuc:'01.04'});assert.deepEqual([next.start,next.end],['2027-01-21','2027-04-01']);
}
assert(!/getFullYear\(\)\)/.test(team.slice(team.indexOf('function teacherIdFromName'),team.indexOf('function sheetSchedule('))),'Maybe Team must not guess years on its own');
console.log('PASS: Maybe Team and the public site read class dates the same way');
