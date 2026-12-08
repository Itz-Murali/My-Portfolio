<script lang="ts">
  import Glyph from '$lib/components/ui/Glyph.svelte';
  import Modal from '$lib/components/ui/Modal.svelte';
  import { VISHNU_SITE, films, timeline, vishnuTabs, type VishnuTab } from '$lib/data/vishnu';
  import type { Origin } from '$lib/state/modal.svelte';

  type Props = { open: boolean; origin: Origin; onClose: () => void };

  let { open, origin, onClose }: Props = $props();

  let tab = $state<VishnuTab>('films');
  let index = $state(0);
  let direction = $state(1);

  const film = $derived(films[index]);
  const tabIndex = $derived(vishnuTabs.findIndex((item) => item.id === tab));
  const pad = (value: number) => String(value).padStart(2, '0');

  const go = (next: number) => {
    direction = next > index ? 1 : -1;
    index = (next + films.length) % films.length;
  };
</script>

<Modal {open} {origin} {onClose} label="Dr. Vishnuvardhan" panelClass="ov-cinema" width="25rem">
  <div style="--d: 0" class="ov-item pr-10">
    <p class="font-code text-[11px] uppercase tracking-[0.3em] text-[#c5a46d]">Kannada Cinema <span class="ml-2 font-body normal-case tracking-normal" lang="kn">ವಿಷ್ಣುವರ್ಧನ್</span></p>
    <h2 class="mt-1 font-body text-[1.75rem] font-extrabold leading-none tracking-tight text-[#f3eee5]">Dr. Vishnuvardhan</h2>
    <div class="gold-rule mt-3 h-px w-full bg-gradient-to-r from-[#c5a46d] via-[#c5a46d]/40 to-transparent"></div>
  </div>

  <div style="--d: 1" class="ov-item relative mt-3 grid grid-cols-3 border-b border-white/10" role="tablist" aria-label="Sections">
    <span aria-hidden="true" class="seg-thumb absolute bottom-[-1px] left-0 h-px w-1/3 bg-[#c5a46d]" style="transform: translateX({tabIndex * 100}%)"></span>
    {#each vishnuTabs as item (item.id)}
      <button type="button" role="tab" aria-selected={tab === item.id} onclick={() => (tab = item.id)} class="py-2.5 font-code text-[11px] uppercase tracking-[0.2em] transition-colors {tab === item.id ? 'text-[#c5a46d]' : 'text-[#a6a19a]'}">
        {item.label}
      </button>
    {/each}
  </div>

  <div style="--d: 2" class="ov-item mt-4 min-h-[17rem]">
    {#if tab === 'films'}
      <div>
        {#key index}
          <div class="fade-swap flex gap-4" style="--dir: {direction}">
            <div class="poster-in w-[8.2rem] shrink-0 overflow-hidden rounded-sm ring-1 ring-[#c5a46d]/40">
              <img src="/vishnu/{film.img}.webp" alt="{film.title} ({film.year}) poster" draggable="false" class="aspect-[3/4] w-full bg-[#171717] object-cover" />
            </div>
            <div class="min-w-0 flex-1">
              <p class="font-code text-[10px] uppercase tracking-[0.22em] text-[#a6a19a]">Film {pad(index + 1)}</p>
              <h3 class="mt-1 font-body text-xl font-bold leading-tight text-[#f3eee5]">{film.title}</h3>
              <dl class="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 font-code text-[11px]">
                <dt class="text-[#c5a46d]">Year</dt>
                <dd class="text-[#e6e0d4]">{film.year}</dd>
                <dt class="text-[#c5a46d]">Genre</dt>
                <dd class="text-[#e6e0d4]">{film.genre}</dd>
                {#if film.role}
                  <dt class="text-[#c5a46d]">Role</dt>
                  <dd class="text-[#e6e0d4]">{film.role}</dd>
                {/if}
              </dl>
              <p class="mt-2.5 font-body text-[12.5px] leading-relaxed text-[#bdb7ac]">{film.note}</p>
            </div>
          </div>
        {/key}
        <div class="mt-4 flex items-center justify-between">
          <button type="button" onclick={() => go(index - 1)} aria-label="Previous film" class="press flex h-9 w-9 items-center justify-center rounded-full border border-[#c5a46d]/50 text-[#c5a46d]"><Glyph name="chevron" dir="left" size={16} /></button>
          <p class="font-code text-[11px] text-[#a6a19a]">{pad(index + 1)} / {pad(films.length)}</p>
          <button type="button" onclick={() => go(index + 1)} aria-label="Next film" class="press flex h-9 w-9 items-center justify-center rounded-full bg-[#c5a46d] text-[#090909]"><Glyph name="chevron" size={16} /></button>
        </div>
      </div>
    {:else if tab === 'life'}
      <div class="flex gap-4">
        <img src="/vishnu/young.webp" alt="Young Vishnuvardhan" draggable="false" class="poster-in hidden aspect-[3/4] w-24 shrink-0 self-start rounded-sm object-cover ring-1 ring-[#c5a46d]/40 min-[380px]:block" />
        <ol class="relative flex-1 border-l border-[#c5a46d]/30 pl-4">
          {#each timeline as [year, text], n (year)}
            <li class="tl-in relative pb-3 last:pb-0" style="animation-delay: {n * 70}ms">
              <span aria-hidden="true" class="absolute -left-[1.32rem] top-1.5 h-2 w-2 rounded-full bg-[#c5a46d]"></span>
              <p class="font-code text-[11px] text-[#c5a46d]">{year}</p>
              <p class="font-body text-[12.5px] leading-snug text-[#d6d0c4]">{text}</p>
            </li>
          {/each}
        </ol>
      </div>
    {:else}
      <div class="flex gap-4">
        <img src="/vishnu/memorial.webp" alt="The memorial near Mysuru" draggable="false" class="poster-in aspect-[3/4] w-[8.2rem] shrink-0 self-start rounded-sm object-cover ring-1 ring-[#c5a46d]/40" />
        <div class="fade-swap">
          <p class="font-code text-[10px] uppercase tracking-[0.22em] text-[#a6a19a]">Legacy</p>
          <p class="mt-1 font-body text-lg font-bold leading-snug text-[#f3eee5]">Remembered as Sahasa Simha, the lion of courage.</p>
          <p class="mt-2 font-body text-[12.5px] leading-relaxed text-[#bdb7ac]">
            A memorial near Mysuru was inaugurated in 2023, and the Karnataka Ratna was announced posthumously in 2025. He appeared in roughly 220 films across five languages.
          </p>
        </div>
      </div>
    {/if}
  </div>

  <div style="--d: 3" class="ov-item mt-4">
    <a href={VISHNU_SITE} target="_blank" rel="noopener noreferrer" class="press flex items-center justify-center gap-1.5 rounded-sm bg-[#c5a46d] px-4 py-3 font-code text-[11.5px] font-bold uppercase tracking-[0.18em] text-[#090909]">
      Visit the tribute website <Glyph name="arrow" size={14} />
    </a>
    <p class="mt-2 text-center font-code text-[10px] text-[#a6a19a]/70">dr-vishnuvardhan.vercel.app</p>
  </div>
</Modal>
