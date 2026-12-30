import test from 'node:test';
import assert from 'node:assert/strict';
import { get } from 'svelte/store';
import { createSessionController } from '../src/lib/auth/session-controller.js';

const user = { id: 'owner', email: 'owner@example.com', otherPrivateField: 'omit' };
const session = { user, access_token: 'never expose', refresh_token: 'never expose' };
const deferred = () => {
  let resolve;
  const promise = new Promise(r => resolve = r);
  return { promise, resolve };
};
function setup({ configured = true, overrides = {} } = {}) {
  const calls = [];
  let listener, locks = 0, unsubscribed = false;
  const auth = {
    onAuthStateChange(fn) { listener = fn; return { data: { subscription: { unsubscribe() { unsubscribed = true; } } } }; },
    async getSession() { return { data: { session: null }, error: null }; },
    async getUser() { return { data: { user }, error: null }; },
    async signInWithOtp(args) { calls.push(['request', args]); return { error: null }; },
    async verifyOtp(args) { calls.push(['verify', args]); listener('SIGNED_IN', session); return { data: { session }, error: null }; },
    async signOut(args) { calls.push(['signout', args]); listener('SIGNED_OUT', null); return { error: null }; },
    ...overrides
  };
  const controller = createSessionController({
    getClient: () => ({ auth }), isConfigured: () => configured, onLock: () => locks++
  });
  return { controller, calls, emit: (...args) => listener(...args), locks: () => locks, unsubscribed: () => unsubscribed };
}
async function login(c) {
  await c.start();
  await c.requestCode(user.email);
  return c.verifyCode(user.email, '012345');
}

test('auth: missing configuration fails closed', async () => {
  const { controller: c } = setup({ configured: false });
  await c.start();
  assert.equal(get(c).phase, 'unavailable');
  assert.equal(get(c).user, null);
  assert.equal((await c.requestCode(user.email)).ok, false);
});
test('auth: clean start awaits session check, then signs out', async () => {
  const { controller: c } = setup();
  assert.equal(get(c).phase, 'checking');
  await c.start();
  assert.equal(get(c).phase, 'signed-out');
  assert.equal(get(c).user, null);
});
test('auth: request validates and explicitly disables account creation', async () => {
  const { controller: c, calls } = setup();
  await c.start();
  assert.equal((await c.requestCode('invalid')).ok, false);
  assert.equal(calls.length, 0);
  assert.equal((await c.requestCode(' OWNER@example.com ')).ok, true);
  assert.deepEqual(calls[0], ['request', { email: user.email, options: { shouldCreateUser: false } }]);
});
test('auth: verification requires requested address and six digits', async () => {
  const { controller: c, calls } = setup();
  await c.start();
  assert.equal((await c.verifyCode(user.email, '012345')).ok, false);
  await c.requestCode(user.email);
  assert.equal((await c.verifyCode('other@example.com', '012345')).ok, false);
  assert.equal((await c.verifyCode(user.email, '12345')).ok, false);
  assert.equal(calls.length, 1);
  assert.equal((await c.verifyCode(user.email, '012345')).ok, true);
  assert.deepEqual(calls[1], ['verify', { email: user.email, token: '012345', type: 'email' }]);
  assert.deepEqual(get(c).user, { id: 'owner', email: user.email });
  assert.equal(JSON.stringify(get(c)).includes('never expose'), false);
});
test('auth: SIGNED_IN alone does not unlock; verified identity must arrive', async () => {
  const wait = deferred();
  const { controller: c } = setup({ overrides: { getUser: () => wait.promise } });
  await c.start();
  await c.requestCode(user.email);
  const verifying = c.verifyCode(user.email, '012345');
  await Promise.resolve();
  assert.equal(get(c).phase, 'signed-out');
  assert.equal(get(c).busy, true);
  wait.resolve({ data: { user }, error: null });
  assert.equal((await verifying).ok, true);
  assert.equal(get(c).phase, 'signed-in');
});
test('auth: a different server identity is rejected and signed out', async () => {
  const { controller: c, calls } = setup({ overrides: { getUser: async () => ({ data: { user: { id: 'other' } }, error: null }) } });
  assert.equal((await login(c)).ok, false);
  assert.equal(get(c).phase, 'signed-out');
  assert.equal(get(c).user, null);
  assert.deepEqual(calls.at(-1), ['signout', { scope: 'local' }]);
});
test('auth: sign-out locks immediately and stays locked until result', async () => {
  const waiting = deferred();
  const { controller: c, locks } = setup({ overrides: { signOut: () => waiting.promise } });
  await login(c);
  const before = locks();
  const signingOut = c.signOut();
  assert.equal(get(c).phase, 'locking');
  assert.equal(get(c).user, null);
  assert.ok(locks() > before);
  assert.equal((await c.requestCode(user.email)).ok, false);
  waiting.resolve({ error: null });
  await signingOut;
  assert.equal(get(c).phase, 'signed-out');
});
test('auth: session expiry/identity change locks; late verification cannot unlock', async () => {
  const { controller: c, emit } = setup();
  await login(c);
  emit('TOKEN_REFRESHED', session);
  assert.equal(get(c).phase, 'signed-in');
  emit('SIGNED_IN', { user: { id: 'different' } });
  assert.equal(get(c).phase, 'signed-out');
  assert.equal(get(c).user, null);
  const wait = deferred();
  const { controller: d, emit: event } = setup({ overrides: { getUser: () => wait.promise } });
  await d.start();
  await d.requestCode(user.email);
  const verifying = d.verifyCode(user.email, '012345');
  await Promise.resolve();
  event('SIGNED_OUT', null);
  wait.resolve({ data: { user }, error: null });
  assert.equal((await verifying).ok, false);
  assert.equal(get(d).phase, 'signed-out');
});
test('auth: failed sign-out remains unavailable and dispose unsubscribes', async () => {
  const { controller: c, unsubscribed } = setup({ overrides: { signOut: async () => ({ error: new Error('offline') }) } });
  await login(c);
  await c.signOut();
  assert.equal(get(c).phase, 'unavailable');
  assert.equal(get(c).user, null);
  c.dispose();
  assert.equal(unsubscribed(), true);
});
test('auth: request does not reveal whether the owner email exists', async () => {
  const { controller: c } = setup({ overrides: { signInWithOtp: async () => ({ error: { status: 422, code: 'signup_disabled' } }) } });
  await c.start();
  const result = await c.requestCode('unknown@example.com');
  assert.equal(result.ok, true);
  assert.match(result.message, /If this is an authorized email/);
});
