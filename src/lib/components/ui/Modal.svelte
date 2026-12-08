<script lang="ts">
  import type { Snippet } from 'svelte';
  import { portal } from '$lib/actions/portal';
  import Glyph from '$lib/components/ui/Glyph.svelte';
  import type { Origin } from '$lib/state/modal.svelte';

  const EXIT_MS = 520;
  const FOCUSABLE = 'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])';

  type Props = {
    open: boolean;
    origin: Origin;
    onClose: () => void;
    label: string;
    panelClass: string;
    width?: string;
    sheetStyle?: string;
    backdrop?: Snippet;
    children: Snippet;
  };

  let { open, origin, onClose, label, panelClass, width = '26rem', sheetStyle = '', backdrop, children }: Props = $props();

  let mounted = $state(false);
  let shown = $state(false);
  let from = $state({ x: 0, y: 0 });
  let sheet: HTMLDivElement | undefined = $state();
  let lastFocus: HTMLElement | null = null;

  $effect(() => {
    if (open) {
      lastFocus = document.activeElement as HTMLElement | null;
      from = { x: origin.x - window.innerWidth / 2, y: origin.y - window.innerHeight / 2 };
      mounted = true;
      const id = requestAnimationFrame(() => requestAnimationFrame(() => (shown = true)));
      return () => cancelAnimationFrame(id);
    }
    shown = false;
    const timer = setTimeout(() => {
      mounted = false;
      lastFocus?.focus?.({ preventScroll: true });
      lastFocus = null;
    }, EXIT_MS);
    return () => clearTimeout(timer);
  });

  $effect(() => {
    if (!mounted) return;
    const body = document.body;
    const previousOverflow = body.style.overflow;
    const previousPadding = body.style.paddingRight;
    const gap = window.innerWidth - document.documentElement.clientWidth;
    body.style.overflow = 'hidden';
    if (gap > 0) body.style.paddingRight = `${gap}px`;
    return () => {
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPadding;
    };
  });

  $effect(() => {
    if (!shown) return;
    sheet?.querySelector<HTMLElement>('[data-close]')?.focus({ preventScroll: true });

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !sheet) return;
      const items = sheet.querySelectorAll<HTMLElement>(FOCUSABLE);
      if (!items.length) return;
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

    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });
</script>

{#if mounted}
  <div use:portal role="dialog" aria-modal="true" aria-label={label} data-shown={shown} class="ov">
    <div class="ov-scrim" onclick={onClose} role="presentation"></div>
    <div
      class="ov-center"
      role="presentation"
      onclick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        bind:this={sheet}
        class="ov-sheet {panelClass}"
        style="--fx: {from.x}px; --fy: {from.y}px; --w: {width}; {sheetStyle}"
      >
        {@render backdrop?.()}
        <button type="button" data-close onclick={onClose} aria-label="Close" class="ov-close">
          <Glyph name="close" size={16} />
        </button>
        <div class="ov-content">{@render children()}</div>
      </div>
    </div>
  </div>
{/if}
