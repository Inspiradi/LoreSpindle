import { useState, useMemo } from 'react';
import {
  Plus,
  EyeOff,
  Eye,
  Compass,
  CheckCircle2,
  CircleDot,
  Edit3,
  Trash2,
  Search,
} from 'lucide-react';
import type {
  MysteryEntry,
  MysteryVisibility,
  PlotLine,
  PlotLineStatus,
  Story,
  StyleTemplate,
} from '../../types/story';
import { SpotlightCard } from '../SpotlightCard';

interface PlotMysteriesTabProps {
  story: Story;
  template: StyleTemplate;
  onAddMystery: () => void;
  onEditMystery: (entry: MysteryEntry) => void;
  onDeleteMystery: (id: string) => void;
  onCycleMysteryVisibility: (id: string, next: MysteryVisibility) => void;
  onAddPlotLine: () => void;
  onEditPlotLine: (plotLine: PlotLine) => void;
  onDeletePlotLine: (id: string) => void;
  onTogglePlotLineStatus: (id: string, next: PlotLineStatus) => void;
  onJumpToCharacter: (characterId: string) => void;
}

const VISIBILITY_META: Record<
  MysteryVisibility,
  { label: string; next: MysteryVisibility; nextLabel: string; textClass: string; Icon: typeof EyeOff }
> = {
  hidden: {
    label: 'Unknown to Reader',
    next: 'foreshadowed',
    nextLabel: 'Mark Foreshadowed',
    textClass: 'text-rose-700 dark:text-rose-400',
    Icon: EyeOff,
  },
  foreshadowed: {
    label: 'Foreshadowed',
    next: 'revealed',
    nextLabel: 'Mark Revealed',
    textClass: 'text-amber-700 dark:text-amber-400',
    Icon: Compass,
  },
  revealed: {
    label: 'Known / Revealed',
    next: 'hidden',
    nextLabel: 'Hide Again',
    textClass: 'text-emerald-700 dark:text-emerald-400',
    Icon: Eye,
  },
};

export function PlotMysteriesTab({
  story,
  template,
  onAddMystery,
  onEditMystery,
  onDeleteMystery,
  onCycleMysteryVisibility,
  onAddPlotLine,
  onEditPlotLine,
  onDeletePlotLine,
  onTogglePlotLineStatus,
  onJumpToCharacter,
}: PlotMysteriesTabProps) {
  const [activeBoard, setActiveBoard] = useState<'both' | 'mysteries' | 'plotlines'>('both');
  const [mysteryFilter, setMysteryFilter] = useState<'all' | MysteryVisibility>('all');
  const [plotFilter, setPlotFilter] = useState<'all' | PlotLineStatus>('all');
  const [search, setSearch] = useState('');

  const mysteries = story.mysteries ?? [];
  const plotLines = story.plotLines ?? [];

  const charMap = useMemo(
    () => new Map(story.characters.map((c) => [c.id, c.name])),
    [story.characters]
  );

  const filteredMysteries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mysteries.filter((m) => {
      if (mysteryFilter !== 'all' && m.visibility !== mysteryFilter) return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.surfaceClue.toLowerCase().includes(q) ||
        m.hiddenTruth.toLowerCase().includes(q) ||
        m.revealTarget.toLowerCase().includes(q)
      );
    });
  }, [mysteries, mysteryFilter, search]);

  const filteredPlotLines = useMemo(() => {
    const q = search.trim().toLowerCase();
    return plotLines.filter((p) => {
      if (plotFilter !== 'all' && p.status !== plotFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.setupDetails.toLowerCase().includes(q) ||
        p.resolutionDetails.toLowerCase().includes(q) ||
        p.priority.toLowerCase().includes(q)
      );
    });
  }, [plotLines, plotFilter, search]);

  const hiddenCount = mysteries.filter((m) => m.visibility !== 'revealed').length;
  const revealedCount = mysteries.filter((m) => m.visibility === 'revealed').length;
  const openPlotsCount = plotLines.filter((p) => p.status === 'open').length;
  const solvedPlotsCount = plotLines.filter((p) => p.status === 'solved').length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-zinc-50">
            Mysteries, Hidden Truths & Plot Lines
          </h1>
          <p className="text-sm text-stone-500 dark:text-zinc-400 mt-1">
            Keep track of what the reader knows versus what is still hidden—and separate open plot threads from solved payoffs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onAddMystery}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-stone-800 dark:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Mystery
          </button>
          <button
            type="button"
            onClick={onAddPlotLine}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${template.palette.buttonBgClass}`}
          >
            <Plus className="w-3.5 h-3.5" />
            Add Plot Line
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 rounded-xl border border-stone-200 dark:border-zinc-800 bg-white/95 dark:bg-[#13161D]/95 divide-y lg:divide-y-0 lg:divide-x divide-stone-200 dark:divide-zinc-800 overflow-hidden">
        <div className="p-4 sm:px-5">
          <div className="text-xs text-stone-500 dark:text-zinc-400">Hidden / Foreshadowed</div>
          <div className="mt-1 font-mono tabular-nums text-2xl font-semibold text-rose-700 dark:text-rose-400">
            {hiddenCount}
          </div>
        </div>
        <div className="p-4 sm:px-5">
          <div className="text-xs text-stone-500 dark:text-zinc-400">Known / Revealed</div>
          <div className="mt-1 font-mono tabular-nums text-2xl font-semibold text-emerald-700 dark:text-emerald-400">
            {revealedCount}
          </div>
        </div>
        <div className="p-4 sm:px-5">
          <div className="text-xs text-stone-500 dark:text-zinc-400">Opened Plot Lines</div>
          <div className="mt-1 font-mono tabular-nums text-2xl font-semibold text-amber-700 dark:text-amber-400">
            {openPlotsCount}
          </div>
        </div>
        <div className="p-4 sm:px-5">
          <div className="text-xs text-stone-500 dark:text-zinc-400">Solved Plot Lines</div>
          <div className="mt-1 font-mono tabular-nums text-2xl font-semibold text-stone-900 dark:text-zinc-100">
            {solvedPlotsCount}
          </div>
        </div>
      </div>

      {/* View Switch + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-200 dark:border-zinc-800">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-stone-100 dark:bg-zinc-900 border border-stone-200/80 dark:border-zinc-800 self-start">
          {(
            [
              { id: 'both', label: 'All Boards' },
              { id: 'mysteries', label: `Mysteries (${mysteries.length})` },
              { id: 'plotlines', label: `Plot Lines (${plotLines.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveBoard(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeBoard === tab.id
                  ? 'bg-white dark:bg-zinc-800 text-stone-900 dark:text-zinc-100 shadow-xs'
                  : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-stone-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search secrets, clues, or plot lines..."
            className="w-full rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] pl-9 pr-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-stone-400"
          />
        </div>
      </div>

      {/* SECTION 1: Mysteries & Hidden Truths */}
      {(activeBoard === 'both' || activeBoard === 'mysteries') && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-stone-900 dark:text-zinc-50">
                Known & Unknown Mysteries
              </h2>
              <p className="text-xs text-stone-500 dark:text-zinc-400">
                Track hidden truths kept from the reader alongside clues already planted on the page.
              </p>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'hidden', label: 'Unknown to Reader' },
                  { id: 'foreshadowed', label: 'Foreshadowed' },
                  { id: 'revealed', label: 'Known / Revealed' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMysteryFilter(opt.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    mysteryFilter === opt.id
                      ? `${template.palette.softBgClass} ${template.palette.borderClass} ${template.palette.accentTextClass}`
                      : 'border-stone-200 dark:border-zinc-800 text-stone-600 dark:text-zinc-400 hover:bg-stone-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {filteredMysteries.length === 0 ? (
            <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white/95 dark:bg-[#13161D]/95 p-10 text-center">
              <p className="text-sm font-medium text-stone-700 dark:text-zinc-300">
                No mysteries logged in this view yet.
              </p>
              <button
                type="button"
                onClick={onAddMystery}
                className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-stone-200 dark:border-zinc-700 text-stone-800 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Log First Mystery
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {filteredMysteries.map((item) => {
                const meta = VISIBILITY_META[item.visibility];
                const StatusIcon = meta.Icon;

                return (
                  <SpotlightCard
                    key={item.id}
                    accentHex={template.palette.swatchHex}
                    darkAccentHex={template.palette.darkSwatchHex}
                  >
                    <article className="p-5 sm:p-6 flex flex-col justify-between gap-4 h-full">
                      <div className="space-y-3.5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className={`inline-flex items-center gap-1 font-semibold ${meta.textClass}`}>
                                <StatusIcon className="w-3.5 h-3.5 shrink-0" />
                                {meta.label}
                              </span>
                              {item.revealTarget && (
                                <>
                                  <span className="text-stone-300 dark:text-zinc-600">·</span>
                                  <span className="font-mono tabular-nums text-stone-500 dark:text-zinc-400">
                                    {item.revealTarget}
                                  </span>
                                </>
                              )}
                            </div>
                            <h3 className="font-display text-lg font-semibold text-stone-900 dark:text-zinc-50">
                              {item.title}
                            </h3>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => onEditMystery(item)}
                              aria-label={`Edit ${item.title}`}
                              className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteMystery(item.id)}
                              aria-label={`Delete ${item.title}`}
                              className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {item.surfaceClue && (
                          <div className="text-xs space-y-1">
                            <div className="font-semibold text-stone-500 dark:text-zinc-400">
                              Reader Knows / Surface Clue
                            </div>
                            <p className="text-stone-700 dark:text-zinc-300 leading-relaxed">
                              {item.surfaceClue}
                            </p>
                          </div>
                        )}

                        {item.hiddenTruth && (
                          <div
                            className={`rounded-lg p-3.5 text-xs space-y-1 border ${template.palette.softBgClass} ${template.palette.borderClass}`}
                          >
                            <div className={`font-semibold ${template.palette.accentTextClass}`}>
                              Actual Hidden Truth
                            </div>
                            <p className="text-stone-800 dark:text-zinc-200 leading-relaxed">
                              {item.hiddenTruth}
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="pt-3 border-t border-stone-100 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap items-center gap-1.5 text-stone-500 dark:text-zinc-400">
                          {item.relatedCharacterIds.map((cid, idx) => {
                            const name = charMap.get(cid);
                            if (!name) return null;
                            return (
                              <span key={cid} className="inline-flex items-center">
                                <button
                                  type="button"
                                  onClick={() => onJumpToCharacter(cid)}
                                  className="font-medium text-stone-800 dark:text-zinc-200 hover:underline cursor-pointer"
                                >
                                  {name}
                                </button>
                                {idx < item.relatedCharacterIds.length - 1 && (
                                  <span className="ml-1.5 text-stone-300 dark:text-zinc-600">·</span>
                                )}
                              </span>
                            );
                          })}
                        </div>

                        <button
                          type="button"
                          onClick={() => onCycleMysteryVisibility(item.id, meta.next)}
                          className={`font-semibold hover:underline cursor-pointer whitespace-nowrap ${template.palette.accentTextClass}`}
                        >
                          {meta.nextLabel}
                        </button>
                      </div>
                    </article>
                  </SpotlightCard>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* SECTION 2: Opened vs Solved Plot Lines */}
      {(activeBoard === 'both' || activeBoard === 'plotlines') && (
        <section className="space-y-4 pt-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-stone-900 dark:text-zinc-50">
                Opened & Solved Plot Lines
              </h2>
              <p className="text-xs text-stone-500 dark:text-zinc-400">
                Keep open threads visible and check off resolved payoffs as your chapters advance.
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: 'all', label: `All (${plotLines.length})` },
                  { id: 'open', label: `Opened (${openPlotsCount})` },
                  { id: 'solved', label: `Solved (${solvedPlotsCount})` },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPlotFilter(opt.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    plotFilter === opt.id
                      ? `${template.palette.softBgClass} ${template.palette.borderClass} ${template.palette.accentTextClass}`
                      : 'border-stone-200 dark:border-zinc-800 text-stone-600 dark:text-zinc-400 hover:bg-stone-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {filteredPlotLines.length === 0 ? (
            <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white/95 dark:bg-[#13161D]/95 p-10 text-center">
              <p className="text-sm font-medium text-stone-700 dark:text-zinc-300">
                No plot lines tracked in this view yet.
              </p>
              <button
                type="button"
                onClick={onAddPlotLine}
                className={`mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${template.palette.buttonBgClass}`}
              >
                <Plus className="w-3.5 h-3.5" />
                Add First Plot Line
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {filteredPlotLines.map((pl) => {
                const isSolved = pl.status === 'solved';
                return (
                  <SpotlightCard
                    key={pl.id}
                    accentHex={template.palette.swatchHex}
                    darkAccentHex={template.palette.darkSwatchHex}
                  >
                    <article className="p-5 sm:p-6 flex flex-col justify-between gap-4 h-full">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span
                                className={`inline-flex items-center gap-1 font-semibold ${
                                  isSolved
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : 'text-amber-700 dark:text-amber-400'
                                }`}
                              >
                                {isSolved ? (
                                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                ) : (
                                  <CircleDot className="w-3.5 h-3.5 shrink-0" />
                                )}
                                {isSolved ? 'Solved Plot Line' : 'Open Plot Line'}
                              </span>
                              <span className="text-stone-300 dark:text-zinc-600">·</span>
                              <span className="text-stone-500 dark:text-zinc-400">{pl.priority}</span>
                              {pl.openedIn && (
                                <>
                                  <span className="text-stone-300 dark:text-zinc-600">·</span>
                                  <span className="font-mono tabular-nums text-stone-500 dark:text-zinc-400">
                                    Opened {pl.openedIn}
                                    {pl.resolvedIn ? ` → Solved ${pl.resolvedIn}` : ''}
                                  </span>
                                </>
                              )}
                            </div>
                            <h3
                              className={`font-display text-lg font-semibold ${
                                isSolved
                                  ? 'text-stone-600 dark:text-zinc-300'
                                  : 'text-stone-900 dark:text-zinc-50'
                              }`}
                            >
                              {pl.title}
                            </h3>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => onEditPlotLine(pl)}
                              aria-label={`Edit ${pl.title}`}
                              className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeletePlotLine(pl.id)}
                              aria-label={`Delete ${pl.title}`}
                              className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {pl.setupDetails && (
                          <p className="text-xs text-stone-700 dark:text-zinc-300 leading-relaxed">
                            {pl.setupDetails}
                          </p>
                        )}

                        {pl.resolutionDetails && (
                          <div className="pt-2 border-t border-stone-100 dark:border-zinc-800/80 text-xs">
                            <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                              Resolution:{' '}
                            </span>
                            <span className="text-stone-600 dark:text-zinc-400">
                              {pl.resolutionDetails}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="pt-3 border-t border-stone-100 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap items-center gap-1.5 text-stone-500 dark:text-zinc-400">
                          {pl.relatedCharacterIds.map((cid, idx) => {
                            const name = charMap.get(cid);
                            if (!name) return null;
                            return (
                              <span key={cid} className="inline-flex items-center">
                                <button
                                  type="button"
                                  onClick={() => onJumpToCharacter(cid)}
                                  className="font-medium text-stone-800 dark:text-zinc-200 hover:underline cursor-pointer"
                                >
                                  {name}
                                </button>
                                {idx < pl.relatedCharacterIds.length - 1 && (
                                  <span className="ml-1.5 text-stone-300 dark:text-zinc-600">·</span>
                                )}
                              </span>
                            );
                          })}
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            onTogglePlotLineStatus(pl.id, isSolved ? 'open' : 'solved')
                          }
                          className={`font-semibold hover:underline cursor-pointer whitespace-nowrap ${
                            isSolved
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-emerald-700 dark:text-emerald-400'
                          }`}
                        >
                          {isSolved ? 'Reopen Thread' : 'Mark Solved'}
                        </button>
                      </div>
                    </article>
                  </SpotlightCard>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
