export const GITHUB_USERNAME = 'francisowen7454-alt';
const CACHE_KEY = `github_snapshot_${GITHUB_USERNAME}_v2`;
const CACHE_TTL_MS = 30 * 1000;

export interface GitHubUserProfile {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  bio: string | null;
  location: string | null;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
  updated_at: string;
}

export interface GitHubRepoItem {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  watchers_count: number;
  size: number;
  updated_at: string;
  pushed_at: string;
  topics?: string[];
  fork: boolean;
  default_branch: string;
}

export interface GitHubPublicEvent {
  id: string;
  type: string;
  created_at: string;
  repo: {
    id: number;
    name: string;
    url: string;
  };
  payload?: {
    ref?: string;
    ref_type?: string;
    head?: string;
    before?: string;
    size?: number;
    distinct_size?: number;
    action?: string;
    commits?: Array<{
      sha: string;
      message: string;
    }>;
  };
}

export interface GitHubContentEntry {
  name: string;
  path: string;
  sha: string;
  size: number;
  type: 'file' | 'dir' | 'symlink' | 'submodule';
  html_url: string;
  download_url: string | null;
}

export interface GitHubFilePreview {
  name: string;
  path: string;
  size: number;
  html_url: string;
  download_url: string | null;
  kind: 'text' | 'image' | 'binary';
  textContent?: string;
  truncated?: boolean;
}

export interface GitHubCommitSummary {
  sha: string;
  html_url: string;
  message: string;
  authorName: string;
  date: string;
}

export interface GitHubCommitFileChange {
  filename: string;
  status: string;
  additions: number;
  deletions: number;
  changes: number;
  blob_url?: string;
}

export interface GitHubCommitDetail extends GitHubCommitSummary {
  files: GitHubCommitFileChange[];
  totalAdditions: number;
  totalDeletions: number;
}

export interface LanguageStat {
  language: string;
  count: number;
  percent: number;
  color: string;
}

export interface DailyActivityPoint {
  dateKey: string;
  label: string;
  events: number;
  commits: number;
}

export interface GitHubSnapshot {
  profile: GitHubUserProfile;
  repos: GitHubRepoItem[];
  events: GitHubPublicEvent[];
  totalStars: number;
  totalForks: number;
  languageStats: LanguageStat[];
  dailyActivity: DailyActivityPoint[];
  totalRecentCommits: number;
  fetchedAt: number;
}

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3525CD',
  JavaScript: '#D97706',
  HTML: '#E11D48',
  CSS: '#4F46E5',
  Python: '#059669',
  Dart: '#0284C7',
  Kotlin: '#7C3AED',
  Java: '#B45309',
  Shell: '#475569',
  Other: '#64748B',
};

const IMAGE_EXTENSIONS = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'ico', 'avif']);
const BINARY_EXTENSIONS = new Set([
  'pdf',
  'zip',
  'tar',
  'gz',
  'woff',
  'woff2',
  'ttf',
  'otf',
  'eot',
  'mp3',
  'mp4',
  'wav',
  'webm',
  'exe',
  'dll',
  'apk',
  'aab',
  'jar',
  'keystore',
]);

function getLanguageColor(language: string): string {
  return LANGUAGE_COLORS[language] ?? '#58579B';
}

function getFileExtension(filename: string): string {
  const parts = filename.toLowerCase().split('.');
  return parts.length > 1 ? parts[parts.length - 1] : '';
}

function formatGitHubError(res: Response, fallbackMsg?: string): string {
  if (res.status === 403 || res.status === 429) {
    const resetHeader = res.headers.get('X-RateLimit-Reset');
    if (resetHeader) {
      const resetMs = Number(resetHeader) * 1000;
      if (!Number.isNaN(resetMs)) {
        const minsLeft = Math.max(1, Math.ceil((resetMs - Date.now()) / 60000));
        return `GitHub API rate limit reached. Try again in ~${minsLeft} min.`;
      }
    }
    return 'GitHub API rate limit reached. Please retry in a moment.';
  }
  return fallbackMsg ?? `GitHub API returned status ${res.status}.`;
}

function encodeRepoPath(repoPath: string): string {
  if (!repoPath) return '';
  return repoPath
    .split('/')
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

function decodeBase64Utf8(base64Raw: string): string {
  const cleaned = base64Raw.replace(/\s+/g, '');
  const binaryStr = atob(cleaned);
  const bytes = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i += 1) {
    bytes[i] = binaryStr.charCodeAt(i);
  }
  return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
}

function buildLanguageStats(repos: GitHubRepoItem[]): LanguageStat[] {
  const counts = new Map<string, number>();
  let totalWithLang = 0;

  for (const repo of repos) {
    if (!repo.language) continue;
    totalWithLang += 1;
    counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
  }

  if (totalWithLang === 0) return [];

  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([language, count]) => ({
      language,
      count,
      percent: Math.round((count / totalWithLang) * 100),
      color: getLanguageColor(language),
    }));
}

function buildDailyActivity(events: GitHubPublicEvent[], repos: GitHubRepoItem[]): DailyActivityPoint[] {
  const bucketMap = new Map<string, { events: number; commits: number }>();

  const now = new Date();
  for (let i = 13; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    bucketMap.set(key, { events: 0, commits: 0 });
  }

  for (const ev of events) {
    const key = ev.created_at.slice(0, 10);
    const existing = bucketMap.get(key);
    const commitIncrement =
      ev.type === 'PushEvent'
        ? Math.max(1, ev.payload?.distinct_size ?? ev.payload?.size ?? ev.payload?.commits?.length ?? 1)
        : 0;
    if (existing) {
      existing.events += 1;
      existing.commits += commitIncrement;
    } else {
      bucketMap.set(key, { events: 1, commits: commitIncrement });
    }
  }

  // Ensure newer repo pushes not yet reflected in public events still appear on their push date.
  for (const repo of repos) {
    const key = repo.pushed_at.slice(0, 10);
    const existing = bucketMap.get(key);
    if (existing && existing.events === 0) {
      existing.events += 1;
      existing.commits += 1;
    }
  }

  return Array.from(bucketMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-14)
    .map(([dateKey, counts]) => {
      const parsed = new Date(`${dateKey}T00:00:00Z`);
      const label = Number.isNaN(parsed.getTime())
        ? dateKey
        : parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
      return {
        dateKey,
        label,
        events: counts.events,
        commits: counts.commits,
      };
    });
}

function readCachedSnapshot(): GitHubSnapshot | null {
  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GitHubSnapshot;
    if (Date.now() - parsed.fetchedAt > CACHE_TTL_MS) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeCachedSnapshot(snapshot: GitHubSnapshot): void {
  try {
    window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota issues
  }
}

export function clearGitHubCache(): void {
  try {
    window.sessionStorage.removeItem(CACHE_KEY);
    window.sessionStorage.removeItem(`github_snapshot_${GITHUB_USERNAME}_v1`);
  } catch {
    // Ignore storage errors
  }
}

export async function fetchGitHubSnapshot(forceRefresh = false): Promise<GitHubSnapshot> {
  if (forceRefresh) {
    clearGitHubCache();
  } else {
    const cached = readCachedSnapshot();
    if (cached) return cached;
  }

  const headers: HeadersInit = {
    Accept: 'application/vnd.github+json',
  };
  const cacheBust = forceRefresh ? `&_t=${Date.now()}` : '';

  const [profileRes, reposRes, eventsRes] = await Promise.all([
    fetch(`https://api.github.com/users/${GITHUB_USERNAME}${forceRefresh ? `?_t=${Date.now()}` : ''}`, {
      headers,
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    }),
    fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=pushed&per_page=100${cacheBust}`, {
      headers,
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    }),
    fetch(`https://api.github.com/users/${GITHUB_USERNAME}/events/public?per_page=30${cacheBust}`, {
      headers,
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    }),
  ]);

  if (!profileRes.ok) {
    throw new Error(formatGitHubError(profileRes));
  }

  const profile = (await profileRes.json()) as GitHubUserProfile;
  const reposRaw = reposRes.ok ? ((await reposRes.json()) as GitHubRepoItem[]) : [];
  const eventsRaw = eventsRes.ok ? ((await eventsRes.json()) as GitHubPublicEvent[]) : [];

  const repos = [...reposRaw].sort(
    (a, b) => new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime(),
  );

  const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
  const totalForks = repos.reduce((sum, repo) => sum + repo.forks_count, 0);
  const eventCommits = eventsRaw.reduce((sum, ev) => {
    if (ev.type !== 'PushEvent') return sum;
    return sum + Math.max(1, ev.payload?.distinct_size ?? ev.payload?.size ?? ev.payload?.commits?.length ?? 1);
  }, 0);

  const snapshot: GitHubSnapshot = {
    profile,
    repos,
    events: eventsRaw,
    totalStars,
    totalForks,
    languageStats: buildLanguageStats(repos),
    dailyActivity: buildDailyActivity(eventsRaw, repos),
    totalRecentCommits: Math.max(eventCommits, repos.length > 0 ? 1 : 0),
    fetchedAt: Date.now(),
  };

  writeCachedSnapshot(snapshot);
  return snapshot;
}

export async function fetchRepoContents(
  repoName: string,
  repoPath = '',
  branch?: string,
): Promise<{ entries: GitHubContentEntry[]; isEmpty: boolean }> {
  const encodedPath = encodeRepoPath(repoPath);
  const pathPart = encodedPath ? `/${encodedPath}` : '';
  const query = branch ? `?ref=${encodeURIComponent(branch)}` : '';

  const res = await fetch(
    `https://api.github.com/repos/${GITHUB_USERNAME}/${encodeURIComponent(repoName)}/contents${pathPart}${query}`,
    {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    },
  );

  if (res.status === 404) {
    const body = (await res.json().catch(() => null)) as { message?: string } | null;
    if (body?.message?.toLowerCase().includes('empty')) {
      return { entries: [], isEmpty: true };
    }
    throw new Error(body?.message || 'Repository path not found on GitHub.');
  }

  if (!res.ok) {
    throw new Error(formatGitHubError(res, `Unable to read files in ${repoName}.`));
  }

  const data = (await res.json()) as GitHubContentEntry | GitHubContentEntry[];
  const list = Array.isArray(data) ? data : [data];

  const sorted = [...list].sort((a, b) => {
    if (a.type === 'dir' && b.type !== 'dir') return -1;
    if (a.type !== 'dir' && b.type === 'dir') return 1;
    return a.name.localeCompare(b.name);
  });

  return { entries: sorted, isEmpty: false };
}

export async function fetchRepoFilePreview(
  repoName: string,
  filePath: string,
  branch?: string,
): Promise<GitHubFilePreview> {
  const encodedPath = encodeRepoPath(filePath);
  const query = branch ? `?ref=${encodeURIComponent(branch)}` : '';

  const res = await fetch(
    `https://api.github.com/repos/${GITHUB_USERNAME}/${encodeURIComponent(repoName)}/contents/${encodedPath}${query}`,
    {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    },
  );

  if (!res.ok) {
    throw new Error(formatGitHubError(res, `Unable to read file ${filePath}.`));
  }

  const data = (await res.json()) as GitHubContentEntry & {
    content?: string;
    encoding?: string;
  };

  const ext = getFileExtension(data.name);

  if (IMAGE_EXTENSIONS.has(ext) && data.download_url) {
    return {
      name: data.name,
      path: data.path,
      size: data.size,
      html_url: data.html_url,
      download_url: data.download_url,
      kind: 'image',
    };
  }

  if (BINARY_EXTENSIONS.has(ext)) {
    return {
      name: data.name,
      path: data.path,
      size: data.size,
      html_url: data.html_url,
      download_url: data.download_url,
      kind: 'binary',
    };
  }

  let textContent = '';
  let truncated = false;

  if (data.content && data.encoding === 'base64') {
    textContent = decodeBase64Utf8(data.content);
  } else if (data.download_url && data.size <= 350_000) {
    const rawRes = await fetch(data.download_url, {
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    });
    if (rawRes.ok) {
      textContent = await rawRes.text();
    }
  } else {
    return {
      name: data.name,
      path: data.path,
      size: data.size,
      html_url: data.html_url,
      download_url: data.download_url,
      kind: 'binary',
    };
  }

  const MAX_PREVIEW_CHARS = 24_000;
  if (textContent.length > MAX_PREVIEW_CHARS) {
    textContent = textContent.slice(0, MAX_PREVIEW_CHARS);
    truncated = true;
  }

  return {
    name: data.name,
    path: data.path,
    size: data.size,
    html_url: data.html_url,
    download_url: data.download_url,
    kind: 'text',
    textContent,
    truncated,
  };
}

interface RawCommitApiItem {
  sha: string;
  html_url: string;
  commit: {
    message: string;
    author?: {
      name?: string;
      date?: string;
    };
  };
  files?: GitHubCommitFileChange[];
  stats?: {
    additions?: number;
    deletions?: number;
  };
}

export async function fetchRepoCommits(
  repoName: string,
  branch?: string,
  perPage = 10,
): Promise<GitHubCommitSummary[]> {
  const params = new URLSearchParams({ per_page: String(perPage) });
  if (branch) params.set('sha', branch);

  const res = await fetch(
    `https://api.github.com/repos/${GITHUB_USERNAME}/${encodeURIComponent(repoName)}/commits?${params.toString()}`,
    {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    },
  );

  if (res.status === 409) {
    // GitHub returns 409 Conflict when a repository is completely empty (no commits yet)
    return [];
  }

  if (!res.ok) {
    throw new Error(formatGitHubError(res, `Unable to load commits for ${repoName}.`));
  }

  const items = (await res.json()) as RawCommitApiItem[];
  return items.map((item) => ({
    sha: item.sha,
    html_url: item.html_url,
    message: item.commit.message,
    authorName: item.commit.author?.name ?? GITHUB_USERNAME,
    date: item.commit.author?.date ?? '',
  }));
}

export async function fetchCommitDetail(repoName: string, sha: string): Promise<GitHubCommitDetail> {
  const cleanRepo = repoName.includes('/') ? repoName.split('/').pop() || repoName : repoName;
  const res = await fetch(
    `https://api.github.com/repos/${GITHUB_USERNAME}/${encodeURIComponent(cleanRepo)}/commits/${encodeURIComponent(sha)}`,
    {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    },
  );

  if (!res.ok) {
    throw new Error(formatGitHubError(res, `Unable to load commit ${sha.slice(0, 7)}.`));
  }

  const item = (await res.json()) as RawCommitApiItem;
  return {
    sha: item.sha,
    html_url: item.html_url,
    message: item.commit.message,
    authorName: item.commit.author?.name ?? GITHUB_USERNAME,
    date: item.commit.author?.date ?? '',
    files: item.files ?? [],
    totalAdditions: item.stats?.additions ?? 0,
    totalDeletions: item.stats?.deletions ?? 0,
  };
}
