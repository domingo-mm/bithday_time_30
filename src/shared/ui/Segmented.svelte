<script>
  /** Dwa (lub więcej) duże przyciski, z których wybiera się jeden. */
  let { id, options, value = $bindable(), onchange } = $props();
</script>

<div class="seg">
  {#each options as option, i}
    <label class="option">
      <input type="radio" id={i === 0 ? id : `${id}-${i}`} name={id} value={option.value} bind:group={value} {onchange} />
      <span>{option.label}</span>
    </label>
  {/each}
</div>

<style>
  .seg { display: grid; grid-auto-columns: minmax(0, 1fr); grid-auto-flow: column; gap: 10px; }
  .option { position: relative; cursor: pointer; }
  input { position: absolute; opacity: 0; inset: 0; margin: 0; width: 100%; height: 100%; cursor: pointer; }
  span {
    display: flex; align-items: center; justify-content: center; text-align: center;
    min-height: 54px; height: 100%; padding: 8px 10px; font-weight: 600; line-height: 1.25;
    background: #fff; border: 2px solid var(--ink); border-radius: var(--wobble-s); transition: background 0.15s;
  }
  input:hover + span { background: var(--blue-pale); }
  input:checked + span { background: var(--ink); color: #fff; }
  input:focus-visible + span { outline: 4px solid var(--blue); }
</style>
