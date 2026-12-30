// Keep the v1 storage key and serialized shape. Dependency injection permits
// testing storage failures without accessing real browser data.
import { LOCAL_STATUS as S } from './status.js';

export const READ_WARNING = 'Unable to read browser storage. The original record is protected. Import a private backup or explicitly reset to recover.';
export const WRITE_WARNING = 'Storage is unavailable or full. Changes are in memory only. Export a backup before closing this page.';
export const PROTECTED_WARNING = 'The original browser record could not be read and has not been overwritten. Changes are in memory only. Export a backup before closing, then use an explicit restore or reset.';

export function readLocalJournal({ getStorage, key, createDefault, clean }) {
  try {
    const raw = getStorage().getItem(key);
    const data = raw === null ? createDefault() : clean(JSON.parse(raw));
    return { data, status: S.READY, warning: '', writeBlocked: false };
  } catch {
    return { data: createDefault(), status: S.READ_ERROR, warning: READ_WARNING, writeBlocked: true };
  }
}

export function writeLocalJournal({ getStorage, key, data, writeBlocked = false, allowRecovery = false }) {
  if (writeBlocked && !allowRecovery) {
    return { ok: false, status: S.PROTECTED, warning: PROTECTED_WARNING, writeBlocked: true };
  }
  try {
    getStorage().setItem(key, JSON.stringify(data));
    return { ok: true, status: S.SAVED, warning: '', writeBlocked: false };
  } catch {
    return { ok: false, status: S.MEMORY_ONLY, warning: WRITE_WARNING, writeBlocked };
  }
}
