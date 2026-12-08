<script lang="ts">
  import { onMount } from 'svelte';
  import type { Photo } from '$lib/data/hobbies';
  import { prefersReducedMotion } from '$lib/utils/motion';

  type Props = { photos: Photo[]; interval?: number; class?: string };

  let { photos, interval = 3600, class: className = '' }: Props = $props();

  let index = $state(0);
  let onScreen = $state(false);
  let still = $state(false);
  let box: HTMLDivElement;

  const other = (current: number, length: number) => {
    if (length < 2) return current;
    let next = current;
    while (next === current) next = Math.floor(Math.random() * length);
    return next;
  };

  onMount(() => {
    still = prefersReducedMotion();
    photos.forEach((photo) => {
      const image = new Image();
      image.src = photo.src;
    });
    index = Math.floor(Math.random() * photos.length);

    const observer = new IntersectionObserver(([entry]) => (onScreen = entry.isIntersecting), { threshold: 0.25 });
    observer.observe(box);
    return () => observer.disconnect();
  });

  $effect(() => {
    if (!onScreen || still) return;
    const timer = setInterval(() => {
      if (!document.hidden) index = other(index, photos.length);
    }, interval);
    return () => clearInterval(timer);
  });
</script>

<div bind:this={box} role="img" aria-label={photos[index]?.alt} class="relative w-full overflow-hidden bg-black/30 select-none {className}">
  {#each photos as photo, i (photo.src)}
    <div
      aria-hidden="true"
      class="absolute inset-0 transition-[opacity,transform] duration-[1100ms] ease-out {i === index ? 'opacity-100 scale-100 rotate-0' : 'opacity-0 scale-110 -rotate-2'}"
    >
      <img src={photo.src} alt="" loading="lazy" draggable="false" class="absolute inset-0 h-full w-full scale-125 object-cover blur-2xl brightness-75" />
      <img src={photo.src} alt="" loading="lazy" draggable="false" class="relative h-full w-full object-contain" />
    </div>
  {/each}
</div>
