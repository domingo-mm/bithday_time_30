<script>
  import { event, texts } from "@/entities/event";
  import { Button, Paper } from "@/shared/ui";
  const t = texts.fakty;
</script>

<div class="box">
<Paper>
  <div class="row">
    <dl>
      <div><dt>{t.kiedy}</dt><dd>{event.date}<br />godz. {event.time}</dd></div>
      <div>
        <dt>{t.gdzie}</dt>
        <dd>
          {#if event.mapUrl}
            {#if event.venue}{event.venue}<br />{/if}
            <a href={event.mapUrl} target="_blank" rel="noopener">{event.address || "Pokaż na mapie"} ↗</a>
          {:else}{t.brakMiejsca}{/if}
        </dd>
      </div>
      <div><dt>{t.potwierdzDo}</dt><dd>{event.deadline}</dd></div>
    </dl>
    <Button href="#potwierdz" variant="ink">{t.przycisk}</Button>
  </div>
</Paper>
</div>

<style>
  .box { container-type: inline-size; }
  .row { display: grid; gap: 18px; }
  dl { margin: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 20px; }
  dt { font-size: 14px; color: var(--muted); }
  dd { margin: 2px 0 0; font-size: 17px; font-weight: 700; line-height: 1.35; }
  a { color: var(--accent-strong); text-underline-offset: 3px; }
  @container (min-width: 520px) {
    .row { grid-template-columns: minmax(0, 1fr) auto; align-items: center; }
    dl { grid-template-columns: 1.25fr 1.25fr 1fr; }
  }
</style>
