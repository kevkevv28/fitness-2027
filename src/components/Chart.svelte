<script>
  import * as C from '../lib/core.js';
  import {journal,fmt} from '../lib/store.js';
  import {Activity} from 'lucide-svelte';
  let {metric='weight'}=$props();
  let points=$derived(C.metricSeries($journal,metric));
  let info=$derived(C.METRICS.find(m=>m[0]===metric));
  let canvas=$state();
  $effect(()=>{
    if(!canvas||!points.length)return;
    const values=points.slice(),c=canvas;
    function draw(){
      const r=c.getBoundingClientRect(),w=r.width,h=r.height,dpr=Math.min(window.devicePixelRatio||1,2); if(!w||!h)return;
      c.width=w*dpr;c.height=h*dpr;const x=c.getContext('2d'); if(!x)return; x.scale(dpr,dpr);
      const style=getComputedStyle(c),ink=style.getPropertyValue('--muted').trim()||'#889a90',grid=style.getPropertyValue('--line').trim()||'#26332c',lime=style.getPropertyValue('--accent-strong').trim()||'#b6f36a';
      const l=45,rgt=w-16,t=18,b=h-28,lo0=Math.min(...values.map(v=>v.value)),hi0=Math.max(...values.map(v=>v.value)),pad=Math.max((hi0-lo0)*.12,.5),lo=Math.max(0,lo0-pad),hi=hi0+pad;
      const first=C.dateUTC(values[0].date).getTime(),last=C.dateUTC(values.at(-1).date).getTime();
      const px=v=>first===last?(l+rgt)/2:l+(C.dateUTC(v.date).getTime()-first)/(last-first)*(rgt-l),py=v=>b-(v.value-lo)/(hi-lo)*(b-t);
      x.font='12px system-ui';x.textAlign='right';x.fillStyle=ink;x.strokeStyle=grid;x.lineWidth=1;
      for(let i=0;i<5;i++){let yy=b-(b-t)*i/4;x.beginPath();x.moveTo(l,yy);x.lineTo(rgt,yy);x.stroke();x.fillText((lo+(hi-lo)*i/4).toFixed(1),l-7,yy+4);}
      if(values.length>1){const g=x.createLinearGradient(0,t,0,b);g.addColorStop(0,'rgba(103,180,70,.22)');g.addColorStop(1,'rgba(103,180,70,0)');x.beginPath();x.moveTo(px(values[0]),b);values.forEach(v=>x.lineTo(px(v),py(v)));x.lineTo(px(values.at(-1)),b);x.closePath();x.fillStyle=g;x.fill();}
      x.beginPath();values.forEach((v,i)=>i?x.lineTo(px(v),py(v)):x.moveTo(px(v),py(v)));x.strokeStyle=lime;x.lineWidth=2.8;x.stroke();x.fillStyle=lime;values.forEach(v=>{x.beginPath();x.arc(px(v),py(v),4,0,Math.PI*2);x.fill();});
      x.fillStyle=ink;x.textAlign='left';x.fillText(C.dateLabel(values[0].date,{month:'short',day:'numeric'}),l,h-6);if(values.length>1){x.textAlign='right';x.fillText(C.dateLabel(values.at(-1).date,{month:'short',day:'numeric'}),rgt,h-6);}
    }
    const obs=new ResizeObserver(draw);obs.observe(c);const mo=new MutationObserver(draw);mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});draw();return()=>{obs.disconnect();mo.disconnect();};
  });
</script>
{#if points.length}
<div class="chart-summary">
  <div><span>First logged</span><strong>{fmt(points[0].value)} <small>{info[2]}</small></strong></div>
  <div><span>Latest</span><strong>{fmt(points.at(-1).value)} <small>{info[2]}</small></strong></div>
  <div><span>Change</span><strong>{points.at(-1).value>points[0].value?'+':''}{fmt(points.at(-1).value-points[0].value)} <small>{info[2]}</small></strong></div>
</div>
<div role="img" aria-label={info[1]+' trend from '+points[0].value+' to '+points.at(-1).value+' '+info[2]}><canvas class="chart-canvas" bind:this={canvas} aria-hidden="true"></canvas></div>
{:else}
<div class="empty chart-empty"><Activity size={29} strokeWidth={1.5}/><strong>No {info[1].toLowerCase()} measurements yet</strong><span>Your trend will appear here after your first entry.</span></div>
{/if}
