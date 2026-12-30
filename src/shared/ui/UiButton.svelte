<script>
  let {
    type = 'button', variant = 'secondary', disabled = false,
    busy = false, onclick, children
  } = $props();
</script>

<button class={['button', variant]} {type} disabled={disabled || busy}
  aria-busy={busy ? 'true' : undefined} {onclick}>
  {#if busy}<span class="spinner" aria-hidden="true"></span>{/if}
  {@render children?.()}
</button>

<style>
  .spinner { width: 16px; height: 16px; flex-shrink: 0; border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: spin 800ms linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
  @media(prefers-reduced-motion:reduce){ .spinner { animation: none; } }
</style>
