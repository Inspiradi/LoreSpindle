import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Hash,
  Users,
  ScrollText,
  ArrowUpRight,
  Search,
  X,
  ChevronDown,
} from 'lucide-react';
import type { Story } from '../types/story';
import { getStyleTemplate } from '../data/styleTemplates';
import { collectAllLibraryTags } from '../utils/storage';
import { SpotlightCard } from './SpotlightCard';
import { StatusIndicator } from './StatusIndicator';

interface TagExplorerSectionProps {
  stories: Story[];
  expandSignal?: number;
  onOpenTaggedItem: (
    story: Story,
    tab: 'characters' | 'lore',
    entityId?: string
  ) => void;
}

interface TaggedResult {
  id: string;
  kind: 'character' | 'lore';
  story: Story;
  title: string;
  subtitle: string;
  summary: string;
  tags: string[];
  characterId?: string;
  statusLabel?: string;
  statusTone?: 'active' | 'caution' | 'critical' | 'neutral';
  category?: string;
}

export function TagExplorerSection({
  stories,
  expandSignal = 0,
  onOpenTaggedItem,
}: TagExplorerSectionProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [kindFilter, setKindFilter] = useState<'all' | 'character' | 'lore'>('all');
  const [keywordSearch, setKeywordSearch] = useState('');

  useEffect(() => {
    if (expandSignal > 0) {
      setIsExpanded(true);
    }
  }, [expandSignal]);

  const allTags = useMemo(() => collectAllLibraryTags(stories), [stories]);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) => {
      const exists = prev.some((t) => t.toLowerCase() === tag.toLowerCase());
      if (exists) {
        return prev.filter((t) => t.toLowerCase() !== tag.toLowerCase());
      }
      return [...prev, tag];
    });
  };

  const results = useMemo<TaggedResult[]>(() => {
    const q = keywordSearch.trim().toLowerCase();
    const list: TaggedResult[] = [];

    for (const story of stories) {
      if (kindFilter === 'all' || kindFilter === 'character') {
        for (const ch of story.characters) {
          const tags = ch.tags ?? [];
          if (selectedTags.length > 0) {
            const matchesAll = selectedTags.every((sel) =>
              tags.some((t) => t.toLowerCase() === sel.toLowerCase())
            );
            if (!matchesAll) continue;
          }
          if (q) {
            const hay = [ch.name, ch.alias, ch.summary, ch.presentStatus, story.title, ...tags]
              .join(' ')
              .toLowerCase();
            if (!hay.includes(q)) continue;
          }
          if (selectedTags.length === 0 && !q && tags.length === 0) continue;

          list.push({
            id: `char-${story.id}-${ch.id}`,
            kind: 'character',
            story,
            title: ch.name,
            subtitle: ch.alias ? `${ch.role} · ${ch.alias}` : ch.role,
            summary: ch.summary || ch.currentGoal || '',
            tags,
            characterId: ch.id,
            statusLabel: ch.presentStatus,
            statusTone: ch.statusTone,
          });
        }
      }

      if (kindFilter === 'all' || kindFilter === 'lore') {
        for (const entry of story.lore) {
          const tags = entry.tags ?? [];
          if (selectedTags.length > 0) {
            const matchesAll = selectedTags.every((sel) =>
              tags.some((t) => t.toLowerCase() === sel.toLowerCase())
            );
            if (!matchesAll) continue;
          }
          if (q) {
            const hay = [
              entry.title,
              entry.category,
              entry.subtitle,
              entry.summary,
              story.title,
              ...tags,
            ]
              .join(' ')
              .toLowerCase();
            if (!hay.includes(q)) continue;
          }
          if (selectedTags.length === 0 && !q && tags.length === 0) continue;

          list.push({
            id: `lore-${story.id}-${entry.id}`,
            kind: 'lore',
            story,
            title: entry.title,
            subtitle: entry.subtitle || entry.category,
            summary: entry.summary || entry.details,
            tags,
            category: entry.category,
          });
        }
      }
    }

    return list;
  }, [stories, selectedTags, kindFilter, keywordSearch]);

  const showResults = selectedTags.length > 0 || keywordSearch.trim().length > 0;
  const displayedResults = showResults ? results : results.slice(0, 6);
  const activeFilterCount = selectedTags.length + (keywordSearch.trim() ? 1 : 0);

  return (
    <section
      id="tag-index"
      className="pt-4 border-t border-stone-200/80 dark:border-zinc-800 scroll-mt-24"
    >
      {/* Collapsible Dropdown Header Bar */}
      <div className="rounded-xl border border-stone-200/90 dark:border-zinc-800 bg-white/85 dark:bg-[#13161D]/85 backdrop-blur-xs overflow-hidden">
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={isExpanded}
          aria-controls="tag-index-body"
          className="w-full px-5 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left hover:bg-stone-50/90 dark:hover:bg-zinc-900/50 transition-colors cursor-pointer"
        >
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-stone-900 dark:text-zinc-50 inline-flex items-center gap-2">
                <Hash className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                Cross-Story Tag Index
              </h2>
              <span className="font-mono tabular-nums text-xs text-stone-500 dark:text-zinc-400">
                {allTags.length} {allTags.length === 1 ? 'tag' : 'tags'} · {results.length}{' '}
                {results.length === 1 ? 'entry' : 'entries'} across {stories.length}{' '}
                {stories.length === 1 ? 'story' : 'stories'}
              </span>
              {activeFilterCount > 0 && !isExpanded && (
                <span className="text-xs font-medium text-teal-700 dark:text-teal-400">
                  · {activeFilterCount} active {activeFilterCount === 1 ? 'filter' : 'filters'}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-stone-600 dark:text-zinc-400 leading-relaxed">
              Cross-reference character cards and worldbuilding lore across all your stories by custom keywords.
            </p>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-200 shrink-0 self-start sm:self-center">
            <span>{isExpanded ? 'Minimize' : 'Expand Index'}</span>
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-300 ${
                isExpanded ? 'rotate-180' : ''
              }`}
            />
          </span>
        </button>

        <AnimatePresence initial={false}>
          {isExpanded && (
            <motion.div
              id="tag-index-body"
              key="tag-index-panel"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="px-5 pb-6 pt-4 sm:px-6 border-t border-stone-200/80 dark:border-zinc-800 space-y-5">
                {/* Filter Controls */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-1 p-1 rounded-lg bg-stone-100 dark:bg-zinc-900 border border-stone-200/80 dark:border-zinc-800 text-xs self-start">
                    {(
                      [
                        { id: 'all', label: 'All Entries' },
                        { id: 'character', label: 'Characters' },
                        { id: 'lore', label: 'Worldbuilding' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setKindFilter(opt.id)}
                        className={`px-2.5 py-1 font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          kindFilter === opt.id
                            ? 'bg-white dark:bg-zinc-800 text-stone-900 dark:text-zinc-100 shadow-xs'
                            : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <div className="relative w-full sm:w-64">
                    <Search className="w-3.5 h-3.5 text-stone-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={keywordSearch}
                      onChange={(e) => setKeywordSearch(e.target.value)}
                      placeholder="Filter keywords or entries..."
                      className="w-full rounded-lg border border-stone-200 dark:border-zinc-800 bg-white/95 dark:bg-[#13161D]/95 pl-8 pr-3 py-1.5 text-xs text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-stone-400"
                    />
                  </div>
                </div>

                {/* Tag Cloud Filter Buttons */}
                {allTags.length === 0 ? (
                  <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-stone-50/70 dark:bg-zinc-900/40 p-8 text-center">
                    <p className="text-sm text-stone-600 dark:text-zinc-400">
                      No custom tags added yet. Add keyword tags to any Character Card or Lore Codex entry inside a story to cross-index them here.
                    </p>
                  </div>
                ) : (
                  <>
          <div className="flex flex-wrap items-center gap-2">
            {allTags.map(({ tag, count }) => {
              const active = selectedTags.some((t) => t.toLowerCase() === tag.toLowerCase());
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'bg-stone-900 text-white border-stone-900 dark:bg-zinc-100 dark:text-zinc-950 dark:border-zinc-100 font-semibold'
                      : 'border-stone-200 dark:border-zinc-800 bg-white/85 dark:bg-zinc-900/70 text-stone-700 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  <Hash className="w-3 h-3 opacity-65" />
                  <span>{tag}</span>
                  <span className="tabular-nums opacity-65">{count}</span>
                </button>
              );
            })}

            {(selectedTags.length > 0 || keywordSearch.trim()) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedTags([]);
                  setKeywordSearch('');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Clear filters
              </button>
            )}
          </div>

          {/* Matching Cross-Story Results */}
          {displayedResults.length === 0 ? (
            <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white/90 dark:bg-[#13161D]/90 p-8 text-center text-xs text-stone-500 dark:text-zinc-400">
              No character cards or lore entries match all selected keywords together. Try removing a tag filter.
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-stone-500 dark:text-zinc-400">
                <span>
                  {showResults
                    ? `Showing ${results.length} matching ${results.length === 1 ? 'entry' : 'entries'} across your library`
                    : `Featured tagged entries (${results.length} total indexed across ${stories.length} stories)`}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {displayedResults.map((item) => {
                  const tpl = getStyleTemplate(item.story.styleId);
                  return (
                    <SpotlightCard
                      key={item.id}
                      accentHex={tpl.palette.swatchHex}
                      darkAccentHex={tpl.palette.darkSwatchHex}
                      onClick={() =>
                        onOpenTaggedItem(
                          item.story,
                          item.kind === 'character' ? 'characters' : 'lore',
                          item.characterId
                        )
                      }
                      className="cursor-pointer"
                    >
                      <div className="p-4 flex flex-col justify-between gap-3 h-full">
                        <div className="space-y-2">
                          {/* Story provenance line */}
                          <div className="flex items-center justify-between gap-2 text-[11px] text-stone-500 dark:text-zinc-400">
                            <span className="inline-flex items-center gap-1.5 truncate">
                              <span
                                className="w-2.5 h-2 rounded-xs shrink-0"
                                style={{ backgroundColor: tpl.palette.swatchHex }}
                                aria-hidden="true"
                              />
                              <span className="font-medium truncate">{item.story.title}</span>
                            </span>
                            <span className="inline-flex items-center gap-1 shrink-0 font-medium">
                              {item.kind === 'character' ? (
                                <>
                                  <Users className="w-3 h-3" />
                                  Character
                                </>
                              ) : (
                                <>
                                  <ScrollText className="w-3 h-3" />
                                  {item.category ?? 'Lore'}
                                </>
                              )}
                            </span>
                          </div>

                          {/* Title & status */}
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="font-display text-base font-semibold text-stone-900 dark:text-zinc-100 truncate">
                                {item.title}
                              </h3>
                              <ArrowUpRight className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                            </div>
                            <p className="text-xs text-stone-500 dark:text-zinc-400 truncate">
                              {item.subtitle}
                            </p>
                            {item.statusLabel && item.statusTone && (
                              <div className="mt-1.5">
                                <StatusIndicator
                                  label={item.statusLabel}
                                  tone={item.statusTone}
                                />
                              </div>
                            )}
                          </div>

                          {item.summary && (
                            <p className="text-xs text-stone-600 dark:text-zinc-400 leading-relaxed line-clamp-2">
                              {item.summary}
                            </p>
                          )}
                        </div>

                        {/* Unboxed inline keyword metadata */}
                        {item.tags.length > 0 && (
                          <div className="pt-2.5 border-t border-stone-100 dark:border-zinc-800/80 flex flex-wrap gap-x-2.5 gap-y-1 text-[11px] font-mono text-stone-500 dark:text-zinc-400">
                            {item.tags.map((t) => {
                              const isHighlighted = selectedTags.some(
                                (sel) => sel.toLowerCase() === t.toLowerCase()
                              );
                              return (
                                <span
                                  key={t}
                                  className={
                                    isHighlighted
                                      ? `font-semibold ${tpl.palette.accentTextClass}`
                                      : ''
                                  }
                                >
                                  #{t}
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </SpotlightCard>
                  );
                })}
              </div>
            </div>
          )}
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
