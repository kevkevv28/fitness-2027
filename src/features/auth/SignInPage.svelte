<script>
  import { onMount } from 'svelte';
  import { Dumbbell, ArrowRight, Mail, ShieldCheck, ArrowLeft } from 'lucide-svelte';
  let { controller, authState } = $props();
  let email = $state('');
  let code = $state('');
  let stage = $state('email');
  let error = $state('');
  let notice = $state('');
  let nextSend = $state(0);
  let now = $state(Date.now());
  const remaining = $derived(Math.max(0, Math.ceil((nextSend - now) / 1000)));
  onMount(() => {
    const timer = setInterval(() => now = Date.now(), 1000);
    return () => { clearInterval(timer); code = ''; };
  });
  async function send(event) {
    event?.preventDefault();
    if (authState.busy || remaining) return;
    error = ''; notice = '';
    const result = await controller.requestCode(email);
    if (!result.ok) { error = result.message; return; }
    code = '';
    now = Date.now();
    nextSend = now + 60_000;
    stage = 'code';
    notice = result.message;
  }
  async function verify(event) {
    event.preventDefault();
    if (authState.busy) return;
    error = '';
    const result = await controller.verifyCode(email, code);
    code = '';
    if (!result.ok) error = result.message;
  }
  function changeEmail() {
    stage = 'email';
    code = ''; error = ''; notice = '';
    // Keep the cooldown for this mounted form, even when changing addresses.
  }
</script>

<div class="auth-layout">
  <aside class="auth-brand">
    <div class="brand-lockup"><span class="mark"><Dumbbell size={27} strokeWidth={2.5}/></span><div><strong>FORM<span>.</span></strong><small>LIFE OS</small></div></div>
    <div class="brand-content">
      <h2>Build a stronger life.</h2>
      <p>Your fitness journal today. One private workspace for your habits, goals and finances as FORM grows.</p>
    </div>
    <div class="brand-footer"><ShieldCheck size={19}/> Authorized access only</div>
  </aside>
  <main class="auth-main">
    <section class="auth-card">
      <div class="mail-icon"><Mail size={25}/></div>
      <h1>{stage === 'email' ? 'Welcome to FORM' : 'Check your email'}</h1>
      <p class="muted">{stage === 'email' ? 'Sign in with your authorized email address. No password needed.' : 'Enter the six-digit sign-in code sent to your email.'}</p>
      {#if authState.error}<p class="auth-error" role="alert">{authState.error}</p>{/if}
      {#if error}<p class="auth-error" role="alert">{error}</p>{/if}
      {#if notice}<p class="auth-notice" role="status">{notice}</p>{/if}
      {#if stage === 'email'}
        <form onsubmit={send}>
          <label for="auth-email">Email address</label>
          <input id="auth-email" type="email" autocomplete="email" placeholder="you@example.com" bind:value={email} required maxlength="254" disabled={authState.busy}/>
          <button class="primary" type="submit" disabled={authState.busy || remaining > 0}>{authState.busy ? 'Requesting code…' : remaining > 0 ? 'Try again in ' + remaining + 's' : 'Send sign-in code'} <ArrowRight size={18}/></button>
        </form>
      {:else}
        <form onsubmit={verify}>
          <div class="email-summary">{email}</div>
          <label for="auth-code">Sign-in code</label>
          <input class="otp" id="auth-code" type="text" inputmode="numeric" autocomplete="one-time-code" pattern={'[0-9]{6}'} maxlength="6" placeholder="000000" bind:value={code} required disabled={authState.busy}/>
          <button class="primary" type="submit" disabled={authState.busy}>{authState.busy ? 'Verifying…' : 'Sign in'} <ArrowRight size={18}/></button>
        </form>
        <div class="auth-actions">
          <button class="text-btn" onclick={changeEmail} disabled={authState.busy}><ArrowLeft size={16}/> Change email</button>
          <button class="text-btn" onclick={() => send()} disabled={authState.busy || remaining > 0}>{remaining ? 'Resend in ' + remaining + 's' : 'Resend code'}</button>
        </div>
      {/if}
      <p class="footnote">Public registration is disabled. This development version keeps fitness records on the browser, not in the cloud.</p>
    </section>
  </main>
</div>

<style>
  .auth-layout { min-height:100dvh; display:grid; grid-template-columns:minmax(260px, 42%) 1fr; }
  .auth-brand { background:#172d21; padding:clamp(28px,5vw,78px); color:#f4fce8; display:flex; flex-direction:column; justify-content:space-between; gap:40px; }
  .brand-lockup { display:flex; align-items:center; gap:12px; }
  .mark { background:#c8f77d; color:#172d21; border-radius:14px; width:48px; height:48px; display:grid; place-items:center; }
  .brand-lockup strong { display:block; font-size:30px; font-weight:800; letter-spacing:-.07em; line-height:1; }
  .brand-lockup strong span { color:#c8f77d; }
  .brand-lockup small { font-size:10px; font-weight:700; letter-spacing:.17em; color:#abc5ad; }
  .brand-content h2 { font-size:clamp(2.7rem,5vw,5rem); line-height:1.05; letter-spacing:-.055em; max-width:470px; }
  .brand-content p { margin-top:20px; color:#c0d7b8; max-width:380px; }
  .brand-footer { display:flex; align-items:center; gap:9px; color:#c0d7b8; font-size:.88rem; }
  .auth-main { display:grid; place-items:center; padding:32px 24px; }
  .auth-card { width:min(100%, 410px); display:grid; gap:16px; }
  .mail-icon { background:var(--accent-wash); color:var(--accent-ink); width:51px; height:51px; border-radius:15px; display:grid; place-items:center; margin-bottom:5px; }
  .auth-card h1 { font-size:clamp(2rem,4vw,2.75rem); }
  form { display:grid; gap:10px; margin-top:8px; }
  label { font-size:.88rem; font-weight:700; }
  input { border:1px solid var(--line); background:var(--panel); color:var(--ink); padding:13px 15px; border-radius:11px; width:100%; }
  .otp { font-size:1.5rem; letter-spacing:.4em; font-variant-numeric:tabular-nums; }
  .primary { display:flex; align-items:center; justify-content:center; gap:9px; background:#c8f77d; color:#16231a; border:0; border-radius:11px; padding:14px 16px; font-weight:750; margin-top:8px; }
  .auth-actions { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; }
  .text-btn { display:flex; align-items:center; gap:5px; background:transparent; border:0; color:var(--accent-strong); font-size:.88rem; padding:5px 0; }
  .auth-error, .auth-notice { padding:12px; background:var(--panel-2); border-radius:10px; font-size:.9rem; overflow-wrap:anywhere; }
  .auth-error { color:var(--danger); border:1px solid var(--danger); }
  .auth-notice,.email-summary { color:var(--muted); }
  .email-summary { overflow-wrap:anywhere; font-size:.9rem; }
  .footnote { border-top:1px solid var(--line); padding-top:16px; margin-top:10px; font-size:.82rem; color:var(--muted); }
  @media(max-width:760px) {
    .auth-layout { grid-template-columns:1fr; grid-template-rows:auto 1fr; }
    .auth-brand { padding:25px; gap:20px; }
    .brand-content h2 { font-size:2rem; }
    .brand-content p { margin-top:7px; font-size:.88rem; }
    .brand-footer { display:none; }
    .auth-main { padding:35px 24px; }
  }
</style>
