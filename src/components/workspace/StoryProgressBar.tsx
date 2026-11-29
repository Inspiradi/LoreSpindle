import { useMemo, useState } from 'react';
import { SlidersHorizontal, RotateCcw, Minus, Plus, ChevronUp } from 'lucide-react';
import type {
  Story,
  StoryProgressConfig,
  StoryProgressMode,
  StyleTemplate,
} from '../../types/story';
import {
  computeStoryProgress,
  getDefaultProgressConfig,
} from '../../utils/storyProgress';

interface StoryProgressBarProps {
  story: Story;
  template: StyleTemplate;
  onUpdateProgressConfig: (next: StoryProgressConfig | undefined) => void;
}

const MODE_OPTIONS: Array<{ id: StoryProgressMode; label: string }> = [
  { id: 'auto', label: 'Auto Script' },
  { id: 'words', label: 'By Words' },
  { id: 'chapters', label: 'By Chapters' },
  { id: 'manual', label: 'Manual Slider' },
];

const WORD_PRESETS = [
  { label: 'Short 10k', value: 10000 },
  { label: 'Novella 30k', value: 30000 },
  { label: 'Novel 80k', value: 80000 },
  { label: 'Epic 120k', value: 120000 },
];

export function StoryProgressBar({
  story,
  template,
  onUpdateProgressConfig,
}: StoryProgressBarProps) {
  const [editing, setEditing] = useState(false);

  const computed = useMemo(() => computeStoryProgress(story), [story]);
  const { config } = computed;

  const patchConfig = (partial: Partial<StoryProgressConfig>) => {
    onUpdateProgressConfig({
      ...config,
      ...partial,
    });
  };

  const handleReset = () => {
    onUpdateProgressConfig(getDefaultProgressConfig(story));
  };

  return (
    <div className="px-5 sm:px-6 md:px-8 py-4 border-t border-stone-200/80 dark:border-zinc-800 bg-stone-50/40 dark:bg-zinc-900/25 space-y-3">
      {/* Top Row: Label, Live Percentage & Adjust Trigger */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 min-w-0">
          <span className="text-xs font-semibold text-stone-800 dark:text-zinc-200">
            Story Progress
          </span>
          <span className="text-[11px] text-stone-500 dark:text-zinc-400">
            {computed.modeLabel}
          </span>
          <span aria-hidden="true" className="text-stone-300 dark:text-zinc-700 text-xs">
            ·
          </span>
          <span className="text-xs text-stone-600 dark:text-zinc-300 truncate">
            {computed.headline}
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="font-mono tabular-nums text-sm font-semibold text-stone-900 dark:text-zinc-50">
            {computed.percent}%
          </span>

          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            aria-expanded={editing}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
              editing
                ? 'border-stone-900 bg-stone-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                : 'border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800'
            }`}
          >
            {editing ? (
              <>
                <ChevronUp className="w-3 h-3" />
                Done
              </>
            ) : (
              <>
                <SlidersHorizontal className="w-3 h-3" />
                Adjust Goal
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Progress Track */}
      <div
        role="progressbar"
        aria-label="Story completion progress"
        aria-valuenow={computed.percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="relative h-2.5 w-full rounded-full bg-stone-200/90 dark:bg-zinc-800 overflow-hidden"
      >
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${computed.percent}%`,
            backgroundColor: template.palette.swatchHex,
          }}
        />
        {/* Subtle quarter-milestone hairline ticks */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/4 w-px bg-white/45 dark:bg-black/35"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-white/45 dark:bg-black/35"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-3/4 w-px bg-white/45 dark:bg-black/35"
        />
      </div>

      {/* Clean Unboxed Telemetry Sub-row */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[11px] text-stone-500 dark:text-zinc-400">
        <span>{computed.detail}</span>
        {computed.remainingEstimate && (
          <span className="font-mono tabular-nums text-stone-600 dark:text-zinc-300">
            {computed.remainingEstimate}
          </span>
        )}
      </div>

      {/* Interactive Goal & Estimator Controls */}
      {editing && (
        <div className="pt-3.5 border-t border-stone-200/80 dark:border-zinc-800 space-y-4">
          {/* Mode Segmented Control */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-stone-200/70 dark:bg-zinc-800/80">
              {MODE_OPTIONS.map((opt) => {
                const active = config.mode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => patchConfig({ mode: opt.id })}
                    className={`px-2.5 py-1.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white dark:bg-zinc-950 text-stone-900 dark:text-zinc-50 shadow-xs font-semibold'
                        : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 text-[11px] text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset Estimates
            </button>
          </div>

          {/* Mode-Specific Controls */}
          {config.mode === 'auto' && (
            <div className="space-y-3">
              <p className="text-xs text-stone-500 dark:text-zinc-400 leading-relaxed">
                Enter your estimated targets below—the progress script automatically calculates your overall completion from your chapter position, drafted words, timeline beats, and solved plot lines.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <label className="block space-y-1">
                  <span className="text-[11px] font-medium text-stone-600 dark:text-zinc-300">
                    Estimated Total Chapters
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={2000}
                    value={config.targetChapters}
                    onChange={(e) =>
                      patchConfig({
                        targetChapters: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                    className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-mono tabular-nums text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[11px] font-medium text-stone-600 dark:text-zinc-300">
                    Target Total Words
                  </span>
                  <input
                    type="number"
                    min={500}
                    step={1000}
                    value={config.targetWords}
                    onChange={(e) =>
                      patchConfig({
                        targetWords: Math.max(500, Number(e.target.value) || 500),
                      })
                    }
                    className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-mono tabular-nums text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[11px] font-medium text-stone-600 dark:text-zinc-300">
                    Planned Timeline Beats
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={config.targetBeats}
                    onChange={(e) =>
                      patchConfig({
                        targetBeats: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                    className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-mono tabular-nums text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[11px] font-medium text-stone-600 dark:text-zinc-300">
                    Prior Words (Outside App)
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={config.writtenWordsOffset ?? 0}
                    onChange={(e) =>
                      patchConfig({
                        writtenWordsOffset: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-mono tabular-nums text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                  />
                </label>
              </div>

              {/* Script Calculation Breakdown */}
              {computed.breakdown.length > 0 && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-[11px] font-mono tabular-nums text-stone-600 dark:text-zinc-400">
                  {computed.breakdown.map((item) => (
                    <span key={item.label}>
                      {item.label}:{' '}
                      <strong className="text-stone-900 dark:text-zinc-200">
                        {item.percent}%
                      </strong>{' '}
                      ({item.current.toLocaleString()}/{item.target.toLocaleString()}
                      {item.weightLabel ? ` · wt ${item.weightLabel}` : ''})
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {config.mode === 'words' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-stone-500 dark:text-zinc-400 mr-1">
                  Quick targets:
                </span>
                {WORD_PRESETS.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => patchConfig({ targetWords: preset.value })}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer ${
                      config.targetWords === preset.value
                        ? `${template.palette.softBgClass} ${template.palette.borderClass} ${template.palette.accentTextClass}`
                        : 'border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-stone-600 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-[11px] font-medium text-stone-600 dark:text-zinc-300">
                    Story Word Count Goal
                  </span>
                  <input
                    type="number"
                    min={500}
                    step={1000}
                    value={config.targetWords}
                    onChange={(e) =>
                      patchConfig({
                        targetWords: Math.max(500, Number(e.target.value) || 500),
                      })
                    }
                    className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-mono tabular-nums text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[11px] font-medium text-stone-600 dark:text-zinc-300">
                    Already Written Outside Draft Pad ({computed.draftWords.toLocaleString()}w in Draft Pad)
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={config.writtenWordsOffset ?? 0}
                    onChange={(e) =>
                      patchConfig({
                        writtenWordsOffset: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-mono tabular-nums text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                  />
                </label>
              </div>
            </div>
          )}

          {config.mode === 'chapters' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <span className="text-[11px] font-medium text-stone-600 dark:text-zinc-300 block">
                  Completed Chapters (auto-reads “{story.currentChapter}”)
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      patchConfig({
                        currentChapterOverride: Math.max(0, computed.currentChapterNum - 1),
                      })
                    }
                    aria-label="Decrease completed chapters"
                    className="p-1.5 rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <input
                    type="number"
                    min={0}
                    max={2000}
                    value={computed.currentChapterNum}
                    onChange={(e) =>
                      patchConfig({
                        currentChapterOverride: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-mono tabular-nums text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      patchConfig({
                        currentChapterOverride: computed.currentChapterNum + 1,
                      })
                    }
                    aria-label="Increase completed chapters"
                    className="p-1.5 rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <label className="block space-y-1">
                <span className="text-[11px] font-medium text-stone-600 dark:text-zinc-300">
                  Estimated Total Chapters
                </span>
                <input
                  type="number"
                  min={1}
                  max={2000}
                  value={config.targetChapters}
                  onChange={(e) =>
                    patchConfig({
                      targetChapters: Math.max(1, Number(e.target.value) || 1),
                    })
                  }
                  className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-mono tabular-nums text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                />
              </label>
            </div>
          )}

          {config.mode === 'manual' && (
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex-1 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-stone-600 dark:text-zinc-300">
                      Drag to set progress freely
                    </span>
                    <span className="font-mono tabular-nums font-semibold text-stone-900 dark:text-zinc-100">
                      {config.manualPercent}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={config.manualPercent}
                    onChange={(e) =>
                      patchConfig({ manualPercent: Number(e.target.value) })
                    }
                    aria-label="Manual story progress percentage"
                    className="w-full cursor-pointer accent-stone-900 dark:accent-zinc-100"
                  />
                  <div className="flex items-center justify-between text-[10px] font-mono tabular-nums text-stone-400 dark:text-zinc-500">
                    {[0, 25, 50, 75, 100].map((step) => (
                      <button
                        key={step}
                        type="button"
                        onClick={() => patchConfig({ manualPercent: step })}
                        className="hover:text-stone-900 dark:hover:text-zinc-200 cursor-pointer"
                      >
                        {step}%
                      </button>
                    ))}
                  </div>
                </div>

                <label className="block sm:w-56 space-y-1 shrink-0">
                  <span className="text-[11px] font-medium text-stone-600 dark:text-zinc-300">
                    Milestone Label (Optional)
                  </span>
                  <input
                    type="text"
                    value={config.goalLabel ?? ''}
                    onChange={(e) => patchConfig({ goalLabel: e.target.value })}
                    placeholder="e.g. First Draft · Act II"
                    className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                  />
                </label>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
