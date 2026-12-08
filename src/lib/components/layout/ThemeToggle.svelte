<script lang="ts">
  import { flushSync, onMount } from 'svelte';
  import Icon from '$lib/components/ui/Icon.svelte';
  import { NIGHT_THEME_COLOR, THEME_COLOR } from '$lib/config/site';
  import { prefersReducedMotion } from '$lib/utils/motion';

  type Transitioner = { startViewTransition?: (update: () => void) => { ready: Promise<void> } };

  let night = $state(false);

  onMount(() => {
    night = document.documentElement.classList.contains('dark');
  });

  const apply = (next: boolean) => {
    document.documentElement.classList.toggle('dark', next);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next ? NIGHT_THEME_COLOR : THEME_COLOR);
    night = next;
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light');
    } catch {}
  };

  const toggle = (event: MouseEvent) => {
    const root = document.documentElement;
    const next = !root.classList.contains('dark');
    const page = document as unknown as Transitioner;

    if (prefersReducedMotion()) {
      apply(next);
      return;
    }

    if (!page.startViewTransition) {
      root.classList.add('theme-fade');
      apply(next);
      window.setTimeout(() => root.classList.remove('theme-fade'), 900);
      return;
    }

    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

    page
      .startViewTransition(() => {
        flushSync(() => apply(next));
      })
      .ready.then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 900, easing: 'cubic-bezier(.65,0,.25,1)', pseudoElement: '::view-transition-new(root)' }
        );
      })
      .catch(() => undefined);
  };
</script>

<button
  type="button"
  onclick={toggle}
  aria-label="Night mode"
  aria-pressed={night}
  class="theme-toggle fixed right-4 z-40 w-11 h-11 overflow-hidden rounded-full border-2 border-edge bg-surface/90 text-primary shadow-lg shadow-primary/30 backdrop-blur-md active:scale-90 transition-transform"
>
  <Icon name="Sun" weight="duotone" size={22} class="absolute inset-0 m-auto transition-all duration-500 -rotate-90 scale-0 opacity-0 dark:rotate-0 dark:scale-100 dark:opacity-100" />
  <Icon name="MoonStars" weight="duotone" size={22} class="absolute inset-0 m-auto transition-all duration-500 rotate-0 scale-100 opacity-100 dark:rotate-90 dark:scale-0 dark:opacity-0" />
</button>
