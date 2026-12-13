<script>
  import { onMount } from "svelte";
  import { event, texts } from "@/entities/event";
  import { GuestFrame } from "@/entities/guest";
  import { asset } from "@/shared/lib/asset.js";
  import { peopleLabel } from "@/shared/lib/plural.js";
  import { fill } from "@/shared/lib/template.js";
  import { Button } from "@/shared/ui";

  let { form, onagain, calendar } = $props();
  const t = texts.poWyslaniu;
  const values = $derived({ gosc: form.answers.name.trim().split(/\s+/)[0], osoby: peopleLabel(form.people) });
  let box;
  onMount(() => { box.focus({ preventScroll: true }); box.scrollIntoView({ block: "center" }); });
</script>

<div class="done" bind:this={box} tabindex="-1" role="status">
  {#if form.coming}
    <div class="photo">
      <GuestFrame partner={form.answers.partner === "tak"} kids={form.kids}>{#snippet caption()}{event.stamp}{/snippet}</GuestFrame>
    </div>
  {:else}
    <img src={asset("rysunki/tort.svg")} alt="" width="440" height="420" />
  {/if}
  <h3>{fill(form.coming ? t.takTytul : t.nieTytul, values)}</h3>
  <p>{fill(form.coming ? t.takOpis : t.nieOpis, values)}</p>
  {#if form.coming}
    <div class="actions">
      {@render calendar()}
      {#if event.mapUrl}<Button href={event.mapUrl} variant="ghost" target="_blank" rel="noopener">{t.dojazd}</Button>{/if}
    </div>
  {/if}
  <button type="button" onclick={onagain}>{t.jeszczeRaz}</button>
</div>

<style>
  .done { text-align: center; }
  .done:focus { outline: none; }
  .photo { max-width: 360px; margin: 4px auto 26px; transform: rotate(-2deg); font-family: var(--display); }
  img { width: 180px; height: auto; margin: 0 auto 10px; }
  h3 { margin: 0 0 8px; font: 400 32px/1.15 var(--display); }
  p { margin: 0 auto 22px; max-width: 40ch; color: var(--muted); }
  .actions { display: flex; flex-wrap: wrap; gap: 14px; justify-content: center; }
  button { min-height: 48px; margin-top: 16px; background: none; border: 0; color: var(--muted); font: inherit; font-size: 16px; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
</style>
