<script>
  /** Etykieta + pole + podpowiedź + błąd. group = zestaw przycisków (fieldset). */
  let { id, label, optional = "", hint = "", error = "", group = false, children } = $props();
</script>

<svelte:element this={group ? "fieldset" : "div"} class="field" class:invalid={!!error} aria-describedby={group && error ? `${id}-err` : undefined}>
  <svelte:element this={group ? "legend" : "label"} class="label" for={group ? undefined : id}>
    {label}{#if optional}<span class="opt">&nbsp;{optional}</span>{/if}
  </svelte:element>
  {@render children()}
  {#if hint}<p class="hint" id="{id}-hint">{hint}</p>{/if}
  <p class="err" id="{id}-err" aria-live="polite">{error}</p>
</svelte:element>

<style>
  .field { border: 0; margin: 0; padding: 0; min-width: 0; }
  .label { display: block; padding: 0; margin: 0 0 8px; font-weight: 700; font-size: 16px; }
  .opt { font-weight: 400; color: var(--muted); }
  .hint, .err { margin: 6px 0 0; font-size: 14px; color: var(--muted); }
  .err { font-weight: 600; color: var(--danger); }
  .err:empty { margin: 0; }
  .field :global(:is(input:not([type="radio"]), textarea)) {
    display: block; width: 100%; min-height: 54px; padding: 13px 14px;
    font: inherit; font-size: 17px; color: var(--ink);
    background: #fff; border: 2px solid var(--ink); border-radius: var(--wobble-s);
  }
  .field :global(textarea) { min-height: 84px; resize: vertical; }
  .field :global(::placeholder) { color: #7a6d60; opacity: 1; }
  .field :global(:is(input:not([type="radio"]), textarea):focus) { outline: 4px solid var(--blue); outline-offset: 0; }
  .invalid :global(:is(input:not([type="radio"]), textarea, .option span)) { border-color: var(--danger); }
</style>
