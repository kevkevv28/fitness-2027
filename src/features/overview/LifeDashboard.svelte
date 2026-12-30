<script>
  import { onMount } from 'svelte';
  import {
    Activity, ArrowRight, CalendarDays, CheckCircle2, ChevronRight, Dumbbell,
    HeartPulse, ListChecks, Scale, Target, Utensils, Wallet, TrendingUp,
    TrendingDown, ArrowLeftRight
  } from 'lucide-svelte';
  import * as C from '../../lib/core.js';
  import { journal, journalStatus, go, fmt } from '../../lib/store.js';
  import StatusBadge from '../../shared/ui/StatusBadge.svelte';
  import SectionHeader from '../../shared/ui/SectionHeader.svelte';
  import UiButton from '../../shared/ui/UiButton.svelte';
  import { overviewToday, buildOverview } from './overview-model.js';

  let today = $state(overviewToday());
  let model = $derived(buildOverview($journal, today));
  let dateLabel = $derived(C.dateLabel(today, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }));
  let monthLabel = $derived(C.dateLabel(today, { month: 'long', year: 'numeric' }));
  let workoutTitle = $derived(
    model.todayLog?.completed ? 'Workout complete' :
    model.todayPlan ? 'Workout ' + model.todayPlan.type :
    model.next ? 'Workout ' + model.next.type + ' is next' :
    model.afterEnd ? '2027 plan ended' : 'No remaining scheduled session'
  );
  let workoutText = $derived(
    model.todayLog?.completed ? 'Your workout has been logged. Review your session or check your recovery.' :
    model.todayPlan ? 'Scheduled for today. Open your workout to record your sets.' :
    model.next ? 'Next scheduled session: ' + C.dateLabel(model.next.date, { weekday: 'long', month: 'long', day: 'numeric' }) + '.' :
    model.afterEnd ? 'Review your 2027 training history and personal progress.' :
    'Your remaining scheduled workouts have already been logged.'
  );
  let workoutAction = $derived(
    model.todayPlan || model.todayLog ? 'Open today’s workout' :
    model.next ? 'Open next workout' : 'Review fitness journal'
  );
  let yearPercent = $derived(model.year.total ? Math.round(model.year.completed / model.year.total * 100) : 0);

  function openWorkout() {
    if (model.todayPlan || model.todayLog) go('workouts', today);
    else if (model.next) go('workouts', model.next.date);
    else go('dashboard');
  }

  function openDaily(route) {
    if (model.inYear) go(route, today);
    else go(route);
  }

  onMount(() => {
    const update = () => today = overviewToday();
    const interval = setInterval(update, 30000);
    window.addEventListener('focus', update);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', update);
    };
  });
</script>

<div class="life-dashboard">
  <div class="page-head dashboard-head">
    <div>
      <div class="date-line"><CalendarDays size={16}/>{dateLabel}</div>
      <h1>Overview</h1>
    </div>
    <StatusBadge status={$journalStatus}/>
  </div>

  <div class="top-grid">
    <section class="focus-card">
      <div class="focus-main">
        <div class="focus-label"><Dumbbell size={18}/> {model.todayPlan ? 'TODAY’S TRAINING' : 'YOUR TRAINING PLAN'}</div>
        <h2>{workoutTitle}</h2>
        <p>{workoutText}</p>
        <UiButton variant="lime" onclick={openWorkout}>{workoutAction}<ArrowRight size={18}/></UiButton>
      </div>
      <div class="focus-graphic" aria-hidden="true">
        <div class="focus-ring outer"></div><div class="focus-ring inner"></div>
        <div class="focus-center"><Dumbbell size={50} strokeWidth={1.4}/></div>
      </div>
    </section>

    <section class="card year-card">
      <div class="card-title"><div class="symbol fitness"><Activity size={20}/></div><div><h2>2027 training</h2><p class="muted small">Scheduled sessions logged</p></div></div>
      <div class="year-number"><strong>{model.year.completed}</strong><span> / {model.year.total}</span></div>
      <div class="progress-track" role="progressbar" aria-label="2027 scheduled sessions logged" aria-valuenow={model.year.completed} aria-valuemin={0} aria-valuemax={model.year.total}>
        <span style:width={yearPercent + '%'}></span>
      </div>
      <div class="year-bottom"><span>{yearPercent}% of annual plan</span><a href="#roadmap">Annual roadmap <ChevronRight size={15}/></a></div>
      <p class="timeline-note">{model.beforeStart ? 'Training begins January 4, 2027.' : model.afterEnd ? '2027 plan has ended.' : model.year.completed + ' of ' + model.year.elapsed + ' scheduled sessions through today logged.'}</p>
    </section>
  </div>

  <section class="fitness-section">
    <SectionHeader title="Fitness" description={model.inYear ? 'Your current journal' : 'Your 2027 journal'} href="#dashboard" linkLabel="Fitness overview"/>
    <div class="fitness-grid">
      <button class="card metric-card" onclick={() => openDaily('workouts')}>
        <div class="metric-top"><span class="symbol fitness"><CalendarDays size={19}/></span><ChevronRight size={18} class="chevron"/></div>
        <span class="metric-label">Training this month</span>
        <strong class="metric-value">{model.month ? model.month.completed + ' / ' + model.month.total : '—'}</strong>
        <span class="metric-note">{model.month ? 'Scheduled sessions logged' : '2027 plan not active this month'}</span>
      </button>
      <button class="card metric-card" onclick={() => openDaily('habits')}>
        <div class="metric-top"><span class="symbol fitness"><ListChecks size={19}/></span><ChevronRight size={18} class="chevron"/></div>
        <span class="metric-label">Daily habits</span>
        <strong class="metric-value">{model.habit.checked === null ? '—' : model.habit.checked + ' / ' + model.habit.total}</strong>
        <span class="metric-note">{model.inYear ? model.habit.checked === null ? 'No record today' : 'Habits checked today' : '2027 journal'}</span>
      </button>
      <button class="card metric-card" onclick={() => openDaily('nutrition')}>
        <div class="metric-top"><span class="symbol fitness"><Utensils size={19}/></span><ChevronRight size={18} class="chevron"/></div>
        <span class="metric-label">Nutrition diary</span>
        <strong class="metric-value">{model.nutrition.hasEntries ? model.nutrition.count : '—'}</strong>
        <span class="metric-note">{model.inYear ? model.nutrition.hasEntries ? 'Meal entries today' : 'No meals logged today' : '2027 journal'}</span>
      </button>
      <button class="card metric-card" onclick={() => openDaily('progress')}>
        <div class="metric-top"><span class="symbol fitness"><Scale size={19}/></span><ChevronRight size={18} class="chevron"/></div>
        <span class="metric-label">Latest weight</span>
        <strong class="metric-value">{model.latestWeight ? fmt(model.latestWeight.value) : '—'}{#if model.latestWeight}<small> kg</small>{/if}</strong>
        <span class="metric-note">{model.latestWeight ? 'Logged ' + C.dateLabel(model.latestWeight.date) : 'No measurement recorded'}</span>
      </button>
    </div>

    {#if model.inYear}
      <div class="card training-week">
        <div class="week-top">
          <div><h3>Training week</h3><p class="muted small">{C.dateLabel(model.week.days[0].date, {month:'short',day:'numeric'})} – {C.dateLabel(model.week.days[6].date, {month:'short',day:'numeric'})} · {model.week.completed}/{model.week.total} planned sessions logged</p></div>
          <a href="#roadmap" class="section-link">Calendar <ChevronRight size={16}/></a>
        </div>
        <div class="week-days">
          {#each model.week.days as day (day.date)}
            <div class={['week-day', { today: day.isToday, done: day.completed, planned: day.planned }]}>
              <span>{C.dateLabel(day.date, {weekday:'short'})}</span>
              <strong>{C.dateLabel(day.date, {day:'numeric'})}</strong>
              {#if day.completed}<CheckCircle2 size={17}/><small>Logged</small>
              {:else if day.planned}<Dumbbell size={17}/><small>Planned</small>
              {:else}<HeartPulse size={17}/><small>Rest</small>{/if}
            </div>
          {/each}
        </div>
      </div>
    {/if}
  </section>

  <section class="finance-section">
    <SectionHeader title="Finance" description={monthLabel} href="#finance" linkLabel="Finance module"/>
    <div class="card money-panel">
      <div class="money-grid">
        <div class="money-metric"><span class="symbol finance"><TrendingUp size={20}/></span><div><span class="metric-label">Income</span><strong>—</strong></div></div>
        <div class="money-metric"><span class="symbol finance"><TrendingDown size={20}/></span><div><span class="metric-label">Expenses</span><strong>—</strong></div></div>
        <div class="money-metric"><span class="symbol finance"><ArrowLeftRight size={20}/></span><div><span class="metric-label">Net cash flow</span><strong>—</strong></div></div>
      </div>
      <div class="not-configured"><Wallet size={17}/><span>Finance tracking is not connected yet. No financial figures have been recorded.</span></div>
    </div>
  </section>

  <section class="goals-section">
    <SectionHeader title="Goals & Review" description="Personal milestones" href="#goals" linkLabel="Goals module"/>
    <div class="card review-card">
      <span class="symbol goals"><Target size={24}/></span>
      <div><h3>Weekly fitness check-in</h3><p class="muted small">Review your strength, recovery and nutrition in your existing journal. Combined life goals will be added later.</p></div>
      <UiButton onclick={() => openDaily('habits')}>Open check-in <ArrowRight size={16}/></UiButton>
    </div>
  </section>
</div>

<style>
  .life-dashboard{display:grid;gap:27px}
  .dashboard-head{margin-bottom:0}
  .date-line{display:flex;align-items:center;gap:7px;font-size:13px;color:var(--muted)}
  .date-line{margin-bottom:9px}
  .top-grid{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(0,1fr);gap:16px}
  .focus-card{min-width:0;position:relative;isolation:isolate;overflow:hidden;background:linear-gradient(120deg,#213a28,#182d21 58%,#263e26);border:1px solid #3d5835;border-radius:var(--radius);padding:26px;min-height:248px;display:flex;align-items:center;color:#f4fce8}
  .focus-main{max-width:76%;position:relative;z-index:1;display:grid;gap:13px;justify-items:start}
  .focus-label{display:flex;align-items:center;gap:8px;font-size:11px;letter-spacing:.105em;color:#c8f77d;font-weight:700}
  .focus-card h2{font-size:clamp(1.8rem,3vw,2.6rem);line-height:1.08;letter-spacing:-.05em;font-weight:740}
  .focus-card p{color:#c0d7b8;font-size:14px;max-width:360px}
  .focus-card :global(.button){margin-top:4px}
  .focus-graphic{position:absolute;right:-21px;top:50%;width:210px;height:210px;transform:translateY(-50%);opacity:.67;display:grid;place-items:center;pointer-events:none}
  .focus-ring{position:absolute;border-radius:50%;border:1px solid #c8f77538}
  .outer{inset:0}.inner{inset:23px}
  .focus-center{position:absolute;inset:47px;border:1px solid #c8f77547;border-radius:50%;color:#c8f77d;display:grid;place-items:center;transform:rotate(-20deg)}
  .year-card{display:flex;flex-direction:column;justify-content:center;gap:13px}
  .card-title{display:flex;align-items:center;gap:12px}
  .symbol{display:grid;place-items:center;width:38px;height:38px;flex-shrink:0;border-radius:10px;background:var(--panel-2)}
  .symbol.fitness{color:var(--fitness);background:var(--accent-wash)}
  .symbol.finance{color:var(--finance)}
  .symbol.goals{color:var(--goals)}
  .year-number{display:flex;align-items:baseline;gap:5px;font-variant-numeric:tabular-nums;line-height:1.1}
  .year-number strong{font-size:2.65rem;letter-spacing:-.06em}.year-number span{font-size:1.3rem;color:var(--muted);font-weight:600}
  .progress-track{height:8px;border-radius:999px;background:var(--panel-2);overflow:hidden;border:1px solid var(--line)}
  .progress-track span{height:100%;display:block;background:var(--fitness);border-radius:inherit}
  .year-bottom{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:12px;color:var(--muted)}
  .year-bottom a,.section-link{display:inline-flex;align-items:center;gap:3px;color:var(--accent-strong);font-weight:650;font-size:13px;white-space:nowrap}
  .year-bottom a:hover,.section-link:hover{text-decoration:underline}
  .timeline-note{border-top:1px solid var(--line);padding-top:10px;font-size:12px;color:var(--muted)}
  .fitness-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:13px}
  .metric-card{display:flex;flex-direction:column;gap:8px;align-items:flex-start;text-align:left;color:var(--ink);font-size:inherit;transition:border-color 180ms ease}
  .metric-card:hover{border-color:var(--fitness)}
  .metric-top{width:100%;display:flex;align-items:center;justify-content:space-between}
  .metric-top :global(.chevron){color:var(--muted)}
  .metric-label{font-size:13px;font-weight:600;color:var(--muted)}
  .metric-value{font-size:1.85rem;line-height:1.1;letter-spacing:-.045em;font-variant-numeric:tabular-nums}
  .metric-value small{font-size:13px;font-weight:600;color:var(--muted);letter-spacing:0}
  .metric-note{font-size:12px;color:var(--muted);margin-top:auto}
  .training-week{margin-top:13px;display:grid;gap:13px}
  .week-top{display:flex;justify-content:space-between;gap:8px;align-items:center}
  .week-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px}
  .week-day{display:grid;justify-items:center;gap:4px;background:var(--panel-2);border:1px solid var(--line);border-radius:10px;padding:10px 3px;color:var(--muted)}
  .week-day>span,.week-day>small{font-size:11px}
  .week-day strong{font-size:18px;color:var(--ink)}
  .week-day.planned{color:var(--fitness)}
  .week-day.today{border-color:var(--fitness)}
  .week-day.done{background:var(--accent-wash);color:var(--accent-strong)}
  .money-panel{padding-bottom:15px}
  .money-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
  .money-metric{display:flex;gap:12px;align-items:center;min-width:0}
  .money-metric + .money-metric{border-left:1px solid var(--line);padding-left:20px}
  .money-metric>div{display:grid;gap:4px}
  .money-metric strong{font-size:1.65rem;font-weight:650;line-height:1}
  .not-configured{display:flex;align-items:center;gap:8px;border-top:1px solid var(--line);margin-top:20px;padding-top:13px;font-size:12px;color:var(--muted)}
  .not-configured :global(svg){flex-shrink:0}
  .review-card{display:flex;align-items:center;gap:15px}
  .review-card>div{flex:1;min-width:0}
  .review-card :global(.button){white-space:nowrap;flex-shrink:0}
  @media(max-width:1100px){
    .top-grid{grid-template-columns:minmax(0,1.2fr) minmax(0,1fr)}
    .fitness-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
    .focus-graphic{opacity:.35;right:-58px}
    .focus-main{max-width:90%}
    .money-metric{gap:8px}
    .money-metric + .money-metric{padding-left:12px}
  }
  @media(max-width:760px){
    .life-dashboard{gap:22px}
    .dashboard-head{gap:9px}
    .top-grid{grid-template-columns:1fr;gap:12px}
    .focus-card{padding:21px;min-height:220px}
    .focus-main{max-width:88%}
    .focus-graphic{right:-60px}
    .fitness-grid{gap:10px}
    .metric-card{padding:15px}
    .metric-value{font-size:1.65rem}
    .section-link{font-size:12px}
    .week-days{gap:4px}
    .week-day{padding:7px 2px;gap:3px}
    .week-day>small,.week-day>span{font-size:9px}
    .week-day strong{font-size:16px}
    .money-grid{grid-template-columns:1fr;gap:12px}
    .money-metric + .money-metric{padding-left:0;border-left:0;border-top:1px solid var(--line);padding-top:12px}
    .money-metric>div{display:flex;align-items:center;justify-content:space-between;flex:1;gap:8px}
    .money-metric strong{font-size:1.5rem}
    .review-card{flex-wrap:wrap}
    .review-card>div{flex-basis:calc(100% - 58px)}
    .review-card :global(.button){width:100%;justify-content:center}
  }
  @media(max-width:370px){
    .metric-card{padding:12px}
    .metric-label{font-size:12px}
    .metric-note{font-size:11px}
  }
</style>
