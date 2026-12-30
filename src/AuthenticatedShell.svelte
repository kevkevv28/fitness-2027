<script>
  import { onMount } from 'svelte';
  import {
    House, Dumbbell, Activity, Utensils, ChartNoAxesCombined, CheckSquare,
    CalendarDays, Wallet, Target, Settings, Menu, X, Sun, Moon,
    ChevronLeft, ChevronRight, ShieldCheck, Check, Calendar, LogOut
  } from 'lucide-svelte';
  import { APP_CONFIG, resolveTheme } from './config/app.js';
  import { NAV_GROUPS, routeLabel, isFitnessRoute } from './config/navigation.js';
  import { journal, date, route, setDate, storageWarning, message, syncRoute, refresh } from './lib/store.js';
  import * as C from './lib/core.js';
  import Dashboard from './components/Dashboard.svelte';
  import Workouts from './components/Workouts.svelte';
  import Nutrition from './components/Nutrition.svelte';
  import Progress from './components/Progress.svelte';
  import Habits from './components/Habits.svelte';
  import Roadmap from './components/Roadmap.svelte';
  import SettingsPage from './components/SettingsPage.svelte';
  import NavigationLanding from './features/overview/NavigationLanding.svelte';

  let { onSignOut } = $props();

  const icons = {
    home: House, dumbbell: Dumbbell, activity: Activity, utensils: Utensils,
    chart: ChartNoAxesCombined, 'check-square': CheckSquare, calendar: CalendarDays,
    wallet: Wallet, target: Target, settings: Settings
  };

  const navGroups = NAV_GROUPS.map(group => ({
    ...group,
    items: group.items.map(item => ({ ...item, Icon: icons[item.icon] }))
  }));

  let menu = $state(false);
  let theme = $state(APP_CONFIG.defaultTheme);
  let mainElement = $state();

  onMount(() => {
    syncRoute();
    try {
      theme = resolveTheme(localStorage.getItem(APP_CONFIG.themeStorageKey));
    } catch {}
    const onHashChange = () => {
      syncRoute();
      menu = false;
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  });

  $effect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(APP_CONFIG.themeStorageKey, theme);
    } catch {}
  });

  function skipToContent(event) {
    event.preventDefault();
    mainElement?.focus();
    mainElement?.scrollIntoView({ block: 'start' });
  }
</script>

<a class="skip" href="#main" onclick={skipToContent}>Skip to content</a>
{#if menu}
  <button class="scrim" aria-label="Close navigation" onclick={() => menu = false}></button>
{/if}

<aside class={['sidebar', { open: menu }]}>
  <a class="brand life-brand" href="#overview" onclick={() => menu = false}>
    <div class="brand-mark"><Dumbbell size={25} strokeWidth={2.5}/></div>
    <div><strong>FORM<span>.</span></strong><small>LIFE OS</small></div>
  </a>

  <nav class="life-nav" aria-label="Main navigation">
    {#each navGroups as group (group.id)}
      <div class="nav-group">
        <div class="nav-label group-label">{group.label}</div>
        {#each group.items as item (item.id)}
          <a href={'#' + item.id}
            class={{ active: $route === item.id }}
            aria-current={$route === item.id ? 'page' : undefined}
            onclick={() => menu = false}>
            <item.Icon size={19} strokeWidth={1.7}/>
            <span>{item.label}</span>
            {#if $route === item.id}<span class="active-indicator"></span>{/if}
          </a>
        {/each}
      </div>
    {/each}
  </nav>

  <div class="sidebar-bottom life-sidebar-bottom">
    <div class="privacy-card">
      <ShieldCheck size={22} strokeWidth={1.6}/>
      <strong>Private journal</strong>
      <span>Fitness records are stored on this browser. Cloud sync is not enabled yet.</span>
      <a href="#settings" onclick={() => menu = false}>Manage data</a>
    </div>
    <button class="signout" onclick={onSignOut}><LogOut size={18}/> Sign out</button>
    <div class="side-foot">FORM LIFE OS <span>Development</span></div>
  </div>
</aside>

<div class="main-shell">
  <header class="topbar">
    <div class="top-left">
      <button class="icon-button mobile-only" aria-label={menu ? 'Close navigation' : 'Open navigation'}
        aria-expanded={menu} onclick={() => menu = !menu}>
        {#if menu}<X size={20}/>{:else}<Menu size={21}/>{/if}
      </button>
      <div class="breadcrumb">
        <span>FORM / LIFE OS</span><span class="separator">/</span>
        <strong>{routeLabel($route)}</strong>
      </div>
    </div>
    <div class="top-controls">
      {#if isFitnessRoute($route)}
        <div class="date-group">
          <button class="icon-button" aria-label="Previous day" disabled={$date === C.MIN}
            onclick={() => setDate(C.shift($date, -1))}><ChevronLeft size={17}/></button>
          <Calendar size={16} class="date-icon"/>
          <label class="sr-only" for="date">Journal date</label>
          <input type="date" id="date" min={C.MIN} max={C.END} value={$date}
            onchange={e => {
              if (C.validDate(e.currentTarget.value)) setDate(e.currentTarget.value);
              else e.currentTarget.value = $date;
            }}/>
          <button class="icon-button" aria-label="Next day" disabled={$date === C.END}
            onclick={() => setDate(C.shift($date, 1))}><ChevronRight size={17}/></button>
        </div>
      {/if}
      <button class="icon-button theme" aria-label={theme === 'dark' ? 'Use light theme' : 'Use dark theme'}
        onclick={() => theme = theme === 'dark' ? 'light' : 'dark'}>
        {#if theme === 'dark'}<Sun size={19}/>{:else}<Moon size={19}/>{/if}
      </button>
      <span class="avatar" title={$journal.profile.name || 'Your profile'}>
        {($journal.profile.name || 'You').trim().slice(0, 1).toUpperCase()}
      </span>
    </div>
  </header>

  <main id="main" tabindex="-1" bind:this={mainElement}>
    {#if $storageWarning}<div class="notice warning" role="alert">{$storageWarning}</div>{/if}
    {#key $date + '-' + $route + '-' + $refresh}
      {#if $route === 'dashboard'}<Dashboard/>
      {:else if $route === 'workouts'}<Workouts/>
      {:else if $route === 'nutrition'}<Nutrition/>
      {:else if $route === 'progress'}<Progress/>
      {:else if $route === 'habits'}<Habits/>
      {:else if $route === 'roadmap'}<Roadmap/>
      {:else if $route === 'settings'}<SettingsPage/>
      {:else}<NavigationLanding page={$route}/>
      {/if}
    {/key}
  </main>
  <footer><span>FORM / LIFE OS</span><span>Fitness journal stored locally.</span></footer>
</div>

{#if $message}<div class="toast" role="status"><Check size={18}/>{$message}</div>{/if}

<style>
  .signout { display:flex; align-items:center; gap:10px; width:100%; padding:11px; margin:8px 0; background:transparent; border:1px solid #304735; border-radius:10px; color:#d8e1d6; text-align:left; }
  .signout:hover { background:#25392b; }
  .life-brand { margin-bottom: 22px; }
  .life-nav { flex: 1; min-height: 0; overflow-y: auto; gap: 16px; padding-bottom: 12px; align-content: start; }
  .nav-group { display: grid; gap: 4px; }
  .group-label { margin-bottom: 3px; }
  .life-sidebar-bottom { flex-shrink: 0; }
  @media (max-height: 840px) {
    .life-sidebar-bottom .privacy-card { display: none; }
  }
  @media (max-height: 620px) {
    .life-brand { margin-bottom: 12px; }
    .life-nav { gap: 9px; }
  }
</style>
