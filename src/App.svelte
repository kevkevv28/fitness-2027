<script>
  import { onMount } from 'svelte';
  import { ShieldCheck, LockKeyhole, Dumbbell } from 'lucide-svelte';
  import { get } from 'svelte/store';
  import { APP_CONFIG, resolveTheme } from './config/app.js';
  import { isSupabaseConfigured, getSupabaseClient } from './lib/supabase/client.js';
  import { createSessionController } from './lib/auth/session-controller.js';
  import { openLocalJournal, closeLocalJournal, journalStatus } from './lib/store.js';
  import { LOCAL_STATUS } from './shared/status/status.js';
  import AuthenticatedShell from './AuthenticatedShell.svelte';
  import SignInPage from './features/auth/SignInPage.svelte';

  let journalFor = $state(null);
  const auth = createSessionController({
    getClient: getSupabaseClient,
    isConfigured: isSupabaseConfigured,
    onLock: () => { closeLocalJournal(); journalFor = null; }
  });
  onMount(() => {
    try { document.documentElement.dataset.theme = resolveTheme(localStorage.getItem(APP_CONFIG.themeStorageKey)); }
    catch { document.documentElement.dataset.theme = APP_CONFIG.defaultTheme; }
    void auth.start();
    return () => auth.dispose();
  });
  function openJournal() {
    const session = get(auth);
    if (session.phase !== 'signed-in') return;
    openLocalJournal();
    journalFor = session.user.id;
  }
  function signOut() {
    const status = get(journalStatus);
    if (journalFor && [LOCAL_STATUS.MEMORY_ONLY, LOCAL_STATUS.PROTECTED, LOCAL_STATUS.READ_ERROR].includes(status) &&
        !confirm('Some local changes may not be saved. Export a backup in Settings before signing out. Sign out anyway?')) return;
    void auth.signOut();
  }
</script>

{#if $auth.phase === 'signed-out'}
  <SignInPage controller={auth} authState={$auth}/>
{:else if $auth.phase === 'signed-in' && journalFor === $auth.user.id}
  <AuthenticatedShell onSignOut={signOut}/>
{:else}
  <div class="gate">
    <section class="gate-card">
      <div class="gate-brand"><Dumbbell size={24}/> FORM<span>.</span></div>
      {#if $auth.phase === 'signed-in'}
        <ShieldCheck size={34} class="gate-icon"/>
        <h1>Open your journal</h1>
        <p class="muted">Signed in as <strong>{$auth.user.email || 'authorized user'}</strong>.</p>
        <div class="local-info">
          Your existing fitness journal is still stored on this browser. It is not encrypted, tied to your account, or uploaded to Supabase. Open it only if this browser's journal belongs to you.
        </div>
        <button class="gate-primary" onclick={openJournal}>Open browser journal</button>
        <button class="gate-secondary" onclick={signOut}>Sign out</button>
      {:else if $auth.phase === 'unavailable'}
        <LockKeyhole size={32}/>
        <h1>App locked</h1>
        <p role="alert">{$auth.error}</p>
        <button class="gate-primary" onclick={() => window.location.reload()}>Reload</button>
      {:else}
        <LockKeyhole size={32}/>
        <h1>{$auth.phase === 'locking' ? 'Signing out…' : 'Checking session…'}</h1>
        <p role="status" class="muted">Your journal stays locked until access is verified.</p>
      {/if}
    </section>
  </div>
{/if}

<style>
  .gate { min-height:100dvh; display:grid; place-items:center; padding:24px; }
  .gate-card { width:min(100%, 440px); background:var(--panel); border:1px solid var(--line); border-radius:22px; padding:clamp(24px,5vw,40px); display:grid; gap:17px; box-shadow:var(--shadow); overflow-wrap:anywhere; }
  .gate-brand { display:flex; gap:8px; align-items:center; font-weight:800; font-size:23px; letter-spacing:-.06em; margin-bottom:14px; }
  .gate-brand span { color:var(--accent-strong); margin-left:-8px; }
  .gate-card h1 { font-size:2rem; }
  .local-info { padding:14px; border-radius:12px; background:var(--panel-2); font-size:.92rem; color:var(--muted); }
  .gate-primary,.gate-secondary { border-radius:11px; padding:13px 16px; font-weight:700; }
  .gate-primary { background:#c8f77d; border:1px solid #c8f77d; color:#142319; }
  .gate-secondary { background:transparent; border:1px solid var(--line); color:var(--ink); }
</style>
