
import { GithubRepo, Contributor, LanguageData } from '../types';

const BASE_URL = 'https://api.github.com';

export async function fetchRepoData(repoPath: string): Promise<GithubRepo> {
  const response = await fetch(`${BASE_URL}/repos/${repoPath}`);
  if (!response.ok) throw new Error('Repository not found');
  return response.json();
}

export async function fetchLanguages(repoPath: string): Promise<LanguageData[]> {
  const response = await fetch(`${BASE_URL}/repos/${repoPath}/languages`);
  if (!response.ok) return [];
  const data = await response.json();
  
  const totalBytes = Object.values(data).reduce((a: any, b: any) => a + b, 0) as number;
  
  return Object.entries(data)
    .map(([name, bytes]) => ({
      name,
      value: bytes as number,
      percentage: Math.round(((bytes as number) / totalBytes) * 100)
    }))
    .sort((a, b) => b.value - a.value);
}

export async function fetchContributors(repoPath: string): Promise<Contributor[]> {
  const response = await fetch(`${BASE_URL}/repos/${repoPath}/contributors?per_page=10`);
  if (!response.ok) return [];
  return response.json();
}

export function parseRepoPath(input: string): string {
  // Handles: owner/repo, http://github.com/owner/repo, https://github.com/owner/repo
  const cleanInput = input.replace(/https?:\/\/github\.com\//i, '').replace(/\/$/, '');
  const parts = cleanInput.split('/');
  if (parts.length < 2) throw new Error('Invalid repository format. Use owner/repo');
  return `${parts[0]}/${parts[1]}`;
}

/**
 * Industry heuristic for estimating LOC from language bytes.
 * On average, source code is roughly 35-50 bytes per line.
 */
export function estimateLOC(languages: LanguageData[]): number {
  const totalBytes = languages.reduce((acc, lang) => acc + lang.value, 0);
  return Math.round(totalBytes / 45); 
}
