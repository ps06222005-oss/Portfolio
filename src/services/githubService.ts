import type { GitHubRepoStats } from '../types';

const CACHE_PREFIX = 'pc-gh-repo-v1:';
const CACHE_TTL_MS = 15 * 60 * 1000;

interface CachedEntry {
  savedAt: number;
  stats: GitHubRepoStats;
}

const SLUG_PATTERN = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

function sanitizeStats(raw: unknown): GitHubRepoStats | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const language =
    typeof obj.language === 'string' && obj.language.length <= 48 ? obj.language : null;
  const stars =
    typeof obj.stars === 'number' && Number.isFinite(obj.stars) && obj.stars >= 0
      ? Math.floor(obj.stars)
      : 0;
  const updatedAt =
    typeof obj.updatedAt === 'string' && /^\d{4}-\d{2}-\d{2}/.test(obj.updatedAt)
      ? obj.updatedAt.slice(0, 10)
      : '';
  return { language, stars, updatedAt };
}

function readCache(slug: string): GitHubRepoStats | null {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + slug);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedEntry;
    if (!parsed || Date.now() - parsed.savedAt > CACHE_TTL_MS) return null;
    return sanitizeStats(parsed.stats);
  } catch {
    return null;
  }
}

function writeCache(slug: string, stats: GitHubRepoStats) {
  try {
    const entry: CachedEntry = { savedAt: Date.now(), stats };
    localStorage.setItem(CACHE_PREFIX + slug, JSON.stringify(entry));
  } catch {
    // Ignore storage quota or privacy restrictions
  }
}

/**
 * Optional, unauthenticated public GitHub metadata enrichment.
 * Fails silently and returns null when offline, blocked, or rate-limited
 * so verified supplied project data always renders cleanly.
 */
export async function fetchOptionalRepoStats(
  repoSlug: string
): Promise<GitHubRepoStats | null> {
  if (!SLUG_PATTERN.test(repoSlug)) return null;

  const cached = readCache(repoSlug);
  if (cached) return cached;

  if (typeof fetch !== 'function') return null;

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 3800);

  try {
    const res = await fetch(`https://api.github.com/repos/${repoSlug}`, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      language?: unknown;
      stargazers_count?: unknown;
      pushed_at?: unknown;
    };
    const stats = sanitizeStats({
      language: data.language,
      stars: data.stargazers_count,
      updatedAt: data.pushed_at,
    });
    if (!stats) return null;
    writeCache(repoSlug, stats);
    return stats;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timeout);
  }
}
