import { useState, useMemo, useEffect } from 'react';
import { Plus, Search, Edit3, Trash2, Hash } from 'lucide-react';
import type { LoreEntry, Story, StyleTemplate } from '../../types/story';
import { SpotlightCard } from '../SpotlightCard';

interface LoreTabProps {
  story: Story;
  template: StyleTemplate;
  initialSearchQuery?: string;
  onAddLore: () => void;
  onEditLore: (entry: LoreEntry) => void;
  onDeleteLore: (entryId: string) => void;
  onJumpToCharacter: (characterId: string) => void;
}

export function LoreTab({
  story,
  template,
  initialSearchQuery = '',
  onAddLore,
  onEditLore,
  onDeleteLore,
  onJumpToCharacter,
}: LoreTabProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [search, setSearch] = useState(initialSearchQuery);

  useEffect(() => {
    if (initialSearchQuery) {
      setSearch(initialSearchQuery);
    }
  }, [initialSearchQuery]);

  const categories = useMemo(() => {
    const set = new Set<string>(template.terminology.loreCategories);
    story.lore.forEach((l) => set.add(l.category));
    return Array.from(set);
  }, [template.terminology.loreCategories, story.lore]);

  const availableTags = useMemo(() => {
    const map = new Map<string, { label: string; count: number }>();
    for (const entry of story.lore) {
      for (const raw of entry.tags ?? []) {
        const key = raw.toLowerCase();
        const curr = map.get(key);
        if (curr) curr.count += 1;
        else map.set(key, { label: raw, count: 1 });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  }, [story.lore]);

  const filteredLore = useMemo(() => {
    const q = search.trim().toLowerCase();
    return story.lore.filter((entry) => {
      if (selectedCategory !== 'All' && entry.category !== selectedCategory) return false;
      if (selectedTag) {
        const hasTag = (entry.tags ?? []).some(
          (t) => t.toLowerCase() === selectedTag.toLowerCase()
        );
        if (!hasTag) return false;
      }
      if (!q) return true;
      const tagStr = (entry.tags ?? []).join(' ').toLowerCase();
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.subtitle.toLowerCase().includes(q) ||
        entry.summary.toLowerCase().includes(q) ||
        entry.details.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q) ||
        tagStr.includes(q)
      );
    });
  }, [story.lore, selectedCategory, selectedTag, search]);

  const charMap = useMemo(
    () => new Map(story.characters.map((c) => [c.id, c.name])),
    [story.characters]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-zinc-50">
            Worldbuilding & Lore Codex
          </h1>
          <p className="text-sm text-stone-500 dark:text-zinc-400 mt-1">
            Structured reference encyclopedia for {template.name.toLowerCase()} mechanics, factions, locations, and rules.
          </p>
        </div>
        <button
          type="button"
          onClick={onAddLore}
          className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${template.palette.buttonBgClass}`}
        >
          <Plus className="w-4 h-4" />
          Add Lore Entry
        </button>
      </div>

      {/* Category Filter + Search */}
      <div className="space-y-3 pb-4 border-b border-stone-200 dark:border-zinc-800">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === 'All'
                ? `${template.palette.softBgClass} ${template.palette.borderClass} ${template.palette.accentTextClass}`
                : 'border-stone-200 dark:border-zinc-800 text-stone-600 dark:text-zinc-400 hover:bg-stone-100 dark:hover:bg-zinc-800'
            }`}
          >
            All Entries ({story.lore.length})
          </button>
          {categories.map((cat) => {
            const count = story.lore.filter((l) => l.category === cat).length;
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? `${template.palette.softBgClass} ${template.palette.borderClass} ${template.palette.accentTextClass}`
                    : 'border-stone-200 dark:border-zinc-800 text-stone-600 dark:text-zinc-400 hover:bg-stone-100 dark:hover:bg-zinc-800'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-stone-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search realms, sects, relics, rules, or #tags..."
            className="w-full rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] pl-9 pr-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-stone-400"
          />
        </div>

        {availableTags.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-400 dark:text-zinc-500 shrink-0 mr-1">
              <Hash className="w-3 h-3" />
              Tags:
            </span>
            <button
              type="button"
              onClick={() => setSelectedTag(null)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedTag === null
                  ? `${template.palette.softBgClass} ${template.palette.borderClass} ${template.palette.accentTextClass}`
                  : 'border-stone-200 dark:border-zinc-800 text-stone-600 dark:text-zinc-400 hover:bg-stone-100 dark:hover:bg-zinc-800'
              }`}
            >
              All
            </button>
            {availableTags.map(({ label, count }) => {
              const active = selectedTag?.toLowerCase() === label.toLowerCase();
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setSelectedTag(active ? null : label)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-mono rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? `${template.palette.softBgClass} ${template.palette.borderClass} ${template.palette.accentTextClass} font-semibold`
                      : 'border-stone-200 dark:border-zinc-800 text-stone-600 dark:text-zinc-400 hover:bg-stone-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  <span>#{label}</span>
                  <span className="opacity-60 tabular-nums">{count}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Lore Entries Grid */}
      {filteredLore.length === 0 ? (
        <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] p-12 text-center">
          <p className="text-sm font-medium text-stone-700 dark:text-zinc-300">
            {story.lore.length === 0
              ? 'Your Lore Codex is empty.'
              : 'No lore entries match your filter.'}
          </p>
          <p className="text-xs text-stone-500 dark:text-zinc-400 mt-1">
            Record power ladders, geography, secret factions, or world laws so your story stays internally consistent.
          </p>
          {story.lore.length === 0 && (
            <button
              type="button"
              onClick={onAddLore}
              className={`mt-5 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${template.palette.buttonBgClass}`}
            >
              <Plus className="w-3.5 h-3.5" />
              Create First Lore Entry
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredLore.map((entry) => (
            <SpotlightCard
              key={entry.id}
              accentHex={template.palette.swatchHex}
              darkAccentHex={template.palette.darkSwatchHex}
            >
              <article className="p-6 flex flex-col justify-between gap-4 h-full">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-zinc-400">
                      <span className={`font-semibold ${template.palette.accentTextClass}`}>
                        {entry.category}
                      </span>
                      {entry.subtitle && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{entry.subtitle}</span>
                        </>
                      )}
                    </div>
                    <h2 className="font-display text-xl font-semibold text-stone-900 dark:text-zinc-50 mt-1">
                      {entry.title}
                    </h2>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditLore(entry)}
                      aria-label={`Edit ${entry.title}`}
                      className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteLore(entry.id)}
                      aria-label={`Delete ${entry.title}`}
                      className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {entry.summary && (
                  <p className="text-sm font-medium text-stone-800 dark:text-zinc-200 leading-relaxed">
                    {entry.summary}
                  </p>
                )}

                {entry.details && (
                  <p className="text-sm text-stone-600 dark:text-zinc-400 leading-relaxed whitespace-pre-line">
                    {entry.details}
                  </p>
                )}

                {entry.tags && entry.tags.length > 0 && (
                  <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1 text-xs font-mono text-stone-500 dark:text-zinc-400">
                    {entry.tags.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() =>
                          setSelectedTag((prev) =>
                            prev?.toLowerCase() === t.toLowerCase() ? null : t
                          )
                        }
                        className={`hover:underline cursor-pointer ${
                          selectedTag?.toLowerCase() === t.toLowerCase()
                            ? `font-semibold ${template.palette.accentTextClass}`
                            : ''
                        }`}
                      >
                        #{t}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {entry.relatedCharacterIds.length > 0 && (
                <div className="pt-3.5 border-t border-stone-100 dark:border-zinc-800/80 flex flex-wrap items-center gap-1.5 text-xs text-stone-500 dark:text-zinc-400">
                  <span className="font-medium">Connected Cast:</span>
                  {entry.relatedCharacterIds.map((cid, idx) => {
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
                        {idx < entry.relatedCharacterIds.length - 1 && (
                          <span className="ml-1.5 text-stone-300 dark:text-zinc-600">·</span>
                        )}
                      </span>
                    );
                  })}
                </div>
              )}
              </article>
            </SpotlightCard>
          ))}
        </div>
      )}
    </div>
  );
}
