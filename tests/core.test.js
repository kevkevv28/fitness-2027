const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../assets/core.js');

test('year plan has 156 sessions, 12 in January, and correct boundaries',()=>{
  assert.equal(C.PLAN.length,156);assert.equal(C.monthSessions(1).length,12);
  assert.deepEqual(C.PLAN[0],{date:'2027-01-04',type:'A',month:1});
  assert.equal(C.PLAN.at(-1).date,'2027-12-31');
});
test('every session is Mon/Wed/Fri and alternates A/B',()=>{
  C.PLAN.forEach((p,i)=>{assert.ok([1,3,5].includes(C.dateUTC(p.date).getUTCDay()));assert.equal(p.type,i%2?'B':'A');});
});
test('January set progression',()=>{
  assert.equal(C.plannedSets('2027-01-04'),2);assert.equal(C.plannedSets('2027-01-15'),2);assert.equal(C.plannedSets('2027-01-18'),3);
});
test('date validation rejects nonexistent and off-year dates',()=>{
  for(const d of ['2027-02-29','2027-13-01','2026-12-31','x','2027-1-04',null])assert.equal(C.validDate(d),false);
  assert.equal(C.validDate('2027-02-28'),true);
});
test('date arithmetic and weekly calendar boundaries',()=>{
  assert.equal(C.shift('2027-01-31',1),'2027-02-01');
  assert.equal(C.weekStart('2027-01-10'),'2027-01-04');
  assert.equal(C.weekDates('2027-01-04')[6],'2027-01-10');
  assert.equal(C.clampDate('2028-01-01'),C.END);
});
test('phase mapping covers each month',()=>{
  for(let m=1;m<=12;m++)assert.ok(C.phase('2027-'+String(m).padStart(2,'0')+'-01'));
  assert.equal(C.phase('2027-07-01').name,'Strength & hypertrophy');
});
test('meal totals distinguish unknown values from zero',()=>{
  const t=C.totals([{kcal:120,protein:0,carbs:''},{kcal:200,protein:10,fat:6}]);
  assert.equal(t.kcal,320);assert.equal(t.protein,10);assert.equal(t.count.protein,2);assert.equal(t.count.carbs,0);
});
test('example meals match illustrative stated total',()=>{
  const t=C.totals(C.MEALS);assert.equal(t.kcal,2025);assert.equal(t.protein,146);
});
test('completion includes only planned sessions and completed logs',()=>{
  const data=C.defaultData();
  data.workouts['2027-01-04']={completed:true};data.workouts['2027-01-06']={completed:false};data.workouts['2027-01-05']={completed:true};
  assert.equal(C.completion(data),1);
});
test('measurements sort chronologically and exclude blanks',()=>{
  const data=C.defaultData();data.measurements={'2027-02-01':{weight:71},'2027-01-01':{weight:72},'2027-01-05':{weight:''}};
  assert.deepEqual(C.metricSeries(data,'weight'),[{date:'2027-01-01',value:72},{date:'2027-02-01',value:71}]);
});
test('previous exercise records exclude the selected date',()=>{
  const data=C.defaultData();data.workouts={'2027-01-04':{exercises:{squat:[{reps:10,load:0}]}},'2027-01-08':{exercises:{squat:[{reps:12,load:1}]}}};
  assert.equal(C.latestExercise(data,'squat','2027-01-08').sets[0].reps,10);
});
test('empty journal round trips without private data',()=>{
  const a=C.defaultData();assert.deepEqual(C.clean(JSON.parse(JSON.stringify(a))),a);assert.equal(a.profile.startWeight,'');
});
test('backup preserves valid profile, workouts, meals, habits, measures and reviews',()=>{
  const d=C.defaultData();d.profile={...d.profile,name:'Test',age:25,height:160,startWeight:70,protein:120};
  d.workouts['2027-01-04']={type:'A',setCount:2,completed:true,notes:'Good',exercises:{squat:[{reps:10,load:0,rir:2},{reps:11,load:2,rir:2}]}};
  d.nutrition['2027-01-04']=[{name:'Test meal',meal:'Lunch',kcal:300,protein:20,carbs:'',fat:''}];
  d.habits['2027-01-04']={checked:['water','walk'],sleep:8,walk:25,notes:''};
  d.measurements['2027-01-04']={weight:70,waist:80,notes:'Baseline'};
  d.reviews['2027-01-10']={strength:'Improved',recovery:'Fine',nutrition:'Regular meals',next:'Keep training'};
  const clean=C.clean(JSON.parse(JSON.stringify(d)));assert.equal(clean.profile.startWeight,70);assert.equal(clean.workouts['2027-01-04'].exercises.squat[1].reps,11);
  assert.equal(clean.nutrition['2027-01-04'][0].protein,20);assert.deepEqual(clean.habits['2027-01-04'].checked,['water','walk']);assert.equal(clean.measurements['2027-01-04'].waist,80);assert.equal(clean.reviews['2027-01-10'].next,'Keep training');
  assert.deepEqual(C.clean(clean),clean);
});
test('malformed backup data is rejected or safely normalized',()=>{
  assert.throws(()=>C.clean({version:2}),/supported/);const d=C.defaultData();d.workouts['2027-01-04']={type:'__proto__'};d.measurements['2027-02-29']={weight:80};
  d.habits['2027-01-04']={checked:['fake','water'],sleep:50};d.profile.startWeight=-45;
  const a=C.clean(d);assert.equal(a.workouts['2027-01-04'],undefined);assert.equal(a.measurements['2027-02-29'],undefined);assert.deepEqual(a.habits['2027-01-04'].checked,['water']);assert.equal(a.habits['2027-01-04'].sleep,'');assert.equal(a.profile.startWeight,'');
});
