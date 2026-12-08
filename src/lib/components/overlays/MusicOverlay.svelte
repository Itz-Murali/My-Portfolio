<script lang="ts">
  import { onMount } from 'svelte';
  import { TrackPlayer } from '$lib/audio/trackPlayer';
  import Glyph from '$lib/components/ui/Glyph.svelte';
  import Modal from '$lib/components/ui/Modal.svelte';
  import MoodVisualizer from '$lib/components/ui/MoodVisualizer.svelte';
  import { tracks } from '$lib/data/tracks';
  import type { Origin } from '$lib/state/modal.svelte';
  import { clock } from '$lib/utils/clock';

  type Props = { open: boolean; origin: Origin; onClose: () => void };

  let { open, origin, onClose }: Props = $props();

  const RING = 2 * Math.PI * 26;

  let index = $state(0);
  let playing = $state(false);
  let failed = $state(false);
  let player = $state.raw<TrackPlayer | null>(null);
  let progressClock = $state({ t: 0, d: 0 });
  let engine: TrackPlayer | null = null;

  const track = $derived(tracks[index]);
  const progress = $derived(progressClock.d ? Math.min(1, progressClock.t / progressClock.d) : 0);
  const sheetStyle = $derived(`--m1: ${track.bg[0]}; --m2: ${track.bg[1]}; --m3: ${track.bg[2]}`);

  $effect(() => {
    if (open) return;
    engine?.pause();
    playing = false;
  });

  onMount(
    () => () => {
      engine?.dispose();
      engine = null;
    }
  );

  $effect(() => {
    if (!playing || !open) return;
    const timer = window.setInterval(() => {
      if (!engine) return;
      progressClock = { t: engine.time, d: engine.length };
      if (engine.failed) {
        failed = true;
        playing = false;
      }
    }, 250);
    return () => window.clearInterval(timer);
  });

  const toggle = async () => {
    try {
      if (!engine) {
        engine = new TrackPlayer();
        player = engine;
      }
      if (engine.playing) {
        engine.pause();
        playing = false;
      } else {
        failed = false;
        await engine.play(tracks[index].src);
        playing = true;
      }
    } catch {
      failed = true;
      playing = false;
    }
  };

  const choose = (i: number) => {
    if (i === index) return;
    index = i;
    progressClock = { t: 0, d: 0 };
    engine?.change(tracks[i].src);
  };
</script>

<Modal {open} {origin} {onClose} label="Listening to music" panelClass="ov-music" width="25rem" {sheetStyle}>
  {#snippet backdrop()}
    <div aria-hidden="true" class="mood-bg"></div>
  {/snippet}

  <div style="--d: 0" class="ov-item pr-10">
    <h2 class="font-body text-2xl font-extrabold tracking-tight text-white">Listening to Music</h2>
  </div>

  <div style="--d: 1" class="ov-item relative mx-auto mt-2 w-full max-w-[19rem]">
    <MoodVisualizer engine={player} look={track.look} active={open} photo="/hobby/music.webp" />
  </div>

  <div style="--d: 2" class="ov-item mt-1 flex items-center gap-4">
    <button
      type="button"
      onclick={toggle}
      aria-label={playing ? 'Pause' : 'Play'}
      class="press relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-slate-900 shadow-[0_8px_30px_-6px_rgb(0_0_0/.6)] transition-transform"
    >
      <svg viewBox="0 0 56 56" aria-hidden="true" class="pointer-events-none absolute inset-0 -rotate-90">
        <circle cx="28" cy="28" r="26" fill="none" stroke="rgb(15 23 42 / .12)" stroke-width="2" />
        <circle
          cx="28"
          cy="28"
          r="26"
          fill="none"
          stroke="var(--m3)"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-dasharray={RING}
          stroke-dashoffset={RING * (1 - progress)}
          style="transition: stroke-dashoffset .3s linear"
        />
      </svg>
      <Glyph name={playing ? 'pause' : 'play'} size={22} />
    </button>
    <div class="min-w-0 flex-1">
      <p class="font-code text-[10px] uppercase tracking-[0.22em] text-white/60">{failed ? 'could not load' : playing ? 'now playing' : 'ready'}</p>
      <h3 class="truncate font-body text-[1.3rem] font-extrabold leading-tight tracking-tight" aria-label={track.title}>
        {#each track.title.split('') as char, i (`${track.id}${i}`)}
          <span aria-hidden="true" class="letter" style="animation-delay: {i * 35}ms">{char === ' ' ? '\u00a0' : char}</span>
        {/each}
      </h3>
      {#key track.id}
        <p class="fade-swap truncate font-body text-[12.5px] text-white/75">{track.artist}</p>
      {/key}
    </div>
    <p class="shrink-0 self-end pb-1 font-code text-[10.5px] tabular-nums text-white/60">{clock(progressClock.t)}</p>
  </div>

  <ul style="--d: 3" class="ov-item mt-4 grid grid-cols-2 gap-2">
    {#each tracks as item, i (item.id)}
      {@const on = i === index}
      <li>
        <button
          type="button"
          onclick={() => choose(i)}
          aria-pressed={on}
          class="press flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left transition-all duration-300 {on ? 'bg-white text-slate-900 shadow-lg' : 'bg-black/30 text-white ring-1 ring-white/15'}"
        >
          <span aria-hidden="true" class="flex h-4 w-3.5 shrink-0 items-end gap-[2px]">
            {#each [0, 1, 2] as n (n)}
              <span
                class="hobby-eq w-full rounded-t {on ? 'bg-slate-900' : 'bg-white/40'}"
                style="animation-delay: {-n * 0.2}s; animation-duration: {0.6 + n * 0.15}s; animation-play-state: {on && playing ? 'running' : 'paused'}"
              ></span>
            {/each}
          </span>
          <span class="min-w-0">
            <span class="block truncate font-body text-[12px] font-extrabold leading-tight">{item.title}</span>
            <span class="block truncate font-body text-[10.5px] {on ? 'text-slate-600' : 'text-white/60'}">{item.artist.split(' · ')[0]}</span>
          </span>
        </button>
      </li>
    {/each}
  </ul>

  <p style="--d: 4" class="ov-item mt-3 text-center font-code text-[10.5px] text-white/50">
    {failed ? 'This song could not be loaded.' : 'My favourite songs, looped. Pick one.'}
  </p>
</Modal>
