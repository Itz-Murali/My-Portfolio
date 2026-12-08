<script lang="ts">
  import Icon from '$lib/components/ui/Icon.svelte';
</script>

<footer class="relative py-6 px-4 border-t border-border">
  <div class="max-w-4xl mx-auto text-center">
    <h2 class="text-lg md:text-xl font-display mb-2 text-gradient">Thank You For Visiting!</h2>

    <p class="text-sm text-muted-foreground font-script text-lg mb-3">"Keep coding, keep dreaming. The future is yours!"</p>

    <p class="text-xs text-muted-foreground font-body flex items-center justify-center gap-1">
      © {new Date().getFullYear()} Murali. Made with
      <Icon name="Heart" weight="fill" size={12} class="text-secondary" />
      All rights reserved.
    </p>
  </div>
</footer>
