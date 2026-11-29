import { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  MapPin,
  Target,
  X,
  Link2,
  Calendar,
  Hash,
  History,
} from 'lucide-react';
import type {
  Character,
  CharacterRole,
  Relationship,
  StatusTone,
  Story,
  StyleTemplate,
} from '../../types/story';
import { StatusIndicator } from '../StatusIndicator';
import { SpotlightCard } from '../SpotlightCard';

interface CharactersTabProps {
  story: Story;
  template: StyleTemplate;
  selectedCharacterId: string | null;
  onSelectCharacterId: (id: string | null) => void;
  onAddCharacter: () => void;
  onEditCharacter: (character: Character) => void;
  onDeleteCharacter: (characterId: string) => void;
  onQuickStatusUpdate: (characterId: string, presentStatus: string, statusTone: StatusTone) => void;
  onLogStatusHistory: (
    characterId: string,
    entry: { status: string; tone: StatusTone; chapter: string; note: string }
  ) => void;
  onDeleteStatusHistory: (characterId: string, entryId: string) => void;
  onAddRelationshipFor: (characterId: string) => void;
}

const ROLE_FILTERS: Array<'All' | CharacterRole> = [
  'All',
  'Protagonist',
  'Deuteragonist',
  'Antagonist',
  'Mentor',
  'Supporting',
  'Faction Leader',
  'Minor',
];

export function CharactersTab({
  story,
  template,
  selectedCharacterId,
  onSelectCharacterId,
  onAddCharacter,
  onEditCharacter,
  onDeleteCharacter,
  onQuickStatusUpdate,
  onLogStatusHistory,
  onDeleteStatusHistory,
  onAddRelationshipFor,
}: CharactersTabProps) {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'All' | CharacterRole>('All');
  const [toneFilter, setToneFilter] = useState<'all' | StatusTone>('all');
  const [tagFilter, setTagFilter] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Inline Status History manual logger inside dossier
  const [addingHistory, setAddingHistory] = useState(false);
  const [histStatus, setHistStatus] = useState('');
  const [histTone, setHistTone] = useState<StatusTone>('active');
  const [histChapter, setHistChapter] = useState(story.currentChapter);
  const [histNote, setHistNote] = useState('');

  const availableTags = useMemo(() => {
    const map = new Map<string, { label: string; count: number }>();
    for (const ch of story.characters) {
      for (const raw of ch.tags ?? []) {
        const key = raw.toLowerCase();
        const curr = map.get(key);
        if (curr) curr.count += 1;
        else map.set(key, { label: raw, count: 1 });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  }, [story.characters]);

  const filteredCharacters = useMemo(() => {
    const q = search.trim().toLowerCase();
    return story.characters.filter((ch) => {
      if (roleFilter !== 'All' && ch.role !== roleFilter) return false;
      if (toneFilter !== 'all' && ch.statusTone !== toneFilter) return false;
      if (tagFilter) {
        const hasTag = (ch.tags ?? []).some((t) => t.toLowerCase() === tagFilter.toLowerCase());
        if (!hasTag) return false;
      }
      if (!q) return true;
      const templateVals = Object.values(ch.templateFields).join(' ').toLowerCase();
      const tagVals = (ch.tags ?? []).join(' ').toLowerCase();
      return (
        ch.name.toLowerCase().includes(q) ||
        ch.alias.toLowerCase().includes(q) ||
        ch.presentStatus.toLowerCase().includes(q) ||
        ch.currentLocation.toLowerCase().includes(q) ||
        ch.summary.toLowerCase().includes(q) ||
        templateVals.includes(q) ||
        tagVals.includes(q)
      );
    });
  }, [story.characters, search, roleFilter, toneFilter, tagFilter]);

  const activeCharacter = useMemo(
    () => story.characters.find((c) => c.id === selectedCharacterId) ?? null,
    [story.characters, selectedCharacterId]
  );

  const activeRelationships = useMemo(() => {
    if (!activeCharacter) return [];
    return story.relationships.filter(
      (r) => r.sourceId === activeCharacter.id || r.targetId === activeCharacter.id
    );
  }, [story.relationships, activeCharacter]);

  const activeEvents = useMemo(() => {
    if (!activeCharacter) return [];
    return [...story.timeline]
      .filter((e) => e.characterIds.includes(activeCharacter.id))
      .sort((a, b) => a.order - b.order);
  }, [story.timeline, activeCharacter]);

  const getCharacterName = (id: string) =>
    story.characters.find((c) => c.id === id)?.name ?? 'Unknown';

  const getOtherCharacter = (rel: Relationship, selfId: string) => {
    const otherId = rel.sourceId === selfId ? rel.targetId : rel.sourceId;
    return {
      id: otherId,
      name: getCharacterName(otherId),
      directionLabel: rel.directional
        ? rel.sourceId === selfId
          ? '→'
          : '←'
        : '↔',
    };
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-zinc-50">
            Character Cards & Present Status
          </h1>
          <p className="text-sm text-stone-500 dark:text-zinc-400 mt-1">
            {template.name} roster · Track real-time conditions, {template.terminology.powerLabel.toLowerCase()}, locations, and hidden lore.
          </p>
        </div>
        <button
          type="button"
          onClick={onAddCharacter}
          className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${template.palette.buttonBgClass}`}
        >
          <Plus className="w-4 h-4" />
          New Character Card
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="space-y-3 pb-4 border-b border-stone-200 dark:border-zinc-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-stone-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, status, location, realm, or #tag..."
              className="w-full rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] pl-9 pr-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-stone-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-stone-100 dark:bg-zinc-900 border border-stone-200/80 dark:border-zinc-800 overflow-x-auto">
              {(
                [
                  { id: 'all', label: 'All Conditions' },
                  { id: 'active', label: 'Active' },
                  { id: 'caution', label: 'Caution' },
                  { id: 'critical', label: 'Critical' },
                  { id: 'neutral', label: 'Dormant' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setToneFilter(opt.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    toneFilter === opt.id
                      ? 'bg-white dark:bg-zinc-800 text-stone-900 dark:text-zinc-100 shadow-xs'
                      : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter by narrative role"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as 'All' | CharacterRole)}
              className="rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] px-3 py-2 text-xs font-medium text-stone-700 dark:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-stone-400"
            >
              {ROLE_FILTERS.map((role) => (
                <option key={role} value={role}>
                  {role === 'All' ? 'All Roles' : role}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Keyword Tag Filter Row */}
        {availableTags.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-400 dark:text-zinc-500 shrink-0 mr-1">
              <Hash className="w-3 h-3" />
              Tags:
            </span>
            <button
              type="button"
              onClick={() => setTagFilter(null)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tagFilter === null
                  ? `${template.palette.softBgClass} ${template.palette.borderClass} ${template.palette.accentTextClass}`
                  : 'border-stone-200 dark:border-zinc-800 text-stone-600 dark:text-zinc-400 hover:bg-stone-100 dark:hover:bg-zinc-800'
              }`}
            >
              All
            </button>
            {availableTags.map(({ label, count }) => {
              const active = tagFilter?.toLowerCase() === label.toLowerCase();
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setTagFilter(active ? null : label)}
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

      {/* Character Cards Grid */}
      {filteredCharacters.length === 0 ? (
        <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] p-12 text-center">
          <p className="text-sm font-medium text-stone-700 dark:text-zinc-300">
            {story.characters.length === 0
              ? 'No character cards yet in this story.'
              : 'No characters match your current search or filter.'}
          </p>
          <p className="text-xs text-stone-500 dark:text-zinc-400 mt-1">
            {story.characters.length === 0
              ? `Create your first ${template.shortName} character to start tracking present status and lore.`
              : 'Try clearing the search query or switching condition filters.'}
          </p>
          {story.characters.length === 0 && (
            <button
              type="button"
              onClick={onAddCharacter}
              className={`mt-5 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${template.palette.buttonBgClass}`}
            >
              <Plus className="w-3.5 h-3.5" />
              Add First Character
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredCharacters.map((ch) => {
            const relCount = story.relationships.filter(
              (r) => r.sourceId === ch.id || r.targetId === ch.id
            ).length;

            return (
              <SpotlightCard
                key={ch.id}
                accentHex={template.palette.swatchHex}
                darkAccentHex={template.palette.darkSwatchHex}
                onClick={() => onSelectCharacterId(ch.id)}
                className="cursor-pointer"
              >
                <article className="flex flex-col h-full">
                {/* Top Card Identity */}
                <div className="p-5 pb-4 flex items-start gap-4">
                  <div
                    className={`w-14 h-14 rounded-lg border ${template.palette.borderClass} ${template.palette.softBgClass} overflow-hidden flex items-center justify-center shrink-0`}
                  >
                    {ch.avatarUrl ? (
                      <img
                        src={ch.avatarUrl}
                        alt={ch.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className={`font-display text-lg font-semibold ${template.palette.accentTextClass}`}>
                        {ch.name.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-lg font-semibold text-stone-900 dark:text-zinc-100 truncate">
                        {ch.name}
                      </h3>
                      <span className="text-[11px] font-mono tabular-nums text-stone-400 dark:text-zinc-500 shrink-0">
                        {ch.statusUpdatedAt}
                      </span>
                    </div>
                    <div className="text-xs text-stone-500 dark:text-zinc-400 truncate mt-0.5">
                      <span>{ch.role}</span>
                      {ch.alias && (
                        <>
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          <span>{ch.alias}</span>
                        </>
                      )}
                    </div>
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <StatusIndicator label={ch.presentStatus} tone={ch.statusTone} />
                    </div>
                  </div>
                </div>

                {/* Genre Template Key Fields */}
                <div className="px-5 py-3.5 border-t border-stone-100 dark:border-zinc-800/80 bg-stone-50/50 dark:bg-zinc-900/35 space-y-2">
                  {template.defaultFields.slice(0, 3).map((field) => {
                    const value = ch.templateFields[field.key];
                    if (!value) return null;
                    return (
                      <div key={field.key} className="flex items-baseline justify-between gap-3 text-xs">
                        <span className="text-stone-500 dark:text-zinc-400 shrink-0">
                          {field.label}
                        </span>
                        <span
                          className={`text-right font-medium text-stone-800 dark:text-zinc-200 truncate ${
                            field.isNumeric ? 'font-mono tabular-nums' : ''
                          }`}
                        >
                          {value}
                        </span>
                      </div>
                    );
                  })}
                  {ch.currentLocation && (
                    <div className="flex items-center gap-1.5 text-xs text-stone-600 dark:text-zinc-400 pt-1">
                      <MapPin className="w-3.5 h-3.5 shrink-0 text-stone-400 dark:text-zinc-500" />
                      <span className="truncate">{ch.currentLocation}</span>
                    </div>
                  )}
                  {typeof ch.meterValue === 'number' && (
                    <div className="pt-1.5 space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-stone-500 dark:text-zinc-400 truncate">
                          {ch.meterLabel || 'Progress'}
                        </span>
                        <span className="font-mono tabular-nums font-semibold text-stone-700 dark:text-zinc-300">
                          {ch.meterValue}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-stone-200/80 dark:bg-zinc-800 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${Math.max(0, Math.min(100, ch.meterValue))}%`,
                            backgroundColor: template.palette.swatchHex,
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Summary + Inline Keyword Tags + Quick Actions */}
                <div className="p-5 pt-3.5 flex-1 flex flex-col justify-between gap-3.5 border-t border-stone-100 dark:border-zinc-800/80">
                  <div className="space-y-2.5">
                    <p className="text-xs text-stone-600 dark:text-zinc-400 leading-relaxed line-clamp-2">
                      {ch.currentGoal || ch.summary || 'Open dossier to add goals, backstory, and secrets.'}
                    </p>
                    {ch.tags && ch.tags.length > 0 && (
                      <div
                        className="flex flex-wrap gap-x-2.5 gap-y-1 text-[11px] font-mono text-stone-500 dark:text-zinc-400"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {ch.tags.map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() =>
                              setTagFilter((prev) =>
                                prev?.toLowerCase() === t.toLowerCase() ? null : t
                              )
                            }
                            className={`hover:underline cursor-pointer ${
                              tagFilter?.toLowerCase() === t.toLowerCase()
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

                  <div
                    className="flex items-center justify-between gap-2 pt-2 border-t border-stone-100 dark:border-zinc-800/80"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <select
                      aria-label={`Quick status update for ${ch.name}`}
                      value={ch.presentStatus}
                      onChange={(e) => {
                        const chosen = template.suggestedStatuses.find(
                          (s) => s.label === e.target.value
                        );
                        if (chosen) {
                          onQuickStatusUpdate(ch.id, chosen.label, chosen.tone);
                        }
                      }}
                      className="max-w-[160px] truncate rounded-md border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2 py-1 text-[11px] text-stone-700 dark:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-stone-400 cursor-pointer"
                    >
                      {!template.suggestedStatuses.some((s) => s.label === ch.presentStatus) && (
                        <option value={ch.presentStatus}>{ch.presentStatus}</option>
                      )}
                      {template.suggestedStatuses.map((s) => (
                        <option key={s.label} value={s.label}>
                          Set: {s.label}
                        </option>
                      ))}
                    </select>

                    <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-zinc-400">
                      <span className="font-mono tabular-nums">{relCount} links</span>
                      <button
                        type="button"
                        onClick={() => onEditCharacter(ch)}
                        aria-label={`Edit ${ch.name}`}
                        className="p-1.5 rounded-md text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
                </article>
              </SpotlightCard>
            );
          })}
        </div>
      )}

      {/* Character Full Dossier Slide-Over Drawer */}
      {activeCharacter && (
        <div
          className="fixed inset-0 z-40 flex justify-end bg-stone-950/50 dark:bg-black/70 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dossier-title"
          onClick={() => {
            setConfirmDeleteId(null);
            onSelectCharacterId(null);
          }}
        >
          <div
            className="w-full max-w-2xl bg-white dark:bg-[#13161D] h-full border-l border-stone-200 dark:border-zinc-800 shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="h-1.5 w-full shrink-0"
              style={{ backgroundColor: template.palette.swatchHex }}
            />
            <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-stone-200 dark:border-zinc-800">
              <div className="flex items-start gap-4 min-w-0">
                <div
                  className={`w-16 h-16 rounded-xl border ${template.palette.borderClass} ${template.palette.softBgClass} overflow-hidden flex items-center justify-center shrink-0`}
                >
                  {activeCharacter.avatarUrl ? (
                    <img
                      src={activeCharacter.avatarUrl}
                      alt={activeCharacter.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className={`font-display text-xl font-semibold ${template.palette.accentTextClass}`}>
                      {activeCharacter.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <h2 id="dossier-title" className="font-display text-2xl font-semibold text-stone-900 dark:text-zinc-50 truncate">
                    {activeCharacter.name}
                  </h2>
                  <div className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
                    <span>{activeCharacter.role}</span>
                    {activeCharacter.alias && (
                      <>
                        <span className="mx-1.5">·</span>
                        <span>{activeCharacter.alias}</span>
                      </>
                    )}
                    {activeCharacter.statusUpdatedAt && (
                      <>
                        <span className="mx-1.5">·</span>
                        <span className="font-mono tabular-nums">Updated {activeCharacter.statusUpdatedAt}</span>
                      </>
                    )}
                  </div>
                  <div className="mt-2">
                    <StatusIndicator
                      label={activeCharacter.presentStatus}
                      tone={activeCharacter.statusTone}
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onEditCharacter(activeCharacter)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-zinc-700 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDeleteId(null);
                    onSelectCharacterId(null);
                  }}
                  aria-label="Close character dossier"
                  className="p-2 rounded-lg text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-7">
              {/* Present Situation Block */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-6 border-b border-stone-200 dark:border-zinc-800">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-500 dark:text-zinc-400 mb-1">
                    <MapPin className="w-3.5 h-3.5" />
                    Current Location
                  </div>
                  <p className="text-sm text-stone-900 dark:text-zinc-100">
                    {activeCharacter.currentLocation || 'Unspecified'}
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-500 dark:text-zinc-400 mb-1">
                    <Target className="w-3.5 h-3.5" />
                    Current Arc Goal
                  </div>
                  <p className="text-sm text-stone-900 dark:text-zinc-100">
                    {activeCharacter.currentGoal || 'Unspecified'}
                  </p>
                </div>

                {typeof activeCharacter.meterValue === 'number' && (
                  <div className="sm:col-span-2 pt-1 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-stone-600 dark:text-zinc-300">
                        {activeCharacter.meterLabel || 'Progress'}
                      </span>
                      <span className="font-mono tabular-nums font-semibold text-stone-900 dark:text-zinc-100">
                        {activeCharacter.meterValue}%
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-stone-200/80 dark:bg-zinc-800 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(0, Math.min(100, activeCharacter.meterValue))}%`,
                          backgroundColor: template.palette.swatchHex,
                        }}
                      />
                    </div>
                  </div>
                )}

                {activeCharacter.tags && activeCharacter.tags.length > 0 && (
                  <div className="sm:col-span-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-stone-500 dark:text-zinc-400 pt-1">
                    {activeCharacter.tags.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => {
                          setTagFilter(t);
                          onSelectCharacterId(null);
                        }}
                        className={`hover:underline cursor-pointer ${template.palette.accentTextClass}`}
                      >
                        #{t}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Template-Specific Sheet */}
              <div className="space-y-3">
                <h3 className="font-display text-base font-semibold text-stone-900 dark:text-zinc-100">
                  {template.shortName} Attributes
                </h3>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3.5">
                  {template.defaultFields.map((field) => (
                    <div
                      key={field.key}
                      className={field.fullWidth ? 'sm:col-span-2' : ''}
                    >
                      <dt className="text-xs text-stone-500 dark:text-zinc-400">{field.label}</dt>
                      <dd
                        className={`text-sm font-medium text-stone-900 dark:text-zinc-100 mt-0.5 ${
                          field.isNumeric ? 'font-mono tabular-nums' : ''
                        }`}
                      >
                        {activeCharacter.templateFields[field.key] || '—'}
                      </dd>
                    </div>
                  ))}
                  {activeCharacter.customAttributes.map((attr) => (
                    <div key={attr.id}>
                      <dt className="text-xs text-stone-500 dark:text-zinc-400">{attr.label}</dt>
                      <dd className="text-sm font-medium text-stone-900 dark:text-zinc-100 mt-0.5">
                        {attr.value || '—'}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Narrative Lore & Biography */}
              <div className="space-y-4 pt-6 border-t border-stone-200 dark:border-zinc-800">
                <h3 className="font-display text-base font-semibold text-stone-900 dark:text-zinc-100">
                  Character Lore & Notes
                </h3>
                {[
                  { label: 'Overview', value: activeCharacter.summary },
                  { label: 'Appearance', value: activeCharacter.appearance },
                  { label: 'Personality', value: activeCharacter.personality },
                  { label: 'Backstory', value: activeCharacter.backstory },
                  { label: 'Hidden Secrets & Foreshadowing', value: activeCharacter.secrets },
                  { label: 'Inventory & Key Items', value: activeCharacter.inventory },
                  { label: 'Author Continuity Notes', value: activeCharacter.notes },
                ].map((block) =>
                  block.value ? (
                    <div key={block.label}>
                      <h4 className="text-xs font-semibold text-stone-500 dark:text-zinc-400 mb-1">
                        {block.label}
                      </h4>
                      <p className="text-sm text-stone-700 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
                        {block.value}
                      </p>
                    </div>
                  ) : null
                )}
              </div>

              {/* Relationships for this character */}
              <div className="space-y-3 pt-6 border-t border-stone-200 dark:border-zinc-800">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-semibold text-stone-900 dark:text-zinc-100 flex items-center gap-1.5">
                    <Link2 className="w-4 h-4 text-stone-400" />
                    Relationships ({activeRelationships.length})
                  </h3>
                  {story.characters.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onAddRelationshipFor(activeCharacter.id)}
                      className={`text-xs font-semibold hover:underline cursor-pointer ${template.palette.accentTextClass}`}
                    >
                      + Add Link
                    </button>
                  )}
                </div>

                {activeRelationships.length === 0 ? (
                  <p className="text-xs text-stone-500 dark:text-zinc-400">
                    No relationships mapped for {activeCharacter.name} yet.
                  </p>
                ) : (
                  <div className="divide-y divide-stone-100 dark:divide-zinc-800">
                    {activeRelationships.map((rel) => {
                      const other = getOtherCharacter(rel, activeCharacter.id);
                      return (
                        <div key={rel.id} className="py-3 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => onSelectCharacterId(other.id)}
                              className="text-sm font-semibold text-stone-900 dark:text-zinc-100 hover:underline cursor-pointer"
                            >
                              {other.directionLabel} {other.name}
                            </button>
                            <span className="text-xs text-stone-500 dark:text-zinc-400">
                              {rel.type} · {rel.standing}
                            </span>
                          </div>
                          {rel.description && (
                            <p className="text-xs text-stone-600 dark:text-zinc-400 leading-relaxed">
                              {rel.description}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Status History Log */}
              <div className="space-y-3 pt-6 border-t border-stone-200 dark:border-zinc-800">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-semibold text-stone-900 dark:text-zinc-100 flex items-center gap-1.5">
                    <History className="w-4 h-4 text-stone-400" />
                    Status History Log ({activeCharacter.statusHistory?.length ?? 0})
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setAddingHistory((v) => !v);
                      setHistChapter(story.currentChapter);
                      setHistStatus('');
                      setHistNote('');
                      setHistTone(activeCharacter.statusTone);
                    }}
                    className={`text-xs font-semibold hover:underline cursor-pointer ${template.palette.accentTextClass}`}
                  >
                    {addingHistory ? 'Cancel' : '+ Log Milestone'}
                  </button>
                </div>

                {addingHistory && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!histStatus.trim()) return;
                      onLogStatusHistory(activeCharacter.id, {
                        status: histStatus.trim(),
                        tone: histTone,
                        chapter: histChapter.trim() || story.currentChapter,
                        note: histNote.trim(),
                      });
                      setAddingHistory(false);
                      setHistStatus('');
                      setHistNote('');
                    }}
                    className="rounded-lg border border-stone-200 dark:border-zinc-800 bg-stone-50/70 dark:bg-zinc-900/50 p-3.5 space-y-2.5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        required
                        value={histStatus}
                        onChange={(e) => setHistStatus(e.target.value)}
                        placeholder="Status (e.g. Poisoned, Broke Through)"
                        className="sm:col-span-2 rounded-md border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-1.5 text-xs text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-stone-400"
                      />
                      <input
                        type="text"
                        value={histChapter}
                        onChange={(e) => setHistChapter(e.target.value)}
                        placeholder="Ch. 48"
                        className="rounded-md border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-1.5 text-xs font-mono tabular-nums text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-stone-400"
                      />
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <select
                        value={histTone}
                        onChange={(e) => setHistTone(e.target.value as StatusTone)}
                        className="rounded-md border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-1.5 text-xs text-stone-900 dark:text-zinc-100"
                      >
                        <option value="active">Active / Stable</option>
                        <option value="caution">Caution / Injured</option>
                        <option value="critical">Critical / Danger</option>
                        <option value="neutral">Dormant / Neutral</option>
                      </select>
                      <input
                        type="text"
                        value={histNote}
                        onChange={(e) => setHistNote(e.target.value)}
                        placeholder="Optional cause or chapter note..."
                        className="flex-1 rounded-md border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-1.5 text-xs text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-stone-400"
                      />
                      <button
                        type="submit"
                        className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer shrink-0 ${template.palette.buttonBgClass}`}
                      >
                        Save
                      </button>
                    </div>
                  </form>
                )}

                {(activeCharacter.statusHistory?.length ?? 0) === 0 ? (
                  <p className="text-xs text-stone-500 dark:text-zinc-400">
                    Status updates will automatically record here so you can trace how {activeCharacter.name} evolved across chapters.
                  </p>
                ) : (
                  <div className="space-y-2.5 border-l border-stone-200 dark:border-zinc-800 pl-4 ml-1.5">
                    {[...(activeCharacter.statusHistory ?? [])].reverse().map((entry) => (
                      <div key={entry.id} className="group flex items-start justify-between gap-2">
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono tabular-nums text-[11px] font-semibold text-stone-600 dark:text-zinc-300">
                              {entry.chapter}
                            </span>
                            <StatusIndicator label={entry.status} tone={entry.tone} />
                          </div>
                          {entry.note && (
                            <p className="text-xs text-stone-600 dark:text-zinc-400 leading-relaxed">
                              {entry.note}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteStatusHistory(activeCharacter.id, entry.id)}
                          aria-label="Remove status history entry"
                          className="p-1 text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 opacity-70 group-hover:opacity-100 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Linked Timeline Events */}
              <div className="space-y-3 pt-6 border-t border-stone-200 dark:border-zinc-800">
                <h3 className="font-display text-base font-semibold text-stone-900 dark:text-zinc-100 flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-stone-400" />
                  Timeline Appearances ({activeEvents.length})
                </h3>
                {activeEvents.length === 0 ? (
                  <p className="text-xs text-stone-500 dark:text-zinc-400">
                    Not linked to any timeline events yet.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {activeEvents.map((ev) => (
                      <div
                        key={ev.id}
                        className="py-2 border-b border-stone-100 dark:border-zinc-800/80 last:border-b-0"
                      >
                        <div className="text-xs text-stone-500 dark:text-zinc-400">
                          <span className="font-mono tabular-nums font-medium text-stone-700 dark:text-zinc-300">
                            {ev.timeStamp}
                          </span>
                          <span className="mx-1.5">·</span>
                          <span>{ev.arc}</span>
                        </div>
                        <div className="text-sm font-medium text-stone-900 dark:text-zinc-100 mt-0.5">
                          {ev.title}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Danger Zone */}
              <div className="pt-6 border-t border-stone-200 dark:border-zinc-800 flex items-center justify-between gap-4">
                {confirmDeleteId === activeCharacter.id ? (
                  <div className="flex items-center gap-2.5 w-full justify-between">
                    <span className="text-xs text-rose-700 dark:text-rose-400 font-medium">
                      Delete {activeCharacter.name} and unlink their relationships?
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-3 py-1.5 text-xs rounded-lg border border-stone-200 dark:border-zinc-700 text-stone-700 dark:text-zinc-300 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteCharacter(activeCharacter.id);
                          setConfirmDeleteId(null);
                          onSelectCharacterId(null);
                        }}
                        className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-rose-700 hover:bg-rose-800 text-white cursor-pointer"
                      >
                        Confirm Delete
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(activeCharacter.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-700 dark:text-rose-400 hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete Character Card
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
