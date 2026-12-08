<script lang="ts">
  import { onMount } from 'svelte';
  import FallStars from '$lib/components/ui/FallStars.svelte';
  import Icon from '$lib/components/ui/Icon.svelte';
  import { EMAIL_URL, GITHUB_URL, TELEGRAM_URL } from '$lib/config/links';
  import type { PhosphorName } from '$lib/icons';

  const AVATAR_URL = 'https://itz-murali-images.vercel.app/api';
  const AVATAR_FALLBACK = '/ch.jpg';
  const AVATAR_TIMEOUT = 2000;
  const fullText = 'Developer • Student • Tech Lover';

  const heroLinks: { name: string; icon: PhosphorName; url: string; color: string }[] = [
    { name: 'GitHub', icon: 'GithubLogo', url: GITHUB_URL, color: 'text-foreground' },
    { name: 'Telegram', icon: 'TelegramLogo', url: TELEGRAM_URL, color: 'text-[#229ED9]' },
    { name: 'Email', icon: 'EnvelopeSimple', url: EMAIL_URL, color: 'text-primary' }
  ];

  let typedText = $state('');
  let imageLoaded = $state(false);
  let imageSrc = $state(AVATAR_URL);
  let spins = $state(0);
  let avatar: HTMLImageElement;

  onMount(() => {
    const preload = new Image();
    preload.src = AVATAR_FALLBACK;

    let index = 0;
    const interval = setInterval(() => {
      if (index <= fullText.length) {
        typedText = fullText.slice(0, index);
        index++;
      } else {
        clearInterval(interval);
      }
    }, 70);

    if (avatar.complete) {
      if (avatar.naturalWidth > 0) imageLoaded = true;
      else imageSrc = AVATAR_FALLBACK;
    }

    return () => clearInterval(interval);
  });

  $effect(() => {
    if (imageLoaded) return;
    const timeout = setTimeout(() => {
      imageSrc = AVATAR_FALLBACK;
    }, AVATAR_TIMEOUT);
    return () => clearTimeout(timeout);
  });
</script>

<section class="relative isolate flex flex-col items-center px-4 pt-16 pb-16 min-h-[420px] md:min-h-[520px] md:justify-center">
  <div aria-hidden="true" class="hero-bg absolute inset-0 -z-10 overflow-hidden">
    <picture class="contents"><source media="(max-width: 640px)" srcset="/hero-bg-mobile.webp" /><img src="/hero-bg.webp" alt="" class="hero-zoom w-full h-full object-cover object-center" fetchpriority="high" /></picture>
    <picture class="contents"><source media="(max-width: 640px)" srcset="/hero-night-mobile.webp" /><img src="/hero-night.webp" alt="" class="hero-zoom absolute inset-0 w-full h-full object-cover object-center opacity-0 dark:opacity-100 transition-opacity duration-1000" fetchpriority="low" /></picture>
    <div class="absolute inset-0 bg-white/10 dark:bg-transparent"></div>
  </div>

  {#each { length: 10 } as _, i}
    <span aria-hidden="true" class="fall-petal -z-10 dark:hidden" style="left: {(i * 37 + 5) % 95}%; animation-delay: {i * 0.9}s"></span>
  {/each}

  <FallStars />

  <svg aria-hidden="true" viewBox="0 0 400 60" preserveAspectRatio="none" class="absolute inset-x-0 bottom-0 -z-10 w-full h-16 text-background" fill="currentColor">
    <path d="M0 22C60 2 120 48 210 34S340 4 400 18V60H0Z" opacity="0.35" />
    <path d="M0 40C80 18 150 58 240 46S350 24 400 38V60H0Z" opacity="0.55" />
  </svg>

  <div class="coin-in mb-4 [perspective:900px]">
    <div class="[transform-style:preserve-3d]">
      <button
        type="button"
        onclick={() => spins++}
        aria-label="Spin profile picture"
        class="coin relative block w-40 h-40 md:w-52 md:h-52 rounded-full"
        style="transform: rotateY({spins * 1080}deg)"
      >
        <span class="card-face absolute inset-0 rounded-full overflow-hidden">
          {#if !imageLoaded}
            <span class="skeleton absolute inset-0"></span>
          {/if}
          <img
            bind:this={avatar}
            src={imageSrc}
            alt="Murali (Itz-Murali), web developer from Karnataka, India"
            data-fallback="1"
            class="w-full h-full object-cover transition-opacity duration-500 {imageLoaded ? 'opacity-100' : 'opacity-0'}"
            onload={() => (imageLoaded = true)}
            onerror={() => (imageSrc = AVATAR_FALLBACK)}
            fetchpriority="high"
          />
        </span>
        <span aria-hidden="true" class="card-face absolute inset-0 rounded-full overflow-hidden [transform:rotateY(180deg)]">
          <img src={imageSrc} alt="" data-fallback="1" class="w-full h-full object-cover -scale-x-100" />
        </span>
      </button>
    </div>
  </div>

  <h1 class="name-wipe text-5xl md:text-7xl font-name leading-normal px-3 text-gradient hero-name">Murali</h1>

  <p style="animation-delay: 1.6s" class="rise min-h-7 whitespace-nowrap text-[13px] md:text-lg font-code font-medium text-foreground/80">
    <span aria-hidden="true">{typedText}</span>
    <span class="sr-only">{fullText}</span>
    <span aria-hidden="true" class="inline-block align-middle w-0.5 h-4 bg-primary ml-1 animate-pulse"></span>
  </p>

  <div class="flex gap-4 mt-4">
    {#each heroLinks as link, i (link.name)}
      <a
        href={link.url}
        aria-label={link.name}
        style="animation-delay: {2 + i * 0.15}s"
        target={link.url.startsWith('mailto:') ? undefined : '_blank'}
        rel="noopener noreferrer"
        class="rise w-12 h-12 flex items-center justify-center rounded-2xl bg-card/90 backdrop-blur-md border border-edge/70 shadow-lg shadow-primary/20 hover:-translate-y-1 active:scale-95 transition-transform focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
      >
        <Icon name={link.icon} weight="duotone" class="w-6 h-6 {link.color}" />
      </a>
    {/each}
  </div>
</section>
