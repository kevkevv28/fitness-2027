import { writable, get } from 'svelte/store';
import * as C from './core.js';
let initial = C.defaultData(), warning='';
try { const raw = localStorage.getItem(C.STORAGE); if (raw) initial = C.clean(JSON.parse(raw)); } catch { warning='Unable to read browser storage. Import a private backup if available.'; }
export const journal = writable(initial);
export const storageWarning = writable(warning);
export const date = writable(C.localToday()<C.START?C.START:C.clampDate(C.localToday()));
export const refresh = writable(0);
export const message = writable('');
export const route = writable('dashboard');
export const routes = ['dashboard','workouts','nutrition','progress','habits','roadmap','settings'];
let timer;
export const notify = (text) => {message.set(text);clearTimeout(timer);timer=setTimeout(()=>message.set(''),3500);};
export function change(fn, text='') {
  const next=JSON.parse(JSON.stringify(get(journal))); fn(next);
  const validated=C.clean(next); journal.set(validated);
  try {localStorage.setItem(C.STORAGE,JSON.stringify(validated));storageWarning.set('');if(text)notify(text);}
  catch {storageWarning.set('Storage is unavailable or full. Export your data before closing this page.');notify('Changes are in memory only. Export a backup.');}
}
export function replace(next, text) {const clean=C.clean(next);change(d=>Object.assign(d,clean),text);refresh.update(i=>i+1);}
export function setDate(d) { if(C.validDate(d))date.set(d); }
export function go(to,d) { if(d)setDate(d); if(routes.includes(to)){route.set(to);location.hash=to;window.scrollTo({top:0});} }
export function syncRoute(){ const r=location.hash.slice(1);route.set(routes.includes(r)?r:'dashboard'); }
export function habitRecord(d) {return get(journal).habits[d]||{checked:[],walk:'',sleep:'',notes:''};}
export function toggleHabit(d,k,checked){change(j=>{let h=j.habits[d]||{checked:[],walk:'',sleep:'',notes:''};h.checked=checked?[...new Set([...h.checked,k])]:h.checked.filter(x=>x!==k);j.habits[d]=h;},'Habit updated');}
export const fmt = v => v===''||v===null||v===undefined?'—':Number(v).toLocaleString('en-US',{maximumFractionDigits:1});
export const percent=(a,b)=>b?Math.max(0,Math.min(100,a/b*100)):0;
export const months=Array.from({length:12},(_,i)=>new Date(2027,i,1).toLocaleString('en-US',{month:'long'}));
export function exportBackup(){const blob=new Blob([JSON.stringify(get(journal),null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='form-2027-backup-'+C.localToday()+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('Backup downloaded. Keep it private.');}
