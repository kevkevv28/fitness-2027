import test from 'node:test';
import assert from 'node:assert/strict';
import { optionalText, optionalNumber, validateProfile, PROFILE_FIELDS, NUTRITION_FIELDS } from '../src/shared/validation/profile.js';
import { clean, defaultData } from '../src/lib/core.js';

test('optional numeric input distinguishes missing from explicit zero', () => {
  const limits = { min: 0, max: 500 };
  for (const blank of ['', null, undefined, '  ']) assert.deepEqual(optionalNumber(blank, limits), { value: '', error: '' });
  for (const zero of [0, '0', '0.0']) assert.deepEqual(optionalNumber(zero, limits), { value: 0, error: '' });
});

test('valid decimal input is stored as number and boundaries are accepted', () => {
  const limits = { min: 80, max: 250 };
  for (const value of [80, '162.6', 250]) assert.equal(optionalNumber(value, limits).value, Number(value));
  assert.equal(optionalNumber('.5', {min:0,max:1}).value, .5);
});

test('reject malformed, unsupported, unsafe and outside-range numbers', () => {
  const limits = { min: 0, max: 500 };
  for (const value of ['one', '1e2', '0xFF', '1,000', '1..2', '-1', 501, Infinity, NaN, true, {}, '9'.repeat(400)]) {
    assert.notEqual(optionalNumber(value, limits).error, '', String(value));
  }
});

test('optional text is not silently truncated or coerced', () => {
  assert.equal(optionalText('A'.repeat(160), 160).value.length, 160);
  assert.ok(optionalText('A'.repeat(161), 160).error);
  assert.ok(optionalText({}, 160).error);
  assert.equal(optionalText(null, 160).value, '');
});

test('valid profile preserves the original v1 shape and optional fields', () => {
  const value = {...defaultData().profile, name: 'Test', age:'25', height:'162.6', startWeight:'72', protein:'', calories:'0'};
  const result = validateProfile(value);
  assert.equal(result.ok, true);
  assert.equal(result.value.protein, '');
  assert.equal(result.value.calories, 0);
  assert.deepEqual(clean({...defaultData(),profile:result.value}).profile, result.value);
  assert.deepEqual(Object.keys(result.value).sort(), Object.keys(defaultData().profile).sort());
  assert.equal(PROFILE_FIELDS.length + NUTRITION_FIELDS.length, Object.keys(result.value).length);
});

test('invalid profile reports all offending fields and excludes unknown keys', () => {
  const result = validateProfile({age:17,height:251,startWeight:'invalid', protein:501, name:'A'.repeat(161), accidental:'secret'});
  assert.equal(result.ok,false);
  assert.deepEqual(Object.keys(result.errors).sort(), ['age','height','name','protein','startWeight'].sort());
  assert.equal('accidental' in result.value,false);
});
