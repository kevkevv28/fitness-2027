<script>
  import {get} from 'svelte/store';
  import {Dumbbell,Save,Trash2,Clock,CheckCircle2,Info} from 'lucide-svelte';
  import * as C from '../lib/core.js';
  import {journal,date,change,go,fmt,notify} from '../lib/store.js';
  const day=get(date),existing=get(journal).workouts[day],planned=C.scheduled(day);
  const startingType=existing?.type||planned?.type||'A',startingCount=existing?.setCount||C.plannedSets(day);
  let type=$state(startingType),count=$state(startingCount),completed=$state(existing?.completed||false),notes=$state(existing?.notes||'');
  function make(t,n,old={}) {return Object.fromEntries(C.WORKOUTS[t].map(e=>[e.id,Array.from({length:n},(_,i)=>({...{reps:'',load:'',rir:''},...old[e.id]?.[i]}))]));}
  let sets=$state(make(startingType,startingCount,existing?.exercises));
  let previousRecords=$derived(Object.fromEntries(C.WORKOUTS[type].map(ex=>[ex.id,C.latestExercise($journal,ex.id,day)])));
  function save(announce=false){const copy=JSON.parse(JSON.stringify(sets));change(j=>{j.workouts[day]={type,setCount:count,completed,notes,exercises:copy};},announce?(completed?'Workout completed and saved':'Workout draft saved'):'');}
  function changeType(e){const next=e.currentTarget.value;if(next===type)return;if((completed||notes||Object.values(sets).flat().some(x=>x.reps!==''||x.load!==''||x.rir!==''))&&!confirm('Change workout routine? Exercise entries for this date will be replaced.')){e.currentTarget.value=type;return;}type=next;sets=make(type,count);notes='';completed=false;save();}
  function changeCount(e){let n=Number(e.currentTarget.value);if(n<count&&Object.values(sets).some(arr=>arr.slice(n).some(s=>s.reps!==''||s.load!==''||s.rir!==''))&&!confirm('Reducing set count discards later sets. Continue?')){e.currentTarget.value=String(count);return;}sets=make(type,n,sets);count=n;save();}
  function remove(){if(confirm('Delete this workout log?')){change(j=>delete j.workouts[day],'Workout removed');type=planned?.type||'A';count=C.plannedSets(day);completed=false;notes='';sets=make(type,count);}}
  function capture(e,id,i,k){sets[id][i][k]=e.currentTarget.value;save();}
</script>
<div class="page-head"><div><div class="overline">STRENGTH TRAINING</div><h1>Full-body workouts</h1><p>{C.dateLabel(day,{weekday:'long',month:'long',day:'numeric'})} · {planned?'Planned workout '+planned.type:'Recovery / optional session'}</p></div><a class="button secondary" href="#roadmap">Training calendar</a></div>
<div class="split-grid"><article class="card"><div class="section-head"><div><h2>Session setup</h2><p>Alternate A and B on Mon, Wed and Fri.</p></div><span class={["pill",{accent:completed}]}>{completed?'Complete':'Not completed'}</span></div><div class="form-grid"><label>Routine<select value={type} onchange={changeType}><option value="A">Workout A</option><option value="B">Workout B</option></select></label><label>Sets per exercise<select value={count} onchange={changeCount}>{#each [1,2,3,4,5] as n}<option value={n}>{n}</option>{/each}</select></label></div>
<div class="notice"><Info size={18}/><span>{C.monthOf(day)===1?'Weeks 1–2: start with 2 sets. Weeks 3–4: progress to 3 only if well recovered.':'Use your logs to guide gradual progression. Increase reps or resistance only when form and recovery are good.'}</span></div>
{#if !planned}<div class="notice warning">This is a recovery day. If rescheduling, leave adequate time between full-body workouts.</div>{/if}</article>
<article class="card"><div class="section-head"><h2>Session structure</h2><Clock size={21}/></div><div class="session-flow"><div><strong>5 min</strong><span>Warm-up</span></div><div><strong>30–50 min</strong><span>Strength</span></div><div><strong>5 min</strong><span>Cooldown</span></div></div><div class="notice">Rest 60–120 seconds or longer between sets. Aim for 1–3 good reps in reserve (RIR).</div></article></div>
<form onsubmit={e=>{e.preventDefault();save(true);}} class="workout-form">
<div class="section-head"><div><h2>Workout {type} · exercise log</h2><p>Enter actual reps, optional added resistance and reps in reserve. Changes to sets are saved on blur.</p></div><span class="pill accent">{C.WORKOUTS[type].length} exercises</span></div>
<div class="exercise-grid">
{#each C.WORKOUTS[type] as ex,i (ex.id)}
  <article class="card exercise"><div class="exercise-head"><div class="exercise-icon"><Dumbbell size={22} strokeWidth={1.8}/></div><div><h3>{ex.name}</h3><p>{ex.muscles}</p></div><span class="pill accent">{ex.target}</span></div><p class="exercise-cue">{ex.cue}</p><details><summary>Alternative exercise</summary><p>{ex.alternative}</p></details><div class="set-grid set-header"><span>Set</span><span>{ex.unit==='sec'?'Seconds':ex.unit==='reps/side'?'Reps/side':'Reps'}</span><span>Load (kg)</span><span>RIR</span></div>
  {#each sets[ex.id] as entry,idx}
  <div class="set-grid"><span class="set-number">{idx+1}</span><input aria-label={ex.name+' set '+(idx+1)+' '+ex.unit} type="number" min="0" max="300" step="1" placeholder={String(ex.low)} value={entry.reps} onchange={e=>capture(e,ex.id,idx,'reps')}/><input aria-label={ex.name+' set '+(idx+1)+' load'} type="number" min="0" max="200" step=".1" placeholder="0" value={entry.load} onchange={e=>capture(e,ex.id,idx,'load')}/><input aria-label={ex.name+' set '+(idx+1)+' RIR'} type="number" min="0" max="10" step="1" placeholder="2" value={entry.rir} onchange={e=>capture(e,ex.id,idx,'rir')}/></div>
  {/each}
  {#if previousRecords[ex.id]}<div class="previous">Last: {C.dateLabel(previousRecords[ex.id].date)} · {previousRecords[ex.id].sets.filter(s=>s.reps!=='').map(s=>fmt(s.reps)+(s.load!==''?' @ '+fmt(s.load)+' kg':'')).join(' / ')}</div>{/if}
  </article>
{/each}
</div>
<article class="card"><label>Session notes<textarea rows="3" maxlength="2000" bind:value={notes} onchange={()=>save()} placeholder="Energy, exercise form, soreness or changes…"></textarea></label><div class="save-row"><label class="plain-check"><input type="checkbox" bind:checked={completed} onchange={()=>save()}/> Mark this session complete</label><div class="button-row">{#if $journal.workouts[day]}<button type="button" class="button danger" onclick={remove}><Trash2 size={16}/> Delete</button>{/if}<button class="button primary" type="submit"><Save size={17}/> Save workout</button></div></div></article>
</form>
<article class="card section"><div class="section-head"><div><h2>Workout history</h2><p>Completed sessions and drafts.</p></div></div>{#if Object.keys($journal.workouts).length}<div class="table-scroll"><table><thead><tr><th>Date</th><th>Routine</th><th>Sets</th><th>Status</th><th></th></tr></thead><tbody>{#each Object.entries($journal.workouts).sort(([a],[b])=>b.localeCompare(a)) as [d,w]}<tr><td>{C.dateLabel(d,{month:'short',day:'numeric',year:'numeric'})}</td><td>Full {w.type}</td><td>{w.setCount}</td><td><span class={["pill",{accent:w.completed}]}>{w.completed?'Complete':'Draft'}</span></td><td><button class="button secondary compact" onclick={()=>go('workouts',d)}>Open</button></td></tr>{/each}</tbody></table></div>{:else}<div class="empty"><Dumbbell size={25}/>No saved workouts yet.</div>{/if}</article>
