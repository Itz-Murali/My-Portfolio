<script lang="ts">
  import { reveal } from '$lib/actions/reveal';
  import EeveeOverlay from '$lib/components/overlays/EeveeOverlay.svelte';
  import VishnuOverlay from '$lib/components/overlays/VishnuOverlay.svelte';
  import CloudBg from '$lib/components/ui/CloudBg.svelte';
  import Glyph from '$lib/components/ui/Glyph.svelte';
  import HobbyCards from '$lib/components/ui/HobbyCards.svelte';
  import Icon from '$lib/components/ui/Icon.svelte';
  import RandomPhoto from '$lib/components/ui/RandomPhoto.svelte';
  import { actorPhotos, eeveePhotos } from '$lib/data/hobbies';
  import { allProjects } from '$lib/data/projects';
  import { ModalState } from '$lib/state/modal.svelte';

  const story = allProjects.find((project) => project.title === 'Journey Of Professor Eevee');

  const eevee = new ModalState();
  const vishnu = new ModalState();
</script>

{#snippet cover(label: string, onOpen: (event: MouseEvent) => void)}
  <button
    type="button"
    onclick={onOpen}
    aria-haspopup="dialog"
    aria-label={label}
    class="absolute inset-0 z-20 rounded-[22px] focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-amber-300"
  ></button>
{/snippet}

<section use:reveal={0.1} class="py-14 px-4 md:px-8 max-w-5xl mx-auto scroll-reveal">
  <div class="relative isolate text-center mb-8 pt-2">
    <CloudBg />
    <h2 class="text-3xl md:text-5xl font-elegant italic font-bold text-gradient">My Hobbies</h2>
  </div>

  <ul class="stagger mx-auto grid max-w-md grid-cols-3 gap-2 md:max-w-lg">
    <HobbyCards />
  </ul>

  <h3 class="mt-10 mb-4 flex items-center justify-center gap-2 font-elegant italic font-bold text-2xl text-primary">
    <Icon name="Star" weight="duotone" /> Things I'm a Fan Of
  </h3>

  <div class="mx-auto grid max-w-xl grid-cols-2 gap-3">
    <article class="eevee-frame fan-card relative rounded-[22px] p-1 shadow-lg shadow-amber-900/25">
      {@render cover('Open Journey of Professor Eevee', eevee.show)}
      <div class="flex h-full flex-col rounded-[18px] bg-gradient-to-b from-amber-50 to-orange-100 p-2.5 text-amber-950">
        <div class="flex items-center justify-between">
          <h4 class="font-elegant text-lg font-bold italic leading-none">Eevee</h4>
          <Icon name="PawPrint" weight="duotone" class="paw-bounce h-5 w-5 text-amber-700" />
        </div>
        <RandomPhoto photos={eeveePhotos} class="mt-2 aspect-square rounded-xl" />
        <p class="mt-2 font-body text-[11px] leading-snug">I made a whole story website about my favorite Pokémon.</p>
        <span aria-hidden="true" class="mt-auto flex items-center justify-center gap-1 rounded-full bg-amber-800 px-2 py-1.5 font-body text-[10.5px] font-bold text-amber-50">
          <Glyph name="tap" size={10} /> Open the journey
        </span>
      </div>
    </article>

    <article class="film-card fan-card relative flex flex-col overflow-hidden rounded-[22px] p-2.5 text-center text-amber-50 shadow-lg shadow-black/30">
      {@render cover('Open Dr. Vishnuvardhan tribute', vishnu.show)}
      <span aria-hidden="true" class="film-spotlight"></span>
      <div class="relative flex flex-1 flex-col">
        <p class="font-code text-[9px] uppercase tracking-[0.2em] text-amber-300">Kannada Cinema</p>
        <h4 class="mb-2 mt-0.5 font-elegant text-base font-bold italic leading-tight">Dr. Vishnuvardhan</h4>
        <RandomPhoto photos={actorPhotos} class="aspect-square rounded-xl ring-1 ring-amber-300/40" />
        <p class="mt-2 font-body text-[11px] leading-snug text-amber-50/85">A fan of the Kannada legend, Sahasa Simha.</p>
        <span aria-hidden="true" class="mt-auto flex items-center justify-center gap-1 rounded-full bg-amber-300 px-2 py-1.5 font-body text-[10.5px] font-bold text-amber-950">
          <Glyph name="tap" size={10} /> Open the tribute
        </span>
      </div>
    </article>
  </div>

  <EeveeOverlay open={eevee.open} origin={eevee.origin} onClose={eevee.hide} liveUrl={story?.liveUrl} sourceUrl={story?.sourceUrl} />
  <VishnuOverlay open={vishnu.open} origin={vishnu.origin} onClose={vishnu.hide} />
</section>
