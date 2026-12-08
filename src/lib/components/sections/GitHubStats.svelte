<script lang="ts">
  import { onMount } from 'svelte';
  import { reveal } from '$lib/actions/reveal';
  import CloudBg from '$lib/components/ui/CloudBg.svelte';
  import Icon from '$lib/components/ui/Icon.svelte';
  import SmartImg from '$lib/components/ui/SmartImg.svelte';
  import { GITHUB_URL, GITHUB_USER } from '$lib/config/links';
  import { STATS_URL, TROPHY_URL, VIEWS_URL, ranks, trophies, type GithubStats } from '$lib/data/trophies';

  const card = 'rounded-3xl bg-surface shadow-lg shadow-primary/10 p-3';

  let stats = $state<GithubStats | null>(null);
  let failed = $state(false);
  let trophyImage = $state<'loading' | 'ready' | 'failed'>('loading');

  onMount(() => {
    let settled = false;
    const finish = (result: 'ready' | 'failed') => {
      if (settled) return;
      settled = true;
      trophyImage = result;
    };
    const probe = new Image();
    const timer = setTimeout(() => finish('failed'), 12_000);
    probe.onload = () => finish('ready');
    probe.onerror = () => finish('failed');
    probe.src = TROPHY_URL;
    return () => {
      settled = true;
      clearTimeout(timer);
    };
  });

  $effect(() => {
    if (trophyImage !== 'failed') return;
    fetch('/api/github')
      .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
      .then((data) => (stats = data))
      .catch(() => (failed = true));
  });
</script>

<section use:reveal={0.1} class="py-14 px-4 max-w-3xl mx-auto scroll-reveal">
  <div class="relative isolate flex flex-col items-center gap-3 pt-2 mb-8">
    <CloudBg />
    <h2 class="text-3xl md:text-5xl font-elegant italic font-bold text-gradient">GitHub Stats</h2>
    <div class="flex items-center gap-2 rounded-full bg-surface px-3 py-1.5 shadow-md shadow-primary/15">
      <Icon name="Eye" weight="duotone" class="w-5 h-5 text-primary" />
      <img src={VIEWS_URL} alt="Profile views" class="h-5" />
    </div>
  </div>

  <div class="{card} mb-4">
    <SmartImg src={STATS_URL} alt="GitHub overview stats" wrapperClass="min-h-32" class="w-full h-auto" />
  </div>

  <div class="{card} mb-4">
    <h3 class="flex items-center justify-center gap-2 font-elegant italic font-bold text-xl text-primary mb-3">
      <Icon name="Trophy" weight="duotone" class="w-6 h-6" /> Trophy Shelf
    </h3>
    {#if trophyImage === 'loading'}
      <div role="status" aria-label="Loading trophies" class="skeleton h-56 rounded-2xl"></div>
    {:else if trophyImage === 'ready'}
      <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" class="block">
        <img src={TROPHY_URL} alt="{GITHUB_USER} GitHub Trophies" onerror={() => (trophyImage = 'failed')} class="mx-auto w-full max-w-xl h-auto" />
      </a>
    {:else if failed}
      <p class="text-center text-sm font-body text-muted-foreground py-6">Trophies are unavailable right now.</p>
    {:else}
      <ul class="grid grid-cols-3 md:grid-cols-6 gap-2">
        {#each trophies as trophy (trophy.key)}
          {#if !stats}
            <li class="skeleton h-36 rounded-2xl"></li>
          {:else}
            {@const value = stats[trophy.key]}
            {@const rank = ranks[trophy.goals.filter((goal) => value >= goal).length]}
            <li class="rise flex flex-col items-center text-center rounded-2xl bg-tint px-1 py-3 border-b-4 border-edge">
              <span class="shine relative overflow-hidden w-14 h-14 rounded-t-xl rounded-b-[999px] bg-gradient-to-br flex items-center justify-center shadow-md {rank.style}">
                <Icon name={trophy.icon} weight="duotone" class="w-8 h-8" />
              </span>
              <span class="mt-2 text-xl font-body font-bold text-foreground">{value}</span>
              <span class="text-[10px] leading-tight font-body font-semibold text-muted-foreground">{trophy.label}</span>
              <span class="mt-1 text-[10px] font-code font-semibold text-primary">{rank.name}</span>
            </li>
          {/if}
        {/each}
      </ul>
    {/if}
  </div>

  <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" class="flex items-center justify-center gap-2 py-3.5 rounded-3xl bg-[#24292f] text-white font-body font-bold text-sm">
    <Icon name="GithubLogo" weight="fill" size={20} /> Visit GitHub <Icon name="ArrowUpRight" size={16} />
  </a>
</section>
