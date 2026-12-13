<script>
  import { texts } from "@/entities/event";
  import { GuestCounter } from "@/entities/guest";
  import { AddToCalendar } from "@/features/add-to-calendar";
  import { asset } from "@/shared/lib/asset.js";
  import { Button, Emphasis } from "@/shared/ui";
  import PhotoStrip from "./PhotoStrip.svelte";

  /** facts: miejsce na kartę „Kiedy / Gdzie” (na telefonie ląduje nad zdjęciami) */
  let { facts } = $props();
  const t = texts.hero;
</script>

<section class="hero wrap">
  <div class="text">
    <p class="over">{t.nadtytul}</p>
    <h1 style:--underline="url({asset('rysunki/podkreslenie.svg')})"><Emphasis text={t.naglowek} /></h1>
    <p class="motto">{t.motto}</p>
    <p class="lead">{t.opis}</p>
    <div class="cta" id="hero-cta">
      <Button href="#potwierdz">{t.przyciskGlowny}</Button>
      <AddToCalendar label={t.przyciskKalendarz} />
    </div>
    <GuestCounter />
  </div>
  <div class="facts">{@render facts()}</div>
  <div class="scene">
    <img class="booth" src={asset("rysunki/budka.svg")} alt="Rysunek fotobudki: spod zasłonki wystają trzy nogi w wielkich butach" width="600" height="810" />
    <div class="strip"><PhotoStrip /></div>
  </div>
</section>

<style>
  .hero { display: grid; grid-template-columns: minmax(0, 1fr); gap: 36px; padding-block: 26px 64px; }
  .over { margin: 0; font-size: 13px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: var(--accent-strong); }
  h1 { margin: 12px 0 clamp(22px, 2.6vw, 34px); font: 400 clamp(44px, 6.3vw, 84px)/1 var(--display); letter-spacing: -0.01em; }
  h1 :global(em) { color: var(--accent); background: var(--underline) 0 100% / 100% 0.2em no-repeat; padding-bottom: 0.14em; }
  .motto { display: flex; align-items: center; gap: 12px; margin: 0 0 12px; font: italic 400 clamp(22px, 2.5vw, 29px)/1.2 var(--display); }
  .motto::before { content: ""; flex: none; width: 34px; height: 3px; background: var(--accent); border-radius: 60% 40% 70% 30%; }
  .lead { margin: 0; max-width: 42ch; font-size: 18px; color: var(--muted); }
  .cta { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 24px; }

  .scene { position: relative; width: min(100%, 430px); margin: 0 auto; display: flex; justify-content: flex-end; align-items: flex-end; }
  .booth { position: absolute; left: -5%; bottom: -10px; width: 70%; height: auto; }
  .strip { position: relative; width: 46%; min-width: 186px; margin-right: 10px; }

  @media (min-width: 960px) {
    .hero { grid-template-columns: minmax(0, 1fr) minmax(0, 500px); column-gap: 48px; align-items: center; padding-block: 34px 84px; }
    .text { align-self: end; }
    .facts { align-self: start; }
    .scene { grid-column: 2; grid-row: 1 / span 2; width: 100%; }
    .booth { width: 84%; left: -7%; }
    .over { letter-spacing: 0.14em; }
    .strip { width: 190px; }
  }
</style>
