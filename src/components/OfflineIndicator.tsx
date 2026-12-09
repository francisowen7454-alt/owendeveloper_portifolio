import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 start-4 z-[65] flex items-center gap-2 rounded-lg bg-surface-container-lowest border border-outline-variant px-3 py-2 text-[12px] font-label font-medium text-on-surface shadow-lg"
    >
      <span className="material-symbols-outlined text-[16px] text-tertiary" aria-hidden="true">
        cloud_off
      </span>
      <span>Offline Mode — Cached app ready</span>
    </div>
  );
}
