<script>
  import { texts } from "@/entities/event";
  import { AddToCalendar } from "@/features/add-to-calendar";
  import { Rsvp } from "@/features/rsvp";
  import { asset } from "@/shared/lib/asset.js";
  import { Emphasis, Paper } from "@/shared/ui";
  const t = texts.formularz;
</script>

<section id="potwierdz">
  <div class="wrap grid">
    <div class="intro">
      <div>
        <h2>{t.naglowek}</h2>
        <p><Emphasis text={t.opis} /></p>
      </div>
      <img src={asset("rysunki/tort.svg")} alt="" width="440" height="420" loading="lazy" />
    </div>
    <Paper>
      <Rsvp>
        {#snippet calendar()}<AddToCalendar label={texts.poWyslaniu.kalendarz} variant="primary" />{/snippet}
      </Rsvp>
    </Paper>
  </div>
</section>

<style>
  section { background: var(--blue-pale); border-top: 2.5px solid var(--ink); padding-block: clamp(40px, 6vw, 80px) 110px; }
  .grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 28px; }
  .intro { display: grid; grid-template-columns: minmax(0, 1fr) 112px; align-items: center; gap: 12px; }
  h2 { margin: 0 0 12px; font: 400 clamp(36px, 5vw, 60px)/1 var(--display); }
  p { margin: 0; max-width: 36ch; font-size: 18px; color: #4d433b; }
  p :global(em) { font-style: normal; font-weight: 700; color: var(--ink); white-space: nowrap; }
  img { width: 100%; height: auto; }
  @media (min-width: 900px) {
    .grid { grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr); gap: 56px; align-items: start; }
    .intro { position: sticky; top: 40px; grid-template-columns: minmax(0, 1fr); gap: 30px; }
    img { max-width: 400px; }
  }
</style>
