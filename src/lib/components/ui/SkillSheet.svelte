<script lang="ts">
  import { onMount } from 'svelte';
  import { portal } from '$lib/actions/portal';
  import Icon from '$lib/components/ui/Icon.svelte';
  import { allProjects } from '$lib/data/projects';
  import type { SkillInfo } from '$lib/data/skills';
  import { prefersReducedMotion } from '$lib/utils/motion';

  type Props = { skill: SkillInfo; x: number; y: number; onClosed: () => void };

  let { skill, x, y, onClosed }: Props = $props();

  let panel: HTMLDivElement;
  let closeButton: HTMLButtonElement;
  let closing = false;

  const projects = $derived(
    allProjects.filter((project) => project.tags.some((tag) => tag.toLowerCase() === skill.name.toLowerCase()))
  );

  const warp = (reverse: boolean) => {
    const dx = x - window.innerWidth / 2;
    const dy = y - window.innerHeight / 2;
    return panel.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) rotate(-25deg) scale(0.04, 0.12)`, opacity: 0 },
        { transform: `translate(${dx * 0.3}px, ${dy * 0.3}px) rotate(5deg) scale(0.55, 1.1)`, opacity: 1, offset: 0.6 },
        { transform: 'translate(0px, 0px) rotate(0deg) scale(1, 1)', opacity: 1 }
      ],
      {
        duration: prefersReducedMotion() ? 1 : 600,
        easing: 'cubic-bezier(.3,.7,.2,1)',
        fill: 'both',
        direction: reverse ? 'reverse' : 'normal'
      }
    );
  };

  const close = () => {
    if (closing) return;
    closing = true;
    warp(true).onfinish = onClosed;
  };

  onMount(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    warp(false);
    closeButton.focus({ preventScroll: true });

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
      if (event.key !== 'Tab') return;
      const items = panel.querySelectorAll<HTMLElement>('a[href], button');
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
      document.body.style.overflow = overflow;
      previous?.focus({ preventScroll: true });
      window.removeEventListener('keydown', onKey);
    };
  });
</script>

<div use:portal class="fixed inset-0 z-50 flex items-center justify-center p-5">
  <div aria-hidden="true" onclick={close} class="deck-fade absolute inset-0 bg-violet-950/50"></div>

  <div bind:this={panel} role="dialog" aria-modal="true" aria-label={skill.name} class="space-sky relative flex flex-col w-full max-w-sm max-h-[85dvh] overflow-hidden rounded-3xl border border-amber-300/40 shadow-2xl text-white">
    <button bind:this={closeButton} type="button" onclick={close} aria-label="Close" class="absolute top-3 right-3 z-10 w-9 h-9 flex items-center justify-center rounded-full border border-cyan-200/50 bg-black/50 text-cyan-100">
      <Icon name="X" weight="bold" size={18} />
    </button>

    <div class="no-scrollbar min-h-0 overflow-x-hidden overflow-y-auto overscroll-contain px-4 pt-3 pb-5">
      <div class="holo relative mx-auto w-40 h-36">
        <span aria-hidden="true" class="holo-beam"></span>
        <span aria-hidden="true" class="holo-base"></span>
        <div class="holo-float absolute inset-x-0 top-3 flex justify-center">
          <span class="holo-chip relative w-20 h-20 flex items-center justify-center overflow-hidden">
            <img src={skill.icon} alt="" class="w-11 h-11 object-contain" />
          </span>
        </div>
      </div>

      <h3 class="rise mt-2 text-center text-3xl font-elegant italic font-bold text-amber-200" style="animation-delay: .15s">{skill.name}</h3>
      <p class="rise text-center font-code text-xs uppercase tracking-[0.2em] text-violet-200" style="animation-delay: .2s">{skill.kind}</p>

      <p class="rise mt-4 text-center font-body leading-relaxed text-white/85" style="animation-delay: .25s">{skill.about}</p>

      <dl class="rise mt-5 grid grid-cols-2 gap-3" style="animation-delay: .3s">
        {#each [['Created by', skill.by], ['Since', skill.year]] as [label, value] (label)}
          <div class="sheet-card">
            <dt class="text-[10px] font-code uppercase tracking-widest text-amber-300">{label}</dt>
            <dd class="mt-1 font-body font-bold text-sm">{value}</dd>
          </div>
        {/each}
      </dl>

      <section class="rise sheet-card mt-3" style="animation-delay: .35s">
        <h4 class="text-[10px] font-code uppercase tracking-widest text-amber-300 mb-2">Used for</h4>
        <ul class="flex flex-wrap gap-2">
          {#each skill.uses as use (use)}
            <li class="rounded-full bg-amber-300/15 px-3 py-1 text-xs font-body font-semibold text-amber-100">{use}</li>
          {/each}
        </ul>
      </section>

      <section class="rise sheet-card mt-3" style="animation-delay: .4s">
        <h4 class="text-[10px] font-code uppercase tracking-widest text-amber-300 mb-2">Example</h4>
        <pre class="overflow-x-auto font-code text-xs leading-relaxed text-violet-100"><code>{skill.code}</code></pre>
      </section>

      {#if projects.length > 0}
        <section class="rise sheet-card mt-3" style="animation-delay: .45s">
          <h4 class="text-[10px] font-code uppercase tracking-widest text-amber-300 mb-2">In my projects ({projects.length})</h4>
          <ul class="flex gap-3 overflow-x-auto pb-1">
            {#each projects as project (project.title)}
              <li class="shrink-0 w-32">
                <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" class="block">
                  <img src={project.image} alt="" loading="lazy" class="w-full aspect-[4/3] rounded-xl object-cover" />
                  <span class="block mt-1 truncate text-xs font-body font-bold">{project.title}</span>
                </a>
              </li>
            {/each}
          </ul>
        </section>
      {/if}

      <a href={skill.docs} target="_blank" rel="noopener noreferrer" class="rise mt-5 flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-300 to-orange-500 py-3.5 font-body font-bold text-sm text-violet-950" style="animation-delay: .5s">
        Official docs <Icon name="ArrowSquareOut" weight="bold" size={18} />
      </a>
    </div>
  </div>
</div>
