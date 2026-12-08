<script lang="ts">
  import Glyph from '$lib/components/ui/Glyph.svelte';
  import Modal from '$lib/components/ui/Modal.svelte';
  import { eeveeFacts, evolutions } from '$lib/data/eevee';
  import type { Origin } from '$lib/state/modal.svelte';

  type Props = { open: boolean; origin: Origin; onClose: () => void; liveUrl?: string; sourceUrl?: string };

  let { open, origin, onClose, liveUrl, sourceUrl }: Props = $props();

  const tabs = ['about', 'evolutions'] as const;

  let tab = $state<(typeof tabs)[number]>('about');
  let form = $state(0);
  let burst = $state(0);

  const current = $derived(evolutions[form]);

  const evolve = (i: number) => {
    form = i;
    burst += 1;
  };
</script>

<Modal {open} {origin} {onClose} label="The Journey of Professor Eevee" panelClass="ov-eevee" width="25rem">
  <div style="--d: 0" class="ov-item flex items-center gap-3 pr-10">
    <img src="/eevee/eevee.webp" alt="" width="420" height="402" draggable="false" class="bob h-14 w-14 shrink-0 object-contain drop-shadow-[0_4px_6px_rgba(124,77,255,.35)]" />
    <div class="min-w-0">
      <h2 class="bg-gradient-to-r from-[#ff4081] to-[#7c4dff] bg-clip-text font-body text-[1.35rem] font-extrabold leading-tight tracking-tight text-transparent">The Journey of Professor Eevee</h2>
      <p class="font-body text-[12px] text-[#5b4a85]">A fan-made storybook, built from one dream.</p>
    </div>
  </div>

  <div style="--d: 1" class="ov-item relative mt-4 grid grid-cols-2 rounded-full bg-[#2a1a4a]/10 p-1" role="tablist" aria-label="Sections">
    <span aria-hidden="true" class="seg-thumb absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/2)] rounded-full bg-white shadow" style="transform: translateX({tab === 'about' ? 0 : 100}%)"></span>
    {#each tabs as id (id)}
      <button type="button" role="tab" aria-selected={tab === id} onclick={() => (tab = id)} class="relative z-10 rounded-full py-2 font-body text-[13px] font-bold capitalize transition-colors {tab === id ? 'text-[#7c4dff]' : 'text-[#5b4a85]'}">
        {id}
      </button>
    {/each}
  </div>

  <div style="--d: 2" class="ov-item mt-4 min-h-[17.5rem]">
    {#if tab === 'about'}
      <div class="fade-swap">
        <p class="font-body text-[14px] leading-relaxed text-[#3d2c63]">
          One night I dreamed of a mysterious Pokémon called <b class="text-[#7c4dff]">Euvee</b>, with healing powers, standing beside <b class="text-[#7c4dff]">Professor Eevee</b> and the ever-loyal <b class="text-[#7c4dff]">Eevee</b>. It felt so real that I turned it into a website.
        </p>
        <p class="mt-2.5 font-body text-[13px] leading-relaxed text-[#5b4a85]">It's about destiny, bond, adventure and the courage to follow your imagination.</p>
        <dl class="mt-4 grid grid-cols-2 gap-2">
          {#each eeveeFacts as [key, value] (key)}
            <div class="rounded-xl bg-white/70 px-3 py-2 ring-1 ring-[#7c4dff]/10">
              <dt class="font-code text-[9.5px] uppercase tracking-wider text-[#7c4dff]/80">{key}</dt>
              <dd class="font-body text-[12.5px] font-bold leading-tight text-[#2a1a4a]">{value}</dd>
            </div>
          {/each}
        </dl>
      </div>
    {:else}
      <div>
        <div class="relative mx-auto flex h-44 w-full items-center justify-center overflow-hidden rounded-2xl" style="background: radial-gradient(circle at 50% 55%, {current.color}66, transparent 68%); transition: background .6s ease">
          {#key burst}
            <span aria-hidden="true" class="evo-ring absolute h-32 w-32 rounded-full border-2" style="border-color: {current.color}"></span>
          {/key}
          {#key current.id}
            <img src="/eevee/{current.id}.webp" alt={current.name} draggable="false" class="evo-pop relative max-h-36 w-auto max-w-[75%] object-contain drop-shadow-[0_10px_14px_rgba(40,20,80,.25)]" />
          {/key}
        </div>
        <div class="mt-2 text-center">
          {#key current.id}
            <p class="fade-swap font-body text-xl font-extrabold" style="color: {current.color === '#eab308' ? '#a16207' : current.color}">{current.name}</p>
          {/key}
          <p class="font-body text-[12.5px] text-[#4a3877]">{current.type} type · {current.how}</p>
        </div>
        <ul class="mt-3 flex flex-wrap justify-center gap-1.5">
          {#each evolutions as item, i (item.id)}
            <li>
              <button
                type="button"
                onclick={() => evolve(i)}
                aria-label={item.name}
                aria-pressed={i === form}
                class="press flex h-10 w-10 items-center justify-center rounded-full bg-white/80 transition-all {i === form ? 'scale-110 shadow-lg' : 'opacity-80'}"
                style={i === form ? `box-shadow: 0 0 0 2px ${item.color}, 0 6px 14px ${item.color}55` : undefined}
              >
                <img src="/eevee/{item.id}.webp" alt="" draggable="false" class="h-7 w-7 object-contain" />
              </button>
            </li>
          {/each}
        </ul>
      </div>
    {/if}
  </div>

  {#if liveUrl}
    <div style="--d: 3" class="ov-item mt-4 flex gap-2">
      <a href={liveUrl} target="_blank" rel="noopener noreferrer" class="press flex flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#ff4081] to-[#7c4dff] px-4 py-2.5 font-body text-[13px] font-bold text-white shadow-md">
        Visit the website <Glyph name="arrow" size={14} />
      </a>
      {#if sourceUrl}
        <a href={sourceUrl} target="_blank" rel="noopener noreferrer" class="press flex items-center justify-center gap-1.5 rounded-full border border-[#7c4dff]/40 px-4 py-2.5 font-body text-[13px] font-bold text-[#5b2fd0]">Source</a>
      {/if}
    </div>
  {/if}
</Modal>
