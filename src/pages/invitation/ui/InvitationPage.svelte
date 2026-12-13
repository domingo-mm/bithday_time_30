<script>
  import { Facts } from "@/widgets/facts";
  import { Hero } from "@/widgets/hero";
  import { PageFooter } from "@/widgets/page-footer";
  import { RsvpSection } from "@/widgets/rsvp-section";
  import { StickyCta } from "@/widgets/sticky-cta";
  import { asset } from "@/shared/lib/asset.js";
</script>

<div class="binding" style:background-image="url({asset('rysunki/spirala.svg')})" aria-hidden="true"></div>
<main>
  <Hero>{#snippet facts()}<Facts />{/snippet}</Hero>
  <RsvpSection />
</main>
<PageFooter />
<StickyCta after="hero-cta" until="potwierdz" />

<style>
  /* spirala szkicownika: niebieski blat, krawędź kartki i kółka */
  .binding { height: 58px; background-repeat: repeat-x; background-position: center top; position: relative; }
  .binding::before { content: ""; position: absolute; inset: 0 0 auto; height: 24px; z-index: -1; background: var(--blue); border-bottom: 2.5px solid var(--ink); }
</style>
