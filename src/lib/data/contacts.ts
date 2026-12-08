import { CODEPEN_URL, EMAIL, EMAIL_URL, GITHUB_URL, GITHUB_USER, INSTAGRAM_URL, TELEGRAM_URL } from '$lib/config/links';
import type { PhosphorName } from '$lib/icons';

export type Contact = {
  name: string;
  handle: string;
  icon: PhosphorName;
  logo: string;
  url: string;
  color: string;
};

const logo = (slug: string) => `https://cdn.simpleicons.org/${slug}`;

const mailLogo = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#ea4335" stroke-width="2" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 7 9 7 9-7"/></svg>')}`;

export const contacts: Contact[] = [
  { name: 'Telegram', handle: '@ChikuBots', icon: 'TelegramLogo', logo: logo('telegram'), url: TELEGRAM_URL, color: '#0088cc' },
  { name: 'Email', handle: EMAIL, icon: 'EnvelopeSimple', logo: mailLogo, url: EMAIL_URL, color: '#ea4335' },
  { name: 'GitHub', handle: GITHUB_USER, icon: 'GithubLogo', logo: logo('github'), url: GITHUB_URL, color: '#6e5494' },
  { name: 'CodePen', handle: 'MysticalDevs', icon: 'CodepenLogo', logo: logo('codepen/111111'), url: CODEPEN_URL, color: '#168a48' },
  { name: 'Instagram', handle: '@itz.murali._1', icon: 'InstagramLogo', logo: logo('instagram'), url: INSTAGRAM_URL, color: '#E1306C' }
];
