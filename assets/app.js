(() => {
  'use strict';
  const C=window.FitnessCore,$=q=>document.querySelector(q),main=$('#main'),dateInput=$('#active-date');
  const E=v=>String(v??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[s]);
  const num=v=>v===''||v==null?'':Number(v), fmt=v=>v===''||v==null?'—':Number(v).toLocaleString('en-US',{maximumFractionDigits:1});
  const months=Array.from({length:12},(_,i)=>new Date(2027,i,1).toLocaleString('en-US',{month:'long'}));
  const routes=['dashboard','workouts','nutrition','progress','habits','roadmap','settings'];
  let data=C.defaultData(), storageError='', selected=C.clampDate(C.localToday()), workoutType=null, setCount=null, mealEdit=-1, chartMetric='weight', strengthMetric='squat', calendarMonth=C.monthOf(selected), toastTimer;
  if(C.localToday()<C.START) selected=C.START;
  calendarMonth=C.monthOf(selected);
  try {const saved=localStorage.getItem(C.STORAGE);if(saved)data=C.clean(JSON.parse(saved));}catch(e){storageError='Your browser could not read saved records. Export any recoverable data before resetting.';}
  const route=()=>routes.includes(location.hash.slice(1))?location.hash.slice(1):'dashboard';
  function toast(message,error=false){const t=$('#toast');t.textContent=message;t.className='toast show'+(error?' error':'');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.className='toast',3600);}
  function persist(message){try{localStorage.setItem(C.STORAGE,JSON.stringify(data));storageError='';if(message)toast(message);return true;}catch(e){storageError='Browser storage is unavailable or full. Changes are in memory only; export a backup now.';toast(storageError,true);return false;}}
  function navigate(r){if(location.hash==='#'+r){render();}else location.hash=r;}
  function setDate(d){if(!C.validDate(d))return;selected=d;workoutType=null;setCount=null;mealEdit=-1;calendarMonth=C.monthOf(d);render();}
  const pct=(a,b)=>b?Math.max(0,Math.min(100,a/b*100)):0;
  function meter(a,b){return '<div class="meter" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(pct(a,b))+'"><span style="width:'+pct(a,b)+'%"></span></div>';}
  const btn=(label,action,kind='primary',extra='')=>'<button type="button" class="btn '+kind+'" data-action="'+E(action)+'" '+extra+'>'+E(label)+'</button>';
  const link=(label,r,kind='primary')=>'<a class="btn '+kind+'" href="#'+r+'">'+E(label)+'</a>';
  const badge=(s,kind='')=>'<span class="badge '+kind+'">'+E(s)+'</span>';
  const title=(h,desc='',action='')=>'<div class="page-head"><div><h1>'+E(h)+'</h1>'+(desc?'<p>'+E(desc)+'</p>':'')+'</div>'+action+'</div>';
  const section=(h,content,action='',desc='')=>'<section class="section"><div class="section-head"><div><h2>'+E(h)+'</h2>'+(desc?'<p>'+E(desc)+'</p>':'')+'</div>'+action+'</div>'+content+'</section>';
  const panel=(content,cls='')=>'<div class="panel '+cls+'">'+content+'</div>';
  const stat=(label,value,note,bar='')=>panel('<span class="stat-label">'+E(label)+'</span><div class="stat-value">'+value+'</div>'+bar+'<div class="stat-note">'+E(note)+'</div>','stat-card');
  const input=(name,label,value='',type='number',attr='')=>'<label class="field">'+E(label)+'<input name="'+E(name)+'" type="'+type+'" value="'+E(value)+'" '+attr+'></label>';
  const area=(name,label,value='',placeholder='')=>'<label class="field full">'+E(label)+'<textarea name="'+E(name)+'" maxlength="2000" placeholder="'+E(placeholder)+'">'+E(value)+'</textarea></label>';
  const actions=(label,extra='')=>'<div class="form-actions">'+extra+'<button class="btn primary" type="submit">'+E(label)+'</button></div>';
  const habitsFor=()=>data.habits[selected]||{checked:[],walk:'',sleep:'',notes:''};
  const complete=d=>data.workouts[d]?.completed===true;
  function dayButton(d,calendar=false){const p=C.scheduled(d),done=complete(d),valid=C.validDate(d);return '<button type="button" class="day-card '+(done?'completed':p?'planned':'')+' '+(d===selected?'active':'')+'" data-action="day" data-date="'+d+'" '+(!valid?'disabled':'')+' aria-label="'+E(C.dateLabel(d,{weekday:'long',month:'long',day:'numeric'}))+(done?', completed':p?', workout '+p.type:', recovery')+'">'+(calendar?'':'<span>'+E(C.dateLabel(d,{weekday:'short'}))+'</span>')+'<strong>'+Number(d.slice(-2))+'</strong><span class="day-status">'+(done?'✓ Done':p?'Full '+p.type:'Rest')+'</span></button>';}
  function checklist(h){return C.HABITS.map(([k,label])=>'<label class="check-line"><input type="checkbox" data-habit="'+k+'" '+(h.checked.includes(k)?'checked':'')+'><span>'+E(label)+'</span></label>').join('');}
  function monthCalendar(m){const first='2027-'+String(m).padStart(2,'0')+'-01',offset=(C.dateUTC(first).getUTCDay()+6)%7,days=new Date(Date.UTC(2027,m,0)).getUTCDate();
    return '<div class="calendar">'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(x=>'<div class="calendar-label">'+x+'</div>').join('')+'<div></div>'.repeat(offset)+Array.from({length:days},(_,i)=>dayButton('2027-'+String(m).padStart(2,'0')+'-'+String(i+1).padStart(2,'0'),true)).join('')+'</div>';}
  function dashboard(){
    const p=C.scheduled(selected),w=data.workouts[selected],month=C.monthSessions(C.monthOf(selected)),md=C.completion(data,month),yr=C.completion(data),h=habitsFor(),t=C.totals(data.nutrition[selected]),next=C.PLAN.find(x=>x.date>=selected&&!complete(x.date)),last=C.metricSeries(data,'weight').filter(x=>x.date<=selected).at(-1),profile=data.profile;
    const greeting=profile.name?'Welcome, '+profile.name+'.':'Your training starts here.';
    const focus=w?'Workout '+w.type:p?'Workout '+p.type:'Recovery day';
    const display= w?.completed?'Session complete':p?focus:'Rest and recharge';
    return title(greeting,'A stronger, balanced body — one session at a time.',link('View annual plan','roadmap','secondary'))+
      '<div class="hero"><div><span class="eyebrow">'+E(C.dateLabel(selected,{weekday:'long',month:'long',day:'numeric'}))+' · '+E(C.phase(selected).name)+'</span><h2>'+E(display)+'</h2><p>'+E(w?.completed?'Nice work. Review your log and let your body recover.':p?'Full-body strength · '+(C.monthOf(selected)===1?'2–3 sets per exercise, based on recovery':'progress at your own pace')+' · 40–60 min estimated.':'Walk gently, do mobility or rest. '+(next?'Next planned workout: '+C.dateLabel(next.date)+' (Full '+next.type+').':'Your annual plan is complete.'))+'</p>'+link(w?.completed?'Review workout':p?'Open workout':'Log daily habits',p||w?'workouts':'habits','accent')+'</div><div class="hero-art" aria-hidden="true"><div>'+md+'/'+month.length+'<small>THIS MONTH</small></div></div></div>'+
      (!profile.name||!profile.startWeight?'<div class="info setup-banner"><span><strong>Set up your private profile.</strong> Add your baseline and optional nutrition targets to personalize the dashboard.</span>'+link('Set up profile','settings','secondary')+'</div>':'')+
      '<div class="grid-4 section">'+stat('Monthly sessions',md+' <small>/ '+month.length+'</small>',months[C.monthOf(selected)-1]+' planned sessions',meter(md,month.length))+stat('Annual sessions',yr+' <small>/ '+C.PLAN.length+'</small>','Mon · Wed · Fri',meter(yr,C.PLAN.length))+stat('Latest weight',last?fmt(last.value)+' <small>kg</small>':profile.startWeight!==''?fmt(profile.startWeight)+' <small>kg</small>':'—',last?'Logged '+C.dateLabel(last.date):'Optional baseline in Settings')+stat('Protein logged',t.count.protein?fmt(t.protein)+' <small>g</small>':'—',profile.protein>0?'Optional goal: '+profile.protein+' g':'Optional target in Settings',profile.protein>0?meter(t.protein,profile.protein):'')+'</div>'+
      '<div class="grid-main section">'+panel('<div class="section-head"><div><h2>This week</h2><p>'+E(C.dateLabel(C.weekDates(selected)[0],{month:'short',day:'numeric'}))+' – '+E(C.dateLabel(C.weekDates(selected)[6],{month:'short',day:'numeric'}))+'</p></div>'+link('Calendar','roadmap','ghost')+'</div><div class="week-grid">'+C.weekDates(selected).map(d=>dayButton(d)).join('')+'</div><div class="small-text">Three full-body strength sessions, with recovery between them.</div><hr class="divider"><h3>Strength balance</h3><div class="list-row"><div><strong>Workout A</strong><small>Squat · push · row · bridge · press · calves · core</small></div>'+badge('Full body','lime')+'</div><div class="list-row"><div><strong>Workout B</strong><small>Lunge · push · row · hinge · shoulders · biceps · core</small></div>'+badge('Full body','lime')+'</div>')+
      panel('<div class="section-head"><div><h2>Daily habits</h2><p>'+h.checked.length+' of '+C.HABITS.length+' checked</p></div>'+link('Details','habits','ghost')+'</div>'+meter(h.checked.length,C.HABITS.length)+checklist(h))+'</div>'+
      section('Your progress',panel('<div class="section-head"><div><h2>Body measurements</h2><p>Compare consistent, optional measurements over time.</p></div>'+link('Log measurement','progress','secondary')+'</div>'+chart('weight',true)),'','')+
      section('Current phase',panel('<span class="eyebrow">'+E(C.phase(selected).period)+'</span><h2 class="space-top">'+E(C.phase(selected).name)+'</h2><p class="space-top">'+E(C.phase(selected).desc)+'</p><div class="info space-top">'+E(C.phase(selected).focus)+'</div>'),link('Roadmap','roadmap','ghost'));
  }
  function workoutDraft(){
    const stored=data.workouts[selected],p=C.scheduled(selected);
    const type=workoutType||stored?.type||p?.type||'A';
    const count=setCount||stored?.setCount||C.plannedSets(selected);
    const same=stored?.type===type;
    return {type,count,completed:same&&stored.completed,notes:same?stored.notes:'',exercises:same?stored.exercises:{}};
  }
  function workouts(){
    const d=workoutDraft(),p=C.scheduled(selected),jan=C.monthOf(selected)===1;
    const recovery=!p&&!data.workouts[selected];
    return title('Full-body workouts',C.dateLabel(selected,{weekday:'long',month:'long',day:'numeric'})+' · '+(p?'Planned workout '+p.type:'Recovery / optional session'),link('Training calendar','roadmap','secondary'))+
      '<div class="grid-main">'+panel('<div class="section-head"><div><h2>Session setup</h2><p>Alternate A and B across Monday, Wednesday and Friday.</p></div>'+badge(d.completed?'Completed':'Not completed',d.completed?'green':'')+'</div><div class="fields"><label class="field">Routine<select id="routine"><option value="A" '+(d.type==='A'?'selected':'')+'>Workout A</option><option value="B" '+(d.type==='B'?'selected':'')+'>Workout B</option></select></label><label class="field">Sets per exercise<select id="set-count">'+[1,2,3,4,5].map(n=>'<option '+(d.count===n?'selected':'')+'>'+n+'</option>').join('')+'</select></label></div><div class="info space-top">'+(jan?'January: weeks 1–2 start with two sets. Weeks 3–4 can progress to three if you feel recovered; keep two otherwise.':'Use the log to guide gradual progression. Two or three sets are a sensible starting point; change the count as needed.')+'</div>'+(recovery?'<div class="caution space-top">This is a scheduled recovery day. You can log a rescheduled workout here, but preserve adequate recovery between full-body sessions.</div>':''))+
      panel('<h2>Before you start</h2><div class="list-row"><span>Warm-up</span><strong>5 min</strong></div><div class="list-row"><span>Strength training</span><strong>30–50 min</strong></div><div class="list-row"><span>Rest between sets</span><strong>60–120 sec+</strong></div><div class="list-row"><span>Cooldown</span><strong>5 min</strong></div><p class="small-text">Keep 1–3 good reps in reserve when possible. Stop for sharp pain, unusual dizziness or discomfort.</p>')+'</div>'+
      '<form id="workout-form" class="section"><div class="section-head"><div><h2>Workout '+d.type+' · exercise log</h2><p>Enter actual reps or seconds, optional external load (kg) and reps in reserve. Per-side targets apply to each side.</p></div></div><div class="stack">'+C.WORKOUTS[d.type].map(e=>{
        const previous=C.latestExercise(data,e.id,selected);
        return panel('<div class="ex-head"><div><h3>'+E(e.name)+'</h3><p>'+E(e.muscles)+'</p></div><span class="ex-target">'+E(e.target)+'</span></div><p class="ex-cue">'+E(e.cue)+'<small>Alternative: '+E(e.alternative)+'</small></p>'+Array.from({length:d.count},(_,i)=>{
          const x=d.exercises[e.id]?.[i]||{};
          return '<div class="set-row"><span class="set-label">Set '+(i+1)+'</span>'+input(e.id+'-'+i+'-reps',e.unit==='sec'?'Seconds':e.unit==='reps/side'?'Reps/side':'Reps',x.reps??'','number','min="0" max="300" step="1" placeholder="'+(e.low)+'"')+input(e.id+'-'+i+'-load','Load (kg)',x.load??'','number','min="0" max="200" step="0.1" placeholder="0"')+input(e.id+'-'+i+'-rir','RIR',x.rir??'','number','min="0" max="10" step="1" placeholder="2"')+'</div>';
        }).join('')+(previous?'<div class="prev-record">Last logged '+E(C.dateLabel(previous.date))+': '+E(previous.sets.filter(s=>s.reps!=='').map(s=>fmt(s.reps)+' '+e.unit+(s.load!==''?' @ '+fmt(s.load)+' kg':'')).join(' · '))+'</div>':''),'exercise-card');
      }).join('')+
      panel(area('notes','Session notes',d.notes,'Energy, form, soreness, resistance or changes…')+'<label class="check-line"><input type="checkbox" name="completed" '+(d.completed?'checked':'')+'><span>Mark this session completed</span></label>'+actions('Save workout',data.workouts[selected]?btn('Delete log','delete-workout','danger'):'')+'<p class="small-text">Entries save as you change fields. Use Save workout to confirm your session; uncompleted sessions remain drafts.</p>')+'</div></form>'+
      section('Workout history',panel(workoutHistory()),'','Saved sessions and drafts.');
  }
  function workoutHistory(){
    const history=Object.entries(data.workouts).sort(([a],[b])=>b.localeCompare(a));
    return history.length?'<div class="table-wrap"><table><thead><tr><th>Date</th><th>Routine</th><th>Sets planned</th><th>Status</th><th></th></tr></thead><tbody>'+history.map(([d,w])=>'<tr><td>'+E(C.dateLabel(d,{month:'short',day:'numeric',year:'numeric'}))+'</td><td>Full '+w.type+'</td><td>'+w.setCount+'</td><td>'+badge(w.completed?'Complete':'Draft',w.completed?'green':'')+'</td><td>'+btn('Open','open-workout','secondary small','data-date="'+d+'"')+'</td></tr>').join('')+'</tbody></table></div>':'<div class="empty">Your saved workouts will appear here.</div>';
  }
  function nutrition(){
    const meals=data.nutrition[selected]||[],t=C.totals(meals),p=data.profile,item=meals[mealEdit]||{};
    const goalText=(k)=>p[k]>0?'Target (optional): '+p[k]+(k==='calories'?' kcal':' g'):'No target set';
    return title('Nutrition journal','Log meals and snacks; calories and macros are optional estimates.',link('Edit targets','settings','secondary'))+
      '<div class="grid-4">'+stat('Calories',t.count.kcal?fmt(t.kcal)+' <small>kcal</small>':'—',goalText('calories'),p.calories>0?meter(t.kcal,p.calories):'')+stat('Protein',t.count.protein?fmt(t.protein)+' <small>g</small>':'—',goalText('protein'),p.protein>0?meter(t.protein,p.protein):'')+stat('Carbohydrates',t.count.carbs?fmt(t.carbs)+' <small>g</small>':'—',goalText('carbs'))+stat('Fats',t.count.fat?fmt(t.fat)+' <small>g</small>':'—',goalText('fat'))+'</div>'+
      '<div class="info space-top">For your initial plan: the earlier illustrative daily trial was around 2,000 kcal and 130 g of protein, with 235 g carbs and 60 g fat. These estimates are not mandatory or exact needs. Eat enough to support energy, training and recovery. No need to eliminate rice or compensate for days above a target.</div>'+
      '<div class="grid-main section">'+panel('<div class="section-head"><h2>'+ (mealEdit>=0?'Edit meal':'Add a meal')+'</h2></div><form id="meal-form"><div class="fields"><label class="field">Meal<select name="meal">'+['Breakfast','Lunch','Merienda','Dinner','Snack','Other'].map(n=>'<option '+(item.meal===n?'selected':'')+'>'+n+'</option>').join('')+'</select></label>'+input('name','Food / serving',item.name||'','text','required maxlength="160" placeholder="e.g. 2 eggs and rice"')+input('kcal','Calories (kcal)',item.kcal??'','number','min="0" max="12000" step="1" placeholder="Optional"')+input('protein','Protein (g)',item.protein??'','number','min="0" max="500" step="0.1" placeholder="Optional"')+input('carbs','Carbs (g)',item.carbs??'','number','min="0" max="1500" step="0.1" placeholder="Optional"')+input('fat','Fat (g)',item.fat??'','number','min="0" max="500" step="0.1" placeholder="Optional"')+'</div>'+actions(mealEdit>=0?'Update meal':'Add meal',mealEdit>=0?btn('Cancel','cancel-meal','secondary'):'')+'</form>')+
      panel('<h2>Filipino meal ideas</h2><p class="small-text">Flexible examples; values vary by preparation and portions. Edit entries to match what you ate.</p>'+C.MEALS.map((m,i)=>'<div class="meal-example"><div class="meal-example-head"><h3>'+E(m.name)+'</h3>'+btn('Add','example-meal','secondary small','data-index="'+i+'"')+'</div><p>'+E(m.food)+'</p><small>'+m.kcal+' kcal · '+m.protein+' g protein (est.)</small></div>').join('')+'<div class="small-text space-top">Illustrative total: 2,025 kcal · 146 g protein. You can swap foods and eat portions that suit your needs.</div>')+'</div>'+
      section('Meals on '+C.dateLabel(selected),panel(meals.length?'<div class="table-wrap"><table><thead><tr><th>Meal / food</th><th>kcal</th><th>Protein</th><th>Carbs</th><th>Fat</th><th>Actions</th></tr></thead><tbody>'+meals.map((m,i)=>'<tr><td><strong>'+E(m.meal)+'</strong><br><span class="small-text">'+E(m.name)+'</span></td><td>'+fmt(m.kcal)+'</td><td>'+fmt(m.protein)+'</td><td>'+fmt(m.carbs)+'</td><td>'+fmt(m.fat)+'</td><td><div class="btn-row">'+btn('Edit','edit-meal','secondary small','data-index="'+i+'"')+btn('Remove','delete-meal','danger small','data-index="'+i+'"')+'</div></td></tr>').join('')+'</tbody></table></div><p class="small-text space-top">Totals include only the values you entered; blank fields are unknown, not zero.</p>':'<div class="empty">No meals logged for this date yet.</div>'))+
      section('Affordable protein sources',panel('<div class="table-wrap"><table><thead><tr><th>Food</th><th>Serving</th><th>Approx. protein</th></tr></thead><tbody>'+C.PROTEINS.map(r=>'<tr>'+r.map(x=>'<td>'+E(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'));
  }
  function chart(key,compact=false){
    const points=C.metricSeries(data,key),metric=C.METRICS.find(m=>m[0]===key),unit=metric[2],last=points.at(-1),first=points[0];
    return points.length?'<div class="chart-summary"><div><small>First logged</small><strong>'+fmt(first.value)+' '+unit+'</strong></div><div><small>Latest</small><strong>'+fmt(last.value)+' '+unit+'</strong></div><div><small>Change</small><strong>'+(last.value-first.value>0?'+':'')+fmt(last.value-first.value)+' '+unit+'</strong></div></div><div class="chart"><canvas data-chart="'+key+'" role="img" aria-label="'+E(metric[1]+' trend from '+first.value+' to '+last.value+' '+unit)+'"></canvas></div>':'<div class="chart-empty"><div><strong>No '+E(metric[1].toLowerCase())+' measurements yet</strong><p class="small-text">Log a measurement to see your trend here.</p>'+(compact?link('Add baseline','progress','secondary'):'')+'</div></div>';
  }
  function strengthHistory(){
    const all=[...C.WORKOUTS.A,...C.WORKOUTS.B],ex=all.find(e=>e.id===strengthMetric)||all[0],rows=Object.entries(data.workouts).sort(([a],[b])=>b.localeCompare(a)).flatMap(([date,w])=>{const sets=w.exercises[ex.id]?.filter(s=>s.reps!==''&&s.reps!==undefined)||[];return sets.length?[{date,sets}]:[];});
    const selector='<label class="field"><span class="sr-only">Exercise</span><select id="strength-metric">'+all.map(e=>'<option value="'+e.id+'" '+(e.id===ex.id?'selected':'')+'>'+E(e.name)+'</option>').join('')+'</select></label>';
    return '<div class="section-head"><div><h2>Exercise performance</h2><p>Compare actual logged sets for an exercise.</p></div>'+selector+'</div>'+(rows.length?'<div class="table-wrap"><table><thead><tr><th>Date</th><th>Actual sets ('+E(ex.unit)+')</th><th>Load (kg)</th><th>RIR</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+E(C.dateLabel(r.date))+'</td><td>'+E(r.sets.map(s=>fmt(s.reps)).join(' / '))+'</td><td>'+E(r.sets.map(s=>fmt(s.load)).join(' / '))+'</td><td>'+E(r.sets.map(s=>fmt(s.rir)).join(' / '))+'</td></tr>').join('')+'</tbody></table></div>':'<div class="empty">No sets logged for this exercise yet.</div>');
  }
  function progress(){
    const m=data.measurements[selected]||{},series=C.metricSeries(data,chartMetric),profile=data.profile;
    return title('Progress & measurements','Track your strength and optional body measurements without chasing an arbitrary weight target.',link('Workout history','workouts','secondary'))+
      '<div class="grid-main">'+panel('<div class="section-head"><div><h2>Measurement trend</h2><p>All logged dates</p></div><label class="field"><span class="sr-only">Metric</span><select id="chart-metric">'+C.METRICS.map(([key,label])=>'<option value="'+key+'" '+(key===chartMetric?'selected':'')+'>'+E(label)+'</option>').join('')+'</select></label></div>'+chart(chartMetric))+
      panel('<h2>Log measurements</h2><p class="small-text space-top">'+E(C.dateLabel(selected,{weekday:'long',month:'long',day:'numeric'}))+' · Leave fields blank if you prefer not to track them.</p><form id="measurement-form" class="space-top"><div class="fields">'+C.METRICS.map(([key,label,unit,step,min,max])=>input(key,label+' ('+unit+')',m[key]??'','number','min="'+min+'" max="'+max+'" step="'+step+'" placeholder="Optional"')).join('')+area('notes','Notes',m.notes||'','Energy, strength, fit of clothes, context…')+'</div>'+actions('Save measurements',data.measurements[selected]?btn('Delete entry','delete-measurement','danger'):'')+'</form>')+'</div>'+
      section('Measurement history',panel(Object.keys(data.measurements).length?'<div class="table-wrap"><table><thead><tr><th>Date</th>'+C.METRICS.map(([,label,unit])=>'<th>'+E(label)+' ('+unit+')</th>').join('')+'<th></th></tr></thead><tbody>'+Object.entries(data.measurements).sort(([a],[b])=>b.localeCompare(a)).map(([d,m])=>'<tr><td>'+E(C.dateLabel(d))+'</td>'+C.METRICS.map(([k])=>'<td>'+fmt(m[k])+'</td>').join('')+'<td>'+btn('Open','open-measurement','secondary small','data-date="'+d+'"')+'</td></tr>').join('')+'</tbody></table></div>':'<div class="empty">No measurements saved yet. Start with whichever measure feels useful.</div>'))+
      section('Strength progression',panel(strengthHistory()))+
      section('Progress beyond the scale',panel('<div class="list-row"><div><strong>Strength</strong><small>Compare logged reps, load and form over time.</small></div>'+link('Workouts','workouts','secondary small')+'</div><div class="list-row"><div><strong>Consistency</strong><small>Completed planned strength sessions.</small></div><strong>'+C.completion(data)+' / '+C.PLAN.length+'</strong></div><div class="list-row"><div><strong>Optional photos</strong><small>Take front, side and back photos monthly under consistent lighting. Store them privately outside this repository.</small></div></div><div class="info space-top">Measurements naturally fluctuate. Weight alone cannot distinguish fat and muscle. Better form, strength, energy and recovery are meaningful progress too.</div>'));
  }
  function habits(){
    const h=habitsFor(),r=data.reviews[selected]||{},week=C.weekDates(selected).filter(C.validDate);
    return title('Habits & check-ins','Build routines that support recovery and consistency.')+
      '<div class="grid-2">'+panel('<div class="section-head"><div><h2>Daily checklist</h2><p>'+E(C.dateLabel(selected))+'</p></div>'+badge(h.checked.length+' / '+C.HABITS.length,'green')+'</div>'+meter(h.checked.length,C.HABITS.length)+checklist(h)+btn('Clear today’s checks','clear-habits','secondary small'))+
      panel('<h2>Recovery log</h2><form id="recovery-form" class="space-top"><div class="fields">'+input('sleep','Sleep (hours)',h.sleep,'number','min="0" max="24" step="0.1" placeholder="Optional"')+input('walk','Walking (minutes)',h.walk,'number','min="0" max="1440" step="1" placeholder="Optional"')+area('notes','How are you feeling?',h.notes,'Energy, soreness, rest, stress…')+'</div>'+actions('Save recovery log')+'</form><div class="info space-top">On non-training days, try a comfortable 20–30-minute walk or light mobility if you feel up to it. Take rest when needed.</div>')+'</div>'+
      section('Weekly check-in',panel('<div class="section-head"><div><h2>'+E(C.dateLabel(week[0]||selected))+' – '+E(C.dateLabel(week.at(-1)||selected))+'</h2><p>Use this on Sunday or whenever you review your week.</p></div>'+badge(C.completion(data,C.PLAN.filter(p=>week.includes(p.date)))+' / '+C.PLAN.filter(p=>week.includes(p.date)).length+' planned','lime')+'</div><form id="review-form"><div class="fields">'+area('strength','Training & strength',r.strength||'','What improved? What felt difficult?')+area('recovery','Recovery & sleep',r.recovery||'','How was soreness and energy?')+area('nutrition','Eating & hydration',r.nutrition||'','What supported your workouts?')+area('next','Next week’s focus',r.next||'','One small, realistic change…')+'</div>'+actions('Save weekly check-in')+'</form>'))+
      section('Check-in history',panel(Object.keys(data.reviews).length?Object.entries(data.reviews).sort(([a],[b])=>b.localeCompare(a)).map(([date,r])=>'<div class="list-row"><div><strong>'+E(C.dateLabel(date))+'</strong><small>'+E(r.next||r.strength||'Saved review')+'</small></div>'+btn('Open','open-review','secondary small','data-date="'+date+'"')+'</div>').join(''):'<div class="empty">Your weekly reflections will appear here.</div>'));
  }
  function roadmap(){
    const month=C.monthSessions(calendarMonth),done=C.completion(data,month);
    return title('2027 transformation roadmap','January 4 – December 31 · 156 scheduled sessions, with recovery days between.')+
      '<div class="grid-3">'+stat('Yearly completion',C.completion(data)+' <small>/ '+C.PLAN.length+'</small>','Planned workouts completed',meter(C.completion(data),C.PLAN.length))+stat('Monthly completion',done+' <small>/ '+month.length+'</small>',months[calendarMonth-1],meter(done,month.length))+stat('Current phase',E(C.phase(selected).name),'Based on journal date')+'</div>'+
      '<div class="grid-main section">'+panel('<div class="section-head"><h2>Training calendar</h2><label class="field"><span class="sr-only">Select month</span><select id="calendar-month">'+months.map((m,i)=>'<option value="'+(i+1)+'" '+(calendarMonth===i+1?'selected':'')+'>'+m+'</option>').join('')+'</select></label></div>'+monthCalendar(calendarMonth)+'<p class="small-text space-top">A/B = planned full-body session. ✓ = a completed log. Select a date to view it. January 1–3 are preparation days.</p>')+
      panel('<h2>January foundation</h2><div class="list-row"><div><strong>Week 1 · Jan 4–10</strong><small>Learn proper form</small></div>'+badge('2 sets')+'</div><div class="list-row"><div><strong>Week 2 · Jan 11–17</strong><small>Improve reps and control</small></div>'+badge('2 sets')+'</div><div class="list-row"><div><strong>Week 3 · Jan 18–24</strong><small>Increase volume if recovered</small></div>'+badge('2–3 sets','lime')+'</div><div class="list-row"><div><strong>Week 4 · Jan 25–31</strong><small>Progress resistance gradually</small></div>'+badge('2–3 sets','lime')+'</div><div class="info space-top">Complete 12 planned workouts if you can do so comfortably. Missing a session is not failure; continue at a sustainable pace.</div>')+'</div>'+
      section('Annual phases',panel(C.PHASES.map(p=>'<div class="phase-row"><span class="period">'+E(p.period)+'</span><div><h3>'+E(p.name)+'</h3><p>'+E(p.desc)+'</p><p class="space-top">'+E(p.focus)+'</p></div>'+badge(C.monthOf(selected)>=p.start&&C.monthOf(selected)<=p.end?'Current':C.monthOf(selected)>p.end?'Past':'Upcoming',C.monthOf(selected)>=p.start&&C.monthOf(selected)<=p.end?'green':'')+'</div>').join('')+'<div class="info space-top">January is the prescribed foundation. Later months are flexible milestones rather than fixed advanced routines; adjust your A/B sessions based on ability and recovery.</div>'))+
      section('At-home preparation',panel(['Secure backpack and books or water bottles','Two water bottles for shoulder exercises','Exercise mat or towel','Stable chair, counter or bench','Optional weighing scale and measuring tape','Private place to store any progress photos'].map(s=>'<div class="list-row"><span>'+E(s)+'</span></div>').join('')));
  }
  function settings(){
    const p=data.profile;
    return title('Settings & backup','Your personal details are saved only in this browser.')+
      '<div class="grid-main">'+panel('<h2>Private profile</h2><p class="small-text space-top">Enter your actual starting information. It is not part of the public source code.</p><form id="profile-form" class="space-top"><div class="fields">'+input('name','Display name',p.name,'text','maxlength="160" placeholder="Your name"')+input('age','Age (years)',p.age,'number','min="18" max="120" step="1"')+input('height','Height (cm)',p.height,'number','min="80" max="250" step="0.1"')+input('startWeight','Starting weight (kg)',p.startWeight,'number','min="20" max="350" step="0.1"')+input('goal','Goal',p.goal,'text','maxlength="160"')+input('experience','Experience',p.experience,'text','maxlength="160"')+input('equipment','Equipment',p.equipment,'text','maxlength="160"')+'</div><hr class="divider"><h2>Optional nutrition targets</h2><p class="small-text space-top">These are personal reference values, not a rigid prescription. Leave blank to simply journal your meals.</p><div class="fields space-top">'+input('calories','Calories (kcal)',p.calories,'number','min="0" max="12000" step="1"')+input('protein','Protein (g)',p.protein,'number','min="0" max="500" step="1"')+input('carbs','Carbs (g)',p.carbs,'number','min="0" max="1500" step="1"')+input('fat','Fat (g)',p.fat,'number','min="0" max="500" step="1"')+'</div>'+actions('Save profile')+'</form>')+
      '<div class="stack">'+panel('<h2>Data backup</h2><p class="space-top">Export all your journal data as a JSON file. Import it into another browser or device to restore your records.</p><div class="btn-row space-top">'+btn('Export backup','export')+'<label class="btn secondary" for="import-file">Import backup</label><input class="sr-only" type="file" accept=".json,application/json" id="import-file"></div><hr class="divider"><p class="small-text">Import replaces the current journal after confirmation. Export a fresh copy before importing. Keep backup files private and never upload them to a public GitHub repo.</p>')+
      panel('<h2>Privacy & storage</h2><p class="space-top">There is no backend, sign-in, analytics or cloud sync. This site stores records in localStorage on the current browser and origin. Anyone with access to this browser profile can access them.</p><p class="small-text space-top">Private browsing, clearing website data or switching domains can remove or hide your logs. Back up regularly.</p><hr class="divider">'+btn('Reset all local data','reset','danger'))+'</div></div>'+
      section('Training notes',panel('<p>Start conservatively, use securely closed bags with evenly distributed weights, warm up and rest between training days. No injuries or limitations were specified in the original plan; adjust exercise choices for your own ability.</p><p class="space-top">Stop movements that cause sharp pain, dizziness or unusual discomfort. If a health condition or previous injury may affect training, consult a qualified clinician before beginning.</p>'));
  }
  function drawCharts(){
    main.querySelectorAll('canvas[data-chart]').forEach(canvas=>{
      const points=C.metricSeries(data,canvas.dataset.chart);if(!points.length)return;
      const rect=canvas.getBoundingClientRect(),w=Math.max(280,rect.width),h=Math.max(170,rect.height),dpr=Math.min(window.devicePixelRatio||1,2);
      canvas.width=w*dpr;canvas.height=h*dpr;
      const ctx=canvas.getContext('2d');if(!ctx)return;ctx.scale(dpr,dpr);
      const left=48,right=w-16,top=16,bottom=h-31;
      const minVal=Math.min(...points.map(p=>p.value)),maxVal=Math.max(...points.map(p=>p.value)),pad=Math.max((maxVal-minVal)*0.14,0.5),lo=Math.max(0,minVal-pad),hi=maxVal+pad;
      const start=C.dateUTC(points[0].date).getTime(),end=C.dateUTC(points.at(-1).date).getTime();
      const x=p=>start===end?(left+right)/2:left+(C.dateUTC(p.date).getTime()-start)/(end-start)*(right-left);
      const y=p=>bottom-(p.value-lo)/(hi-lo)*(bottom-top);
      ctx.font='12px system-ui';ctx.textAlign='right';ctx.fillStyle='#65746c';ctx.strokeStyle='#e1e8df';ctx.lineWidth=1;
      for(let i=0;i<=4;i++){const v=lo+(hi-lo)*i/4,yy=bottom-(bottom-top)*i/4;ctx.beginPath();ctx.moveTo(left,yy);ctx.lineTo(right,yy);ctx.stroke();ctx.fillText(v.toFixed(1),left-7,yy+4);}
      ctx.strokeStyle='#21784e';ctx.lineWidth=3;ctx.lineJoin='round';ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(x(p),y(p)):ctx.moveTo(x(p),y(p)));ctx.stroke();
      ctx.fillStyle='#21784e';points.forEach(p=>{ctx.beginPath();ctx.arc(x(p),y(p),4.3,0,2*Math.PI);ctx.fill();});
      ctx.fillStyle='#65746c';ctx.textAlign='left';ctx.fillText(C.dateLabel(points[0].date,{month:'short',day:'numeric'}),left,h-8);if(points.length>1){ctx.textAlign='right';ctx.fillText(C.dateLabel(points.at(-1).date,{month:'short',day:'numeric'}),right,h-8);}
    });
  }
  function render(){
    const r=route();dateInput.value=selected;$('#prev-date').disabled=selected===C.MIN;$('#next-date').disabled=selected===C.END;
    document.querySelectorAll('[data-route]').forEach(a=>{const active=a.dataset.route===r;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
    const views={dashboard,workouts,nutrition,progress,habits,roadmap,settings};
    main.innerHTML=(storageError?'<div class="caution" role="alert">'+E(storageError)+'</div>':'')+views[r]();
    requestAnimationFrame(drawCharts);
  }
  function readWorkoutForm(){
    const form=$('#workout-form');if(!form)return null;
    const draft=workoutDraft(),f=new FormData(form),exercises={};
    for(const e of C.WORKOUTS[draft.type])exercises[e.id]=Array.from({length:draft.count},(_,i)=>({reps:C.number(f.get(e.id+'-'+i+'-reps'),0,300),load:C.number(f.get(e.id+'-'+i+'-load'),0,200),rir:C.number(f.get(e.id+'-'+i+'-rir'),0,10)}));
    return {type:draft.type,setCount:draft.count,completed:f.has('completed'),notes:C.str(f.get('notes'),2000),exercises};
  }
  function saveWorkoutDraft(){const w=readWorkoutForm();if(w){data.workouts[selected]=w;persist();}}
  function setHabit(key,checked){const h=habitsFor();h.checked=checked?[...new Set([...h.checked,key])]:h.checked.filter(k=>k!==key);data.habits[selected]=h;persist('Habit updated.');render();}
  function addMeal(m){if(!data.nutrition[selected])data.nutrition[selected]=[];if(data.nutrition[selected].length>=200){toast('Daily log limit reached.',true);return;}data.nutrition[selected].push(m);persist('Meal added.');render();}
  function exportBackup(){const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='form-2027-backup-'+C.localToday()+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Backup downloaded. Keep it private.');}
  function openLog(d,r){setDate(d);navigate(r);}
  function confirmDelete(key,msg){if(!confirm(msg))return;delete data[key][selected];persist('Entry removed.');workoutType=null;setCount=null;render();}
  main.addEventListener('click',e=>{
    const b=e.target.closest('[data-action]');if(!b)return;
    const a=b.dataset.action,i=Number(b.dataset.index),d=b.dataset.date;
    if(a==='day'){if(C.validDate(d))setDate(d);}
    else if(a==='open-workout')openLog(d,'workouts');
    else if(a==='open-measurement')openLog(d,'progress');
    else if(a==='open-review')openLog(d,'habits');
    else if(a==='delete-workout')confirmDelete('workouts','Delete this workout log?');
    else if(a==='delete-measurement')confirmDelete('measurements','Delete this measurement entry?');
    else if(a==='example-meal'){mealEdit=-1;const m=C.MEALS[i];if(m)addMeal({name:m.food,meal:m.name,kcal:m.kcal,protein:m.protein,carbs:'',fat:''});}
    else if(a==='edit-meal'){mealEdit=i;render();$('#meal-form')?.scrollIntoView({block:'nearest'});}
    else if(a==='cancel-meal'){mealEdit=-1;render();}
    else if(a==='delete-meal'){if(confirm('Remove this meal?')){data.nutrition[selected]?.splice(i,1);mealEdit=-1;persist('Meal removed.');render();}}
    else if(a==='clear-habits'){if(confirm('Clear the selected day’s habit checks?')){data.habits[selected]={...habitsFor(),checked:[]};persist('Checks cleared.');render();}}
    else if(a==='export')exportBackup();
    else if(a==='reset'){if(confirm('Clear ALL local journal records? Export a backup first. This cannot be undone.')){if(confirm('Confirm permanent reset of your local data.')){data=C.defaultData();workoutType=null;setCount=null;mealEdit=-1;persist('Journal reset.');render();}}}
  });
  main.addEventListener('change',async e=>{
    const el=e.target;
    if(el.dataset.habit){setHabit(el.dataset.habit,el.checked);return;}
    if(el.id==='routine'){const prior=readWorkoutForm();if(prior&&(prior.completed||prior.notes||Object.values(prior.exercises).flat().some(s=>s.reps!==''||s.load!==''||s.rir!==''))&&!confirm('Switching routines replaces this day’s exercise entries when saved. Continue?')){el.value=prior.type;return;}workoutType=el.value;setCount=prior?.setCount||null;render();}
    if(el.id==='set-count'){const prior=readWorkoutForm();const count=Number(el.value);if(prior&&count<prior.setCount&&Object.values(prior.exercises).some(arr=>arr.slice(count).some(s=>s.reps!==''||s.load!==''||s.rir!==''))&&!confirm('Reducing the set count will discard later set entries. Continue?')){el.value=prior.setCount;return;}saveWorkoutDraft();setCount=count;render();}
    if(el.closest('#workout-form')&&el.checkValidity()){saveWorkoutDraft();}
    if(el.id==='strength-metric'){strengthMetric=el.value;render();}
    if(el.id==='chart-metric'){chartMetric=el.value;render();}
    if(el.id==='calendar-month'){calendarMonth=Number(el.value);render();}
    if(el.id==='import-file'&&el.files[0]){
      try{const file=el.files[0];if(file.size>5*1024*1024)throw new Error('Backup file is too large (5 MB maximum).');const restored=C.clean(JSON.parse(await file.text()));if(confirm('Import this backup and replace ALL current journal data?')){data=restored;workoutType=null;setCount=null;mealEdit=-1;persist('Backup restored.');render();}}catch(err){toast('Import failed: '+err.message,true);}finally{el.value='';}
    }
  });
  main.addEventListener('submit',e=>{
    e.preventDefault();const f=new FormData(e.target),id=e.target.id,val=(k)=>f.get(k)||'';
    if(id==='workout-form'){data.workouts[selected]=readWorkoutForm();persist(data.workouts[selected].completed?'Workout completed and saved.':'Workout draft saved.');render();}
    else if(id==='meal-form'){const m={name:C.str(val('name').trim(),160),meal:C.str(val('meal'),60),kcal:C.number(val('kcal'),0,12000),protein:C.number(val('protein'),0,500),carbs:C.number(val('carbs'),0,1500),fat:C.number(val('fat'),0,500)};if(!m.name){toast('Enter a food or serving.',true);return;}if(mealEdit>=0){data.nutrition[selected][mealEdit]=m;mealEdit=-1;persist('Meal updated.');render();}else addMeal(m);}
    else if(id==='measurement-form'){const m={notes:C.str(val('notes'),2000)};for(const [key,,, ,min,max] of C.METRICS)m[key]=C.number(val(key),min,max);if(!C.METRICS.some(([k])=>m[k]!=='')&&!m.notes){toast('Enter at least one measurement or note.',true);return;}data.measurements[selected]=m;persist('Measurements saved.');render();}
    else if(id==='recovery-form'){data.habits[selected]={...habitsFor(),sleep:C.number(val('sleep'),0,24),walk:C.number(val('walk'),0,1440),notes:C.str(val('notes'),2000)};persist('Recovery log saved.');render();}
    else if(id==='review-form'){data.reviews[selected]=Object.fromEntries(['strength','recovery','nutrition','next'].map(k=>[k,C.str(val(k),2000)]));persist('Check-in saved.');render();}
    else if(id==='profile-form'){const p={...data.profile};for(const k of Object.keys(p))p[k]=val(k);data=C.clean({...data,profile:p});persist('Private profile saved.');render();}
  });
  $('#menu-toggle').addEventListener('click',()=>{const s=$('.sidebar'),open=s.classList.toggle('open');$('#menu-toggle').setAttribute('aria-expanded',String(open));});
  $('#nav').addEventListener('click',()=>{$('.sidebar').classList.remove('open');$('#menu-toggle').setAttribute('aria-expanded','false');});
  $('#prev-date').addEventListener('click',()=>setDate(C.shift(selected,-1)));
  $('#next-date').addEventListener('click',()=>setDate(C.shift(selected,1)));
  dateInput.addEventListener('change',()=>{if(C.validDate(dateInput.value))setDate(dateInput.value);else dateInput.value=selected;});
  window.addEventListener('hashchange',()=>{mealEdit=-1;render();window.scrollTo(0,0);});
  window.addEventListener('resize',drawCharts);
  render();
})();
