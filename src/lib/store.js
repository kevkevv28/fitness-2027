import { writable, get } from 'svelte/store';
import * as C from './core.js';
import { ROUTES, DEFAULT_ROUTE, matchRoute, resolveRoute } from '../config/navigation.js';
import { LOCAL_STATUS } from '../shared/status/status.js';
import { readLocalJournal, writeLocalJournal } from '../shared/status/local-journal.js';

const getStorage = () => globalThis.localStorage;
const initial = readLocalJournal({ getStorage, key: C.STORAGE, createDefault: C.defaultData, clean: C.clean });
let writeBlocked = initial.writeBlocked;
export const journal = writable(initial.data);
export const storageWarning = writable(initial.warning);
export const journalStatus = writable(initial.status);
export const date = writable(C.localToday()<C.START?C.START:C.clampDate(C.localToday()));
export const refresh = writable(0);
export const message = writable('');
export const route = writable(DEFAULT_ROUTE);
export const routes = ROUTES;
let timer;
export const notify = (text) => {message.set(text);clearTimeout(timer);timer=setTimeout(()=>message.set(''),3500);};
function persist(next, text, allowRecovery = false) {
  journalStatus.set(LOCAL_STATUS.SAVING);
  journal.set(next);
  const result = writeLocalJournal({
    getStorage, key: C.STORAGE, data: next, writeBlocked, allowRecovery
  });
  writeBlocked = result.writeBlocked;
  storageWarning.set(result.warning);
  journalStatus.set(result.status);
  if (result.ok) {
    if (text) notify(text);
  } else {
    notify('Not saved to browser storage. Export a backup before closing.');
  }
  return result;
}

export function change(fn, text = '') {
  const next = JSON.parse(JSON.stringify(get(journal)));
  fn(next);
  return persist(C.clean(next), text);
}

// Called only after the user confirms an explicit replacement in Settings.
export function replace(next, text) {
  const result = persist(C.clean(next), text, true);
  refresh.update(i => i + 1);
  return result;
}
export function setDate(d) { if(C.validDate(d))date.set(d); }
export function go(to,d) {
  const next = matchRoute(to);
  if (!next) return;
  if (d) setDate(d);
  route.set(next);
  location.hash = next;
  window.scrollTo({top:0});
}
export function syncRoute(){ route.set(resolveRoute(location.hash)); }
export function habitRecord(d) {return get(journal).habits[d]||{checked:[],walk:'',sleep:'',notes:''};}
export function toggleHabit(d,k,checked){change(j=>{let h=j.habits[d]||{checked:[],walk:'',sleep:'',notes:''};h.checked=checked?[...new Set([...h.checked,k])]:h.checked.filter(x=>x!==k);j.habits[d]=h;},'Habit updated');}
export const fmt = v => v===''||v===null||v===undefined?'—':Number(v).toLocaleString('en-US',{maximumFractionDigits:1});
export const percent=(a,b)=>b?Math.max(0,Math.min(100,a/b*100)):0;
export const months=Array.from({length:12},(_,i)=>new Date(2027,i,1).toLocaleString('en-US',{month:'long'}));
export function exportBackup(){const blob=new Blob([JSON.stringify(get(journal),null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='form-2027-backup-'+C.localToday()+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('Backup export requested. Keep the downloaded file private.');}
