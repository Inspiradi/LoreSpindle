import { useEffect } from 'react';
import { RotateCcw, X } from 'lucide-react';

export interface UndoItem {
  id: string;
  label: string;
  onUndo: () => void;
}

interface UndoToastProps {
  item: UndoItem | null;
  onDismiss: () => void;
}

export function UndoToast({ item, onDismiss }: UndoToastProps) {
  useEffect(() => {
    if (!item) return;
    const timer = window.setTimeout(onDismiss, 8000);
    return () => window.clearTimeout(timer);
  }, [item, onDismiss]);

  if (!item) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[min(92vw,420px)] rounded-xl border border-stone-700/80 dark:border-zinc-700 bg-stone-900 dark:bg-zinc-900 text-white shadow-2xl px-4 py-3 flex items-center justify-between gap-3"
    >
      <span className="text-xs sm:text-sm text-stone-100 truncate">{item.label}</span>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => {
            item.onUndo();
            onDismiss();
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md bg-white text-stone-950 hover:bg-stone-200 transition-colors cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-3 h-3" />
          Undo
        </button>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss undo notice"
          className="p-1 rounded-md text-stone-400 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
