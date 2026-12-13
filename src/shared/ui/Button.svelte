<script>
  /** Link (gdy jest href) albo przycisk. variant: primary | ghost | ink */
  let { href, variant = "primary", block = false, children, ...rest } = $props();
</script>

<svelte:element this={href ? "a" : "button"} {href} class="btn {variant}" class:block {...rest}>
  {@render children()}
</svelte:element>

<style>
  .btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    min-height: 54px; padding: 8px 24px;
    font: 700 17px/1.2 var(--body); text-align: center; text-decoration: none; color: var(--ink);
    border: 2.5px solid var(--ink); border-radius: var(--wobble-s);
    box-shadow: 3px 4px 0 var(--ink);
    cursor: pointer; transition: transform 0.12s, box-shadow 0.12s, background 0.15s;
  }
  .btn:hover { transform: translate(-1px, -1px); box-shadow: 4px 5px 0 var(--ink); }
  .btn:active { transform: translate(3px, 4px); box-shadow: 0 0 0 var(--ink); }
  .primary { background: var(--accent-strong); color: #fff; }
  .primary:hover { background: #ab2c1b; }
  .ghost { background: var(--card); }
  .ink { background: var(--ink); color: #fff; box-shadow: 3px 4px 0 var(--blue); }
  .ink:hover { box-shadow: 4px 5px 0 var(--blue); }
  .block { width: 100%; }
  .btn:disabled { opacity: 0.75; cursor: progress; }
</style>
