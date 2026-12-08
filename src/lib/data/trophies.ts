import { GITHUB_USER } from '$lib/config/links';
import type { PhosphorName } from '$lib/icons';

export const TROPHY_URL = `https://anya-github-stats.vercel.app/api/trophies?username=${GITHUB_USER}&theme=sakura&columns=3`;
export const STATS_URL = `https://anya-github-stats.vercel.app/api/stats?username=${GITHUB_USER}&theme=aurora&border_radius=14&hide=prs%2Cissues%2Creviews%2Cgists%2Cwatchers`;
export const VIEWS_URL = `https://komarev.com/ghpvc/?username=${GITHUB_USER}&label=Views&color=8b5cf6&style=flat`;

export const trophies = [
  { key: 'stars', label: 'Stars', icon: 'Star', goals: [1, 25, 100] },
  { key: 'repos', label: 'Repositories', icon: 'FolderOpen', goals: [5, 25, 60] },
  { key: 'followers', label: 'Followers', icon: 'UsersThree', goals: [1, 25, 100] },
  { key: 'languages', label: 'Languages', icon: 'Code', goals: [2, 5, 8] },
  { key: 'forks', label: 'Forks', icon: 'GitFork', goals: [1, 15, 50] },
  { key: 'years', label: 'Years on GitHub', icon: 'CalendarHeart', goals: [1, 3, 6] }
] as const satisfies readonly { key: string; label: string; icon: PhosphorName; goals: readonly number[] }[];

export const ranks = [
  { name: 'Starter', style: 'from-violet-200 to-violet-300 text-violet-800' },
  { name: 'Bronze', style: 'from-orange-200 to-amber-500 text-amber-950' },
  { name: 'Silver', style: 'from-slate-100 to-slate-400 text-slate-800' },
  { name: 'Gold', style: 'from-yellow-100 to-amber-400 text-amber-900' }
];

export type GithubStats = Record<(typeof trophies)[number]['key'], number>;
