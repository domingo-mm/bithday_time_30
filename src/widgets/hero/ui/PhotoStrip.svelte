<script>
  import { event, texts } from "@/entities/event";
  import { asset } from "@/shared/lib/asset.js";
</script>

<div class="strip">
  {#each texts.zdjecia as photo}
    <figure style:--c1={photo.tlo[0]} style:--c2={photo.tlo[1]}>
      <img src={asset(`img/${photo.plik}`)} alt="" />
      <figcaption>{photo.podpis}</figcaption>
    </figure>
  {/each}
  <p>{event.stamp}</p>
</div>

<style>
  .strip { padding: 13px 13px 10px; background: #151210; border-radius: 4px; transform: rotate(3deg); box-shadow: 0 22px 44px rgba(40, 25, 10, 0.32); }
  figure { position: relative; margin: 0 0 10px; aspect-ratio: 1; overflow: hidden; background: linear-gradient(160deg, var(--c1), var(--c2)); }
  img { position: absolute; left: 50%; bottom: -4%; height: 106%; width: auto; max-width: none; transform: translateX(-50%); }
  figcaption { position: absolute; left: 5px; bottom: 5px; max-width: calc(100% - 10px); padding: 4px 6px; font-size: 12px; font-weight: 700; line-height: 1.15; color: #fff; background: rgba(21, 18, 16, 0.82); border-radius: 3px; }
  p { margin: 0; padding: 3px 0 2px; text-align: center; color: #e9dfcf; font: 400 18px/1.1 var(--display); letter-spacing: 0.04em; }
</style>
