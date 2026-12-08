import { env } from '$env/dynamic/private';
import { json } from '@sveltejs/kit';
import { GITHUB_USER } from '$lib/config/links';
import type { RequestHandler } from './$types';

export const prerender = false;

type Repo = { fork: boolean; stargazers_count: number; forks_count: number; language: string | null };
type User = { public_repos: number; followers: number; created_at: string };

const github = async <T>(path: string, fetcher: typeof fetch): Promise<T> => {
  const headers: Record<string, string> = { Accept: 'application/vnd.github+json' };
  if (env.GITHUB_TOKEN) headers.Authorization = `Bearer ${env.GITHUB_TOKEN}`;
  const response = await fetcher(`https://api.github.com/${path}`, { cache: 'no-store', headers });
  if (!response.ok) throw new Error(`GitHub ${response.status}`);
  return response.json();
};

export const GET: RequestHandler = async ({ fetch }) => {
  try {
    const user = await github<User>(`users/${GITHUB_USER}`, fetch);
    const repos: Repo[] = [];
    for (let page = 1; page <= 3; page++) {
      const batch = await github<Repo[]>(`users/${GITHUB_USER}/repos?per_page=100&page=${page}`, fetch);
      repos.push(...batch);
      if (batch.length < 100) break;
    }
    const own = repos.filter((repo) => !repo.fork);
    return json(
      {
        stars: own.reduce((sum, repo) => sum + repo.stargazers_count, 0),
        forks: own.reduce((sum, repo) => sum + repo.forks_count, 0),
        languages: new Set(own.map((repo) => repo.language).filter(Boolean)).size,
        repos: user.public_repos,
        followers: user.followers,
        years: Math.floor((Date.now() - Date.parse(user.created_at)) / 31_557_600_000)
      },
      { headers: { 'Cache-Control': 'public, s-maxage=21600, stale-while-revalidate=86400' } }
    );
  } catch {
    return json({ error: 'unavailable' }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
};
