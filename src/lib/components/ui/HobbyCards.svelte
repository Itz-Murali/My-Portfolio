<script lang="ts">
  import { tilt } from '$lib/actions/tilt';
  import Glyph from '$lib/components/ui/Glyph.svelte';
  import CodingOverlay from '$lib/components/overlays/CodingOverlay.svelte';
  import MusicOverlay from '$lib/components/overlays/MusicOverlay.svelte';
  import SleepingOverlay from '$lib/components/overlays/SleepingOverlay.svelte';
  import { ModalState } from '$lib/state/modal.svelte';

  const shell = 'hobby-card relative isolate overflow-hidden flex flex-col items-center text-center rounded-2xl px-1.5 pb-2.5 text-white shadow-md';
  const stage = 'relative flex h-[4.6rem] sm:h-24 w-full items-end justify-center';
  const photo = 'hobby-photo relative h-full w-auto max-w-full object-contain drop-shadow-[0_4px_6px_rgba(0,0,0,0.35)]';

  const codeLines = ['const hobby = "code";', 'while (alive) {', '  build(ideas);', '  ship();', '}', 'git push origin main', 'npm run dev', '<App />', 'return fun;'].join('\n');
  const codeScroll = `${codeLines}\n${codeLines}`;

  const codeGlyphs = [
    { c: '{ }', style: 'left: 4%; animation-delay: 0s' },
    { c: '</>', style: 'right: 4%; animation-delay: -1.4s' }
  ];
  const notes = [
    { c: '♪', style: 'left: 6%; animation-delay: 0s' },
    { c: '♫', style: 'right: 6%; animation-delay: -1.3s' }
  ];
  const stars = [
    { top: '8%', left: '10%', size: 2 }, { top: '16%', left: '34%', size: 2 }, { top: '6%', left: '56%', size: 2 },
    { top: '30%', left: '6%', size: 2 }, { top: '26%', left: '88%', size: 3 }, { top: '14%', left: '72%', size: 2 }
  ];

  const coding = new ModalState();
  const music = new ModalState();
  const sleeping = new ModalState();
</script>

{#snippet opener(label: string, onOpen: (event: MouseEvent) => void)}
  <button
    type="button"
    onclick={onOpen}
    aria-haspopup="dialog"
    aria-label={label}
    class="absolute inset-0 z-20 rounded-2xl focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-white/80"
  ></button>
{/snippet}

{#snippet chip(extra: string)}
  <span aria-hidden="true" class="hobby-chip mt-1.5 inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ring-1 ring-white/30 backdrop-blur {extra}">
    <Glyph name="tap" size={9} /> Tap
  </span>
{/snippet}

<li use:tilt style="--i: 0" class="{shell} pt-1.5 bg-slate-950 shadow-cyan-500/25 ring-1 ring-cyan-400/40">
  {@render opener('Open Coding details', coding.show)}
  <div aria-hidden="true" class="absolute inset-0 -z-10 overflow-hidden">
    <div class="hobby-code absolute inset-x-0 top-0 whitespace-pre px-2 text-left font-code text-[8px] leading-3 text-cyan-300/25">{codeScroll}</div>
    <div class="absolute inset-0 bg-gradient-to-t from-indigo-700/60 via-transparent to-transparent"></div>
  </div>
  <div aria-hidden="true" class="flex w-full items-center gap-1 pb-0.5">
    <span class="h-1.5 w-1.5 rounded-full bg-rose-400"></span>
    <span class="h-1.5 w-1.5 rounded-full bg-amber-300"></span>
    <span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
  </div>
  <div class={stage}>
    {#each codeGlyphs as glyph (glyph.c)}
      <span aria-hidden="true" class="hobby-note absolute bottom-6 font-code text-[10px] font-bold text-cyan-300" style={glyph.style}>{glyph.c}</span>
    {/each}
    <img src="/hobby/coding.webp" alt="Anime boy coding on a glowing cat laptop" width="444" height="480" loading="lazy" decoding="async" draggable="false" class={photo} />
  </div>
  <h3 class="mt-1.5 font-code text-[11px] font-bold text-cyan-200">Coding</h3>
  <p class="mt-0.5 font-code text-[9px] leading-tight text-white/75">Building for fun.</p>
  {@render chip('font-code text-cyan-100')}
</li>
<CodingOverlay open={coding.open} origin={coding.origin} onClose={coding.hide} />

<li use:tilt style="--i: 1" class="{shell} pt-2 bg-gradient-to-br from-fuchsia-600 via-pink-500 to-rose-500 shadow-pink-500/30">
  {@render opener('Open Listening to Music details', music.show)}
  <div aria-hidden="true" class="absolute inset-x-0 bottom-0 -z-10 flex h-10 items-end gap-[2px] px-1.5">
    {#each { length: 12 } as _, n}
      <span class="hobby-eq flex-1 rounded-t bg-white/25" style="animation-delay: {-n * 0.17}s; animation-duration: {0.7 + (n % 4) * 0.15}s"></span>
    {/each}
  </div>
  <div class={stage}>
    <span aria-hidden="true" class="hobby-vinyl absolute inset-0 m-auto h-[4.4rem] w-[4.4rem] sm:h-24 sm:w-24 rounded-full"></span>
    <span aria-hidden="true" class="hobby-pulse absolute inset-0 m-auto h-[4.4rem] w-[4.4rem] sm:h-24 sm:w-24 rounded-full border-2 border-white/40"></span>
    {#each notes as note (note.c)}
      <span aria-hidden="true" class="hobby-note absolute bottom-4 text-sm font-bold text-white" style={note.style}>{note.c}</span>
    {/each}
    <img src="/hobby/music.webp" alt="Anime boy listening to music with cat headphones" width="424" height="480" loading="lazy" decoding="async" draggable="false" class={photo} />
  </div>
  <h3 class="mt-1.5 font-body text-[11px] font-extrabold uppercase leading-tight tracking-wide">Music</h3>
  <p class="mt-0.5 font-body text-[9.5px] leading-tight text-white/90">Good songs, good mood.</p>
  {@render chip('')}
</li>
<MusicOverlay open={music.open} origin={music.origin} onClose={music.hide} />

<li use:tilt style="--i: 2" class="{shell} pt-2 bg-gradient-to-b from-indigo-800 via-indigo-950 to-slate-900 shadow-indigo-700/30">
  {@render opener('Open Sleeping details', sleeping.show)}
  <div aria-hidden="true" class="absolute inset-0 -z-10 overflow-hidden">
    {#each stars as star, n}
      <span class="hobby-star absolute rounded-full bg-white" style="top: {star.top}; left: {star.left}; width: {star.size}px; height: {star.size}px; animation-delay: {-n * 0.55}s"></span>
    {/each}
    <span class="hobby-moon absolute right-2 top-2 h-5 w-5 rounded-full shadow-[inset_-5px_-1px_0_0_#fde68a]"></span>
  </div>
  <div class={stage}>
    {#each ['z', 'Z'] as letter, n (letter)}
      <span aria-hidden="true" class="zzz absolute font-script text-base text-indigo-100" style="right: {16 + n * 11}%; top: 30%; animation-delay: {-n * 1.3}s">{letter}</span>
    {/each}
    <img src="/hobby/sleeping.webp" alt="Anime boy sleeping with his cheek on his hand" width="405" height="480" loading="lazy" decoding="async" draggable="false" class={photo} />
  </div>
  <h3 class="mt-1.5 font-script text-base leading-tight text-indigo-100">Sleeping</h3>
  <p class="mt-0.5 font-body text-[9.5px] leading-tight text-indigo-100/85">Recharging.</p>
  {@render chip('')}
</li>
<SleepingOverlay open={sleeping.open} origin={sleeping.origin} onClose={sleeping.hide} />
