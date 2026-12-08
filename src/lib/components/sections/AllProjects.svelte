<script lang="ts">
  import { onMount } from 'svelte';
  import ProjectGalaxy from '$lib/components/three/ProjectGalaxy.svelte';
  import AnimatedBackground from '$lib/components/layout/AnimatedBackground.svelte';
  import Footer from '$lib/components/sections/Footer.svelte';
  import CloudBg from '$lib/components/ui/CloudBg.svelte';
  import FallStars from '$lib/components/ui/FallStars.svelte';
  import Icon from '$lib/components/ui/Icon.svelte';
  import ProjectDeck from '$lib/components/ui/ProjectDeck.svelte';
  import { allProjects } from '$lib/data/projects';
  import { getTechIcon, tagName } from '$lib/data/techIcons';
  import type { PhosphorName } from '$lib/icons';

  const projects = allProjects.map((project) => ({ ...project, tags: Array.from(new Set(project.tags.map(tagName))) }));
  const allTags = ['All', ...Array.from(new Set(projects.flatMap((project) => project.tags))).sort()];

  const views: { id: 'galaxy' | 'grid'; label: string; icon: PhosphorName }[] = [
    { id: 'galaxy', label: 'Galaxy', icon: 'Planet' },
    { id: 'grid', label: 'Grid', icon: 'SquaresFour' }
  ];

  const stats: { icon: PhosphorName; label: string; value: number; color: string }[] = [
    { icon: 'RocketLaunch', label: 'Total Projects', value: projects.length, color: 'text-primary' },
    { icon: 'Code', label: 'Open Source', value: projects.filter((project) => !project.isPrivate).length, color: 'text-secondary' },
    { icon: 'Sparkle', label: 'Live Now', value: projects.filter((project) => project.liveUrl).length, color: 'text-coral' }
  ];

  let isLoaded = $state(false);
  let search = $state('');
  let activeTag = $state('All');
  let view = $state<'galaxy' | 'grid'>('galaxy');
  let planet = $state<string | null>(null);
  let no3d = $state(false);

  const filtered = $derived(
    projects.filter((project) => {
      const query = search.trim().toLowerCase();
      const matchesTag = activeTag === 'All' || project.tags.includes(activeTag);
      const matchesSearch =
        !query ||
        project.title.toLowerCase().includes(query) ||
        project.description.toLowerCase().includes(query) ||
        project.tags.some((tag) => tag.toLowerCase().includes(query));
      return matchesTag && matchesSearch;
    })
  );
  const titles = $derived(filtered.map((project) => project.title));
  const position = $derived(planet ? titles.indexOf(planet) : -1);
  const current = $derived(position >= 0 ? filtered[position] : null);
  const reveal = $derived(`transition-all duration-700 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`);

  onMount(() => {
    isLoaded = true;
  });

  const selectPlanet = (title: string | null) => {
    planet = title;
  };

  const failGalaxy = () => {
    no3d = true;
    view = 'grid';
  };

  const travel = (step: number) => {
    if (!titles.length) return;
    const next = position < 0 ? (step > 0 ? 0 : titles.length - 1) : (position + step + titles.length) % titles.length;
    planet = titles[next];
  };

  const clearFilters = () => {
    search = '';
    activeTag = 'All';
  };
</script>

<AnimatedBackground />

<main class="relative z-10 min-h-screen">
  <header class="relative isolate overflow-hidden flex flex-col items-center justify-center px-4 pt-20 pb-24 min-h-[300px] md:min-h-[400px] text-center">
    <div aria-hidden="true" class="hero-bg absolute inset-0 -z-10">
      <picture class="contents"><source media="(max-width: 640px)" srcset="/hero-bg-mobile.webp" /><img src="/hero-bg.webp" alt="" class="w-full h-full object-cover object-center" fetchpriority="high" /></picture>
      <picture class="contents"><source media="(max-width: 640px)" srcset="/hero-night-mobile.webp" /><img src="/hero-night.webp" alt="" class="banner-night absolute inset-0 w-full h-full object-cover object-center opacity-0 dark:opacity-100 transition-opacity duration-1000" fetchpriority="low" /></picture>
    </div>

    <FallStars />

    <a href="/" aria-label="Back to Home" class="absolute top-4 left-4 w-11 h-11 flex items-center justify-center rounded-full bg-surface/90 text-primary shadow-lg active:scale-95 transition-transform">
      <Icon name="ArrowLeft" size={20} />
    </a>

    <div class="rounded-3xl bg-surface/75 backdrop-blur-md border border-edge px-6 py-5 shadow-xl shadow-primary/20 {reveal}">
      <h1 class="text-3xl md:text-6xl font-elegant italic font-bold text-gradient mb-2">All Projects</h1>
      <p class="max-w-xs md:max-w-lg font-body text-sm md:text-base text-foreground/80">
        Crafted with passion and creativity. Some are open-source, others are unique creations built from scratch.
      </p>
    </div>
  </header>

  <div class="max-w-6xl mx-auto px-4 md:px-8">
    <div class="-mt-14 relative grid grid-cols-3 divide-x divide-border max-w-2xl mx-auto rounded-3xl bg-surface py-4 shadow-xl shadow-primary/15 {reveal}">
      {#each stats as stat (stat.label)}
        <div class="flex flex-col items-center gap-1 px-1 text-center">
          <Icon name={stat.icon} class="w-5 h-5 {stat.color}" />
          <span class="text-2xl md:text-3xl font-display font-bold text-gradient">{stat.value}</span>
          <span class="text-[11px] md:text-sm font-body font-semibold text-muted-foreground">{stat.label}</span>
        </div>
      {/each}
    </div>

    <div class="relative isolate pt-10 pb-6 space-y-4">
      <CloudBg />
      <div class="relative max-w-xl mx-auto">
        <Icon name="MagnifyingGlass" class="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary pointer-events-none" />
        <input
          type="search"
          aria-label="Search projects"
          bind:value={search}
          placeholder="Search projects, tech, or keywords..."
          class="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-surface border border-edge shadow-lg shadow-primary/10 text-base md:text-sm font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
        />
      </div>

      <div class="flex gap-2 overflow-x-auto py-1 -mx-4 px-4 md:mx-0 md:px-0 md:flex-wrap md:justify-center [scrollbar-width:none]">
        {#each allTags as tag (tag)}
          {@const tech = getTechIcon(tag)}
          {@const active = activeTag === tag}
          <button
            type="button"
            onclick={() => (activeTag = tag)}
            aria-pressed={active}
            class="shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-body font-semibold shadow-sm transition-colors {active ? 'bg-gradient-to-r from-primary to-secondary text-white' : 'bg-surface text-foreground/75 hover:text-primary'}"
          >
            {#if tag !== 'All'}
              <span class="inline-flex" style="color: {active ? '#fff' : tech.color}">
                <Icon name={tech.icon} size={13} />
              </span>
            {/if}
            {tag}
          </button>
        {/each}
      </div>
    </div>

    <p aria-live="polite" class="mb-4 font-body text-sm text-muted-foreground">Showing {filtered.length} of {projects.length} projects</p>

    {#if !no3d}
      <div class="mb-4 mx-auto flex w-fit gap-1 rounded-full bg-surface p-1 shadow-md shadow-primary/15">
        {#each views as item (item.id)}
          <button
            type="button"
            onclick={() => (view = item.id)}
            aria-pressed={view === item.id}
            class="flex items-center gap-2 rounded-full px-5 py-2 text-sm font-body font-bold transition-colors {view === item.id ? 'bg-gradient-to-r from-primary to-secondary text-white' : 'text-primary'}"
          >
            <Icon name={item.icon} weight="duotone" size={18} /> {item.label}
          </button>
        {/each}
      </div>
    {/if}

    {#if view === 'galaxy' && filtered.length > 0}
      <div class="rounded-[28px] border-2 border-edge bg-surface/70 p-2 shadow-xl shadow-primary/20">
        <div class="relative">
          <ProjectGalaxy {projects} visible={titles} selected={current?.title ?? null} onSelect={selectPlanet} onFail={failGalaxy} />
          {#if current}
            <button type="button" onclick={() => (planet = null)} class="absolute top-3 left-3 flex items-center gap-1.5 rounded-full border border-amber-200/50 bg-black/55 px-3 py-1.5 text-xs font-body font-bold text-amber-100">
              <Icon name="ArrowsOut" weight="bold" size={14} /> Overview
            </button>
          {/if}
        </div>

        <div class="flex items-center justify-between gap-2 p-2">
          <button type="button" onclick={() => travel(-1)} aria-label="Previous project" class="shrink-0 w-11 h-11 flex items-center justify-center rounded-full bg-surface text-primary shadow-md active:scale-90 transition-transform">
            <Icon name="CaretLeft" weight="bold" size={20} />
          </button>
          <div aria-live="polite" class="flex-1 flex justify-center min-w-0">
            {#if current}
              {#key current.title}
                <div class="w-44">
                  <ProjectDeck projects={[current]} columns="grid-cols-1" />
                </div>
              {/key}
            {:else}
              <p class="font-elegant italic font-bold text-lg text-primary">Project Galaxy</p>
            {/if}
          </div>
          <button type="button" onclick={() => travel(1)} aria-label="Next project" class="shrink-0 w-11 h-11 flex items-center justify-center rounded-full bg-surface text-primary shadow-md active:scale-90 transition-transform">
            <Icon name="CaretRight" weight="bold" size={20} />
          </button>
        </div>
      </div>
    {:else if filtered.length === 0}
      <div class="text-center py-16 rounded-3xl bg-surface/80">
        <p class="font-body text-muted-foreground mb-4">No projects match your search.</p>
        <button type="button" onclick={clearFilters} class="px-5 py-2.5 rounded-full bg-primary text-white font-body font-semibold text-sm">Clear filters</button>
      </div>
    {:else}
      <ProjectDeck projects={filtered} />
    {/if}
  </div>

  <div class="mt-10">
    <Footer />
  </div>
</main>
