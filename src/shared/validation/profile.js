// The field limits match the existing version-1 journal schema in core.js.
// Blank optional fields remain blank; this does not prescribe nutrition targets.
const textField = (key, label) => Object.freeze({ key, label, kind: 'text', maxLength: 160 });
const numberField = (key, label, min, max) => Object.freeze({ key, label, kind: 'number', min, max });

export const PROFILE_FIELDS = Object.freeze([
  textField('name', 'Display name'),
  numberField('age', 'Age (years)', 18, 120),
  numberField('height', 'Height (cm)', 80, 250),
  numberField('startWeight', 'Starting weight (kg)', 20, 350),
  textField('goal', 'Goal'),
  textField('experience', 'Experience'),
  textField('equipment', 'Equipment'),
]);

export const NUTRITION_FIELDS = Object.freeze([
  numberField('calories', 'Calories (kcal)', 0, 12000),
  numberField('protein', 'Protein (g)', 0, 500),
  numberField('carbs', 'Carbs (g)', 0, 1500),
  numberField('fat', 'Fat (g)', 0, 500),
]);

export function optionalNumber(input, { min, max }) {
  if (input === '' || input === null || input === undefined) return { value: '', error: '' };
  if (typeof input !== 'number' && typeof input !== 'string') return { value: '', error: 'Enter a valid number.' };
  const text = String(input).trim();
  if (text === '') return { value: '', error: '' };
  // Plain decimal notation only: no scientific notation, commas or hexadecimal.
  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)) return { value: '', error: 'Enter a valid non-negative decimal number.' };
  const value = Number(text);
  if (!Number.isFinite(value) || value < min || value > max) {
    return { value: '', error: 'Enter a value from ' + min + ' to ' + max + '.' };
  }
  return { value, error: '' };
}

export function optionalText(input, maxLength) {
  if (input === undefined || input === null || input === '') return { value: '', error: '' };
  if (typeof input !== 'string') return { value: '', error: 'Enter text.' };
  if (input.length > maxLength) return { value: '', error: 'Use ' + maxLength + ' characters or fewer.' };
  return { value: input, error: '' };
}

export function validateProfile(draft) {
  const fields = [...PROFILE_FIELDS, ...NUTRITION_FIELDS];
  const value = {}, errors = {};
  for (const field of fields) {
    const result = field.kind === 'number'
      ? optionalNumber(draft?.[field.key], field)
      : optionalText(draft?.[field.key], field.maxLength);
    value[field.key] = result.value;
    if (result.error) errors[field.key] = result.error;
  }
  return { ok: Object.keys(errors).length === 0, value, errors };
}
