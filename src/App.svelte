<script>
  import {onMount} from 'svelte';
  import {House,Dumbbell,Utensils,ChartNoAxesCombined,CheckSquare,CalendarDays,Settings,Menu,X,Sun,Moon,ChevronLeft,ChevronRight,ShieldCheck,Check,Calendar} from 'lucide-svelte';
  import {journal,date,route,setDate,storageWarning,message,syncRoute,refresh} from './lib/store.js';
  import * as C from './lib/core.js';
  import Dashboard from './components/Dashboard.svelte';
  import Workouts from './components/Workouts.svelte';
  import Nutrition from './components/Nutrition.svelte';
  import Progress from './components/Progress.svelte';
  import Habits from './components/Habits.svelte';
  import Roadmap from './components/Roadmap.svelte';
  import SettingsPage from './components/SettingsPage.svelte';
  const nav=[['dashboard','Overview',House],['workouts','Workouts',Dumbbell],['nutrition','Nutrition',Utensils],['progress','Progress',ChartNoAxesCombined],['habits','Daily habits',CheckSquare],['roadmap','2027 roadmap',CalendarDays],['settings','Settings & backup',Settings]];
  let menu=$state(false);
  let theme=$state('dark');
  onMount(()=>{syncRoute();try{theme=localStorage.getItem('form-2027-theme')||'dark';}catch{};const f=()=>{syncRoute();menu=false;window.scrollTo({top:0});};window.addEventListener('hashchange',f);return()=>window.removeEventListener('hashchange',f);});
  $effect(()=>{document.documentElement.dataset.theme=theme;try{localStorage.setItem('form-2027-theme',theme);}catch{}});
</script>
<a class="skip" href="#main">Skip to content</a>
{#if menu}<button class="scrim" aria-label="Close navigation" onclick={()=>menu=false}></button>{/if}
<aside class={["sidebar",{open:menu}]}>
  <a class="brand" href="#dashboard" onclick={()=>menu=false}><div class="brand-mark"><Dumbbell size={25} strokeWidth={2.5}/></div><div><strong>FORM<span>.</span></strong><small>2027 FITNESS JOURNAL</small></div></a>
  <div class="nav-label">WORKSPACE</div>
  <nav aria-label="Main navigation">
    {#each nav as [key,label,Icon]}
    <a href={'#'+key} class={{active:$route===key}} aria-current={$route===key?'page':undefined} onclick={()=>menu=false}><Icon size={19} strokeWidth={1.7}/><span>{label}</span>{#if $route===key}<span class="active-indicator"></span>{/if}</a>
    {/each}
  </nav>
  <div class="sidebar-bottom">
    <div class="privacy-card"><ShieldCheck size={22} strokeWidth={1.6}/><strong>Private journal</strong><span>Stored on this browser. Export regular backups.</span><a href="#settings">Manage data</a></div>
    <div class="side-foot">FORM 2027 <span>v2.0</span></div>
  </div>
</aside>
<div class="main-shell">
<header class="topbar">
  <div class="top-left"><button class="icon-button mobile-only" aria-label="Open menu" aria-expanded={menu} onclick={()=>menu=!menu}>{#if menu}<X size={20}/>{:else}<Menu size={21}/>{/if}</button><div class="breadcrumb"><span>FORM / 2027</span><span class="separator">/</span><strong>{nav.find(n=>n[0]===$route)?.[1]}</strong></div></div>
  <div class="top-controls">
    <div class="date-group"><button class="icon-button" aria-label="Previous day" disabled={$date===C.MIN} onclick={()=>setDate(C.shift($date,-1))}><ChevronLeft size={17}/></button><Calendar size={16} class="date-icon"/><label class="sr-only" for="date">Journal date</label><input type="date" id="date" min={C.MIN} max={C.END} value={$date} onchange={e=>{if(C.validDate(e.currentTarget.value))setDate(e.currentTarget.value);else e.currentTarget.value=$date;}}/><button class="icon-button" aria-label="Next day" disabled={$date===C.END} onclick={()=>setDate(C.shift($date,1))}><ChevronRight size={17}/></button></div>
    <button class="icon-button theme" aria-label={theme==='dark'?'Use light theme':'Use dark theme'} onclick={()=>theme=theme==='dark'?'light':'dark'}>{#if theme==='dark'}<Sun size={19}/>{:else}<Moon size={19}/>{/if}</button>
    <span class="avatar" title={$journal.profile.name||'Your profile'}>{($journal.profile.name||'You').trim().slice(0,1).toUpperCase()}</span>
  </div>
</header>
<main id="main">
  {#if $storageWarning}<div class="notice warning" role="alert">{$storageWarning}</div>{/if}
  {#key $date+'-'+$route+'-'+$refresh}
    {#if $route==='dashboard'}<Dashboard/>
    {:else if $route==='workouts'}<Workouts/>
    {:else if $route==='nutrition'}<Nutrition/>
    {:else if $route==='progress'}<Progress/>
    {:else if $route==='habits'}<Habits/>
    {:else if $route==='roadmap'}<Roadmap/>
    {:else}<SettingsPage/>{/if}
  {/key}
</main>
<footer><span>FORM / 2027</span><span>Consistency over perfection.</span></footer>
</div>
{#if $message}<div class="toast" role="status"><Check size={18}/>{$message}</div>{/if}
