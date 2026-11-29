import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';

interface SaveSyncIndicatorProps {
  lastSavedAt: number | null;
  compact?: boolean;
}

/**
 * Subtle 'Changes Saved' pulse indicator that activates whenever browser storage syncs,
 * reassuring writers without adding visual clutter.
 */
export function SaveSyncIndicator({
  lastSavedAt,
  compact = false,
}: SaveSyncIndicatorProps) {
  const [pulsing, setPulsing] = useState(false);

  useEffect(() => {
    if (!lastSavedAt) return;
    setPulsing(true);
    const timer = window.setTimeout(() => {
      setPulsing(false);
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [lastSavedAt]);

  const timeLabel = lastSavedAt
    ? new Date(lastSavedAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : null;

  return (
    <div
      role="status"
      aria-live="polite"
      title={
        timeLabel
          ? `Changes saved locally at ${timeLabel}`
          : 'All changes auto-save to browser storage'
      }
      className={`inline-flex items-center gap-1.5 transition-all duration-300 select-none ${
        compact ? 'text-[11px]' : 'text-xs'
      } ${
        pulsing
          ? 'text-emerald-700 dark:text-emerald-400 font-medium'
          : 'text-stone-400 dark:text-zinc-500'
      }`}
    >
      <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
        {pulsing && (
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
        )}
        <span
          className={`relative inline-flex rounded-full h-2 w-2 transition-colors duration-300 ${
            pulsing
              ? 'bg-emerald-500 dark:bg-emerald-400'
              : 'bg-emerald-600/45 dark:bg-emerald-500/40'
          }`}
        />
      </span>
      <span className="whitespace-nowrap inline-flex items-center gap-1">
        {pulsing && !compact && <Check className="w-3 h-3 shrink-0" />}
        {pulsing ? 'Changes Saved' : compact ? 'Saved' : 'Changes Saved'}
      </span>
    </div>
  );
}
