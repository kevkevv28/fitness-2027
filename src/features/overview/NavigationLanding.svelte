<script>
  import { Wallet, Target } from 'lucide-svelte';
  import LifeDashboard from './LifeDashboard.svelte';
  let { page } = $props();
</script>

{#if page === 'overview'}
  <LifeDashboard/>
{:else if page === 'finance'}
  <div class="page-head"><div><h1>Finance</h1><p class="muted">Accounts, spending, income and savings.</p></div></div>
  <div class="card planned finance">
    <span class="module-icon"><Wallet size={28}/></span>
    <h2>Finance is not available yet</h2>
    <p class="muted">The account ledger and cloud security will be implemented in later phases. No financial entries can be saved here yet.</p>
    <a class="button secondary" href="#overview">Back to overview</a>
  </div>
{:else}
  <div class="page-head"><div><h1>Goals &amp; Review</h1><p class="muted">Your personal milestones and reflections.</p></div></div>
  <div class="card planned goals">
    <span class="module-icon"><Target size={28}/></span>
    <h2>Combined goals are not available yet</h2>
    <p class="muted">For now, you can use the existing fitness check-ins in Daily habits.</p>
    <a class="button secondary" href="#habits">Open daily habits</a>
  </div>
{/if}

<style>
  .finance { --module-accent: var(--finance); }
  .goals { --module-accent: var(--goals); }
  .module-icon { display: grid; place-items: center; width: 46px; height: 46px; border-radius: 12px; background: var(--panel-2); color: var(--module-accent); }
  .planned { display: grid; justify-items: start; gap: 13px; max-width: 650px; }
</style>
