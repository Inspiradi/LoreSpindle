import { useState, useMemo, useEffect, useRef } from 'react';
import {
  Search,
  X,
  Users,
  ScrollText,
  GitBranch,
  Sparkles,
  StickyNote,
  ArrowRight,
} from 'lucide-react';
import type { Story, StyleTemplate } from '../../types/story';

export type WorkspaceJumpTarget =
  | { tab: 'characters'; characterId: string }
  | { tab: 'lore'; loreQuery?: string }
  | { tab: 'timeline' }
  | { tab: 'plot' }
  | { tab: 'overview' };

interface WorkspaceSearchModalProps {
  open: boolean;
  story: Story;
  template: StyleTemplate;
  onClose: () => void;
  onJump: (target: WorkspaceJumpTarget) => void;
}

interface SearchHit {
  id: string;
  kind: 'Character' | 'Lore' | 'Timeline' | 'Mystery' | 'Plot Line' | 'Quick Note';
  title: string;
  subtitle: string;
  tags?: string[];
  target: WorkspaceJumpTarget;
}

export function WorkspaceSearchModal({
  open,
  story,
  template,
  onClose,
  onJump,
}: WorkspaceSearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    window.setTimeout(() => inputRef.current?.focus(), 30);
  }, [open]);

  const results = useMemo<SearchHit[]>(() => {
    const q = query.trim().toLowerCase();
    const hits: SearchHit[] = [];

    for (const ch of story.characters) {
      const hay = [
        ch.name,
        ch.alias,
        ch.presentStatus,
        ch.currentLocation,
        ch.summary,
        ...(ch.tags ?? []),
        ...Object.values(ch.templateFields),
      ]
        .join(' ')
        .toLowerCase();
      if (!q || hay.includes(q)) {
        hits.push({
          id: `char-${ch.id}`,
          kind: 'Character',
          title: ch.name,
          subtitle: `${ch.role} · ${ch.presentStatus}${ch.currentLocation ? ` · ${ch.currentLocation}` : ''}`,
          tags: ch.tags,
          target: { tab: 'characters', characterId: ch.id },
        });
      }
    }

    for (const entry of story.lore) {
      const hay = [
        entry.title,
        entry.category,
        entry.subtitle,
        entry.summary,
        entry.details,
        ...(entry.tags ?? []),
      ]
        .join(' ')
        .toLowerCase();
      if (!q || hay.includes(q)) {
        hits.push({
          id: `lore-${entry.id}`,
          kind: 'Lore',
          title: entry.title,
          subtitle: `${entry.category}${entry.subtitle ? ` · ${entry.subtitle}` : ''}`,
          tags: entry.tags,
          target: { tab: 'lore', loreQuery: entry.title },
        });
      }
    }

    for (const ev of story.timeline) {
      const hay = [ev.title, ev.arc, ev.timeStamp, ev.summary, ev.statusImpact]
        .join(' ')
        .toLowerCase();
      if (!q || hay.includes(q)) {
        hits.push({
          id: `ev-${ev.id}`,
          kind: 'Timeline',
          title: ev.title,
          subtitle: `${ev.timeStamp} · ${ev.arc}`,
          target: { tab: 'timeline' },
        });
      }
    }

    for (const m of story.mysteries ?? []) {
      const hay = [m.title, m.surfaceClue, m.hiddenTruth, m.visibility].join(' ').toLowerCase();
      if (!q || hay.includes(q)) {
        hits.push({
          id: `mys-${m.id}`,
          kind: 'Mystery',
          title: m.title,
          subtitle: `Mystery (${m.visibility})`,
          target: { tab: 'plot' },
        });
      }
    }

    for (const p of story.plotLines ?? []) {
      const hay = [p.title, p.setupDetails, p.resolutionDetails, p.priority, p.status]
        .join(' ')
        .toLowerCase();
      if (!q || hay.includes(q)) {
        hits.push({
          id: `plot-${p.id}`,
          kind: 'Plot Line',
          title: p.title,
          subtitle: `${p.priority} · ${p.status === 'solved' ? 'Solved' : 'Open'}`,
          target: { tab: 'plot' },
        });
      }
    }

    if (q) {
      for (const note of story.quickNotes ?? []) {
        if (note.text.toLowerCase().includes(q)) {
          hits.push({
            id: `note-${note.id}`,
            kind: 'Quick Note',
            title: note.text.slice(0, 72) + (note.text.length > 72 ? '…' : ''),
            subtitle: 'Sidebar Quick Note',
            target: { tab: 'overview' },
          });
        }
      }
    }

    return hits.slice(0, 24);
  }, [query, story]);

  if (!open) return null;

  const renderIcon = (kind: SearchHit['kind']) => {
    switch (kind) {
      case 'Character':
        return <Users className="w-3.5 h-3.5 shrink-0" />;
      case 'Lore':
        return <ScrollText className="w-3.5 h-3.5 shrink-0" />;
      case 'Timeline':
        return <GitBranch className="w-3.5 h-3.5 shrink-0" />;
      case 'Quick Note':
        return <StickyNote className="w-3.5 h-3.5 shrink-0" />;
      default:
        return <Sparkles className="w-3.5 h-3.5 shrink-0" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] p-4 bg-stone-950/60 dark:bg-black/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Quick search inside story"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-stone-200 dark:border-zinc-800">
          <Search className="w-4 h-4 text-stone-400 dark:text-zinc-500 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'Enter' && results[0]) {
                onJump(results[0].target);
                onClose();
              }
            }}
            placeholder={`Search ${story.title} — characters, lore, #tags, timeline, mysteries...`}
            className="flex-1 min-w-0 bg-transparent text-sm text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick search"
            className="p-1 rounded-md text-stone-400 hover:text-stone-800 dark:hover:text-zinc-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto divide-y divide-stone-100 dark:divide-zinc-800/80">
          {results.length === 0 ? (
            <div className="p-8 text-center text-xs text-stone-500 dark:text-zinc-400">
              No matches found for “{query}”.
            </div>
          ) : (
            results.map((hit) => (
              <button
                key={hit.id}
                type="button"
                onClick={() => {
                  onJump(hit.target);
                  onClose();
                }}
                className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-stone-50 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className={template.palette.accentTextClass}>{renderIcon(hit.kind)}</span>
                    <span className="text-sm font-semibold text-stone-900 dark:text-zinc-100 truncate">
                      {hit.title}
                    </span>
                    <span className="text-[11px] text-stone-400 dark:text-zinc-500 shrink-0">
                      · {hit.kind}
                    </span>
                  </div>
                  <p className="text-xs text-stone-500 dark:text-zinc-400 truncate mt-0.5">
                    {hit.subtitle}
                  </p>
                  {hit.tags && hit.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-1 text-[11px] font-mono text-stone-500 dark:text-zinc-400">
                      {hit.tags.slice(0, 5).map((t) => (
                        <span key={t}>#{t}</span>
                      ))}
                    </div>
                  )}
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-stone-400 shrink-0" />
              </button>
            ))
          )}
        </div>

        <div className="px-4 py-2 border-t border-stone-200 dark:border-zinc-800 bg-stone-50/70 dark:bg-zinc-900/50 flex items-center justify-between text-[11px] text-stone-500 dark:text-zinc-400">
          <span>Press Enter to open first match</span>
          <span className="font-mono">Esc to close</span>
        </div>
      </div>
    </div>
  );
}
