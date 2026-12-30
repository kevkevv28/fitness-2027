<script>
  import { get } from 'svelte/store';
  import { Save, Download, Upload, Trash2, ShieldCheck, UserRound } from 'lucide-svelte';
  import * as C from '../lib/core.js';
  import { journal, journalStatus, change, replace, exportBackup, notify, getJournalGeneration, isJournalGenerationCurrent } from '../lib/store.js';
  import { PROFILE_FIELDS, NUTRITION_FIELDS, validateProfile } from '../shared/validation/profile.js';
  import FormField from '../shared/ui/FormField.svelte';
  import UiButton from '../shared/ui/UiButton.svelte';
  import StatusBadge from '../shared/ui/StatusBadge.svelte';

  let p = $state(JSON.parse(JSON.stringify(get(journal).profile)));
  let errors = $state({});
  let importing = $state(false);
  let fileInput = $state();

  function clearError(key) {
    if (errors[key]) delete errors[key];
  }

  function save(event) {
    event.preventDefault();
    const result = validateProfile(p);
    errors = result.errors;
    if (!result.ok) {
      const first = Object.keys(errors)[0];
      document.getElementById('profile-' + first)?.focus();
      return;
    }
    const saved = change(j => j.profile = result.value, 'Private profile saved locally');
    if (saved.ok) p = JSON.parse(JSON.stringify(result.value));
  }

  async function restore(event) {
    const file = event.currentTarget.files?.[0];
    if (!file || importing) return;
    const generation = getJournalGeneration();
    importing = true;
    try {
      if (file.size > 5 * 1024 * 1024) throw new Error('Backup is too large (5 MB maximum).');
      const data = C.clean(JSON.parse(await file.text()));
      if (!isJournalGenerationCurrent(generation)) return;
      if (confirm('Restore this backup? All current journal records will be replaced.')) {
        replace(data, 'Backup restored locally');
      }
    } catch {
      if (isJournalGenerationCurrent(generation)) notify('Import failed. Choose a supported FORM 2027 JSON backup (maximum 5 MB).');
    } finally {
      importing = false;
      if (fileInput) fileInput.value = '';
    }
  }

  function reset() {
    if (importing) return;
    if (confirm('Reset all local journal records? Export a backup first. This cannot be undone.') &&
        confirm('Confirm permanent reset of this browser’s journal.')) {
      replace(C.defaultData(), 'Local journal reset');
    }
  }
</script>

<div class="page-head">
  <div><h1>Settings &amp; backup</h1><p>Your personal details stay on this browser.</p></div>
  <StatusBadge status={$journalStatus}/>
</div>
<div class="split-grid">
  <article class="card">
    <div class="section-head"><div><h2>Private profile</h2><p>Enter your own baseline and goals.</p></div><span class="stat-icon"><UserRound size={19}/></span></div>
    <form onsubmit={save} novalidate>
      {#if Object.keys(errors).length > 0}
        <div class="notice warning" role="alert">Please correct the highlighted fields before saving. Blank optional fields are allowed.</div>
      {/if}
      <div class="form-grid">
        {#each PROFILE_FIELDS as field (field.key)}
          <FormField id={'profile-' + field.key} label={field.label} kind={field.kind} maxLength={field.maxLength}
            bind:value={p[field.key]} error={errors[field.key] || ''} placeholder={field.kind === 'number' ? 'Optional' : ''}
            onValueChange={() => clearError(field.key)}/>
        {/each}
      </div>
      <hr/>
      <h2>Optional nutrition targets</h2>
      <p class="muted small space-top">Personal reference values, not fixed prescriptions. Leave blank to journal without targets.</p>
      <div class="form-grid space-top">
        {#each NUTRITION_FIELDS as field (field.key)}
          <FormField id={'profile-' + field.key} label={field.label} kind={field.kind}
            bind:value={p[field.key]} error={errors[field.key] || ''} placeholder="Optional"
            onValueChange={() => clearError(field.key)}/>
        {/each}
      </div>
      <div class="button-row end"><UiButton type="submit" variant="primary" disabled={importing}><Save size={17}/> Save profile</UiButton></div>
    </form>
  </article>
  <div class="stack">
    <article class="card">
      <div class="section-head"><h2>Data backup</h2><Download size={20}/></div>
      <p>Save all records in a JSON file. Import a backup to move your journal to another device or site.</p>
      <div class="button-row space-top">
        <UiButton variant="primary" onclick={exportBackup} disabled={importing}><Download size={18}/> Export backup</UiButton>
        <UiButton onclick={() => fileInput?.click()} busy={importing}><Upload size={18}/> {importing ? 'Reading backup…' : 'Import backup'}</UiButton>
        <input class="sr-only" bind:this={fileInput} type="file" accept=".json,application/json" onchange={restore} aria-label="Choose FORM JSON backup" disabled={importing}/>
      </div>
      <div class="notice">Import replaces current data after confirmation. Always keep backup files private; never upload them to GitHub.</div>
    </article>
    <article class="card">
      <div class="section-head"><h2>Privacy &amp; storage</h2><ShieldCheck size={21}/></div>
      <p>Sign-in controls access to the app interface. Your fitness journal remains in localStorage on this browser and website origin; it is not encrypted, account-specific or synchronized. Anyone with access to your browser profile could read it.</p>
      <p class="muted small space-top">Clearing site data, switching domains or using private browsing can remove your records. Back up regularly.</p>
      <hr/>
      <UiButton variant="danger" onclick={reset} disabled={importing}><Trash2 size={17}/> Reset all local data</UiButton>
    </article>
  </div>
</div>
<article class="card section">
  <div class="section-head"><h2>Training safety</h2></div>
  <p>Start conservatively, use stable furniture and a securely closed backpack, and rest between strength sessions. Stop for sharp pain, unusual dizziness or discomfort; consult a qualified clinician for injuries or health concerns. This is a flexible journal, not individualized medical care.</p>
</article>
