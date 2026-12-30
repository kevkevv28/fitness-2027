<script>
  import {Dumbbell,CalendarCheck,CalendarDays,Scale,Flame,Clock,CheckCircle2,Activity,Target} from 'lucide-svelte';
  import * as C from '../lib/core.js';
  import {journal,date,fmt,percent,months,go} from '../lib/store.js';
  import Stat from './Stat.svelte';import Day from './Day.svelte';import HabitList from './HabitList.svelte';import Chart from './Chart.svelte';
  let p=$derived(C.scheduled($date)),w=$derived($journal.workouts[$date]),month=$derived(C.monthSessions(C.monthOf($date))),md=$derived(C.completion($journal,month)),yd=$derived(C.completion($journal)),phase=$derived(C.phase($date)),t=$derived(C.totals($journal.nutrition[$date])),last=$derived(C.metricSeries($journal,'weight').filter(x=>x.date<=$date).at(-1)),profile=$derived($journal.profile),next=$derived(C.PLAN.find(x=>x.date>=$date&&!$journal.workouts[x.date]?.completed)),week=$derived(C.weekDates($date));
</script>
<div class="page-head"><div><div class="overline"><span class="tiny-dot"></span> {C.dateLabel($date,{weekday:'long',month:'long',day:'numeric',year:'numeric'})}</div><h1>{profile.name?'Welcome, '+profile.name+'.':'Make today count.'}</h1><p>Your path to a stronger, balanced body.</p></div><a class="button secondary" href="#roadmap"><CalendarDays size={17}/> Annual plan</a></div>
<div class="hero-grid">
  <article class="hero">
    <div class="hero-inner"><div class="hero-eyebrow"><span class="live-dot"></span> {phase.name} · {phase.period}</div><h2>{w?.completed?'Session complete.':p||w?'Workout '+(w?.type||p?.type)+'.':'Rest and recharge.'}</h2>
      <p>{w?.completed?'Celebrate the work you put in. Review your log and give your body time to recover.':p||w?'Build strength from head to toe with a balanced home workout. Focus on controlled form and steady progress.':next?'Walk, rest or do light mobility. Your next planned workout is '+C.dateLabel(next.date)+' (Full '+next.type+').':'Finish the year with sustainable habits and celebrate your consistency.'}</p>
      <div class="hero-actions"><button class="button lime" onclick={()=>go(p||w?'workouts':'habits')}><Dumbbell size={19}/>{w?.completed?'Review workout':p||w?'Open workout':'Log recovery'}</button>{#if p||w}<span><Clock size={16}/> 40–60 min</span>{/if}</div>
    </div>
    <div class="hero-graphic" aria-hidden="true"><div class="ring one"></div><div class="ring two"></div><div class="ring three"></div><div class="hero-code">{w?.type||p?.type||'R'}<small>{p||w?'FULL BODY':'RECOVERY'}</small></div></div>
  </article>
  <article class="card monthly-focus"><div class="section-head"><div><span class="overline">THIS MONTH</span><h2>{months[C.monthOf($date)-1]} goal</h2></div><span class="stat-icon"><Target size={20}/></span></div>
    <div class="progress-ring" style:--percent={percent(md,month.length)+'%'}><div><strong>{md}<small>/{month.length}</small></strong><span>sessions</span></div></div>
    <p><strong>{Math.round(percent(md,month.length))}% complete</strong> · Keep showing up.</p>
  </article>
</div>
{#if !profile.name||!profile.startWeight}<div class="setup-notice"><div class="setup-icon"><Target size={22}/></div><div><strong>Personalize your journal</strong><span>Set your private profile, baseline and optional nutrition targets.</span></div><a class="button secondary compact" href="#settings">Set up profile</a></div>{/if}
<div class="stats-grid">
 <Stat label="Annual sessions" value={yd} unit={'/ '+C.PLAN.length} note="Mon · Wed · Fri" progress={yd} goal={C.PLAN.length} icon={CalendarCheck}/>
 <Stat label="Latest weight" value={last?fmt(last.value):fmt(profile.startWeight)} unit={last||profile.startWeight?'kg':''} note={last?'Logged '+C.dateLabel(last.date):'Optional baseline'} icon={Scale}/>
 <Stat label="Protein logged" value={t.count.protein?fmt(t.protein):'—'} unit={t.count.protein?'g':''} note={profile.protein>0?'Optional goal: '+profile.protein+' g':'No target set'} progress={profile.protein>0?t.protein:null} goal={profile.protein>0?profile.protein:null} icon={Activity}/>
 <Stat label="Calories logged" value={t.count.kcal?fmt(t.kcal):'—'} unit={t.count.kcal?'kcal':''} note={profile.calories>0?'Optional goal: '+profile.calories:'No target set'} icon={Flame}/>
</div>
<div class="split-grid">
 <article class="card"><div class="section-head"><div><h2>Training week</h2><p>{C.dateLabel(week[0],{month:'short',day:'numeric'})} – {C.dateLabel(week[6],{month:'short',day:'numeric'})}</p></div><a class="text-link" href="#roadmap">Calendar</a></div><div class="week-grid">{#each week as day}<Day {day}/>{/each}</div>
  <div class="training-list"><div class="training-row"><div class="training-letter">A</div><div><strong>Full-body A</strong><span>Squat · push · row · bridge · press · calves · core</span></div><span class="pill">Strength</span></div><div class="training-row"><div class="training-letter b">B</div><div><strong>Full-body B</strong><span>Lunge · push · row · hinge · shoulders · arms · core</span></div><span class="pill">Strength</span></div></div>
 </article>
 <article class="card"><HabitList/></article>
</div>
<div class="split-grid">
 <article class="card"><div class="section-head"><div><h2>Measurement trend</h2><p>Weight · optional personal metric</p></div><a href="#progress" class="text-link">Log data</a></div><Chart/></article>
 <article class="card phase-card"><div class="section-head"><div><span class="overline">CURRENT PHASE</span><h2>{phase.name}</h2><p>{phase.period}</p></div><span class="stat-icon"><Target size={20}/></span></div><p>{phase.desc}</p><div class="notice"><CheckCircle2 size={19}/><span>{phase.focus}</span></div><a href="#roadmap" class="button secondary">Review roadmap</a></article>
</div>
