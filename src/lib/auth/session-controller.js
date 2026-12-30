import { writable, get } from 'svelte/store';

const initial = { phase: 'checking', user: null, busy: false, error: '' };
const emailValid = email => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
const fail = message => ({ ok: false, message });
const ok = message => ({ ok: true, message });

export function createSessionController({ getClient, isConfigured, onLock = () => {} }) {
  const state = writable({ ...initial });
  let client, subscription, pendingEmail = '', epoch = 0, started = false, disposed = false;
  const current = id => !disposed && epoch === id;
  const phase = () => get(state).phase;
  function lock(nextPhase, error = '') {
    epoch++;
    pendingEmail = '';
    onLock();
    state.set({ phase: nextPhase, user: null, busy: nextPhase === 'locking', error });
  }
  function accept(user) {
    pendingEmail = '';
    state.set({ phase: 'signed-in', user: { id: user.id, email: user.email || '' }, busy: false, error: '' });
  }
  function authEvent(event, session) {
    if (disposed) return;
    if (event === 'SIGNED_OUT') {
      if (phase() !== 'locking') lock('signed-out');
    } else if (phase() === 'signed-in' && event !== 'INITIAL_SESSION' &&
        (!session?.user?.id || session.user.id !== get(state).user.id)) {
      lock('signed-out', 'Your session changed. Sign in again.');
    }
  }
  async function start() {
    if (started || disposed) return;
    started = true;
    const id = ++epoch;
    try {
      if (!isConfigured()) {
        lock('unavailable', 'Authentication is not configured. Check your local environment settings.');
        return;
      }
      client = getClient();
      subscription = client.auth.onAuthStateChange(authEvent).data.subscription;
      const { data, error } = await client.auth.getSession();
      if (!current(id)) return;
      if (error) throw error;
      if (!data.session) { lock('signed-out'); return; }
      const verified = await client.auth.getUser();
      if (!current(id)) return;
      if (verified.error || !verified.data.user?.id || verified.data.user.id !== data.session.user.id) {
        await signOut();
        return;
      }
      accept(verified.data.user);
    } catch {
      if (current(id)) lock('unavailable', 'Authentication is unavailable. Check the connection and reload.');
    }
  }
  async function requestCode(value) {
    if (phase() !== 'signed-out' || get(state).busy) return fail('Please wait and try again.');
    const email = String(value ?? '').trim().toLowerCase();
    if (!emailValid(email)) return fail('Enter a valid email address.');
    pendingEmail = '';
    const id = ++epoch;
    state.update(s => ({ ...s, busy: true, error: '' }));
    try {
      const { error } = await client.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
      if (!current(id)) return fail('The request was cancelled.');
      // Do not disclose whether a particular address is registered.
      if (error && [429, 500, 502, 503, 504].includes(Number(error.status))) {
        return fail('Unable to send a code right now. Wait a minute and try again.');
      }
      pendingEmail = email;
      return ok('If this is an authorized email, a sign-in code will arrive shortly.');
    } catch {
      return fail('Unable to request a code. Check your connection and try again.');
    } finally {
      if (current(id)) state.update(s => ({ ...s, busy: false }));
    }
  }
  async function verifyCode(emailValue, token) {
    if (phase() !== 'signed-out' || get(state).busy) return fail('Please wait and try again.');
    const email = String(emailValue ?? '').trim().toLowerCase();
    if (!pendingEmail || pendingEmail !== email) return fail('Request a code for this email first.');
    if (!/^\d{6}$/.test(String(token ?? ''))) return fail('Enter the six-digit code.');
    const id = ++epoch;
    state.update(s => ({ ...s, busy: true, error: '' }));
    let sessionIssued = false;
    try {
      const result = await client.auth.verifyOtp({ email, token: String(token), type: 'email' });
      if (!current(id)) return fail('The request was cancelled.');
      sessionIssued = !!result.data?.session;
      if (result.error || !sessionIssued || !result.data.session.user?.id) {
        if (sessionIssued) await signOut();
        return fail('The code could not be verified. Request a new code if needed.');
      }
      const verified = await client.auth.getUser();
      if (!current(id)) return fail('The request was cancelled.');
      if (verified.error || !verified.data.user?.id || verified.data.user.id !== result.data.session.user.id) {
        await signOut();
        return fail('The session could not be verified. Sign in again.');
      }
      accept(verified.data.user);
      return ok('Signed in.');
    } catch {
      if (current(id) && sessionIssued) await signOut();
      return fail('Unable to verify the code. Check your connection and try again.');
    } finally {
      if (current(id)) state.update(s => ({ ...s, busy: false }));
    }
  }
  async function signOut() {
    if (!client || disposed || phase() === 'locking') return;
    lock('locking');
    const id = epoch;
    try {
      const { error } = await client.auth.signOut({ scope: 'local' });
      if (!current(id)) return;
      if (error) throw error;
      lock('signed-out');
    } catch {
      if (current(id)) lock('unavailable', 'The app is locked, but sign-out could not be confirmed. Close or reload this tab.');
    }
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    subscription?.unsubscribe();
    lock('checking');
  }
  return { subscribe: state.subscribe, start, requestCode, verifyCode, signOut, dispose };
}
