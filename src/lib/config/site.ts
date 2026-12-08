import { SOCIAL_LINKS } from './links';

export { SOCIAL_LINKS };

export const SITE_URL = 'https://murali.vercel.app';
export const SITE_NAME = 'Murali Portfolio';
export const SHORT_NAME = 'Murali';
export const AUTHOR = 'Murali';
export const JOB_TITLE = 'Developer & Creator';
export const LOCALE = 'en_US';
export const LANGUAGE = 'en-US';
export const THEME_COLOR = '#7C3AED';
export const DARK_COLOR = '#0B0620';
export const NIGHT_THEME_COLOR = '#0d0922';
export const ALT_NAME = 'Itz-Murali';

export const TITLE = 'Murali Portfolio';
export const DESCRIPTION =
  'Murali (Itz-Murali) is a student developer from Karnataka, India. Explore websites, APIs, Telegram bots and 3D web projects built with TypeScript.';
export const OG_DESCRIPTION =
  'A journey through the projects, skills and creative experiments of Murali, a developer building for the web.';

export const OG_IMAGE = {
  url: '/preview.jpg',
  width: 1170,
  height: 658,
  alt: 'Murali Portfolio preview',
  type: 'image/jpeg'
};

export const KEYWORDS = [
  'Murali',
  'Murali Portfolio',
  'Itz-Murali',
  'Web Developer',
  'Frontend Developer',
  'Developer Portfolio',
  'Creator',
  'React',
  'Next.js',
  'SvelteKit',
  'TypeScript',
  'JavaScript',
  'Three.js',
  'Tailwind CSS',
  'Telegram Bots',
  'Projects',
  'Bengaluru',
  'India'
];

export const GEO = {
  region: 'IN-KA',
  placename: 'Bengaluru',
  latitude: 12.9716,
  longitude: 77.5946
};

export const VERIFICATION = {
  google: 'ekLE6xoPiDQ2txMCQUzYQL0RC-Okb5HHk-pUMM5_vIM',
  bing: '5A75F9465E0ED29CE5F974CCB2E0E33E'
};

export const ICONS = {
  favicon: '/favicon.ico',
  small: '/icon-192.png',
  large: '/icon-512.png',
  apple: '/apple-touch-icon.png'
};

export const PAGES = [
  { path: '/', priority: 1, changeFrequency: 'weekly' },
  { path: '/projects', priority: 0.8, changeFrequency: 'weekly' }
] as const;

export const absoluteUrl = (path: string) => new URL(path, SITE_URL).href;
