import { json } from '@sveltejs/kit';
import { DARK_COLOR, DESCRIPTION, ICONS, SHORT_NAME, SITE_NAME, THEME_COLOR } from '$lib/config/site';
import type { RequestHandler } from './$types';

export const prerender = true;

export const GET: RequestHandler = () =>
  json(
    {
      id: '/',
      name: SITE_NAME,
      short_name: SHORT_NAME,
      description: DESCRIPTION,
      start_url: '/',
      scope: '/',
      display: 'standalone',
      orientation: 'portrait',
      background_color: DARK_COLOR,
      theme_color: THEME_COLOR,
      lang: 'en',
      categories: ['portfolio', 'technology', 'personal'],
      icons: [
        { src: ICONS.small, sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: ICONS.large, sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: ICONS.large, sizes: '512x512', type: 'image/png', purpose: 'maskable' }
      ]
    },
    { headers: { 'Content-Type': 'application/manifest+json' } }
  );
