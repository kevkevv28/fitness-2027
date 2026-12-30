<script>
  import { HardDrive, CheckCircle2, AlertTriangle, LoaderCircle } from 'lucide-svelte';
  import { LOCAL_STATUS, statusDetails } from '../status/status.js';
  let { status } = $props();
  let details = $derived(statusDetails(status));
</script>

<div class={['status-badge', details.tone]} role="status" aria-live="polite">
  {#if status === LOCAL_STATUS.SAVING}<LoaderCircle size={16} class="loading"/>
  {:else if details.tone === 'success'}<CheckCircle2 size={16}/>
  {:else if details.tone === 'warning'}<AlertTriangle size={16}/>
  {:else}<HardDrive size={16}/>{/if}
  <span>{details.label}</span>
</div>

<style>
  .status-badge { display: inline-flex; align-items: center; gap: 7px; border: 1px solid var(--line); border-radius: 999px; padding: 8px 11px; font-size: 12px; font-weight: 650; line-height: 1.3; color: var(--muted); max-width: 100%; }
  .status-badge :global(svg) { flex-shrink: 0; }
  .success { color: var(--accent-strong); border-color: var(--accent-strong); }
  .warning { color: var(--warning); border-color: var(--warning); }
  .status-badge :global(.loading) { animation: rotate 800ms linear infinite; }
  @keyframes rotate { to { transform: rotate(360deg); } }
  @media(prefers-reduced-motion:reduce){ .status-badge :global(.loading) { animation: none; } }
</style>
