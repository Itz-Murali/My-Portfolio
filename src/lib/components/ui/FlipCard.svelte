<script lang="ts">
  import { flushSync, onMount } from 'svelte';
  import { portal } from '$lib/actions/portal';
  import Icon from '$lib/components/ui/Icon.svelte';
  import type { Project } from '$lib/data/projects';
  import { flip } from '$lib/utils/flip';

  type Props = { project: Project; origin: HTMLElement; onClosed: () => void };

  let { project, origin, onClosed }: Props = $props();

  let card: HTMLDivElement;
  let front: HTMLDivElement;
  let back: HTMLDivElement;
  let closeButton: HTMLButtonElement;
  let closing = false;
  let leaving = $state(false);

  const close = () => {
    if (!card || closing) return;
    closing = true;
    leaving = true;
    const animation = flip(card, front, back, origin, true);
    animation.onfinish = () => {
      origin.style.opacity = '';
      flushSync(onClosed);
      origin.focus({ preventScroll: true });
    };
  };

  onMount(() => {
    const copy = document.createElement('div');
    copy.className = 'w-full text-left rounded-2xl bg-surface p-2 shadow-lg shadow-primary/10 overflow-hidden';
    copy.innerHTML = origin.innerHTML;
    copy.querySelectorAll('img').forEach((img) => {
      img.loading = 'eager';
      img.decoding = 'sync';
      img.style.transition = 'none';
    });
    copy.style.width = `${origin.offsetWidth}px`;
    copy.style.height = `${origin.offsetHeight}px`;
    copy.style.transformOrigin = 'top left';
    copy.style.transform = `scale(${card.offsetWidth / origin.offsetWidth}, ${card.offsetHeight / origin.offsetHeight})`;
    front.replaceChildren(copy);

    origin.style.opacity = '0';
    flip(card, front, back, origin);

    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButton.focus({ preventScroll: true });

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
      if (event.key !== 'Tab') return;
      const items = card.querySelectorAll<HTMLElement>('a[href], button');
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      origin.style.opacity = '';
      document.body.style.overflow = overflow;
      window.removeEventListener('keydown', onKey);
    };
  });
</script>

<div use:portal class="fixed inset-0 z-50 flex items-center justify-center p-5" role="dialog" aria-modal="true" aria-label={project.title}>
  <div onclick={close} role="presentation" class="absolute inset-0 bg-violet-950/45 deck-fade transition-opacity duration-700 {leaving ? '!opacity-0' : ''}"></div>

  {#if !leaving}
    {#each { length: 14 } as _, i}
      <span
        aria-hidden="true"
        class="burst-petal"
        style="--x: {Math.cos((i / 14) * 6.283) * 190}px; --y: {Math.sin((i / 14) * 6.283) * 300}px"
      ></span>
    {/each}
  {/if}

  <div bind:this={card} class="relative w-full max-w-sm will-change-transform">
    <div bind:this={front} aria-hidden="true" class="absolute inset-0 pointer-events-none"></div>

    <div bind:this={back} class="relative flex flex-col max-h-[85dvh] rounded-3xl bg-gradient-to-br from-surface via-surface to-tint-strong border border-edge shadow-2xl p-3">
      <button bind:this={closeButton} type="button" onclick={close} aria-label="Close" class="absolute top-5 right-5 z-10 w-9 h-9 flex items-center justify-center rounded-full bg-surface/95 text-primary shadow-lg">
        <Icon name="X" size={18} />
      </button>
      <img src={project.image} alt={project.title} class="shrink-0 aspect-[16/10] max-h-[34dvh] w-full rounded-2xl object-cover" />

      <div class="min-h-0 overflow-y-auto overscroll-contain px-1 py-3">
        <h3 class="text-2xl font-elegant italic font-bold text-gradient mb-2">{project.title}</h3>
        <p class="text-sm leading-relaxed text-foreground/75 font-body mb-3">{project.description}</p>
        <ul class="flex flex-wrap gap-1.5">
          {#each project.tags as tag (tag)}
            <li class="px-2.5 py-1 rounded-lg bg-primary/10 text-xs font-body font-semibold text-primary">{tag}</li>
          {/each}
        </ul>
      </div>

      <div class="flex gap-2">
        <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" class="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-body font-bold text-sm">
          <Icon name="ArrowSquareOut" size={16} /> View
        </a>
        {#if !project.isPrivate && project.sourceUrl}
          <a href={project.sourceUrl} target="_blank" rel="noopener noreferrer" class="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-surface border border-primary/30 text-primary font-body font-bold text-sm">
            <Icon name="GithubLogo" size={16} /> Source
          </a>
        {:else}
          <span class="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-muted text-muted-foreground font-body font-bold text-sm">
            <Icon name="LockKey" size={16} /> Private
          </span>
        {/if}
      </div>
    </div>
  </div>
</div>
