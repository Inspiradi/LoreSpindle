import { useState } from 'react';
import { Plus, Edit3, ArrowRight, Trash2, Check, ImageDown } from 'lucide-react';
import type { Character, Story, StyleTemplate, TimelineEvent } from '../../types/story';
import { StatusIndicator } from '../StatusIndicator';
import { StoryAnalytics } from './StoryAnalytics';
import { ContinuityChecker } from './ContinuityChecker';
import { StoryProgressBar } from './StoryProgressBar';

interface OverviewTabProps {
  story: Story;
  template: StyleTemplate;
  onEditStory: () => void;
  onOpenShareCard?: () => void;
  onUpdateStory: (updater: (prev: Story) => Story) => void;
  onOpenAddCharacter: () => void;
  onOpenAddEvent: () => void;
  onSelectCharacter: (character: Character) => void;
  onNavigateTab: (tab: 'characters' | 'timeline' | 'relationships' | 'plot' | 'lore') => void;
}

export function OverviewTab({
  story,
  template,
  onEditStory,
  onOpenShareCard,
  onUpdateStory,
  onOpenAddCharacter,
  onOpenAddEvent,
  onSelectCharacter,
  onNavigateTab,
}: OverviewTabProps) {
  const [newArcName, setNewArcName] = useState('');
  const [editingChapter, setEditingChapter] = useState(false);
  const [chapterDraft, setChapterDraft] = useState(story.currentChapter);

  const primaryFieldKey = template.defaultFields[0]?.key;
  const primaryFieldLabel = template.defaultFields[0]?.label ?? 'Power / Rank';

  const sortedTimeline: TimelineEvent[] = [...story.timeline].sort((a, b) => a.order - b.order);
  const recentEvents = sortedTimeline.slice(-4).reverse();

  const handleSaveChapter = () => {
    const trimmed = chapterDraft.trim();
    if (trimmed) {
      onUpdateStory((prev) => ({
        ...prev,
        currentChapter: trimmed,
        updatedAt: new Date().toISOString(),
      }));
    }
    setEditingChapter(false);
  };

  const handleAddArc = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newArcName.trim();
    if (!trimmed || story.arcs.includes(trimmed)) return;
    onUpdateStory((prev) => ({
      ...prev,
      arcs: [...prev.arcs, trimmed],
      updatedAt: new Date().toISOString(),
    }));
    setNewArcName('');
  };

  const handleDeleteArc = (arcToRemove: string) => {
    onUpdateStory((prev) => ({
      ...prev,
      arcs: prev.arcs.filter((a) => a !== arcToRemove),
      updatedAt: new Date().toISOString(),
    }));
  };

  return (
    <div className="space-y-8">
      {/* Story Header Banner with Genre Artwork & Style Color Tile */}
      <section className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white/95 dark:bg-[#13161D]/95 backdrop-blur-xs overflow-hidden">
        <div
          className="relative h-28 sm:h-36 w-full overflow-hidden"
          style={{
            background: `linear-gradient(135deg, ${template.palette.swatchHex} 0%, #18181B 100%)`,
          }}
        >
          {template.coverImage && (
            <img
              src={template.coverImage}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
              className={`w-full h-full opacity-90 ${template.imageClassName ?? 'object-cover'}`}
            />
          )}
          <div
            className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/15"
            aria-hidden="true"
          />
          <div className="absolute bottom-3 left-6 right-6 flex items-center justify-between gap-3 text-xs text-white/90">
            <span className="inline-flex items-center gap-2 font-semibold">
              <span
                className="w-3.5 h-2 rounded-xs shrink-0"
                style={{ backgroundColor: template.palette.darkSwatchHex }}
                aria-hidden="true"
              />
              {template.name}
            </span>
            <span className="font-mono tabular-nums text-white/85">
              {story.status} · {story.currentChapter}
            </span>
          </div>
        </div>
        <div className="p-5 sm:p-6 md:p-8 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-zinc-400">
              <span className={`font-semibold ${template.palette.accentTextClass}`}>
                {template.name}
              </span>
              <span aria-hidden="true">·</span>
              <span>{story.status}</span>
              <span aria-hidden="true">·</span>
              {editingChapter ? (
                <span className="inline-flex items-center gap-1.5">
                  <input
                    type="text"
                    value={chapterDraft}
                    onChange={(e) => setChapterDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveChapter();
                      if (e.key === 'Escape') setEditingChapter(false);
                    }}
                    autoFocus
                    className="w-28 rounded border border-stone-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 px-2 py-0.5 text-xs font-mono text-stone-900 dark:text-zinc-100"
                  />
                  <button
                    type="button"
                    onClick={handleSaveChapter}
                    aria-label="Save current chapter"
                    className="p-1 text-emerald-700 dark:text-emerald-400 hover:bg-stone-100 dark:hover:bg-zinc-800 rounded cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setChapterDraft(story.currentChapter);
                    setEditingChapter(true);
                  }}
                  title="Click to update current chapter"
                  className="font-mono tabular-nums text-stone-700 dark:text-zinc-300 hover:underline cursor-pointer"
                >
                  Present: {story.currentChapter}
                </button>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-stone-900 dark:text-zinc-50">
              {story.title}
            </h1>

            {story.subtitle && (
              <p className="text-base text-stone-600 dark:text-zinc-300 leading-relaxed">
                {story.subtitle}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {onOpenShareCard && (
              <button
                type="button"
                onClick={onOpenShareCard}
                title="Export a crisp PNG story progress card"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-stone-200 dark:border-zinc-700 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                <ImageDown className="w-3.5 h-3.5" />
                Share Card
              </button>
            )}
            <button
              type="button"
              onClick={onEditStory}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-stone-200 dark:border-zinc-700 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Edit3 className="w-3.5 h-3.5" />
              Edit Story Info
            </button>
            <button
              type="button"
              onClick={onOpenAddCharacter}
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${template.palette.buttonBgClass}`}
            >
              <Plus className="w-3.5 h-3.5" />
              Add Character
            </button>
          </div>
        </div>

        {/* Adjustable Story Progress Bar & Auto-Estimation Script */}
        <StoryProgressBar
          story={story}
          template={template}
          onUpdateProgressConfig={(nextConfig) =>
            onUpdateStory((prev) => ({
              ...prev,
              progressConfig: nextConfig,
              updatedAt: new Date().toISOString(),
            }))
          }
        />

        {/* Summary Metrics Strip (Full-Width Row) */}
        <div className="grid grid-cols-2 md:grid-cols-4 border-t border-stone-200 dark:border-zinc-800 divide-y md:divide-y-0 md:divide-x divide-stone-200 dark:divide-zinc-800 bg-stone-50/60 dark:bg-zinc-900/40">
          <button
            type="button"
            onClick={() => onNavigateTab('characters')}
            className="p-4 sm:px-6 text-left hover:bg-stone-100/80 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer"
          >
            <div className="text-xs text-stone-500 dark:text-zinc-400">Characters</div>
            <div className="mt-1 font-mono tabular-nums text-2xl font-semibold text-stone-900 dark:text-zinc-100">
              {story.characters.length}
            </div>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('timeline')}
            className="p-4 sm:px-6 text-left hover:bg-stone-100/80 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer"
          >
            <div className="text-xs text-stone-500 dark:text-zinc-400">Timeline Beats</div>
            <div className="mt-1 font-mono tabular-nums text-2xl font-semibold text-stone-900 dark:text-zinc-100">
              {story.timeline.length}
            </div>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('relationships')}
            className="p-4 sm:px-6 text-left hover:bg-stone-100/80 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer"
          >
            <div className="text-xs text-stone-500 dark:text-zinc-400">Relationships</div>
            <div className="mt-1 font-mono tabular-nums text-2xl font-semibold text-stone-900 dark:text-zinc-100">
              {story.relationships.length}
            </div>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('lore')}
            className="p-4 sm:px-6 text-left hover:bg-stone-100/80 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer"
          >
            <div className="text-xs text-stone-500 dark:text-zinc-400">Lore Entries</div>
            <div className="mt-1 font-mono tabular-nums text-2xl font-semibold text-stone-900 dark:text-zinc-100">
              {story.lore.length}
            </div>
          </button>
        </div>
      </section>

      {/* D3.js Story Analytics Dashboard */}
      <StoryAnalytics story={story} template={template} />

      {/* Deterministic Local Continuity Checker */}
      <ContinuityChecker
        story={story}
        template={template}
        onSelectCharacter={onSelectCharacter}
        onNavigateTab={onNavigateTab}
      />

      {/* Main 2-Column Content Split */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
        {/* Left 2 columns: Present Cast Status Table + Recent Timeline Beats */}
        <div className="xl:col-span-2 space-y-8">
          {/* Present Cast Status Board */}
          <section className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] overflow-hidden">
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-stone-200 dark:border-zinc-800">
              <div>
                <h2 className="font-display text-lg font-semibold text-stone-900 dark:text-zinc-100">
                  Present Cast Status
                </h2>
                <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
                  Where every key character stands as of {story.currentChapter}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('characters')}
                className={`inline-flex items-center gap-1 text-xs font-semibold hover:underline cursor-pointer whitespace-nowrap ${template.palette.accentTextClass}`}
              >
                All Cards
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {story.characters.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm text-stone-500 dark:text-zinc-400">
                  No characters logged yet for this story.
                </p>
                <button
                  type="button"
                  onClick={onOpenAddCharacter}
                  className={`mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${template.palette.buttonBgClass}`}
                >
                  <Plus className="w-3.5 h-3.5" />
                  Create First Character
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-stone-200 dark:border-zinc-800 text-xs text-stone-500 dark:text-zinc-400 bg-stone-50/50 dark:bg-zinc-900/40">
                      <th className="py-3 px-6 font-medium">Character</th>
                      <th className="py-3 px-4 font-medium">Present Status</th>
                      <th className="py-3 px-4 font-medium">{primaryFieldLabel}</th>
                      <th className="py-3 px-4 font-medium">Current Location</th>
                      <th className="py-3 px-6 font-medium text-right">As Of</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 dark:divide-zinc-800/80 text-sm">
                    {story.characters.map((ch) => (
                      <tr
                        key={ch.id}
                        onClick={() => onSelectCharacter(ch)}
                        className="hover:bg-stone-50 dark:hover:bg-zinc-800/40 transition-colors cursor-pointer"
                      >
                        <td className="py-3.5 px-6">
                          <div className="font-semibold text-stone-900 dark:text-zinc-100">
                            {ch.name}
                          </div>
                          <div className="text-xs text-stone-500 dark:text-zinc-400">
                            {ch.role}
                            {ch.alias ? ` · ${ch.alias}` : ''}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <StatusIndicator label={ch.presentStatus} tone={ch.statusTone} />
                        </td>
                        <td className="py-3.5 px-4 text-xs text-stone-700 dark:text-zinc-300 font-mono tabular-nums">
                          {(primaryFieldKey && ch.templateFields[primaryFieldKey]) || '—'}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-stone-600 dark:text-zinc-400 max-w-[200px] truncate">
                          {ch.currentLocation || '—'}
                        </td>
                        <td className="py-3.5 px-6 text-xs font-mono tabular-nums text-stone-500 dark:text-zinc-400 text-right whitespace-nowrap">
                          {ch.statusUpdatedAt || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Latest Timeline Beats */}
          <section className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] overflow-hidden">
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-stone-200 dark:border-zinc-800">
              <div>
                <h2 className="font-display text-lg font-semibold text-stone-900 dark:text-zinc-100">
                  Recent Chronology
                </h2>
                <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
                  Latest recorded events and how they altered cast status
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenAddEvent}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-zinc-700 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Event
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('timeline')}
                  className={`inline-flex items-center gap-1 text-xs font-semibold hover:underline cursor-pointer whitespace-nowrap ${template.palette.accentTextClass}`}
                >
                  Full Timeline
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {recentEvents.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm text-stone-500 dark:text-zinc-400">
                  Your timeline is empty. Add your opening chapter or backstory event.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-stone-100 dark:divide-zinc-800/80">
                {recentEvents.map((ev) => (
                  <div key={ev.id} className="px-6 py-4 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-zinc-400">
                      <span className="font-mono tabular-nums font-medium text-stone-800 dark:text-zinc-200">
                        {ev.timeStamp}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{ev.arc}</span>
                      <span aria-hidden="true">·</span>
                      <span>{ev.eventType}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-stone-900 dark:text-zinc-100">
                      {ev.title}
                    </h3>
                    {ev.summary && (
                      <p className="text-xs text-stone-600 dark:text-zinc-400 leading-relaxed line-clamp-2">
                        {ev.summary}
                      </p>
                    )}
                    {ev.statusImpact && (
                      <p className={`text-xs font-medium ${template.palette.accentTextClass}`}>
                        Impact: {ev.statusImpact}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right column: Synopsis, Style Notes, Arc Organizer */}
        <div className="space-y-6">
          <section className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-stone-900 dark:text-zinc-100">
              Premise & Style Guide
            </h2>
            <div>
              <h3 className="text-xs font-semibold text-stone-500 dark:text-zinc-400 mb-1">
                Synopsis
              </h3>
              <p className="text-sm text-stone-700 dark:text-zinc-300 leading-relaxed">
                {story.synopsis || 'No synopsis written yet. Click “Edit Story Info” to outline your central conflict.'}
              </p>
            </div>
            <div className="pt-4 border-t border-stone-100 dark:border-zinc-800">
              <h3 className="text-xs font-semibold text-stone-500 dark:text-zinc-400 mb-1">
                Writing Style & Continuity Rules
              </h3>
              <p className="text-sm text-stone-700 dark:text-zinc-300 leading-relaxed">
                {story.writingStyleNotes || 'Add POV rules, pacing guidelines, or power-scaling limits to keep tone consistent.'}
              </p>
            </div>
          </section>

          <section className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] p-6 space-y-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-stone-900 dark:text-zinc-100">
                {template.terminology.arcLabel}s
              </h2>
              <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
                Organize timeline events into clean narrative arcs.
              </p>
            </div>

            <div className="space-y-2">
              {story.arcs.map((arc, idx) => {
                const count = story.timeline.filter((e) => e.arc === arc).length;
                return (
                  <div
                    key={arc}
                    className="flex items-center justify-between gap-2 py-2 border-b border-stone-100 dark:border-zinc-800/80 last:border-b-0"
                  >
                    <div className="min-w-0">
                      <span className="text-xs font-mono tabular-nums text-stone-400 dark:text-zinc-500 mr-2">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span className="text-sm font-medium text-stone-800 dark:text-zinc-200 truncate">
                        {arc}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-mono tabular-nums text-stone-400 dark:text-zinc-500">
                        {count} {count === 1 ? 'beat' : 'beats'}
                      </span>
                      {story.arcs.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleDeleteArc(arc)}
                          aria-label={`Remove ${arc}`}
                          className="p-1 text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <form onSubmit={handleAddArc} className="flex items-center gap-2 pt-2">
              <input
                type="text"
                value={newArcName}
                onChange={(e) => setNewArcName(e.target.value)}
                placeholder={`New ${template.terminology.arcLabel.toLowerCase()}...`}
                className="flex-1 rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-xs text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-stone-400"
              />
              <button
                type="submit"
                className="px-3 py-2 text-xs font-medium rounded-lg border border-stone-200 dark:border-zinc-700 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                Add Arc
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
