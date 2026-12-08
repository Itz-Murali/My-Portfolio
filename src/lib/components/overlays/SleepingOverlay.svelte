<script lang="ts">
  import { onMount } from 'svelte';
  import { NightMixer, type Channel } from '$lib/audio/nightMixer';
  import Glyph from '$lib/components/ui/Glyph.svelte';
  import Modal from '$lib/components/ui/Modal.svelte';
  import { sleepChannels, sleepTimers } from '$lib/data/hobbies';
  import type { Origin } from '$lib/state/modal.svelte';
  import { clock } from '$lib/utils/clock';

  type Props = { open: boolean; origin: Origin; onClose: () => void };

  let { open, origin, onClose }: Props = $props();

  const DROPS = 44;
  const STARS = [[14, 12], [30, 22], [48, 9], [62, 26], [74, 14], [88, 30], [38, 34], [20, 40]];
  const FLIES = [[12, 66, 0], [26, 78, 1.1], [44, 72, 2.3], [63, 80, 0.6], [78, 68, 1.8], [90, 76, 2.9], [55, 62, 3.4]];

  let levels = $state<Record<Channel, number>>({ rain: 0.6, wind: 0.25, crickets: 0.3 });
  let playing = $state(false);
  let failed = $state(false);
  let minutes = $state(0);
  let left = $state(0);
  let mixer: NightMixer | null = null;
  let deadline = 0;

  const stopAll = (seconds = 0.4) => {
    mixer?.stop(seconds);
    playing = false;
    left = 0;
    deadline = 0;
  };

  $effect(() => {
    if (!open) stopAll(0.25);
  });

  onMount(
    () => () => {
      mixer?.dispose();
      mixer = null;
    }
  );

  $effect(() => {
    if (!playing || !minutes) return;
    deadline = Date.now() + minutes * 60_000;
    left = minutes * 60;
    const id = window.setInterval(() => {
      const remaining = Math.max(0, Math.round((deadline - Date.now()) / 1000));
      left = remaining;
      if (remaining <= 0) {
        window.clearInterval(id);
        mixer?.stop(6);
        playing = false;
        minutes = 0;
      }
    }, 500);
    return () => window.clearInterval(id);
  });

  const toggle = async () => {
    try {
      if (!mixer) mixer = new NightMixer();
      if (playing) {
        stopAll();
      } else {
        failed = false;
        (Object.keys(levels) as Channel[]).forEach((channel) => mixer?.set(channel, levels[channel]));
        await mixer.start();
        playing = true;
      }
    } catch {
      failed = true;
    }
  };

  const setLevel = (channel: Channel, value: number) => {
    levels[channel] = value;
    mixer?.set(channel, value);
  };
</script>

<Modal {open} {origin} {onClose} label="Sleeping" panelClass="ov-sleeping" width="25rem">
  <h2 style="--d: 0" class="ov-item pr-10 font-body text-2xl font-extrabold tracking-tight text-white">Sleeping</h2>

  <div style="--d: 1" class="ov-item relative mt-3 aspect-[16/10] overflow-hidden rounded-2xl bg-gradient-to-b from-[#0a0c2c] via-[#141a4a] to-[#1d2358] ring-1 ring-white/10">
    {#each STARS as [x, y], i}
      <span aria-hidden="true" class="hobby-star absolute h-[3px] w-[3px] rounded-full bg-white" style="left: {x}%; top: {y}%; animation-delay: {-i * 0.6}s"></span>
    {/each}
    <span aria-hidden="true" class="absolute right-[9%] top-[10%] h-9 w-9 rounded-full bg-[#fde68a] shadow-[0_0_34px_6px_rgb(253_230_138/.35)]"></span>

    {#each [0, 1] as n (n)}
      <span
        aria-hidden="true"
        class="cloud-drift absolute h-9 w-40 rounded-full bg-[#2a3170]/60 blur-xl"
        style="top: {10 + n * 18}%; animation-duration: {52 - levels.wind * 40 + n * 9}s; animation-delay: {-n * 20}s"
      ></span>
    {/each}

    {#each { length: DROPS } as _, i}
      <span
        aria-hidden="true"
        class="rain-drop absolute top-0 h-4 w-px bg-gradient-to-b from-transparent to-sky-200/80 transition-opacity duration-500"
        style="left: {(i * 97) % 100}%; opacity: {i / DROPS < levels.rain ? 0.85 : 0}; animation-duration: {0.5 + (i % 5) * 0.13}s; animation-delay: {-((i * 0.37) % 1.4)}s"
      ></span>
    {/each}

    {#each FLIES as [x, y, d], i}
      <span
        aria-hidden="true"
        class="firefly absolute h-1.5 w-1.5 rounded-full bg-lime-200 transition-opacity duration-500"
        style="left: {x}%; top: {y}%; animation-delay: {-d}s; opacity: {i / FLIES.length < levels.crickets ? 1 : 0}"
      ></span>
    {/each}

    <img src="/hobby/sleeping.webp" alt="Anime boy sleeping with his cheek on his hand" width="405" height="480" draggable="false" class="absolute bottom-0 left-1/2 h-[66%] w-auto -translate-x-1/2 object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,.5)]" />
    <div aria-hidden="true" class="absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-[#070818] to-transparent"></div>
  </div>

  <div style="--d: 2" class="ov-item mt-4 flex items-center gap-4">
    <button type="button" onclick={toggle} aria-label={playing ? 'Pause night sounds' : 'Play night sounds'} class="press flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-slate-900 shadow-[0_8px_24px_-6px_rgb(0_0_0/.6)]">
      <Glyph name={playing ? 'pause' : 'play'} size={20} />
    </button>
    <div>
      <p class="font-body text-[14px] font-extrabold text-white">Mix a night</p>
      <p class="font-code text-[10.5px] text-indigo-200/60">{failed ? 'Audio is not available here.' : playing ? 'playing, move the sliders' : 'press play, then blend'}</p>
    </div>
  </div>

  <ul style="--d: 3" class="ov-item mt-4 space-y-3.5">
    {#each sleepChannels as channel (channel.id)}
      <li>
        <div class="mb-1.5 flex items-baseline justify-between">
          <label for="night-{channel.id}" class="font-body text-[12.5px] font-bold text-indigo-50">{channel.label}</label>
          <span class="font-code text-[10.5px] tabular-nums text-indigo-200/60">{Math.round(levels[channel.id] * 100)}</span>
        </div>
        <input
          id="night-{channel.id}"
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={levels[channel.id]}
          oninput={(event) => setLevel(channel.id, Number(event.currentTarget.value))}
          class="slider"
          style="--a: {channel.a}; --b: {channel.b}"
        />
      </li>
    {/each}
  </ul>

  <div style="--d: 4" class="ov-item mt-4 flex items-center justify-between gap-2">
    <div class="flex gap-1.5" role="group" aria-label="Sleep timer">
      {#each sleepTimers as value (value)}
        <button type="button" onclick={() => (minutes = value)} aria-pressed={minutes === value} class="press rounded-full px-3 py-1.5 font-code text-[11px] transition-colors {minutes === value ? 'bg-indigo-200 text-slate-900' : 'bg-white/10 text-indigo-100 ring-1 ring-white/15'}">
          {value === 0 ? 'No timer' : `${value} min`}
        </button>
      {/each}
    </div>
    <p class="font-code text-[11px] tabular-nums text-indigo-200/70">{playing && minutes ? clock(left) : ''}</p>
  </div>
  <p style="--d: 5" class="ov-item mt-3 font-code text-[10px] text-indigo-200/45">Every sound is generated live in your browser. No audio files.</p>
</Modal>
