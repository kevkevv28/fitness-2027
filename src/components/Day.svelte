<script>
  import {journal,date,setDate} from '../lib/store.js';
  import * as C from '../lib/core.js';
  import {Check} from 'lucide-svelte';
  let {day,calendar=false}=$props();
  let p=$derived(C.scheduled(day)),done=$derived($journal.workouts[day]?.completed),active=$derived($date===day);
</script>
<button class={["day",{active,planned:!!p,done}]} disabled={!C.validDate(day)} onclick={()=>setDate(day)} aria-label={C.dateLabel(day,{weekday:'long',month:'long',day:'numeric'})+(done?', completed':p?', workout '+p.type:', recovery')}>
{#if !calendar}<span class="day-week">{C.dateLabel(day,{weekday:'short'})}</span>{/if}
<strong>{Number(day.slice(-2))}</strong>
<span class="day-type">{#if done}<Check size={12}/> Done{:else if p}Full {p.type}{:else}Rest{/if}</span>
</button>
