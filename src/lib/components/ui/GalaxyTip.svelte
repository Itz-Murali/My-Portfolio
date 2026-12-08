<script lang="ts">
  import { onMount } from 'svelte';
  import Icon from '$lib/components/ui/Icon.svelte';
  import type { PhosphorName } from '$lib/icons';

  const KEY = 'galaxy-tip-seen';

  const tips: { icon: PhosphorName; title: string; text: string }[] = [
    { icon: 'ArrowsHorizontal', title: 'Spin', text: 'Swipe or drag sideways to rotate the galaxy.' },
    { icon: 'HandPointing', title: 'Explore', text: 'Tap a planet or use the arrows to visit a project.' },
    { icon: 'MagnifyingGlassPlus', title: 'Zoom', text: 'Pinch or use the + and - buttons.' },
    { icon: 'Planet', title: 'Poke', text: 'Tap the black hole in the middle. Something happens.' },
    { icon: 'Planet', title: 'Open', text: 'Tap the card below the galaxy for project details.' }
  ];

  let open = $state(false);

  onMount(() => {
    try {
      open = localStorage.getItem(KEY) !== '1';
    } catch {
      open = true;
    }
  });

  const dismiss = () => {
    open = false;
    try {
      localStorage.setItem(KEY, '1');
    } catch {}
  };
</script>

{#if open}
  <div role="region" aria-label="How to explore the galaxy" class="deck-fade no-scrollbar absolute inset-0 z-20 flex overflow-y-auto rounded-3xl bg-black/70 p-4">
    <div class="m-auto w-full max-w-xs text-white">
      <p class="mb-3 text-center font-elegant italic font-bold text-xl text-amber-200">Explore the Project Galaxy</p>
      <ul class="stagger space-y-2">
        {#each tips as tip, i (tip.title)}
          <li style="--i: {i}" class="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-3 py-2">
            <Icon name={tip.icon} weight="duotone" size={26} class="shrink-0 text-amber-200" />
            <p class="font-body text-xs leading-snug"><span class="block font-bold text-sm">{tip.title}</span>{tip.text}</p>
          </li>
        {/each}
      </ul>
      <button type="button" onclick={dismiss} class="mt-3 w-full rounded-full bg-gradient-to-r from-amber-300 to-orange-500 py-2.5 font-body font-bold text-sm text-violet-950">
        Got it
      </button>
    </div>
  </div>
{/if}
