import { useState, useMemo } from 'react';
import {
  DndContext,
  PointerSensor,
  TouchSensor,
  KeyboardSensor,
  closestCenter,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Plus,
  Search,
  ArrowUp,
  ArrowDown,
  Edit3,
  Trash2,
  MapPin,
  GripVertical,
} from 'lucide-react';
import { toast } from 'sonner';
import type { EventType, Story, StyleTemplate, TimelineEvent } from '../../types/story';

interface TimelineTabProps {
  story: Story;
  template: StyleTemplate;
  onAddEvent: () => void;
  onEditEvent: (event: TimelineEvent) => void;
  onDeleteEvent: (eventId: string) => void;
  onReorderEvent: (eventId: string, direction: 'up' | 'down') => void;
  onMoveEvent: (draggedId: string, targetId: string) => void;
  onMoveEventToArc: (eventId: string, targetArc: string) => void;
  onJumpToCharacter: (characterId: string) => void;
}

const EVENT_TYPES: Array<'All' | EventType> = [
  'All',
  'Turning Point',
  'Battle',
  'Revelation',
  'Character Arc',
  'World Event',
  'Backstory',
];

const ARC_DROP_PREFIX = 'arc-drop:';

function DroppableArcTab({
  arcName,
  count,
  active,
  isDraggingAny,
  template,
  onSelect,
}: {
  arcName: string;
  count: number;
  active: boolean;
  isDraggingAny: boolean;
  template: StyleTemplate;
  onSelect: () => void;
}) {
  const { isOver, setNodeRef } = useDroppable({
    id: `${ARC_DROP_PREFIX}${arcName}`,
  });

  return (
    <button
      ref={setNodeRef}
      type="button"
      onClick={onSelect}
      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-all whitespace-nowrap shrink-0 cursor-pointer ${
        isOver
          ? 'border-dashed border-stone-900 dark:border-zinc-100 bg-stone-100 dark:bg-zinc-800 scale-105 shadow-xs'
          : isDraggingAny
            ? 'border-dashed border-stone-300 dark:border-zinc-700 text-stone-700 dark:text-zinc-300'
            : active
              ? `${template.palette.softBgClass} ${template.palette.borderClass} ${template.palette.accentTextClass}`
              : 'border-stone-200 dark:border-zinc-800 text-stone-600 dark:text-zinc-400 hover:bg-stone-100 dark:hover:bg-zinc-800'
      }`}
    >
      {arcName} ({count})
    </button>
  );
}

interface SortableTimelineCardProps {
  ev: TimelineEvent;
  index: number;
  canMoveUp: boolean;
  canMoveDown: boolean;
  template: StyleTemplate;
  charLookup: Map<string, string>;
  loreLookup: Map<string, string>;
  onReorderEvent: (eventId: string, direction: 'up' | 'down') => void;
  onEditEvent: (event: TimelineEvent) => void;
  onDeleteEvent: (eventId: string) => void;
  onJumpToCharacter: (characterId: string) => void;
}

function SortableTimelineCard({
  ev,
  index,
  canMoveUp,
  canMoveDown,
  template,
  charLookup,
  loreLookup,
  onReorderEvent,
  onEditEvent,
  onDeleteEvent,
  onJumpToCharacter,
}: SortableTimelineCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: ev.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 30 : undefined,
  };

  return (
    <article
      ref={setNodeRef}
      style={style}
      className={`relative rounded-xl border bg-white dark:bg-[#13161D] p-5 sm:p-6 transition-shadow ${
        isDragging
          ? `${template.palette.borderClass} shadow-xl ring-2 ${template.palette.ringClass} opacity-95`
          : 'border-stone-200 dark:border-zinc-800 hover:border-stone-300 dark:hover:border-zinc-700'
      }`}
    >
      {/* Timeline node marker */}
      <span
        className="absolute -left-[19px] sm:-left-[29px] top-6 w-3 h-3 rounded-full border-2 border-[#FAFAF9] dark:border-[#0B0D11]"
        style={{ backgroundColor: template.palette.swatchHex }}
        aria-hidden="true"
      />

      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-zinc-400">
            <button
              type="button"
              {...attributes}
              {...listeners}
              title="Drag to reorder or drop onto an arc tab"
              aria-label={`Drag to reorder ${ev.title}`}
              className="touch-none inline-flex items-center justify-center p-1.5 -ml-1.5 rounded-md text-stone-400 dark:text-zinc-500 hover:text-stone-800 dark:hover:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-grab active:cursor-grabbing"
            >
              <GripVertical className="w-4 h-4" />
            </button>
            <span className="font-mono tabular-nums font-semibold text-stone-900 dark:text-zinc-100">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span aria-hidden="true">·</span>
            <span className={`font-mono tabular-nums font-medium ${template.palette.accentTextClass}`}>
              {ev.timeStamp}
            </span>
            <span aria-hidden="true">·</span>
            <span>{ev.arc}</span>
            <span aria-hidden="true">·</span>
            <span>{ev.eventType}</span>
          </div>

          <h2 className="font-display text-xl font-semibold text-stone-900 dark:text-zinc-50">
            {ev.title}
          </h2>

          {ev.location && (
            <div className="inline-flex items-center gap-1.5 text-xs text-stone-500 dark:text-zinc-400">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>{ev.location}</span>
            </div>
          )}
        </div>

        {/* Reorder + Edit + Delete Controls */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            disabled={!canMoveUp}
            onClick={() => onReorderEvent(ev.id, 'up')}
            aria-label="Move event earlier"
            className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={!canMoveDown}
            onClick={() => onReorderEvent(ev.id, 'down')}
            aria-label="Move event later"
            className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onEditEvent(ev)}
            aria-label={`Edit ${ev.title}`}
            className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDeleteEvent(ev.id)}
            aria-label={`Delete ${ev.title}`}
            className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {ev.summary && (
        <p className="mt-3 text-sm text-stone-700 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
          {ev.summary}
        </p>
      )}

      {ev.statusImpact && (
        <div
          className={`mt-4 rounded-lg px-3.5 py-2.5 text-xs ${template.palette.softBgClass} border ${template.palette.borderClass}`}
        >
          <span className={`font-semibold ${template.palette.accentTextClass}`}>
            Status & Continuity Shift:{' '}
          </span>
          <span className="text-stone-800 dark:text-zinc-200">{ev.statusImpact}</span>
        </div>
      )}

      {/* Linked Characters & Lore */}
      {(ev.characterIds.length > 0 || ev.loreIds.length > 0) && (
        <div className="mt-4 pt-3.5 border-t border-stone-100 dark:border-zinc-800/80 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
          {ev.characterIds.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-stone-500 dark:text-zinc-400">
              <span className="font-medium">Cast:</span>
              {ev.characterIds.map((cid, cIdx) => {
                const name = charLookup.get(cid);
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
                    {cIdx < ev.characterIds.length - 1 && (
                      <span className="ml-1.5 text-stone-300 dark:text-zinc-600">·</span>
                    )}
                  </span>
                );
              })}
            </div>
          )}

          {ev.loreIds.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-stone-500 dark:text-zinc-400">
              <span className="font-medium">Lore:</span>
              <span>
                {ev.loreIds
                  .map((lid) => loreLookup.get(lid))
                  .filter(Boolean)
                  .join(' · ')}
              </span>
            </div>
          )}
        </div>
      )}
    </article>
  );
}

export function TimelineTab({
  story,
  template,
  onAddEvent,
  onEditEvent,
  onDeleteEvent,
  onReorderEvent,
  onMoveEvent,
  onMoveEventToArc,
  onJumpToCharacter,
}: TimelineTabProps) {
  const [selectedArc, setSelectedArc] = useState<string>('All');
  const [selectedType, setSelectedType] = useState<'All' | EventType>('All');
  const [search, setSearch] = useState('');
  const [activeDragId, setActiveDragId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 160, tolerance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const sortedEvents = useMemo(
    () => [...story.timeline].sort((a, b) => a.order - b.order),
    [story.timeline]
  );

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sortedEvents.filter((ev) => {
      if (selectedArc !== 'All' && ev.arc !== selectedArc) return false;
      if (selectedType !== 'All' && ev.eventType !== selectedType) return false;
      if (!q) return true;
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.summary.toLowerCase().includes(q) ||
        ev.timeStamp.toLowerCase().includes(q) ||
        ev.location.toLowerCase().includes(q) ||
        ev.statusImpact.toLowerCase().includes(q)
      );
    });
  }, [sortedEvents, selectedArc, selectedType, search]);

  const allArcNames = useMemo(() => {
    const set = new Set<string>(story.arcs);
    story.timeline.forEach((ev) => set.add(ev.arc));
    return Array.from(set);
  }, [story.arcs, story.timeline]);

  const charLookup = useMemo(() => {
    const map = new Map<string, string>();
    story.characters.forEach((c) => map.set(c.id, c.name));
    return map;
  }, [story.characters]);

  const loreLookup = useMemo(() => {
    const map = new Map<string, string>();
    story.lore.forEach((l) => map.set(l.id, l.title));
    return map;
  }, [story.lore]);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveDragId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDragId(null);
    if (!over) return;

    const draggedId = String(active.id);
    const overId = String(over.id);

    if (overId.startsWith(ARC_DROP_PREFIX)) {
      const targetArc = overId.slice(ARC_DROP_PREFIX.length);
      onMoveEventToArc(draggedId, targetArc);
      toast.success(`Moved beat to ${targetArc}`);
      return;
    }

    if (draggedId !== overId) {
      onMoveEvent(draggedId, overId);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveDragId(null)}
    >
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-zinc-50">
              Story Timeline & Arc Chronology
            </h1>
            <p className="text-sm text-stone-500 dark:text-zinc-400 mt-1">
              Order events across {template.terminology.arcLabel.toLowerCase()}s—grab any handle to drag-reorder on desktop or touchscreens, or drop onto an {template.terminology.arcLabel.toLowerCase()} tab.
            </p>
          </div>
          <button
            type="button"
            onClick={onAddEvent}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${template.palette.buttonBgClass}`}
          >
            <Plus className="w-4 h-4" />
            Add Timeline Event
          </button>
        </div>

        {/* Filters */}
        <div className="space-y-3 pb-4 border-b border-stone-200 dark:border-zinc-800">
          {/* Arc Segmented Bar (Droppable targets) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedArc('All')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedArc === 'All'
                  ? `${template.palette.softBgClass} ${template.palette.borderClass} ${template.palette.accentTextClass}`
                  : 'border-stone-200 dark:border-zinc-800 text-stone-600 dark:text-zinc-400 hover:bg-stone-100 dark:hover:bg-zinc-800'
              }`}
            >
              All {template.terminology.arcLabel}s ({story.timeline.length})
            </button>
            {allArcNames.map((arcName) => (
              <DroppableArcTab
                key={arcName}
                arcName={arcName}
                count={story.timeline.filter((e) => e.arc === arcName).length}
                active={selectedArc === arcName}
                isDraggingAny={activeDragId !== null}
                template={template}
                onSelect={() => setSelectedArc(arcName)}
              />
            ))}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-stone-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search events, chapter numbers, locations, or impacts..."
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] pl-9 pr-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-stone-400"
              />
            </div>

            <select
              aria-label="Filter by event category"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value as 'All' | EventType)}
              className="rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] px-3 py-2 text-xs font-medium text-stone-700 dark:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-stone-400"
            >
              {EVENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t === 'All' ? 'All Event Types' : t}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Chronological Spine with @dnd-kit Sortable Context */}
        {filteredEvents.length === 0 ? (
          <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] p-12 text-center">
            <p className="text-sm font-medium text-stone-700 dark:text-zinc-300">
              {story.timeline.length === 0
                ? 'No timeline events recorded yet.'
                : 'No events match your active filters.'}
            </p>
            <p className="text-xs text-stone-500 dark:text-zinc-400 mt-1">
              Add chronological scenes, battles, or backstory milestones to keep your story arcs aligned.
            </p>
            {story.timeline.length === 0 && (
              <button
                type="button"
                onClick={onAddEvent}
                className={`mt-5 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${template.palette.buttonBgClass}`}
              >
                <Plus className="w-3.5 h-3.5" />
                Log First Timeline Event
              </button>
            )}
          </div>
        ) : (
          <SortableContext
            items={filteredEvents.map((ev) => ev.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="relative pl-6 sm:pl-10 space-y-5">
              {/* Continuous vertical timeline spine */}
              <div
                className="absolute left-2.5 sm:left-4 top-3 bottom-3 w-px bg-stone-200 dark:bg-zinc-800"
                aria-hidden="true"
              />

              {filteredEvents.map((ev, index) => {
                const globalIndex = sortedEvents.findIndex((item) => item.id === ev.id);
                return (
                  <SortableTimelineCard
                    key={ev.id}
                    ev={ev}
                    index={index}
                    canMoveUp={globalIndex > 0}
                    canMoveDown={globalIndex < sortedEvents.length - 1}
                    template={template}
                    charLookup={charLookup}
                    loreLookup={loreLookup}
                    onReorderEvent={onReorderEvent}
                    onEditEvent={onEditEvent}
                    onDeleteEvent={onDeleteEvent}
                    onJumpToCharacter={onJumpToCharacter}
                  />
                );
              })}
            </div>
          </SortableContext>
        )}
      </div>
    </DndContext>
  );
}
