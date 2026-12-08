<script lang="ts">
  import { brands, phosphor, type BrandName, type IconWeight, type PhosphorName } from '$lib/icons';

  type Props = {
    name: PhosphorName | BrandName;
    weight?: IconWeight;
    size?: number | string;
    class?: string;
  };

  let { name, weight = 'regular', size = '1em', class: className = '' }: Props = $props();

  const brand = $derived(name in brands);
  const markup = $derived(
    brand
      ? brands[name as BrandName]
      : ((phosphor[name as PhosphorName] as Partial<Record<IconWeight, string>>)[weight] ?? '')
  );
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox={brand ? '0 0 24 24' : '0 0 256 256'}
  width={size}
  height={size}
  fill="currentColor"
  aria-hidden="true"
  focusable="false"
  class={className}
>{@html markup}</svg>
