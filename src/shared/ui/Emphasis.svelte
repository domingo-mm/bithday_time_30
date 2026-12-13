<script>
  import { parseEmphasis } from "../lib/template.js";
  /** Tekst z *wyróżnieniem* z pliku JSON. */
  let { text } = $props();
</script>

{#each parseEmphasis(text) as part}{#if part.em}<em>{part.text}</em>{:else}{part.text}{/if}{/each}
