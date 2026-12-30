<script>
  import {HABITS} from '../lib/core.js';
  import {journal,date,toggleHabit,percent} from '../lib/store.js';
  import {Check} from 'lucide-svelte';
  let {heading=true}=$props();
  let checked=$derived($journal.habits[$date]?.checked||[]);
</script>
{#if heading}<div class="section-head"><div><h2>Daily habits</h2><p>{checked.length} of {HABITS.length} checked</p></div><span class="pill accent">{Math.round(percent(checked.length,HABITS.length))}%</span></div>{/if}
<div class="meter" role="progressbar" aria-label="Daily habits" aria-valuemin="0" aria-valuemax="6" aria-valuenow={checked.length}><span style:width={percent(checked.length,HABITS.length)+'%'}></span></div>
<div class="habit-list">
{#each HABITS as [key,label]}
  <label class={["habit",{checked:checked.includes(key)}]}><input type="checkbox" checked={checked.includes(key)} onchange={e=>toggleHabit($date,key,e.currentTarget.checked)}/><span class="checkbox-art"><Check size={13} strokeWidth={3}/></span><span>{label}</span></label>
{/each}
</div>
