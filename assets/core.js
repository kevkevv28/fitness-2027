/* Shared, dependency-free fitness journal model. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.FitnessCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const YEAR = 2027, START = '2027-01-04', END = '2027-12-31', MIN = '2027-01-01';
  const STORAGE = 'form-2027-journal-v1';
  const HABITS = [
    ['protein','Include protein-rich foods in your meals'],
    ['water','Stay adequately hydrated'],
    ['activity','Complete scheduled training or recovery activity'],
    ['walk','Walk or stay physically active'],
    ['produce','Eat fruits and vegetables'],
    ['sleep','Aim for 7–9 hours of sleep']
  ];
  const METRICS = [
    ['weight','Weight','kg',0.1,20,350], ['waist','Waist at navel','cm',0.1,20,250],
    ['chest','Chest','cm',0.1,20,250], ['shoulders','Shoulder circumference','cm',0.1,20,250],
    ['arms','Upper arm','cm',0.1,5,100], ['thigh','Thigh','cm',0.1,10,180], ['calf','Calf','cm',0.1,10,120]
  ];
  const WORKOUTS = {
    A: [
      {id:'squat',name:'Bodyweight squat',target:'10–15 reps',low:10,high:15,muscles:'Quads · glutes',cue:'Sit between your hips; keep your feet flat and knees tracking over toes.',alternative:'Chair squat or backpack squat.',unit:'reps'},
      {id:'pushup',name:'Push-up',target:'6–12 reps',low:6,high:12,muscles:'Chest · triceps · shoulders',cue:'Keep your body straight, lower with control, and press away.',alternative:'Use a stable wall or elevated counter.',unit:'reps'},
      {id:'row',name:'Backpack row',target:'10–15 reps',low:10,high:15,muscles:'Back · biceps',cue:'Hinge at the hips, keep a neutral back and pull toward your ribs.',alternative:'Single-arm supported row.',unit:'reps'},
      {id:'bridge',name:'Glute bridge',target:'12–15 reps',low:12,high:15,muscles:'Glutes · hamstrings',cue:'Drive through heels, squeeze glutes, and avoid arching your lower back.',alternative:'Pause at the top or use a light backpack on hips.',unit:'reps'},
      {id:'press',name:'Backpack shoulder press',target:'8–12 reps',low:8,high:12,muscles:'Shoulders · triceps',cue:'Use a securely closed, light bag; brace your core and press with control.',alternative:'Use two light water bottles if easier to grip.',unit:'reps'},
      {id:'calf',name:'Calf raise',target:'15–20 reps',low:15,high:20,muscles:'Calves',cue:'Rise onto the balls of your feet, pause, then lower slowly.',alternative:'Hold a stable wall for balance.',unit:'reps'},
      {id:'plank',name:'Forearm plank',target:'20–30 seconds',low:20,high:30,muscles:'Core stability',cue:'Keep elbows under shoulders, breathe, and maintain a straight body line.',alternative:'Plank on knees or on an elevated surface.',unit:'sec'}
    ],
    B: [
      {id:'lunge',name:'Reverse lunge',target:'8 reps / leg',low:8,high:8,muscles:'Quads · glutes',cue:'Step back, lower both knees comfortably and drive through the front foot.',alternative:'Supported split squat; use a wall for balance.',unit:'reps/side'},
      {id:'incline',name:'Incline push-up',target:'10–15 reps',low:10,high:15,muscles:'Chest · triceps',cue:'Use a stable counter or bench; keep hips and shoulders aligned.',alternative:'Increase the incline if needed; lower it when ready.',unit:'reps'},
      {id:'single-row',name:'Single-arm backpack row',target:'10 reps / arm',low:10,high:10,muscles:'Back · biceps',cue:'Support yourself on a stable surface, keep your torso still, and row.',alternative:'Use a lighter bag or bottle.',unit:'reps/side'},
      {id:'rdl',name:'Backpack Romanian deadlift',target:'10–12 reps',low:10,high:12,muscles:'Hamstrings · glutes',cue:'Slightly bend knees, push hips back, keep the load close, and stand tall.',alternative:'Practice an unloaded hip hinge first.',unit:'reps'},
      {id:'lateral',name:'Water bottle lateral raise',target:'12–15 reps',low:12,high:15,muscles:'Side shoulders',cue:'Raise with soft elbows, avoid swinging, and stop at comfortable height.',alternative:'Use smaller bottles.',unit:'reps'},
      {id:'curl',name:'Backpack biceps curl',target:'10–12 reps',low:10,high:12,muscles:'Biceps · forearms',cue:'Keep elbows close and lower the load slowly without momentum.',alternative:'Curl water bottles.',unit:'reps'},
      {id:'deadbug',name:'Dead bug',target:'8 reps / side',low:8,high:8,muscles:'Core control',cue:'On your back, slowly extend opposite arm and leg while keeping ribs down.',alternative:'Move one limb at a time.',unit:'reps/side'}
    ]
  };
  const PHASES = [
    {start:1,end:1,name:'Foundation',period:'January',desc:'Learn form, build consistency and finish your first 12 planned sessions.',focus:'Start with two sets. Add a third only if well recovered.'},
    {start:2,end:3,name:'Body recomposition',period:'February–March',desc:'Keep a sustainable routine, fuel training and build strength.',focus:'Repeat A/B and increase reps or resistance gradually as form improves.'},
    {start:4,end:6,name:'Muscle development',period:'April–June',desc:'Develop all muscle groups through balanced resistance training.',focus:'Assess progress and use harder variations or additional safe resistance when appropriate.'},
    {start:7,end:9,name:'Strength & hypertrophy',period:'July–September',desc:'Improve exercise performance with manageable progressive loading.',focus:'Use your logs to choose progression; take lighter weeks if needed.'},
    {start:10,end:11,name:'Physique refinement',period:'October–November',desc:'Review strength, recovery and areas needing additional attention.',focus:'Keep strength training and avoid forced changes in body weight.'},
    {start:12,end:12,name:'Review & maintenance',period:'December',desc:'Celebrate consistency and build your next year’s plan.',focus:'Compare baseline, strength logs and recovery; maintain sustainable habits.'}
  ];
  const MEALS = [
    {name:'Breakfast',food:'2 eggs, 40 g oats, banana, milk',kcal:510,protein:26},
    {name:'Lunch',food:'150 g cooked chicken breast, 1 cup rice, vegetables',kcal:540,protein:50},
    {name:'Merienda',food:'2 slices bread, 100 g drained tuna',kcal:270,protein:30},
    {name:'Dinner',food:'100 g cooked tilapia, 1½ cups rice, vegetables',kcal:530,protein:34},
    {name:'Snack',food:'20 g peanuts and an orange',kcal:175,protein:6}
  ];
  const PROTEINS = [['Chicken breast','100 g cooked','31 g'],['Tilapia','100 g cooked','26 g'],['Canned tuna','100 g drained','25 g'],['Sardines','100 g','20–24 g'],['Eggs','2 large','12–13 g'],['Tokwa','100 g','8–15 g'],['Monggo','1 cup cooked','14 g'],['Milk','250 ml','8 g']];
  function dateUTC(d) { return new Date(d + 'T00:00:00Z'); }
  function iso(d) { return d.toISOString().slice(0,10); }
  function validDate(d) { if (typeof d!=='string'||!/^2027-\d{2}-\d{2}$/.test(d)) return false; const t=dateUTC(d); return !isNaN(t)&&iso(t)===d&&d>=MIN&&d<=END; }
  function localToday() { const d = new Date(); return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'); }
  function shift(d,n) { const t=dateUTC(d); t.setUTCDate(t.getUTCDate()+n); return iso(t); }
  function clampDate(d) { return d<MIN?MIN:d>END?END:d; }
  function dateLabel(d,opts={weekday:'short',month:'short',day:'numeric'}) { return dateUTC(d).toLocaleDateString('en-US',{...opts,timeZone:'UTC'}); }
  function monthOf(d) { return +d.slice(5,7); }
  function phase(d) { const m=monthOf(d); return PHASES.find(p=>m>=p.start&&m<=p.end); }
  function daysBetween(a,b) { return Math.round((dateUTC(b)-dateUTC(a))/86400000); }
  const PLAN = [];
  for(let d=START;d<=END;d=shift(d,1)) {
    if([1,3,5].includes(dateUTC(d).getUTCDay())) PLAN.push({date:d,type:PLAN.length%2===0?'A':'B',month:monthOf(d)});
  }
  function scheduled(d) { return PLAN.find(p=>p.date===d)||null; }
  function plannedSets(d) { return monthOf(d)===1&&daysBetween(START,d)<14?2:3; }
  function monthSessions(m) { return PLAN.filter(p=>p.month===m); }
  function weekStart(d) { return shift(d,-((dateUTC(d).getUTCDay()+6)%7)); }
  function weekDates(d) { const start=weekStart(d); return Array.from({length:7},(_,i)=>shift(start,i)); }
  function defaultData() {return {version:1,profile:{name:'',age:'',height:'',startWeight:'',goal:'Athletic strength & balanced muscle',experience:'Returning',equipment:'Home / backpack / bottles',calories:'',protein:'',fat:'',carbs:''},workouts:{},nutrition:{},habits:{},measurements:{},reviews:{}};}
  function number(v,min=0,max=1e6) { return v!==''&&v!==null&&v!==undefined&&Number.isFinite(Number(v))&&Number(v)>=min&&Number(v)<=max?Number(v):''; }
  function str(v,max=500) {return typeof v==='string'?v.slice(0,max):'';}
  function object(v) {return v!==null&&typeof v==='object'&&!Array.isArray(v);}
  function clean(raw) {
    if(!object(raw)||raw.version!==1) throw new Error('This is not a supported FORM 2027 backup.');
    const out=defaultData(),p=object(raw.profile)?raw.profile:{};
    for(const key of ['name','goal','experience','equipment']) if(typeof p[key]==='string') out.profile[key]=str(p[key],160);
    const profileLimits={age:[18,120],height:[80,250],startWeight:[20,350],calories:[0,12000],protein:[0,500],fat:[0,500],carbs:[0,1500]};
    for(const [k,[min,max]] of Object.entries(profileLimits)) out.profile[k]=number(p[k],min,max);
    const entries=k=>object(raw[k])?Object.entries(raw[k]).filter(([date])=>validDate(date)):[];
    for(const [date,w] of entries('workouts')) {
      if(!object(w)||!['A','B'].includes(w.type)) continue;
      const n=Number(w.setCount); const sets=Number.isInteger(n)&&n>=1&&n<=5?n:2;
      const exercises={};
      for(const e of WORKOUTS[w.type]) {
        const vals=Array.isArray(w.exercises?.[e.id])?w.exercises[e.id]:[];
        exercises[e.id]=Array.from({length:sets},(_,i)=>({reps:number(vals[i]?.reps,0,300),load:number(vals[i]?.load,0,200),rir:number(vals[i]?.rir,0,10)}));
      }
      out.workouts[date]={type:w.type,setCount:sets,completed:w.completed===true,notes:str(w.notes,2000),exercises};
    }
    for(const [date,list] of entries('nutrition')) if(Array.isArray(list)) out.nutrition[date]=list.slice(0,200).filter(object).map(m=>({name:str(m.name,160),meal:str(m.meal,60),kcal:number(m.kcal,0,12000),protein:number(m.protein,0,500),carbs:number(m.carbs,0,1500),fat:number(m.fat,0,500)})).filter(m=>m.name);
    for(const [date,h] of entries('habits')) if(object(h)) {
      out.habits[date]={checked:HABITS.map(([key])=>Array.isArray(h.checked)&&h.checked.includes(key)?key:null).filter(Boolean),walk:number(h.walk,0,1440),sleep:number(h.sleep,0,24),notes:str(h.notes,2000)};
    }
    for(const [date,m] of entries('measurements')) if(object(m)) {
      const item={notes:str(m.notes,2000)};
      for(const [key,,, ,min,max] of METRICS) item[key]=number(m[key],min,max);
      if(METRICS.some(([key])=>item[key]!=='')||item.notes) out.measurements[date]=item;
    }
    for(const [date,r] of entries('reviews')) if(object(r)) out.reviews[date]={strength:str(r.strength,2000),recovery:str(r.recovery,2000),nutrition:str(r.nutrition,2000),next:str(r.next,2000)};
    return out;
  }
  function totals(meals=[]) {return meals.reduce((a,m)=>{for(const k of ['kcal','protein','carbs','fat']) if(m[k]!==''&&m[k]!==undefined&&Number.isFinite(+m[k])){a[k]+=Number(m[k]);a.count[k]++;}return a;},{kcal:0,protein:0,carbs:0,fat:0,count:{kcal:0,protein:0,carbs:0,fat:0}});}
  function completion(data,sessions=PLAN) {return sessions.filter(p=>data.workouts[p.date]?.completed===true).length;}
  function metricSeries(data,key) {return Object.entries(data.measurements).filter(([,m])=>m[key]!==''&&m[key]!==undefined&&Number.isFinite(+m[key])).sort(([a],[b])=>a.localeCompare(b)).map(([date,m])=>({date,value:Number(m[key])}));}
  function latestExercise(data,id,before) {for(const date of Object.keys(data.workouts).sort().reverse()) {if(date>=before)continue;const vals=data.workouts[date].exercises?.[id];if(vals?.some(v=>v.reps!==''))return {date,sets:vals};}return null;}
  return {YEAR,START,END,MIN,STORAGE,HABITS,METRICS,WORKOUTS,PHASES,MEALS,PROTEINS,PLAN,dateUTC,iso,validDate,localToday,shift,clampDate,dateLabel,monthOf,phase,daysBetween,scheduled,plannedSets,monthSessions,weekStart,weekDates,defaultData,number,str,clean,totals,completion,metricSeries,latestExercise};
});
