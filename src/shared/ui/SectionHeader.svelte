<script>
  import { ChevronRight } from 'lucide-svelte';
  let { title, description = '', href = '', linkLabel = '' } = $props();
</script>

<div class="shared-section-header">
  <div><h2>{title}</h2>{#if description}<p class="muted small">{description}</p>{/if}</div>
  {#if href && linkLabel}<a href={href}>{linkLabel}<ChevronRight size={17}/></a>{/if}
</div>

<style>
  .shared-section-header { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 13px; }
  h2 { font-size: 1.25rem; }
  a { display: inline-flex; align-items: center; gap: 3px; color: var(--accent-strong); font-size: 13px; font-weight: 650; text-align: right; }
  a:hover { text-decoration: underline; }
  a :global(svg) { flex-shrink: 0; }
  @media(max-width:760px){ a { font-size: 12px; } }
</style>
