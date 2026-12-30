import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { compile } from 'svelte/compiler';

test('auth: Svelte compilation preserves the six-digit OTP pattern', () => {
  const file = new URL('../src/features/auth/SignInPage.svelte', import.meta.url);
  const source = readFileSync(file, 'utf8');
  const { js } = compile(source, { filename: file.pathname, generate: 'client' });
  // Test emitted JavaScript rather than source: an unescaped {6} can be
  // evaluated by Svelte, producing "[0-9]6" instead of "[0-9]{6}".
  assert.match(js.code, /\[0-9\]\{6\}/,
    'OTP input must compile to a literal six-digit pattern');
  assert.ok(!js.code.includes("'[0-9]6'") && !js.code.includes('"[0-9]6"'),
    'OTP input must not compile to the broken two-character pattern');
});
