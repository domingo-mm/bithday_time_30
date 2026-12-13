<script>
  /** Kartka z nierównym konturem i zakreskowanym cieniem. */
  let { children, ...rest } = $props();
</script>

<div class="paper" {...rest}>{@render children()}</div>

<style>
  .paper { position: relative; isolation: isolate; padding: clamp(20px, 3.5vw, 34px); }
  .paper::before, .paper::after { content: ""; position: absolute; border-radius: var(--wobble); }
  .paper::before { inset: 0; z-index: -1; background: var(--card); border: 2.5px solid var(--ink); }
  .paper::after {
    inset: 12px -9px -10px 12px; z-index: -2;
    background: repeating-linear-gradient(-52deg, var(--ink) 0 1.6px, transparent 1.6px 6px);
  }
</style>
