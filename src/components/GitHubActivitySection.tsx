import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { type LanguageCode } from '../data/portfolioData';
import {
  fetchCommitDetail,
  fetchGitHubSnapshot,
  fetchRepoCommits,
  fetchRepoContents,
  fetchRepoFilePreview,
  GITHUB_USERNAME,
  type GitHubCommitDetail,
  type GitHubCommitSummary,
  type GitHubContentEntry,
  type GitHubFilePreview,
  type GitHubPublicEvent,
  type GitHubRepoItem,
  type GitHubSnapshot,
} from '../lib/github';

interface GitHubActivitySectionProps {
  lang: LanguageCode;
}

interface ActivityLabels {
  kicker: string;
  title: string;
  subtitle: string;
  viewProfile: string;
  refresh: string;
  refreshing: string;
  reposStat: string;
  commitsStat: string;
  starsStat: string;
  followersStat: string;
  chartTitle: string;
  chartSubtitle: string;
  languagesTitle: string;
  tabRepos: string;
  tabActivity: string;
  noRepos: string;
  noEvents: string;
  noDescription: string;
  loadingText: string;
  retry: string;
  updatedLabel: string;
  eventsSeries: string;
  commitsSeries: string;
  browseFiles: string;
  searchReposPlaceholder: string;
  showAllRepos: string;
  showFewerRepos: string;
  explorerTitle: string;
  explorerTabFiles: string;
  explorerTabCommits: string;
  rootFolder: string;
  upOneLevel: string;
  loadingFiles: string;
  emptyRepoNotice: string;
  emptyFolderNotice: string;
  selectFileHint: string;
  loadingFileContent: string;
  binaryNotice: string;
  openOnGitHub: string;
  copyContent: string;
  copiedContent: string;
  truncatedNotice: string;
  loadingCommits: string;
  noCommitsNotice: string;
  inspectPushFiles: string;
  hidePushFiles: string;
  filesChangedLabel: string;
  closeExplorer: string;
}

const COPY: Partial<Record<LanguageCode, ActivityLabels>> & { en: ActivityLabels } = {
  en: {
    kicker: 'Open Source & Live Engineering',
    title: 'Live GitHub Activity & Repository File Reader',
    subtitle:
      'Real-time contribution metrics, pushed repository files, commit diffs, and live code previews fetched straight from GitHub.',
    viewProfile: 'Open GitHub Profile',
    refresh: 'Refresh',
    refreshing: 'Syncing...',
    reposStat: 'Public Repositories',
    commitsStat: 'Recent Push Commits',
    starsStat: 'Total Stars & Forks',
    followersStat: 'GitHub Followers',
    chartTitle: '14-Day Commit & Event Cadence',
    chartSubtitle: 'Daily commits & repository pushes across public GitHub activity',
    languagesTitle: 'Stack Distribution',
    tabRepos: 'Active Repositories',
    tabActivity: 'Recent Activity Feed',
    noRepos: 'No public repositories found on this account yet.',
    noEvents: 'No recent public GitHub events recorded in the last window.',
    noDescription: 'Production web engineering & automation codebase.',
    loadingText: 'Fetching live GitHub telemetry...',
    retry: 'Try Again',
    updatedLabel: 'Updated',
    eventsSeries: 'Events',
    commitsSeries: 'Commits',
    browseFiles: 'Read Files & Commits',
    searchReposPlaceholder: 'Filter repositories...',
    showAllRepos: 'Show All Repositories',
    showFewerRepos: 'Show Top 6',
    explorerTitle: 'Repository File & Commit Reader',
    explorerTabFiles: 'Files & Folders',
    explorerTabCommits: 'Recent Commits',
    rootFolder: 'Root',
    upOneLevel: 'Up',
    loadingFiles: 'Reading repository files...',
    emptyRepoNotice: 'This repository does not have pushed files on this branch yet.',
    emptyFolderNotice: 'This folder is empty.',
    selectFileHint: 'Select any file on the left to read its pushed source code or documentation.',
    loadingFileContent: 'Reading file contents...',
    binaryNotice: 'Binary or large file preview is not available inline.',
    openOnGitHub: 'Open on GitHub',
    copyContent: 'Copy',
    copiedContent: 'Copied',
    truncatedNotice: 'Preview truncated to first 24,000 characters.',
    loadingCommits: 'Loading commit history...',
    noCommitsNotice: 'No commits recorded on this branch yet.',
    inspectPushFiles: 'Inspect Pushed Files',
    hidePushFiles: 'Hide Details',
    filesChangedLabel: 'pushed files',
    closeExplorer: 'Close',
  },
  sw: {
    kicker: 'Open Source & Uhandisi Hai',
    title: 'Takwimu za GitHub na Kisoma Mafaili ya Miradi',
    subtitle:
      'Takwimu halisi, mafaili yaliyotumwa (pushed files), commits, na usomaji wa kodi moja kwa moja kutoka GitHub REST API.',
    viewProfile: 'Fungua Wasifu wa GitHub',
    refresh: 'Sasisha',
    refreshing: 'Inasawazisha...',
    reposStat: 'Miradi ya Umma',
    commitsStat: 'Commits za Karibuni',
    starsStat: 'Nyota & Forks',
    followersStat: 'Wafuasi GitHub',
    chartTitle: 'Mwenendo wa Siku 14 (Commits & Events)',
    chartSubtitle: 'Idadi ya commits na pushes za kila siku kwenye GitHub',
    languagesTitle: 'Mgawanyo wa Teknolojia',
    tabRepos: 'Miradi Iliyo Hai',
    tabActivity: 'Shughuli za Karibuni',
    noRepos: 'Hakuna miradi ya umma iliyopatikana kwa sasa.',
    noEvents: 'Hakuna shughuli za karibuni za umma zilizorekodiwa.',
    noDescription: 'Mradi wa uhandisi wa tovuti na mifumo ya kisasa.',
    loadingText: 'Inapakua takwimu halisi kutoka GitHub...',
    retry: 'Jaribu Tena',
    updatedLabel: 'Ilisasishwa',
    eventsSeries: 'Shughuli',
    commitsSeries: 'Commits',
    browseFiles: 'Soma Mafaili & Commits',
    searchReposPlaceholder: 'Tafuta mradi...',
    showAllRepos: 'Onyesha Miradi Yote',
    showFewerRepos: 'Onyesha 6 za Mwanzo',
    explorerTitle: 'Kisoma Mafaili na Commits za Mradi',
    explorerTabFiles: 'Mafaili & Folda',
    explorerTabCommits: 'Commits za Karibuni',
    rootFolder: 'Mwanzo',
    upOneLevel: 'Rudi Juu',
    loadingFiles: 'Inasoma mafaili kutoka GitHub...',
    emptyRepoNotice: 'Mradi huu bado hauna mafaili yaliyotumwa kwenye tawi hili.',
    emptyFolderNotice: 'Folda hii haina mafaili.',
    selectFileHint: 'Chagua faili lolote upande wa kushoto ili kusoma kodi au maelezo yake.',
    loadingFileContent: 'Inafungua yaliyomo kwenye faili...',
    binaryNotice: 'Faili hili ni kubwa au la picha/binary lisilosomwa kama maandishi.',
    openOnGitHub: 'Fungua GitHub',
    copyContent: 'Nakili',
    copiedContent: 'Imenakiliwa',
    truncatedNotice: 'Muhtasari umekatwa kwenye herufi 24,000 za mwanzo.',
    loadingCommits: 'Inapakia historia ya commits...',
    noCommitsNotice: 'Hakuna commits zilizorekodiwa kwenye tawi hili bado.',
    inspectPushFiles: 'Angalia Mafaili Yaliyotumwa',
    hidePushFiles: 'Ficha Maelezo',
    filesChangedLabel: 'mafaili yaliyotumwa',
    closeExplorer: 'Funga',
  },
};

function formatRelativeDate(isoDate: string, lang: LanguageCode): string {
  if (!isoDate) return '—';
  const diffMs = Date.now() - new Date(isoDate).getTime();
  if (Number.isNaN(diffMs)) return isoDate.slice(0, 10);

  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return lang === 'sw' ? 'Sasa hivi' : 'Just now';
  if (minutes < 60) return lang === 'sw' ? `Dakika ${minutes} zilizopita` : `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return lang === 'sw' ? `Saa ${hours} zilizopita` : `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 30) return lang === 'sw' ? `Siku ${days} zilizopita` : `${days}d ago`;

  return new Date(isoDate).toLocaleDateString(lang === 'sw' ? 'sw-TZ' : 'en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getStatusBadgeClass(status: string): string {
  switch (status) {
    case 'added':
      return 'text-emerald-700 dark:text-emerald-400';
    case 'removed':
      return 'text-rose-700 dark:text-rose-400';
    default:
      return 'text-primary';
  }
}

function describeEvent(ev: GitHubPublicEvent, lang: LanguageCode): { icon: string; action: string; detail?: string } {
  const shortRepo = ev.repo.name.replace(`${GITHUB_USERNAME}/`, '');
  switch (ev.type) {
    case 'PushEvent': {
      const count = Math.max(
        1,
        ev.payload?.distinct_size ?? ev.payload?.size ?? ev.payload?.commits?.length ?? 1,
      );
      const branch = ev.payload?.ref?.replace('refs/heads/', '') ?? 'main';
      const firstMsg = ev.payload?.commits?.[0]?.message?.split('\n')[0];
      const shortSha = ev.payload?.head ? `@${ev.payload.head.slice(0, 7)}` : undefined;
      return {
        icon: 'commit',
        action:
          lang === 'sw'
            ? `Alituma push kwenye ${shortRepo} (${branch})`
            : `Pushed ${count > 1 ? `${count} commits` : 'changes'} to ${shortRepo} (${branch})`,
        detail: firstMsg ?? shortSha,
      };
    }
    case 'CreateEvent': {
      const refType = ev.payload?.ref_type ?? 'repository';
      return {
        icon: 'add_circle',
        action:
          lang === 'sw'
            ? `Aliunda ${refType} kwenye ${shortRepo}`
            : `Created ${refType} in ${shortRepo}`,
        detail: ev.payload?.ref,
      };
    }
    case 'PullRequestEvent':
      return {
        icon: 'merge',
        action: `${ev.payload?.action ?? 'Updated'} pull request in ${shortRepo}`,
      };
    case 'WatchEvent':
      return {
        icon: 'star',
        action: `Starred ${shortRepo}`,
      };
    case 'ForkEvent':
      return {
        icon: 'fork_right',
        action: `Forked ${shortRepo}`,
      };
    case 'IssuesEvent':
      return {
        icon: 'bug_report',
        action: `${ev.payload?.action ?? 'Updated'} issue in ${shortRepo}`,
      };
    default:
      return {
        icon: 'code',
        action: `${ev.type.replace('Event', '')} in ${shortRepo}`,
      };
  }
}

export function GitHubActivitySection({ lang }: GitHubActivitySectionProps) {
  const labels = COPY[lang] ?? COPY.en;
  const explorerRef = useRef<HTMLDivElement | null>(null);

  const [snapshot, setSnapshot] = useState<GitHubSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'repos' | 'activity'>('repos');
  const [avatarBroken, setAvatarBroken] = useState(false);
  const [repoSearch, setRepoSearch] = useState('');
  const [showAllRepos, setShowAllRepos] = useState(false);

  // Repository File & Commit Explorer State
  const [selectedRepo, setSelectedRepo] = useState<GitHubRepoItem | null>(null);
  const [explorerTab, setExplorerTab] = useState<'files' | 'commits'>('files');
  const [currentPath, setCurrentPath] = useState('');
  const [entries, setEntries] = useState<GitHubContentEntry[]>([]);
  const [repoEmpty, setRepoEmpty] = useState(false);
  const [entriesLoading, setEntriesLoading] = useState(false);
  const [entriesError, setEntriesError] = useState<string | null>(null);

  const [filePreview, setFilePreview] = useState<GitHubFilePreview | null>(null);
  const [fileLoading, setFileLoading] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [copiedFile, setCopiedFile] = useState(false);

  const [repoCommits, setRepoCommits] = useState<GitHubCommitSummary[]>([]);
  const [commitsLoading, setCommitsLoading] = useState(false);
  const [commitsError, setCommitsError] = useState<string | null>(null);
  const [expandedCommitSha, setExpandedCommitSha] = useState<string | null>(null);
  const [commitDetailsMap, setCommitDetailsMap] = useState<Record<string, GitHubCommitDetail>>({});
  const [commitDetailLoadingSha, setCommitDetailLoadingSha] = useState<string | null>(null);

  // Activity Feed PushEvent Inspect State
  const [eventInspectMap, setEventInspectMap] = useState<Record<string, GitHubCommitDetail>>({});
  const [eventLoadingId, setEventLoadingId] = useState<string | null>(null);
  const [eventErrorMap, setEventErrorMap] = useState<Record<string, string>>({});

  const loadDirectory = useCallback(async (repo: GitHubRepoItem, path: string) => {
    setEntriesLoading(true);
    setEntriesError(null);
    setRepoEmpty(false);
    setCurrentPath(path);
    try {
      const result = await fetchRepoContents(repo.name, path, repo.default_branch);
      setEntries(result.entries);
      setRepoEmpty(result.isEmpty);
    } catch (err) {
      setEntriesError(err instanceof Error ? err.message : 'Unable to read repository files.');
      setEntries([]);
    } finally {
      setEntriesLoading(false);
    }
  }, []);

  const loadFile = useCallback(async (repo: GitHubRepoItem, entry: GitHubContentEntry) => {
    setFileLoading(true);
    setFileError(null);
    setCopiedFile(false);
    try {
      const preview = await fetchRepoFilePreview(repo.name, entry.path, repo.default_branch);
      setFilePreview(preview);
    } catch (err) {
      setFileError(err instanceof Error ? err.message : 'Unable to load file preview.');
    } finally {
      setFileLoading(false);
    }
  }, []);

  const loadCommits = useCallback(async (repo: GitHubRepoItem) => {
    setCommitsLoading(true);
    setCommitsError(null);
    try {
      const list = await fetchRepoCommits(repo.name, repo.default_branch, 10);
      setRepoCommits(list);
    } catch (err) {
      setCommitsError(err instanceof Error ? err.message : 'Unable to load commits.');
      setRepoCommits([]);
    } finally {
      setCommitsLoading(false);
    }
  }, []);

  const openRepository = useCallback(
    async (repo: GitHubRepoItem, scrollToPanel = true) => {
      setSelectedRepo(repo);
      setExplorerTab('files');
      setFilePreview(null);
      setFileError(null);
      setRepoCommits([]);
      setExpandedCommitSha(null);

      if (scrollToPanel) {
        requestAnimationFrame(() => {
          explorerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
      }

      const resultPromise = fetchRepoContents(repo.name, '', repo.default_branch);
      setEntriesLoading(true);
      setEntriesError(null);
      setRepoEmpty(false);
      setCurrentPath('');

      try {
        const result = await resultPromise;
        setEntries(result.entries);
        setRepoEmpty(result.isEmpty);

        // Automatically open README.md if present in the root so pushed files read immediately
        const readme = result.entries.find(
          (entry) => entry.type === 'file' && entry.name.toLowerCase() === 'readme.md',
        );
        if (readme) {
          void loadFile(repo, readme);
        }
      } catch (err) {
        setEntriesError(err instanceof Error ? err.message : 'Unable to read repository files.');
        setEntries([]);
      } finally {
        setEntriesLoading(false);
      }
    },
    [loadFile],
  );

  const loadData = useCallback(
    async (forceRefresh = false) => {
      if (forceRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      try {
        const data = await fetchGitHubSnapshot(forceRefresh);
        setSnapshot(data);

        // Open the most recently pushed repository automatically on initial load or refresh
        if (data.repos.length > 0) {
          const targetRepo =
            (selectedRepo && data.repos.find((r) => r.id === selectedRepo.id)) || data.repos[0];
          void openRepository(targetRepo, false);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to reach GitHub REST API.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    void loadData(false);
  }, [loadData]);

  const handleToggleCommitFiles = async (repoName: string, sha: string) => {
    if (expandedCommitSha === sha) {
      setExpandedCommitSha(null);
      return;
    }
    setExpandedCommitSha(sha);
    if (commitDetailsMap[sha]) return;

    setCommitDetailLoadingSha(sha);
    try {
      const detail = await fetchCommitDetail(repoName, sha);
      setCommitDetailsMap((prev) => ({ ...prev, [sha]: detail }));
    } catch {
      // Errors handled silently or shown via fallback link
    } finally {
      setCommitDetailLoadingSha(null);
    }
  };

  const handleInspectEvent = async (ev: GitHubPublicEvent) => {
    if (eventInspectMap[ev.id]) {
      setEventInspectMap((prev) => {
        const next = { ...prev };
        delete next[ev.id];
        return next;
      });
      return;
    }

    const headSha = ev.payload?.head;
    if (!headSha) return;

    setEventLoadingId(ev.id);
    setEventErrorMap((prev) => {
      const next = { ...prev };
      delete next[ev.id];
      return next;
    });

    try {
      const detail = await fetchCommitDetail(ev.repo.name, headSha);
      setEventInspectMap((prev) => ({ ...prev, [ev.id]: detail }));
    } catch (err) {
      setEventErrorMap((prev) => ({
        ...prev,
        [ev.id]: err instanceof Error ? err.message : 'Unable to load commit details.',
      }));
    } finally {
      setEventLoadingId(null);
    }
  };

  const handleSwitchExplorerTab = (tab: 'files' | 'commits') => {
    setExplorerTab(tab);
    if (tab === 'commits' && selectedRepo && repoCommits.length === 0 && !commitsLoading) {
      void loadCommits(selectedRepo);
    }
  };

  const handleCopyFile = async () => {
    if (!filePreview?.textContent) return;
    try {
      await navigator.clipboard.writeText(filePreview.textContent);
      setCopiedFile(true);
      setTimeout(() => setCopiedFile(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const filteredRepos = useMemo(() => {
    if (!snapshot) return [];
    const q = repoSearch.trim().toLowerCase();
    if (!q) return snapshot.repos;
    return snapshot.repos.filter(
      (repo) =>
        repo.name.toLowerCase().includes(q) ||
        (repo.description ?? '').toLowerCase().includes(q) ||
        (repo.language ?? '').toLowerCase().includes(q),
    );
  }, [snapshot, repoSearch]);

  const displayedRepos = showAllRepos || repoSearch.trim() ? filteredRepos : filteredRepos.slice(0, 6);

  const pathSegments = currentPath ? currentPath.split('/').filter(Boolean) : [];

  return (
    <section
      aria-labelledby="github-pulse-heading"
      className="p-gutter-lg rounded-2xl bg-surface-container-lowest border border-outline-variant shadow-sm flex flex-col gap-gutter-lg"
    >
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md pb-gutter-md border-b border-outline-variant">
        <div className="flex items-start sm:items-center gap-gutter-md">
          {snapshot?.profile.avatar_url && !avatarBroken ? (
            <img
              src={snapshot.profile.avatar_url}
              alt={`${GITHUB_USERNAME} GitHub avatar`}
              referrerPolicy="no-referrer"
              onError={() => setAvatarBroken(true)}
              className="w-12 h-12 rounded-xl object-cover border border-outline-variant shrink-0"
            />
          ) : (
            <div className="w-12 h-12 rounded-xl bg-surface-container-low border border-outline-variant text-primary flex items-center justify-center shrink-0">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
              </svg>
            </div>
          )}

          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2 text-[12px] leading-[16px] font-mono text-primary">
              <span>{labels.kicker}</span>
              <span aria-hidden="true" className="text-on-surface-variant">
                ·
              </span>
              <span className="text-on-surface-variant">@{GITHUB_USERNAME}</span>
            </div>
            <h3
              id="github-pulse-heading"
              className="font-headline text-[22px] leading-[28px] md:text-[26px] md:leading-[32px] font-semibold text-on-surface"
            >
              {labels.title}
            </h3>
            <p className="font-body text-[14px] leading-[20px] text-on-surface-variant max-w-2xl">
              {labels.subtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={() => void loadData(true)}
            disabled={loading || refreshing}
            className="inline-flex items-center justify-center gap-1.5 px-gutter-md py-2 rounded-lg bg-surface-container-low text-on-surface border border-outline-variant hover:border-primary font-label text-[13px] leading-[18px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            <span
              className={`material-symbols-outlined text-[16px] text-primary ${refreshing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            >
              refresh
            </span>
            <span>{refreshing ? labels.refreshing : labels.refresh}</span>
          </button>

          <a
            href={`https://github.com/${GITHUB_USERNAME}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 px-gutter-md py-2 rounded-lg bg-primary text-on-primary font-label text-[13px] leading-[18px] font-medium hover:bg-primary-container transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <span>{labels.viewProfile}</span>
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              open_in_new
            </span>
          </a>
        </div>
      </div>

      {/* Loading State */}
      {loading && !snapshot && (
        <div className="flex flex-col gap-gutter-md py-4" aria-busy="true">
          <p className="font-mono text-[13px] text-on-surface-variant">{labels.loadingText}</p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm">
            {[1, 2, 3, 4].map((slot) => (
              <div
                key={slot}
                className="h-20 rounded-xl bg-surface-container-low border border-outline-variant animate-pulse"
              />
            ))}
          </div>
          <div className="h-48 rounded-xl bg-surface-container-low border border-outline-variant animate-pulse" />
        </div>
      )}

      {/* Error State */}
      {error && !snapshot && (
        <div className="p-gutter-lg rounded-xl bg-surface-container-low border border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div className="flex items-start gap-gutter-sm">
            <span className="material-symbols-outlined text-[20px] text-tertiary shrink-0 mt-0.5" aria-hidden="true">
              cloud_off
            </span>
            <div className="flex flex-col gap-1">
              <p className="font-headline text-[15px] font-medium text-on-surface">{error}</p>
              <p className="font-body text-[13px] text-on-surface-variant">
                github.com/{GITHUB_USERNAME}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void loadData(true)}
            className="inline-flex items-center justify-center gap-1.5 px-gutter-md py-2 rounded-lg bg-primary text-on-primary font-label text-[13px] font-medium hover:bg-primary-container transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{labels.retry}</span>
          </button>
        </div>
      )}

      {/* Loaded Snapshot Content */}
      {snapshot && (
        <>
          {/* 4 Live GitHub Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm sm:gap-gutter-md">
            <div className="p-gutter-md rounded-xl bg-surface-container-low border border-outline-variant flex flex-col gap-1">
              <span className="font-label text-[12px] leading-[16px] text-on-surface-variant">
                {labels.reposStat}
              </span>
              <span className="font-headline text-[24px] leading-[30px] font-semibold text-on-surface tabular-nums">
                {snapshot.profile.public_repos}
              </span>
            </div>

            <div className="p-gutter-md rounded-xl bg-surface-container-low border border-outline-variant flex flex-col gap-1">
              <span className="font-label text-[12px] leading-[16px] text-on-surface-variant">
                {labels.commitsStat}
              </span>
              <span className="font-headline text-[24px] leading-[30px] font-semibold text-primary tabular-nums">
                {snapshot.totalRecentCommits}
              </span>
            </div>

            <div className="p-gutter-md rounded-xl bg-surface-container-low border border-outline-variant flex flex-col gap-1">
              <span className="font-label text-[12px] leading-[16px] text-on-surface-variant">
                {labels.starsStat}
              </span>
              <span className="font-headline text-[24px] leading-[30px] font-semibold text-on-surface tabular-nums">
                {snapshot.totalStars} / {snapshot.totalForks}
              </span>
            </div>

            <div className="p-gutter-md rounded-xl bg-surface-container-low border border-outline-variant flex flex-col gap-1">
              <span className="font-label text-[12px] leading-[16px] text-on-surface-variant">
                {labels.followersStat}
              </span>
              <span className="font-headline text-[24px] leading-[30px] font-semibold text-on-surface tabular-nums">
                {snapshot.profile.followers}
              </span>
            </div>
          </div>

          {/* Middle Split: Daily Cadence Chart + Language Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
            <div className="lg:col-span-8 p-gutter-md rounded-xl bg-surface-container-low border border-outline-variant flex flex-col gap-gutter-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <div>
                  <h4 className="font-headline text-[15px] leading-[22px] font-semibold text-on-surface">
                    {labels.chartTitle}
                  </h4>
                  <p className="font-body text-[12px] leading-[16px] text-on-surface-variant">
                    {labels.chartSubtitle}
                  </p>
                </div>
                <span className="font-mono text-[11px] leading-[16px] text-on-surface-variant tabular-nums">
                  {labels.updatedLabel}:{' '}
                  {new Date(snapshot.fetchedAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>

              <div className="w-full h-[180px] pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={snapshot.dailyActivity} margin={{ top: 6, right: 6, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-outline-variant)" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: 'var(--color-on-surface-variant)' }}
                      axisLine={false}
                      tickLine={false}
                      interval="preserveStartEnd"
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: 'var(--color-on-surface-variant)' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--color-surface-container-lowest)',
                        borderColor: 'var(--color-outline-variant)',
                        borderRadius: '10px',
                        fontSize: '12px',
                        color: 'var(--color-on-surface)',
                      }}
                    />
                    <Bar
                      dataKey="commits"
                      name={labels.commitsSeries}
                      fill="var(--color-primary)"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={24}
                    />
                    <Bar
                      dataKey="events"
                      name={labels.eventsSeries}
                      fill="var(--color-primary-container)"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={24}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-4 p-gutter-md rounded-xl bg-surface-container-low border border-outline-variant flex flex-col justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-sm">
                <h4 className="font-headline text-[15px] leading-[22px] font-semibold text-on-surface">
                  {labels.languagesTitle}
                </h4>

                {snapshot.languageStats.length > 0 ? (
                  <>
                    <div className="h-2.5 w-full rounded-sm overflow-hidden bg-surface-container-high flex">
                      {snapshot.languageStats.map((item) => (
                        <div
                          key={item.language}
                          style={{
                            width: `${Math.max(4, item.percent)}%`,
                            backgroundColor: item.color,
                          }}
                          title={`${item.language}: ${item.percent}%`}
                        />
                      ))}
                    </div>

                    <div className="flex flex-col gap-2 pt-1">
                      {snapshot.languageStats.map((item) => (
                        <div
                          key={item.language}
                          className="flex items-center justify-between text-[13px] leading-[18px]"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-2.5 h-2.5 rounded-xs shrink-0"
                              style={{ backgroundColor: item.color }}
                              aria-hidden="true"
                            />
                            <span className="font-body text-on-surface truncate">{item.language}</span>
                          </div>
                          <span className="font-mono text-[12px] text-on-surface-variant tabular-nums shrink-0">
                            {item.percent}% ({item.count})
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="font-body text-[13px] text-on-surface-variant">{labels.noRepos}</p>
                )}
              </div>

              {snapshot.profile.bio && (
                <p className="pt-gutter-sm border-t border-outline-variant font-body text-[12px] leading-[18px] text-on-surface-variant">
                  {snapshot.profile.bio}
                </p>
              )}
            </div>
          </div>

          {/* Interactive Tab Switcher + Repo Search */}
          <div className="flex flex-col gap-gutter-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
              <div
                className="inline-flex items-center gap-1 p-1 rounded-lg bg-surface-container-low border border-outline-variant self-start"
                role="tablist"
                aria-label="GitHub repository and activity views"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'repos'}
                  onClick={() => setActiveTab('repos')}
                  className={`px-gutter-md py-1.5 rounded-md font-label text-[13px] leading-[18px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'repos'
                      ? 'bg-primary text-on-primary shadow-xs'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {labels.tabRepos} ({snapshot.repos.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'activity'}
                  onClick={() => setActiveTab('activity')}
                  className={`px-gutter-md py-1.5 rounded-md font-label text-[13px] leading-[18px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'activity'
                      ? 'bg-primary text-on-primary shadow-xs'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {labels.tabActivity} ({snapshot.events.length})
                </button>
              </div>

              {activeTab === 'repos' && snapshot.repos.length > 4 && (
                <div className="relative w-full sm:w-64">
                  <span
                    className="material-symbols-outlined text-[16px] text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  >
                    search
                  </span>
                  <input
                    type="search"
                    value={repoSearch}
                    onChange={(e) => setRepoSearch(e.target.value)}
                    placeholder={labels.searchReposPlaceholder}
                    aria-label={labels.searchReposPlaceholder}
                    className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-surface-container-low border border-outline-variant focus:border-primary focus:outline-none font-body text-[13px] text-on-surface placeholder:text-on-surface-variant"
                  />
                </div>
              )}
            </div>

            {activeTab === 'repos' && (
              filteredRepos.length > 0 ? (
                <div className="flex flex-col gap-gutter-md">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
                    {displayedRepos.map((repo) => {
                      const isSelected = selectedRepo?.id === repo.id;
                      return (
                        <div
                          key={repo.id}
                          className={`p-gutter-md rounded-xl border transition-all duration-150 flex flex-col justify-between gap-gutter-sm ${
                            isSelected
                              ? 'bg-surface-container border-primary shadow-xs'
                              : 'bg-surface-container-low border-outline-variant hover:border-primary'
                          }`}
                        >
                          <div className="flex flex-col gap-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => void openRepository(repo)}
                                className="font-headline text-[15px] leading-[20px] font-semibold text-on-surface hover:text-primary truncate text-left cursor-pointer"
                              >
                                {repo.name}
                              </button>
                              <a
                                href={repo.html_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Open ${repo.name} on GitHub`}
                                className="text-on-surface-variant hover:text-primary shrink-0"
                              >
                                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                                  open_in_new
                                </span>
                              </a>
                            </div>
                            <p className="font-body text-[13px] leading-[18px] text-on-surface-variant line-clamp-2">
                              {repo.description || labels.noDescription}
                            </p>
                          </div>

                          <div className="flex flex-col gap-2 pt-2 border-t border-outline-variant/60">
                            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] leading-[16px] text-on-surface-variant tabular-nums">
                              {repo.language && (
                                <>
                                  <span className="text-primary font-medium">{repo.language}</span>
                                  <span aria-hidden="true">·</span>
                                </>
                              )}
                              <span>{repo.default_branch}</span>
                              <span aria-hidden="true">·</span>
                              <span>{formatRelativeDate(repo.pushed_at, lang)}</span>
                            </div>

                            <button
                              type="button"
                              onClick={() => void openRepository(repo)}
                              className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg font-label text-[12px] leading-[16px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                isSelected
                                  ? 'bg-primary text-on-primary'
                                  : 'bg-surface-container-lowest text-on-surface border border-outline-variant hover:border-primary hover:text-primary'
                              }`}
                            >
                              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                                folder_open
                              </span>
                              <span>{labels.browseFiles}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {!repoSearch.trim() && filteredRepos.length > 6 && (
                    <div className="flex justify-center">
                      <button
                        type="button"
                        onClick={() => setShowAllRepos((prev) => !prev)}
                        className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded-lg bg-surface-container-low border border-outline-variant hover:border-primary font-label text-[13px] font-medium text-on-surface transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                          {showAllRepos ? 'expand_less' : 'expand_more'}
                        </span>
                        <span>
                          {showAllRepos
                            ? labels.showFewerRepos
                            : `${labels.showAllRepos} (${filteredRepos.length})`}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <p className="font-body text-[14px] text-on-surface-variant py-4">{labels.noRepos}</p>
              )
            )}

            {activeTab === 'activity' && (
              snapshot.events.length > 0 ? (
                <div className="divide-y divide-outline-variant rounded-xl bg-surface-container-low border border-outline-variant">
                  {snapshot.events.slice(0, 10).map((ev) => {
                    const info = describeEvent(ev, lang);
                    const detail = eventInspectMap[ev.id];
                    const evErr = eventErrorMap[ev.id];
                    const isLoadingEv = eventLoadingId === ev.id;
                    const shortRepo = ev.repo.name.replace(`${GITHUB_USERNAME}/`, '');
                    const matchingRepo = snapshot.repos.find((r) => r.name === shortRepo);

                    return (
                      <div key={ev.id} className="p-gutter-md flex flex-col gap-2">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-gutter-sm">
                          <div className="flex items-start gap-gutter-sm min-w-0">
                            <span
                              className="material-symbols-outlined text-[18px] text-primary shrink-0 mt-0.5"
                              aria-hidden="true"
                            >
                              {info.icon}
                            </span>
                            <div className="flex flex-col gap-0.5 min-w-0">
                              <span className="font-label text-[14px] leading-[20px] font-medium text-on-surface">
                                {info.action}
                              </span>
                              {info.detail && (
                                <span className="font-mono text-[12px] leading-[16px] text-on-surface-variant truncate">
                                  {info.detail}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <span className="font-mono text-[11px] leading-[16px] text-on-surface-variant whitespace-nowrap tabular-nums">
                              {formatRelativeDate(ev.created_at, lang)}
                            </span>
                            {ev.type === 'PushEvent' && ev.payload?.head && (
                              <button
                                type="button"
                                onClick={() => void handleInspectEvent(ev)}
                                disabled={isLoadingEv}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-surface-container-lowest border border-outline-variant hover:border-primary font-label text-[12px] font-medium text-primary whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                              >
                                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                                  {detail ? 'expand_less' : 'difference'}
                                </span>
                                <span>{detail ? labels.hidePushFiles : labels.inspectPushFiles}</span>
                              </button>
                            )}
                            {matchingRepo && (
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveTab('repos');
                                  void openRepository(matchingRepo, true);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-surface-container-lowest border border-outline-variant hover:border-primary font-label text-[12px] font-medium text-on-surface whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                                  folder_open
                                </span>
                                <span>{labels.browseFiles}</span>
                              </button>
                            )}
                          </div>
                        </div>

                        {isLoadingEv && (
                          <p className="pl-7 font-mono text-[12px] text-on-surface-variant">
                            {labels.loadingFiles}
                          </p>
                        )}

                        {evErr && (
                          <p className="pl-7 font-body text-[12px] text-tertiary">{evErr}</p>
                        )}

                        {detail && (
                          <div className="ml-0 sm:ml-7 p-gutter-sm rounded-lg bg-surface-container-lowest border border-outline-variant flex flex-col gap-1.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-body text-[13px] font-medium text-on-surface">
                                {detail.message.split('\n')[0]}
                              </span>
                              <span className="font-mono text-[11px] text-on-surface-variant tabular-nums">
                                {detail.files.length} {labels.filesChangedLabel} (+{detail.totalAdditions} / -
                                {detail.totalDeletions})
                              </span>
                            </div>
                            {detail.files.length > 0 && (
                              <ul className="divide-y divide-outline-variant/60">
                                {detail.files.slice(0, 15).map((file) => (
                                  <li
                                    key={file.filename}
                                    className="py-1 flex items-center justify-between gap-2 font-mono text-[12px]"
                                  >
                                    <span className="text-on-surface truncate">{file.filename}</span>
                                    <span className={`${getStatusBadgeClass(file.status)} whitespace-nowrap shrink-0`}>
                                      {file.status} (+{file.additions}/-{file.deletions})
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="font-body text-[14px] text-on-surface-variant py-4">{labels.noEvents}</p>
              )
            )}
          </div>

          {/* Inline Repository File & Commit Reader */}
          {selectedRepo && (
            <div
              ref={explorerRef}
              className="rounded-xl bg-surface-container-low border border-outline-variant overflow-hidden flex flex-col"
            >
              {/* Explorer Top Bar */}
              <div className="p-gutter-md bg-surface-container border-b border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-primary">
                    {labels.explorerTitle}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-headline text-[17px] leading-[22px] font-semibold text-on-surface truncate">
                      {selectedRepo.name}
                    </h4>
                    <span className="font-mono text-[12px] text-on-surface-variant">
                      ({selectedRepo.default_branch})
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-surface-container-lowest border border-outline-variant">
                    <button
                      type="button"
                      onClick={() => handleSwitchExplorerTab('files')}
                      className={`px-3 py-1 rounded-md font-label text-[12px] font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                        explorerTab === 'files'
                          ? 'bg-primary text-on-primary'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      {labels.explorerTabFiles}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSwitchExplorerTab('commits')}
                      className={`px-3 py-1 rounded-md font-label text-[12px] font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                        explorerTab === 'commits'
                          ? 'bg-primary text-on-primary'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      {labels.explorerTabCommits}
                    </button>
                  </div>

                  <a
                    href={selectedRepo.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant hover:border-primary font-label text-[12px] font-medium text-on-surface whitespace-nowrap shrink-0"
                  >
                    <span>{labels.openOnGitHub}</span>
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                      open_in_new
                    </span>
                  </a>

                  <button
                    type="button"
                    onClick={() => setSelectedRepo(null)}
                    aria-label={labels.closeExplorer}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant hover:border-primary font-label text-[12px] font-medium text-on-surface-variant hover:text-on-surface whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                      close
                    </span>
                  </button>
                </div>
              </div>

              {/* Files & Folders View */}
              {explorerTab === 'files' && (
                <div className="flex flex-col">
                  {/* Breadcrumb Trail */}
                  <div className="px-gutter-md py-2 bg-surface-container-lowest border-b border-outline-variant flex flex-wrap items-center justify-between gap-2 font-mono text-[12px]">
                    <div className="flex flex-wrap items-center gap-1 min-w-0">
                      <button
                        type="button"
                        onClick={() => void loadDirectory(selectedRepo, '')}
                        className="text-primary hover:underline font-medium cursor-pointer"
                      >
                        {labels.rootFolder}
                      </button>
                      {pathSegments.map((seg, idx) => {
                        const targetPath = pathSegments.slice(0, idx + 1).join('/');
                        return (
                          <span key={targetPath} className="inline-flex items-center gap-1">
                            <span className="text-on-surface-variant">/</span>
                            <button
                              type="button"
                              onClick={() => void loadDirectory(selectedRepo, targetPath)}
                              className="text-on-surface hover:text-primary hover:underline cursor-pointer"
                            >
                              {seg}
                            </button>
                          </span>
                        );
                      })}
                    </div>

                    {pathSegments.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          void loadDirectory(
                            selectedRepo,
                            pathSegments.slice(0, pathSegments.length - 1).join('/'),
                          )
                        }
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-outline-variant hover:border-primary text-on-surface-variant hover:text-on-surface whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                          arrow_upward
                        </span>
                        <span>{labels.upOneLevel}</span>
                      </button>
                    )}
                  </div>

                  {/* Two-Pane Tree + File Preview */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-outline-variant">
                    {/* Left: Directory Entries */}
                    <div className="lg:col-span-5 max-h-[380px] overflow-y-auto bg-surface-container-low">
                      {entriesLoading ? (
                        <div className="p-gutter-md font-mono text-[12px] text-on-surface-variant">
                          {labels.loadingFiles}
                        </div>
                      ) : entriesError ? (
                        <div className="p-gutter-md flex flex-col gap-2">
                          <p className="font-body text-[13px] text-tertiary">{entriesError}</p>
                          <button
                            type="button"
                            onClick={() => void loadDirectory(selectedRepo, currentPath)}
                            className="self-start px-3 py-1 rounded-md bg-primary text-on-primary font-label text-[12px] font-medium whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {labels.retry}
                          </button>
                        </div>
                      ) : repoEmpty ? (
                        <p className="p-gutter-md font-body text-[13px] text-on-surface-variant">
                          {labels.emptyRepoNotice}
                        </p>
                      ) : entries.length === 0 ? (
                        <p className="p-gutter-md font-body text-[13px] text-on-surface-variant">
                          {labels.emptyFolderNotice}
                        </p>
                      ) : (
                        <ul className="divide-y divide-outline-variant/60">
                          {entries.map((entry) => {
                            const isDir = entry.type === 'dir';
                            const isActiveFile = filePreview?.path === entry.path;
                            return (
                              <li key={entry.path}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (isDir) {
                                      void loadDirectory(selectedRepo, entry.path);
                                    } else {
                                      void loadFile(selectedRepo, entry);
                                    }
                                  }}
                                  className={`w-full px-gutter-md py-2 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                                    isActiveFile
                                      ? 'bg-primary/10 text-primary'
                                      : 'hover:bg-surface-container text-on-surface'
                                  }`}
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span
                                      className={`material-symbols-outlined text-[17px] shrink-0 ${
                                        isDir ? 'text-primary' : 'text-on-surface-variant'
                                      }`}
                                      aria-hidden="true"
                                    >
                                      {isDir ? 'folder' : 'description'}
                                    </span>
                                    <span className="font-mono text-[12px] truncate">{entry.name}</span>
                                  </div>
                                  <span className="font-mono text-[11px] text-on-surface-variant whitespace-nowrap shrink-0 tabular-nums">
                                    {isDir ? '/' : formatBytes(entry.size)}
                                  </span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>

                    {/* Right: Inline Code / File Reader */}
                    <div className="lg:col-span-7 bg-surface-container-lowest flex flex-col min-h-[240px] max-h-[380px]">
                      {fileLoading ? (
                        <div className="p-gutter-md font-mono text-[12px] text-on-surface-variant">
                          {labels.loadingFileContent}
                        </div>
                      ) : fileError ? (
                        <div className="p-gutter-md font-body text-[13px] text-tertiary">{fileError}</div>
                      ) : filePreview ? (
                        <>
                          <div className="px-gutter-md py-2 bg-surface-container-low border-b border-outline-variant flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-mono text-[12px] font-medium text-on-surface truncate">
                                {filePreview.path}
                              </span>
                              <span className="font-mono text-[11px] text-on-surface-variant tabular-nums shrink-0">
                                ({formatBytes(filePreview.size)})
                              </span>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              {filePreview.kind === 'text' && filePreview.textContent && (
                                <button
                                  type="button"
                                  onClick={() => void handleCopyFile()}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-surface-container-lowest border border-outline-variant hover:border-primary font-label text-[11px] font-medium text-on-surface whitespace-nowrap shrink-0 cursor-pointer"
                                >
                                  <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                                    {copiedFile ? 'check' : 'content_copy'}
                                  </span>
                                  <span>{copiedFile ? labels.copiedContent : labels.copyContent}</span>
                                </button>
                              )}
                              <a
                                href={filePreview.html_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-surface-container-lowest border border-outline-variant hover:border-primary font-label text-[11px] font-medium text-primary whitespace-nowrap shrink-0"
                              >
                                <span>{labels.openOnGitHub}</span>
                                <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                                  open_in_new
                                </span>
                              </a>
                            </div>
                          </div>

                          <div className="flex-1 overflow-auto p-gutter-md">
                            {filePreview.kind === 'text' && (
                              <div className="flex flex-col gap-2">
                                {filePreview.truncated && (
                                  <p className="font-mono text-[11px] text-tertiary">
                                    {labels.truncatedNotice}
                                  </p>
                                )}
                                <pre className="font-mono text-[12px] leading-[18px] text-on-surface whitespace-pre-wrap break-words">
                                  <code>{filePreview.textContent || ''}</code>
                                </pre>
                              </div>
                            )}

                            {filePreview.kind === 'image' && filePreview.download_url && (
                              <div className="flex items-center justify-center p-2">
                                <img
                                  src={filePreview.download_url}
                                  alt={filePreview.name}
                                  className="max-h-[280px] w-auto rounded-lg border border-outline-variant object-contain"
                                />
                              </div>
                            )}

                            {filePreview.kind === 'binary' && (
                              <div className="flex flex-col items-start gap-2">
                                <p className="font-body text-[13px] text-on-surface-variant">
                                  {labels.binaryNotice}
                                </p>
                                {filePreview.download_url && (
                                  <a
                                    href={filePreview.download_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label text-[12px] font-medium whitespace-nowrap shrink-0"
                                  >
                                    <span>{labels.openOnGitHub}</span>
                                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                                      download
                                    </span>
                                  </a>
                                )}
                              </div>
                            )}
                          </div>
                        </>
                      ) : (
                        <div className="p-gutter-md flex items-center gap-2 text-on-surface-variant">
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            code
                          </span>
                          <p className="font-body text-[13px]">{labels.selectFileHint}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Commits History View */}
              {explorerTab === 'commits' && (
                <div className="bg-surface-container-lowest">
                  {commitsLoading ? (
                    <div className="p-gutter-md font-mono text-[12px] text-on-surface-variant">
                      {labels.loadingCommits}
                    </div>
                  ) : commitsError ? (
                    <div className="p-gutter-md flex items-center justify-between gap-2">
                      <p className="font-body text-[13px] text-tertiary">{commitsError}</p>
                      <button
                        type="button"
                        onClick={() => void loadCommits(selectedRepo)}
                        className="px-3 py-1 rounded-md bg-primary text-on-primary font-label text-[12px] font-medium whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {labels.retry}
                      </button>
                    </div>
                  ) : repoCommits.length === 0 ? (
                    <p className="p-gutter-md font-body text-[13px] text-on-surface-variant">
                      {labels.noCommitsNotice}
                    </p>
                  ) : (
                    <div className="divide-y divide-outline-variant">
                      {repoCommits.map((c) => {
                        const isExpanded = expandedCommitSha === c.sha;
                        const detail = commitDetailsMap[c.sha];
                        const isDetailLoading = commitDetailLoadingSha === c.sha;

                        return (
                          <div key={c.sha} className="p-gutter-md flex flex-col gap-2">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <div className="flex flex-col gap-0.5 min-w-0">
                                <span className="font-body text-[14px] font-medium text-on-surface">
                                  {c.message.split('\n')[0]}
                                </span>
                                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-on-surface-variant">
                                  <span>{c.authorName}</span>
                                  <span aria-hidden="true">·</span>
                                  <span>{c.sha.slice(0, 7)}</span>
                                  <span aria-hidden="true">·</span>
                                  <span>{formatRelativeDate(c.date, lang)}</span>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => void handleToggleCommitFiles(selectedRepo.name, c.sha)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-surface-container-low border border-outline-variant hover:border-primary font-label text-[12px] font-medium text-primary whitespace-nowrap shrink-0 cursor-pointer"
                                >
                                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                                    {isExpanded ? 'expand_less' : 'difference'}
                                  </span>
                                  <span>{isExpanded ? labels.hidePushFiles : labels.inspectPushFiles}</span>
                                </button>

                                <a
                                  href={c.html_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`Open commit ${c.sha.slice(0, 7)} on GitHub`}
                                  className="inline-flex items-center justify-center p-1.5 rounded-md bg-surface-container-low border border-outline-variant hover:border-primary text-on-surface-variant hover:text-primary shrink-0"
                                >
                                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                                    open_in_new
                                  </span>
                                </a>
                              </div>
                            </div>

                            {isExpanded && (
                              <div className="p-gutter-sm rounded-lg bg-surface-container-low border border-outline-variant">
                                {isDetailLoading ? (
                                  <p className="font-mono text-[12px] text-on-surface-variant">
                                    {labels.loadingFiles}
                                  </p>
                                ) : detail ? (
                                  <div className="flex flex-col gap-1.5">
                                    <span className="font-mono text-[11px] text-on-surface-variant tabular-nums">
                                      {detail.files.length} {labels.filesChangedLabel} (+{detail.totalAdditions} / -
                                      {detail.totalDeletions})
                                    </span>
                                    <ul className="divide-y divide-outline-variant/60">
                                      {detail.files.slice(0, 20).map((f) => (
                                        <li
                                          key={f.filename}
                                          className="py-1 flex items-center justify-between gap-2 font-mono text-[12px]"
                                        >
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setExplorerTab('files');
                                              void loadFile(selectedRepo, {
                                                name: f.filename.split('/').pop() || f.filename,
                                                path: f.filename,
                                                sha: detail.sha,
                                                size: 0,
                                                type: 'file',
                                                html_url: f.blob_url || selectedRepo.html_url,
                                                download_url: null,
                                              });
                                            }}
                                            className="text-on-surface hover:text-primary hover:underline truncate text-left cursor-pointer"
                                          >
                                            {f.filename}
                                          </button>
                                          <span
                                            className={`${getStatusBadgeClass(f.status)} whitespace-nowrap shrink-0`}
                                          >
                                            {f.status} (+{f.additions}/-{f.deletions})
                                          </span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                ) : null}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}
