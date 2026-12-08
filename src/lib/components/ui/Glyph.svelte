<script lang="ts">
  type Props = {
    name: 'close' | 'arrow' | 'chevron' | 'play' | 'pause' | 'tap';
    size?: number;
    dir?: 'left' | 'right';
  };

  const defaults = { close: 18, arrow: 16, chevron: 18, play: 22, pause: 22, tap: 12 };

  let { name, size, dir = 'right' }: Props = $props();

  const px = $derived(size ?? defaults[name]);
  const base = $derived({
    width: px,
    height: px,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': 1.8,
    'stroke-linecap': 'round' as const,
    'stroke-linejoin': 'round' as const,
    'aria-hidden': 'true' as const,
    focusable: 'false' as const
  });
</script>

{#if name === 'close'}
  <svg {...base}><path d="M6 6l12 12M18 6L6 18" /></svg>
{:else if name === 'arrow'}
  <svg {...base}><path d="M7 17L17 7M9 7h8v8" /></svg>
{:else if name === 'chevron'}
  <svg {...base}><path d={dir === 'right' ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7'} /></svg>
{:else if name === 'play'}
  <svg {...base} fill="currentColor" stroke="currentColor" stroke-width="1.6"><path d="M7.4 5.2v13.6L18.6 12z" /></svg>
{:else if name === 'pause'}
  <svg {...base} fill="currentColor" stroke="none">
    <rect x="6" y="5" width="4.2" height="14" rx="1.2" />
    <rect x="13.8" y="5" width="4.2" height="14" rx="1.2" />
  </svg>
{:else}
  <svg {...base} stroke-width="2">
    <circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" />
    <circle cx="12" cy="12" r="8.5" />
  </svg>
{/if}
