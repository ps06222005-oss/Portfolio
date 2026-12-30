import type { GitHubRepoStats } from '../types';

const CACHE_PREFIX = 'pc-gh-repo-v1:';
const CACHE_TTL_MS = 15 * 60 * 1000;
const FAILURE_COOLDOWN_MS = 60 * 1000;
const RATE_LIMIT_COOLDOWN_MS = 5 * 60 * 1000;
const inFlight = new Map<string, Promise<GitHubRepoStats | null>>();
const retryAfter = new Map<string, number>();
let apiCooldownUntil = 0;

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

function readCache(slug: string, allowStale = false): GitHubRepoStats | null {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + slug);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedEntry;
    if (!parsed || !Number.isFinite(parsed.savedAt)) return null;
    const age = Date.now() - parsed.savedAt;
    if (age < 0 || (!allowStale && age > CACHE_TTL_MS)) return null;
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

function deferRequests(res: Response) {
  const now = Date.now();
  const retry = res.headers.get('retry-after');
  const reset = res.headers.get('x-ratelimit-reset');
  const retryMs = retry === null ? NaN : Number(retry) * 1000;
  const resetMs = reset === null ? NaN : Number(reset) * 1000 - now;
  const delay = Math.max(
    RATE_LIMIT_COOLDOWN_MS,
    Number.isFinite(retryMs) ? retryMs : 0,
    Number.isFinite(resetMs) ? resetMs : 0
  );
  apiCooldownUntil = Math.max(apiCooldownUntil, now + delay);
}

async function requestStats(slug: string): Promise<GitHubRepoStats | null> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 3800);
  try {
    const res = await fetch(`https://api.github.com/repos/${slug}`, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: controller.signal,
    });
    if (res.status === 403 || res.status === 429 || res.headers.get('x-ratelimit-remaining') === '0') {
      deferRequests(res);
    }
    if (!res.ok) {
      retryAfter.set(slug, Date.now() + FAILURE_COOLDOWN_MS);
      return readCache(slug, true);
    }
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
    if (!stats) return readCache(slug, true);
    retryAfter.delete(slug);
    writeCache(slug, stats);
    return stats;
  } catch {
    retryAfter.set(slug, Date.now() + FAILURE_COOLDOWN_MS);
    return readCache(slug, true);
  } finally {
    window.clearTimeout(timeout);
  }
}

/** Optional metadata only. Coalesce requests in this page, respect cooldowns,
 * and retain previously cached metadata if a refresh fails. No credentials. */
export function fetchOptionalRepoStats(repoSlug: string): Promise<GitHubRepoStats | null> {
  if (!SLUG_PATTERN.test(repoSlug) || repoSlug.split('/').some((part) => part === '.' || part === '..')) {
    return Promise.resolve(null);
  }
  const slug = repoSlug.toLowerCase();
  const cached = readCache(slug);
  if (cached) return Promise.resolve(cached);
  const pending = inFlight.get(slug);
  if (pending) return pending;
  if (typeof fetch !== 'function' || Date.now() < apiCooldownUntil || Date.now() < (retryAfter.get(slug) ?? 0)) {
    return Promise.resolve(readCache(slug, true));
  }
  const request = requestStats(slug).finally(() => inFlight.delete(slug));
  inFlight.set(slug, request);
  return request;
}
