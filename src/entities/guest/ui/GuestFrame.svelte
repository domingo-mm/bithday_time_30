<script>
  import { asset } from "@/shared/lib/asset.js";
  import { characters } from "../lib/characters.js";
  /** Kadr z fotobudki, w którym stają narysowani goście. */
  let { partner = false, kids = 0, caption } = $props();
  const people = $derived(characters({ partner, kids }));
</script>

<figure style:--n={people.length}>
  <div class="photo" aria-hidden="true">
    {#each people as name, i (i + name)}
      <img src={asset(`rysunki/${name}.svg`)} alt="" width="200" height="260" />
    {/each}
  </div>
  <figcaption aria-live="polite">{@render caption()}</figcaption>
</figure>

<style>
  figure { margin: 0; padding: 12px 12px 0; background: #151210; border-radius: 5px; container-type: inline-size; }
  .photo {
    --w: min(118px, calc(100cqi / (1 + (var(--n) - 1) * 0.66)));
    display: flex; justify-content: center; align-items: flex-end; height: calc(var(--w) * 1.3 + 14px); overflow: hidden;
    background: linear-gradient(160deg, #cfe3ff, #9ec0ff);
  }
  img { flex: none; width: var(--w); height: auto; animation: pop 0.35s cubic-bezier(0.3, 1.5, 0.6, 1) backwards; }
  img + img { margin-left: calc(var(--w) * -0.34); }
  figcaption { padding: 11px 4px 12px; color: #fff; text-align: center; font-size: 17px; }
  @keyframes pop { from { transform: translateY(100%); } }
</style>
