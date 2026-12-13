<script>
  import { onMount } from "svelte";
  import { plural } from "@/shared/lib/plural.js";
  import { counter, refreshCounter } from "../model/counter.svelte.js";
  onMount(refreshCounter);
</script>

{#if counter.people > 0}
  <p>🎉 Już <b>{counter.people}</b> {plural(counter.people, "osoba potwierdziła", "osoby potwierdziły", "osób potwierdziło")}</p>
{/if}

<style>
  p { display: inline-block; margin: 22px 0 0; padding: 7px 16px; font-weight: 600; background: var(--card); border: 2px solid var(--ink); border-radius: var(--wobble-s); }
  b { color: var(--accent-strong); }
</style>
