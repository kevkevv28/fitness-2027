<script>
  import {percent} from '../lib/store.js';
  let {label,value,unit='',note='',progress=null,goal=null,icon:Icon=null}=$props();
</script>
<article class="stat card">
  <div class="stat-top"><span>{label}</span>{#if Icon}<span class="stat-icon"><Icon size={17} strokeWidth={1.8}/></span>{/if}</div>
  <div class="stat-number">{value}{#if unit}<small>{unit}</small>{/if}</div>
  {#if progress!==null&&goal!==null}<div class="meter" role="progressbar" aria-label={label} aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(percent(progress,goal))}><span style:width={percent(progress,goal)+'%'}></span></div>{/if}
  <div class="stat-note">{note}</div>
</article>
