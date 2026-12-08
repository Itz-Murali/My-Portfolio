<script lang="ts">
  import {
    ALT_NAME,
    AUTHOR,
    DARK_COLOR,
    DESCRIPTION,
    GEO,
    ICONS,
    JOB_TITLE,
    KEYWORDS,
    LANGUAGE,
    OG_IMAGE,
    SITE_NAME,
    SITE_URL,
    SOCIAL_LINKS,
    THEME_COLOR,
    TITLE,
    VERIFICATION,
    absoluteUrl
  } from '$lib/config/site';

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${SITE_URL}/#person`,
        name: AUTHOR,
        alternateName: ALT_NAME,
        url: SITE_URL,
        image: absoluteUrl('/main.png'),
        jobTitle: JOB_TITLE,
        description: DESCRIPTION,
        address: { '@type': 'PostalAddress', addressLocality: 'Bengaluru', addressRegion: 'Karnataka', addressCountry: 'IN' },
        knowsAbout: ['Web Development', 'React', 'SvelteKit', 'TypeScript', 'Three.js', 'Telegram Bots'],
        sameAs: SOCIAL_LINKS
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        alternateName: ALT_NAME,
        description: DESCRIPTION,
        inLanguage: LANGUAGE,
        publisher: { '@id': `${SITE_URL}/#person` }
      }
    ]
  };

  const json = JSON.stringify(structuredData).replace(/</g, '\\u003c');
</script>

<svelte:head>
  <meta name="application-name" content={SITE_NAME} />
  <meta name="keywords" content={KEYWORDS.join(', ')} />
  <meta name="author" content={AUTHOR} />
  <meta name="creator" content={AUTHOR} />
  <meta name="publisher" content={AUTHOR} />
  <meta name="category" content="technology" />
  <meta name="referrer" content="origin-when-cross-origin" />
  <meta name="format-detection" content="telephone=no, address=no, email=no" />
  <meta name="color-scheme" content="light dark" />
  <meta name="theme-color" media="(prefers-color-scheme: light)" content={THEME_COLOR} />
  <meta name="theme-color" media="(prefers-color-scheme: dark)" content={DARK_COLOR} />
  <meta name="google-site-verification" content={VERIFICATION.google} />
  <meta name="msvalidate.01" content={VERIFICATION.bing} />
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-title" content={SITE_NAME} />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="msapplication-TileColor" content={THEME_COLOR} />
  <meta name="msapplication-TileImage" content={ICONS.small} />
  <meta name="geo.region" content={GEO.region} />
  <meta name="geo.placename" content={GEO.placename} />
  <meta name="geo.position" content="{GEO.latitude};{GEO.longitude}" />
  <meta name="ICBM" content="{GEO.latitude}, {GEO.longitude}" />
  <link rel="icon" href={ICONS.favicon} sizes="any" type="image/x-icon" />
  <link rel="shortcut icon" href={ICONS.favicon} type="image/x-icon" />
  <link rel="icon" href={ICONS.small} sizes="192x192" type="image/png" />
  <link rel="icon" href={ICONS.large} sizes="512x512" type="image/png" />
  <link rel="apple-touch-icon" href={ICONS.apple} sizes="180x180" type="image/png" />
  {#each SOCIAL_LINKS as link (link)}
    <link rel="me" href={link} />
  {/each}
  <link rel="manifest" href="/manifest.webmanifest" />
  <link rel="sitemap" type="application/xml" href="/sitemap.xml" />
  {@html `<script type="application/ld+json">${json}</script>`}
</svelte:head>
