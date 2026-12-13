<script>
  let { id, value = $bindable(1), min = 1, max = 10, lessLabel, moreLabel, oninput, describedby } = $props();
  const step = (d) => { value = Math.max(min, Math.min(max, (Number(value) || 0) + d)); oninput?.(); };
</script>

<div class="stepper">
  <button type="button" aria-label={lessLabel} disabled={value <= min} onclick={() => step(-1)}>−</button>
  <input {id} type="number" inputmode="numeric" {min} {max} bind:value {oninput} aria-describedby={describedby} />
  <button type="button" aria-label={moreLabel} disabled={value >= max} onclick={() => step(1)}>+</button>
</div>

<style>
  .stepper { display: grid; grid-template-columns: 54px minmax(0, 1fr) 54px; gap: 8px; max-width: 250px; }
  button { min-height: 54px; font: 700 26px/1 var(--body); color: var(--ink); background: #fff; border: 2px solid var(--ink); border-radius: var(--wobble-s); cursor: pointer; }
  button:hover:not(:disabled) { background: var(--blue-pale); }
  button:disabled { opacity: 0.35; cursor: default; }
  .stepper input { text-align: center; font-weight: 700; appearance: textfield; -moz-appearance: textfield; }
  input::-webkit-inner-spin-button, input::-webkit-outer-spin-button { -webkit-appearance: none; }
</style>
