<script lang="ts">
  import {
    DESCRIPTION,
    LOCALE,
    OG_DESCRIPTION,
    OG_IMAGE,
    SITE_NAME,
    SITE_URL,
    TITLE,
    absoluteUrl
  } from '$lib/config/site';

  type Props = { path: string; title?: string; description?: string; ogDescription?: string };

  let { path, title, description = DESCRIPTION, ogDescription }: Props = $props();

  const ROBOTS = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  const documentTitle = $derived(title ? `${title} | ${SITE_NAME}` : TITLE);
  const summary = $derived(ogDescription ?? (title ? description : OG_DESCRIPTION));
  const url = $derived(absoluteUrl(path));
  const image = absoluteUrl(OG_IMAGE.url);

  const pageData = $derived({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': path === '/' ? 'ProfilePage' : 'CollectionPage',
        '@id': `${url}#webpage`,
        url,
        name: documentTitle,
        description,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': `${SITE_URL}/#person` },
        ...(path === '/' ? { mainEntity: { '@id': `${SITE_URL}/#person` } } : {}),
        primaryImageOfPage: { '@type': 'ImageObject', url: image, width: OG_IMAGE.width, height: OG_IMAGE.height }
      },
      ...(path === '/'
        ? []
        : [
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: absoluteUrl('/') },
                { '@type': 'ListItem', position: 2, name: title, item: url }
              ]
            }
          ])
    ]
  });
  const pageJson = $derived(JSON.stringify(pageData).replace(/</g, '\\u003c'));
</script>

<svelte:head>
  <title>{documentTitle}</title>
  <meta name="description" content={description} />
  <meta name="robots" content={ROBOTS} />
  <meta name="googlebot" content={ROBOTS} />
  <link rel="canonical" href={url} />
  <link rel="alternate" hreflang="en-US" href={url} />
  <link rel="alternate" hreflang="x-default" href={url} />

  <meta property="og:type" content="website" />
  <meta property="og:url" content={url} />
  <meta property="og:site_name" content={SITE_NAME} />
  <meta property="og:locale" content={LOCALE} />
  <meta property="og:title" content={documentTitle} />
  <meta property="og:description" content={summary} />
  <meta property="og:image" content={image} />
  <meta property="og:image:secure_url" content={image} />
  <meta property="og:image:type" content={OG_IMAGE.type} />
  <meta property="og:image:width" content={String(OG_IMAGE.width)} />
  <meta property="og:image:height" content={String(OG_IMAGE.height)} />
  <meta property="og:image:alt" content={OG_IMAGE.alt} />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={documentTitle} />
  <meta name="twitter:description" content={summary} />
  <meta name="twitter:image" content={image} />
  <meta name="twitter:image:alt" content={OG_IMAGE.alt} />
  <meta name="twitter:url" content={url} />
  {@html `<script type="application/ld+json">${pageJson}</script>`}
</svelte:head>
