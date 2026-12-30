<script>
  let {
    id, label, kind = 'text', maxLength, value = $bindable(''),
    error = '', placeholder = '', onValueChange
  } = $props();

  function update(event) {
    value = event.currentTarget.value;
    onValueChange?.(value);
  }
</script>

<div class="field">
  <label for={id}>{label}</label>
  <input
    {id}
    name={id}
    type="text"
    inputmode={kind === 'number' ? 'decimal' : undefined}
    maxlength={kind === 'text' ? maxLength : undefined}
    {placeholder}
    value={value ?? ''}
    oninput={update}
    aria-invalid={error ? 'true' : undefined}
    aria-describedby={error ? id + '-error' : undefined}
  />
  {#if error}<span class="field-error" id={id + '-error'}>{error}</span>{/if}
</div>

<style>
  .field { display: grid; gap: 6px; align-content: start; min-width: 0; }
  label { color: var(--muted); font-size: 13px; font-weight: 650; }
  input { min-width: 0; width: 100%; padding: 10px 11px; background: var(--panel-2); border: 1px solid var(--line); border-radius: 9px; font-size: 14px; color: var(--ink); }
  input[aria-invalid="true"] { border-color: var(--danger); }
  .field-error { color: var(--danger); font-size: 12px; line-height: 1.4; }
</style>
