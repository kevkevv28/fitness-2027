// UI status vocabulary. No cloud status is activated until cloud integration.
export const LOCAL_STATUS = Object.freeze({
  READY: 'local-ready',
  SAVING: 'local-saving',
  SAVED: 'local-saved',
  MEMORY_ONLY: 'local-memory-only',
  READ_ERROR: 'local-read-error',
  PROTECTED: 'local-protected',
});

const DETAILS = Object.freeze({
  [LOCAL_STATUS.READY]: Object.freeze({ label: 'Browser-local journal', tone: 'neutral' }),
  [LOCAL_STATUS.SAVING]: Object.freeze({ label: 'Saving locally…', tone: 'neutral' }),
  [LOCAL_STATUS.SAVED]: Object.freeze({ label: 'Saved on this browser', tone: 'success' }),
  [LOCAL_STATUS.MEMORY_ONLY]: Object.freeze({ label: 'Not saved — memory only', tone: 'warning' }),
  [LOCAL_STATUS.READ_ERROR]: Object.freeze({ label: 'Local storage unreadable', tone: 'warning' }),
  [LOCAL_STATUS.PROTECTED]: Object.freeze({ label: 'Memory only — original protected', tone: 'warning' }),
});

export function statusDetails(status) {
  return Object.hasOwn(DETAILS, status) ? DETAILS[status] : DETAILS[LOCAL_STATUS.READY];
}
