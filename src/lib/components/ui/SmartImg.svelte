<script lang="ts">
  import { FALLBACK_IMAGE } from '$lib/utils/imageFallback';

  type Props = { src: string; alt: string; class?: string; wrapperClass?: string };

  let { src, alt, class: className = '', wrapperClass = '' }: Props = $props();

  let image: HTMLImageElement | undefined = $state();
  let loaded = $state(false);
  let failed = $state(false);

  $effect(() => {
    if (!image?.complete) return;
    if (image.naturalWidth > 0) loaded = true;
    else failed = true;
  });
</script>

<div class="relative overflow-hidden {wrapperClass}">
  {#if !loaded}
    <div aria-hidden="true" class="skeleton absolute inset-0"></div>
  {/if}
  <img
    bind:this={image}
    src={failed ? FALLBACK_IMAGE : src}
    {alt}
    loading="lazy"
    onload={() => (loaded = true)}
    onerror={() => (failed = true)}
    class="{className} transition-[opacity,filter] duration-700 {loaded ? 'opacity-100 blur-0' : 'opacity-0 blur-md'}"
  />
</div>
