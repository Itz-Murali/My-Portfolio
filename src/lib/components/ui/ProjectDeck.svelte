<script lang="ts">
  import { flushSync } from 'svelte';
  import FlipCard from '$lib/components/ui/FlipCard.svelte';
  import Icon from '$lib/components/ui/Icon.svelte';
  import SmartImg from '$lib/components/ui/SmartImg.svelte';
  import type { Project } from '$lib/data/projects';

  type Props = { projects: Project[]; columns?: string };

  let { projects, columns = 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4' }: Props = $props();

  let open = $state.raw<{ project: Project; origin: HTMLElement } | null>(null);

  const openCard = (project: Project, event: MouseEvent) => {
    const origin = event.currentTarget as HTMLElement;
    flushSync(() => {
      open = { project, origin };
    });
  };
</script>

<ul class="stagger grid {columns} gap-3 md:gap-4">
  {#each projects as project, i (project.title)}
    <li style="--i: {Math.min(i, 8)}">
      <button
        type="button"
        onclick={(event) => openCard(project, event)}
        aria-haspopup="dialog"
        class="shine relative w-full text-left rounded-2xl bg-surface p-2 shadow-lg shadow-primary/10 overflow-hidden"
      >
        <SmartImg src={project.image} alt="" wrapperClass="aspect-[4/3] rounded-xl" class="w-full h-full object-cover" />
        <span class="flex items-center gap-1 pt-2 px-0.5">
          <span class="flex-1 truncate text-[13px] font-body font-bold text-foreground">{project.title}</span>
          {#if project.isPrivate}
            <Icon name="LockKey" size={13} class="shrink-0 text-primary" />
          {:else}
            <Icon name="FlowerLotus" size={13} class="shrink-0 text-secondary" />
          {/if}
        </span>
        <span class="block truncate px-0.5 text-[11px] font-code text-muted-foreground">{project.tags.slice(0, 2).join(' · ')}</span>
      </button>
    </li>
  {/each}
</ul>

{#if open}
  <FlipCard project={open.project} origin={open.origin} onClosed={() => (open = null)} />
{/if}
