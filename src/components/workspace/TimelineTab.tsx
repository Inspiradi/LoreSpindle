import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  DndContext,
  DragOverlay,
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
  rectSortingStrategy,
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
  LayoutGrid,
  List,
  Play,
  Pause,
  Square,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  BookOpen,
  Waypoints,
} from 'lucide-react';
import { toast } from 'sonner';
import type { EventType, Story, StyleTemplate, TimelineEvent } from '../../types/story';
import { soundEngine } from '../../utils/soundEngine';
import { ThreadLoomView } from './ThreadLoomView';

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

type TimelineViewMode = 'grid' | 'loom' | 'spine';

const PLAYBACK_SPEEDS = [
  { label: '0.75×', ms: 6200, rate: 0.9 },
  { label: '1×', ms: 4400, rate: 1.0 },
  { label: '1.5×', ms: 2800, rate: 1.2 },
] as const;

function buildBeatNarration(
  ev: TimelineEvent,
  index: number,
  total: number,
  charLookup: Map<string, string>
): string {
  const lead =
    index === 0
      ? 'Opening'
      : index === total - 1
        ? 'Culminating'
        : index % 2 === 1
          ? 'Next'
          : 'Then';
  const where = ev.location ? ` at ${ev.location}` : '';
  const castNames = ev.characterIds
    .map((id) => charLookup.get(id))
    .filter((n): n is string => Boolean(n));
  const castPhrase =
    castNames.length > 0
      ? ` Featuring ${castNames.slice(0, 3).join(', ')}${
          castNames.length > 3 ? ` and ${castNames.length - 3} more` : ''
        }.`
      : '';
  const cleanSummary = ev.summary.trim().replace(/\s+/g, ' ');
  const summaryBody = cleanSummary
    ? ` ${cleanSummary.endsWith('.') || cleanSummary.endsWith('!') || cleanSummary.endsWith('?') ? cleanSummary : `${cleanSummary}.`}`
    : '';
  const impactBody = ev.statusImpact.trim()
    ? ` Continuity shift: ${ev.statusImpact.trim()}.`
    : '';

  return `${lead} in ${ev.arc} (${ev.timeStamp})${where} — ${ev.title}.${summaryBody}${castPhrase}${impactBody}`;
}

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
  viewMode: TimelineViewMode;
  canMoveUp: boolean;
  canMoveDown: boolean;
  isNarrating: boolean;
  isDimmed: boolean;
  narrationDurationMs: number;
  isPlaying: boolean;
  template: StyleTemplate;
  charLookup: Map<string, string>;
  loreLookup: Map<string, string>;
  registerRef: (id: string, node: HTMLElement | null) => void;
  onPlayFromHere: () => void;
  onReorderEvent: (eventId: string, direction: 'up' | 'down') => void;
  onEditEvent: (event: TimelineEvent) => void;
  onDeleteEvent: (eventId: string) => void;
  onJumpToCharacter: (characterId: string) => void;
}

function SortableTimelineCard({
  ev,
  index,
  viewMode,
  canMoveUp,
  canMoveDown,
  isNarrating,
  isDimmed,
  narrationDurationMs,
  isPlaying,
  template,
  charLookup,
  loreLookup,
  registerRef,
  onPlayFromHere,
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

  const combinedRef = useCallback(
    (node: HTMLElement | null) => {
      setNodeRef(node);
      registerRef(ev.id, node);
    },
    [setNodeRef, registerRef, ev.id]
  );

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 30 : isNarrating ? 10 : undefined,
  };

  if (viewMode === 'grid') {
    return (
      <article
        ref={combinedRef}
        style={style}
        className={`relative flex flex-col justify-between rounded-xl border bg-white dark:bg-[#13161D] overflow-hidden transition-all duration-300 ${
          isDragging
            ? 'opacity-35 border-dashed border-stone-400 dark:border-zinc-600 scale-[0.98]'
            : isNarrating
              ? `${template.palette.borderClass} ring-2 ${template.palette.ringClass} shadow-lg -translate-y-0.5`
              : isDimmed
                ? 'border-stone-200 dark:border-zinc-800 opacity-55 hover:opacity-95'
                : 'border-stone-200 dark:border-zinc-800 hover:border-stone-300 dark:hover:border-zinc-700 hover:shadow-sm'
        }`}
      >
        {/* Top Beat Accent Bar */}
        <div
          className="h-1 w-full shrink-0 transition-opacity"
          style={{
            backgroundColor: template.palette.swatchHex,
            opacity: isNarrating ? 1 : 0.45,
          }}
          aria-hidden="true"
        />

        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3.5">
          <div className="space-y-2.5">
            {/* Beat Header: Drag Handle, Sequence #, Timestamp, Controls */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <button
                  type="button"
                  {...attributes}
                  {...listeners}
                  title="Drag beat card to reorder or drop onto an arc tab"
                  aria-label={`Drag to reorder ${ev.title}`}
                  className="touch-none inline-flex items-center justify-center p-1.5 -ml-1.5 rounded-md text-stone-400 dark:text-zinc-500 hover:text-stone-800 dark:hover:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-grab active:cursor-grabbing shrink-0"
                >
                  <GripVertical className="w-4 h-4" />
                </button>

                <span
                  className="inline-flex items-center justify-center w-6 h-6 rounded-md font-mono tabular-nums text-[11px] font-bold shrink-0"
                  style={{
                    backgroundColor: isNarrating
                      ? template.palette.swatchHex
                      : undefined,
                    color: isNarrating ? '#ffffff' : undefined,
                  }}
                >
                  {!isNarrating ? (
                    <span className="w-full h-full inline-flex items-center justify-center rounded-md bg-stone-100 dark:bg-zinc-800 text-stone-800 dark:text-zinc-200">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  ) : (
                    String(index + 1).padStart(2, '0')
                  )}
                </span>

                <div className="min-w-0 text-[11px] leading-tight">
                  <div
                    className={`font-mono tabular-nums font-semibold truncate ${template.palette.accentTextClass}`}
                  >
                    {ev.timeStamp}
                  </div>
                  <div className="text-stone-500 dark:text-zinc-400 truncate">
                    {ev.arc} · {ev.eventType}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-0.5 shrink-0">
                <button
                  type="button"
                  onClick={onPlayFromHere}
                  title="Narrate story starting from this beat"
                  aria-label={`Play story from ${ev.title}`}
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                    isNarrating
                      ? `${template.palette.softBgClass} ${template.palette.accentTextClass}`
                      : 'text-stone-400 hover:text-stone-900 dark:text-zinc-500 dark:hover:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                </button>
                <button
                  type="button"
                  onClick={() => onEditEvent(ev)}
                  aria-label={`Edit ${ev.title}`}
                  className="p-1.5 rounded-lg text-stone-400 hover:text-stone-900 dark:text-zinc-500 dark:hover:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteEvent(ev.id)}
                  aria-label={`Delete ${ev.title}`}
                  className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 dark:text-zinc-500 dark:hover:text-rose-400 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Title & Location */}
            <div>
              <h2 className="font-display text-lg font-semibold text-stone-900 dark:text-zinc-50 leading-snug">
                {ev.title}
              </h2>
              {ev.location && (
                <div className="mt-1 inline-flex items-center gap-1 text-[11px] text-stone-500 dark:text-zinc-400">
                  <MapPin className="w-3 h-3 shrink-0" />
                  <span className="truncate">{ev.location}</span>
                </div>
              )}
            </div>

            {/* Summary */}
            {ev.summary && (
              <p className="text-xs text-stone-600 dark:text-zinc-300 leading-relaxed line-clamp-4 whitespace-pre-line">
                {ev.summary}
              </p>
            )}
          </div>

          <div className="space-y-2.5">
            {ev.statusImpact && (
              <div
                className={`rounded-lg px-3 py-2 text-[11px] leading-relaxed ${template.palette.softBgClass} border ${template.palette.borderClass}`}
              >
                <span className={`font-semibold ${template.palette.accentTextClass}`}>
                  Shift:{' '}
                </span>
                <span className="text-stone-800 dark:text-zinc-200">{ev.statusImpact}</span>
              </div>
            )}

            {/* Footer: Cast + Keyboard/Touch Step Buttons */}
            <div className="pt-2.5 border-t border-stone-100 dark:border-zinc-800/80 flex items-center justify-between gap-2 text-[11px]">
              <div className="min-w-0 truncate text-stone-500 dark:text-zinc-400">
                {ev.characterIds.length > 0 ? (
                  <span className="inline-flex items-center gap-1 flex-wrap">
                    {ev.characterIds.slice(0, 3).map((cid, cIdx) => {
                      const name = charLookup.get(cid);
                      if (!name) return null;
                      return (
                        <span key={cid} className="inline-flex items-center">
                          <button
                            type="button"
                            onClick={() => onJumpToCharacter(cid)}
                            className="font-medium text-stone-700 dark:text-zinc-300 hover:underline cursor-pointer"
                          >
                            {name}
                          </button>
                          {cIdx < Math.min(ev.characterIds.length, 3) - 1 && (
                            <span className="ml-1 text-stone-300 dark:text-zinc-600">·</span>
                          )}
                        </span>
                      );
                    })}
                    {ev.characterIds.length > 3 && (
                      <span className="text-stone-400">+{ev.characterIds.length - 3}</span>
                    )}
                  </span>
                ) : ev.loreIds.length > 0 ? (
                  <span className="truncate">
                    {ev.loreIds
                      .map((lid) => loreLookup.get(lid))
                      .filter(Boolean)
                      .slice(0, 2)
                      .join(' · ')}
                  </span>
                ) : (
                  <span className="italic opacity-75">Drag handle to reorder</span>
                )}
              </div>

              <div className="flex items-center gap-0.5 shrink-0">
                <button
                  type="button"
                  disabled={!canMoveUp}
                  onClick={() => onReorderEvent(ev.id, 'up')}
                  aria-label="Move beat earlier"
                  className="p-1 rounded text-stone-400 hover:text-stone-900 dark:text-zinc-500 dark:hover:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={!canMoveDown}
                  onClick={() => onReorderEvent(ev.id, 'down')}
                  aria-label="Move beat later"
                  className="p-1 rounded text-stone-400 hover:text-stone-900 dark:text-zinc-500 dark:hover:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Animated playback progress underline on the currently narrated beat */}
        {isNarrating && (
          <div className="h-1 w-full bg-stone-200/80 dark:bg-zinc-800 overflow-hidden">
            <motion.div
              key={`grid-prog-${ev.id}-${isPlaying ? 'play' : 'pause'}-${narrationDurationMs}`}
              initial={{ width: '0%' }}
              animate={{ width: isPlaying ? '100%' : '35%' }}
              transition={{
                duration: isPlaying ? narrationDurationMs / 1000 : 0.25,
                ease: 'linear',
              }}
              className="h-full"
              style={{ backgroundColor: template.palette.swatchHex }}
            />
          </div>
        )}
      </article>
    );
  }

  // Chronological Spine View
  return (
    <article
      ref={combinedRef}
      style={style}
      className={`relative rounded-xl border bg-white dark:bg-[#13161D] p-5 sm:p-6 transition-all duration-300 ${
        isDragging
          ? 'opacity-35 border-dashed border-stone-400 dark:border-zinc-600'
          : isNarrating
            ? `${template.palette.borderClass} ring-2 ${template.palette.ringClass} shadow-lg`
            : isDimmed
              ? 'border-stone-200 dark:border-zinc-800 opacity-55 hover:opacity-95'
              : 'border-stone-200 dark:border-zinc-800 hover:border-stone-300 dark:hover:border-zinc-700'
      }`}
    >
      {/* Timeline node marker */}
      <span
        className={`absolute -left-[19px] sm:-left-[29px] top-6 rounded-full border-2 border-[#FAFAF9] dark:border-[#0B0D11] transition-transform ${
          isNarrating ? 'w-3.5 h-3.5 scale-125' : 'w-3 h-3'
        }`}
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
            <span
              className={`font-mono tabular-nums font-medium ${template.palette.accentTextClass}`}
            >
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

        {/* Play + Reorder + Edit + Delete Controls */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onPlayFromHere}
            title="Narrate story starting from this beat"
            aria-label={`Play story from ${ev.title}`}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              isNarrating
                ? `${template.palette.softBgClass} ${template.palette.accentTextClass}`
                : 'text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800'
            }`}
          >
            <Play className="w-3.5 h-3.5 fill-current" />
          </button>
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

      {isNarrating && (
        <div className="mt-4 h-1 w-full rounded-full bg-stone-200/80 dark:bg-zinc-800 overflow-hidden">
          <motion.div
            key={`spine-prog-${ev.id}-${isPlaying ? 'play' : 'pause'}-${narrationDurationMs}`}
            initial={{ width: '0%' }}
            animate={{ width: isPlaying ? '100%' : '35%' }}
            transition={{
              duration: isPlaying ? narrationDurationMs / 1000 : 0.25,
              ease: 'linear',
            }}
            className="h-full rounded-full"
            style={{ backgroundColor: template.palette.swatchHex }}
          />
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
  const [viewMode, setViewMode] = useState<TimelineViewMode>('grid');
  const [selectedArc, setSelectedArc] = useState<string>('All');
  const [selectedType, setSelectedType] = useState<'All' | EventType>('All');
  const [search, setSearch] = useState('');
  const [activeDragId, setActiveDragId] = useState<string | null>(null);

  // Story progression narration playback state
  const [narrationIndex, setNarrationIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(1); // 1× default
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const cardRefs = useRef<Map<string, HTMLElement>>(new Map());

  const supportsSpeech =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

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

  const activeDragEvent = useMemo(
    () => (activeDragId ? sortedEvents.find((e) => e.id === activeDragId) ?? null : null),
    [activeDragId, sortedEvents]
  );

  const registerCardRef = useCallback((id: string, node: HTMLElement | null) => {
    if (node) {
      cardRefs.current.set(id, node);
    } else {
      cardRefs.current.delete(id);
    }
  }, []);

  const cancelSpeech = useCallback(() => {
    if (supportsSpeech) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore browser speech cancellation issues
      }
    }
  }, [supportsSpeech]);

  const stopPlayback = useCallback(() => {
    cancelSpeech();
    setIsPlaying(false);
    setNarrationIndex(null);
  }, [cancelSpeech]);

  const startPlaybackAt = useCallback(
    (index: number) => {
      if (filteredEvents.length === 0) return;
      const clamped = Math.max(0, Math.min(index, filteredEvents.length - 1));
      setNarrationIndex(clamped);
      setIsPlaying(true);
    },
    [filteredEvents.length]
  );

  const togglePlayPause = () => {
    if (filteredEvents.length === 0) return;
    if (narrationIndex === null) {
      startPlaybackAt(0);
      return;
    }
    if (isPlaying) {
      cancelSpeech();
      setIsPlaying(false);
    } else {
      if (narrationIndex >= filteredEvents.length) {
        setNarrationIndex(0);
      }
      setIsPlaying(true);
    }
  };

  // Keep narration index valid if filters change
  useEffect(() => {
    if (narrationIndex !== null && narrationIndex >= filteredEvents.length) {
      stopPlayback();
    }
  }, [filteredEvents.length, narrationIndex, stopPlayback]);

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      cancelSpeech();
    };
  }, [cancelSpeech]);

  const activeNarrationEvent =
    narrationIndex !== null ? filteredEvents[narrationIndex] ?? null : null;

  const activeNarrationText = useMemo(() => {
    if (!activeNarrationEvent || narrationIndex === null) return '';
    return buildBeatNarration(
      activeNarrationEvent,
      narrationIndex,
      filteredEvents.length,
      charLookup
    );
  }, [activeNarrationEvent, narrationIndex, filteredEvents.length, charLookup]);

  const activeSpeed = PLAYBACK_SPEEDS[speedIdx];

  // Auto-scroll to the active beat whenever narrationIndex changes
  useEffect(() => {
    if (!activeNarrationEvent) return;
    const node = cardRefs.current.get(activeNarrationEvent.id);
    if (node) {
      node.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    if (!voiceEnabled) {
      soundEngine.playSfx('timelineBeat');
    }
  }, [activeNarrationEvent, viewMode, voiceEnabled]);

  // Advance timer & optional local browser speech narration while playing
  useEffect(() => {
    if (!isPlaying || narrationIndex === null || !activeNarrationEvent) return;

    const advanceToNext = () => {
      if (narrationIndex < filteredEvents.length - 1) {
        setNarrationIndex((prev) => (prev === null ? null : prev + 1));
      } else {
        setIsPlaying(false);
        toast.success(`Finished story progression (${filteredEvents.length} beats).`);
      }
    };

    if (voiceEnabled && supportsSpeech && activeNarrationText) {
      cancelSpeech();
      let cancelled = false;
      const utterance = new SpeechSynthesisUtterance(activeNarrationText);
      utterance.rate = activeSpeed.rate;
      utterance.onend = () => {
        if (!cancelled) advanceToNext();
      };
      utterance.onerror = () => {
        if (!cancelled) advanceToNext();
      };
      try {
        window.speechSynthesis.speak(utterance);
      } catch {
        const fallbackId = window.setTimeout(advanceToNext, activeSpeed.ms);
        return () => {
          cancelled = true;
          window.clearTimeout(fallbackId);
        };
      }
      return () => {
        cancelled = true;
        cancelSpeech();
      };
    }

    const timerId = window.setTimeout(advanceToNext, activeSpeed.ms);
    return () => window.clearTimeout(timerId);
  }, [
    isPlaying,
    narrationIndex,
    activeNarrationEvent,
    activeNarrationText,
    filteredEvents.length,
    activeSpeed,
    voiceEnabled,
    supportsSpeech,
    cancelSpeech,
  ]);

  const handleDragStart = (event: DragStartEvent) => {
    if (isPlaying) {
      cancelSpeech();
      setIsPlaying(false);
    }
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
      toast.success('Updated story beat order');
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
        {/* Header + Play Progression + Add Beat */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-zinc-50">
              Story Timeline &amp; Event Grid
            </h1>
            <p className="text-sm text-stone-500 dark:text-zinc-400 mt-1">
              Arrange story beats across {template.terminology.arcLabel.toLowerCase()}s via drag-and-drop, or press Play to scroll through and narrate your story’s progression.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={filteredEvents.length === 0}
              onClick={togglePlayPause}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed ${
                isPlaying
                  ? `${template.palette.softBgClass} ${template.palette.borderClass} ${template.palette.accentTextClass}`
                  : 'border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800'
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5 fill-current" />
                  Pause Story
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  {narrationIndex !== null ? 'Resume Story' : 'Play Story'}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onAddEvent}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${template.palette.buttonBgClass}`}
            >
              <Plus className="w-4 h-4" />
              Add Timeline Event
            </button>
          </div>
        </div>

        {/* Sticky Story Progression Narration Console */}
        <AnimatePresence initial={false}>
          {activeNarrationEvent && narrationIndex !== null && (
            <motion.div
              key="narration-console"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className={`sticky top-16 z-20 rounded-xl border ${template.palette.borderClass} bg-white/95 dark:bg-[#13161D]/95 backdrop-blur-md shadow-lg overflow-hidden`}
            >
              <div className="p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white shrink-0"
                      style={{ backgroundColor: template.palette.swatchHex }}
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 text-xs">
                        <span className="font-semibold text-stone-900 dark:text-zinc-100">
                          Story Progression
                        </span>
                        <span className="font-mono tabular-nums text-[11px] text-stone-500 dark:text-zinc-400">
                          Beat {narrationIndex + 1} of {filteredEvents.length} ·{' '}
                          {activeNarrationEvent.timeStamp}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Playback Transport Controls */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={narrationIndex === 0}
                      onClick={() => startPlaybackAt(narrationIndex - 1)}
                      aria-label="Previous beat"
                      className="p-2 rounded-lg border border-stone-200 dark:border-zinc-700 text-stone-600 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800 disabled:opacity-30 cursor-pointer"
                    >
                      <SkipBack className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={togglePlayPause}
                      aria-label={isPlaying ? 'Pause narration' : 'Play narration'}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${template.palette.buttonBgClass}`}
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="w-3.5 h-3.5 fill-current" />
                          <span>Pause</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>Play</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={narrationIndex >= filteredEvents.length - 1}
                      onClick={() => startPlaybackAt(narrationIndex + 1)}
                      aria-label="Next beat"
                      className="p-2 rounded-lg border border-stone-200 dark:border-zinc-700 text-stone-600 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800 disabled:opacity-30 cursor-pointer"
                    >
                      <SkipForward className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setSpeedIdx((prev) => (prev + 1) % PLAYBACK_SPEEDS.length)
                      }
                      title="Change narration pace"
                      className="px-2.5 py-2 text-[11px] font-mono font-semibold rounded-lg border border-stone-200 dark:border-zinc-700 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer"
                    >
                      {activeSpeed.label}
                    </button>

                    {supportsSpeech && (
                      <button
                        type="button"
                        onClick={() => {
                          if (voiceEnabled) cancelSpeech();
                          setVoiceEnabled((v) => !v);
                        }}
                        aria-pressed={voiceEnabled}
                        title={
                          voiceEnabled
                            ? 'Mute browser voice narration'
                            : 'Read narration aloud using browser voice'
                        }
                        className={`inline-flex items-center gap-1 px-2.5 py-2 text-[11px] font-medium rounded-lg border transition-colors cursor-pointer ${
                          voiceEnabled
                            ? `${template.palette.softBgClass} ${template.palette.borderClass} ${template.palette.accentTextClass}`
                            : 'border-stone-200 dark:border-zinc-700 text-stone-600 dark:text-zinc-400 hover:bg-stone-100 dark:hover:bg-zinc-800'
                        }`}
                      >
                        {voiceEnabled ? (
                          <Volume2 className="w-3.5 h-3.5" />
                        ) : (
                          <VolumeX className="w-3.5 h-3.5" />
                        )}
                        <span className="hidden sm:inline">
                          {voiceEnabled ? 'Voice On' : 'Voice Off'}
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={stopPlayback}
                      aria-label="Stop narration"
                      title="Stop playback"
                      className="p-2 rounded-lg text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer"
                    >
                      <Square className="w-3.5 h-3.5 fill-current" />
                    </button>
                  </div>
                </div>

                {/* Live Narrated Summary Line */}
                <p
                  aria-live="polite"
                  className="font-display text-sm sm:text-base text-stone-800 dark:text-zinc-100 leading-relaxed"
                >
                  {activeNarrationText}
                </p>

                {/* Interactive Beat Progress Scrubber */}
                <div className="flex items-center gap-1.5 pt-0.5">
                  {filteredEvents.map((ev, idx) => {
                    const isActive = idx === narrationIndex;
                    const isPassed = idx < narrationIndex;
                    return (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => startPlaybackAt(idx)}
                        title={`Jump to Beat ${idx + 1}: ${ev.title}`}
                        aria-label={`Jump to beat ${idx + 1}: ${ev.title}`}
                        className="group relative flex-1 h-2.5 flex items-center cursor-pointer"
                      >
                        <span
                          className="w-full h-1.5 rounded-full transition-all"
                          style={{
                            backgroundColor:
                              isActive || isPassed
                                ? template.palette.swatchHex
                                : undefined,
                            opacity: isActive ? 1 : isPassed ? 0.55 : undefined,
                          }}
                        >
                          {!isActive && !isPassed && (
                            <span className="block w-full h-full rounded-full bg-stone-200 dark:bg-zinc-800 group-hover:bg-stone-300 dark:group-hover:bg-zinc-700" />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Filters + Event Grid / Spine Switcher */}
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

            <div className="flex flex-wrap items-center gap-2">
              {/* View Switcher: Event Grid vs Spine */}
              <div
                role="group"
                aria-label="Timeline layout mode"
                className="inline-flex items-center p-1 rounded-lg bg-stone-100 dark:bg-zinc-900 border border-stone-200/80 dark:border-zinc-800 text-xs"
              >
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-pressed={viewMode === 'grid'}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    viewMode === 'grid'
                      ? 'bg-white dark:bg-zinc-800 text-stone-900 dark:text-zinc-100 shadow-xs'
                      : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-200'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  Event Grid
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('loom')}
                  aria-pressed={viewMode === 'loom'}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    viewMode === 'loom'
                      ? 'bg-white dark:bg-zinc-800 text-stone-900 dark:text-zinc-100 shadow-xs'
                      : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-200'
                  }`}
                >
                  <Waypoints className="w-3.5 h-3.5" />
                  Thread Loom
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('spine')}
                  aria-pressed={viewMode === 'spine'}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    viewMode === 'spine'
                      ? 'bg-white dark:bg-zinc-800 text-stone-900 dark:text-zinc-100 shadow-xs'
                      : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-200'
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                  Spine
                </button>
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
        </div>

        {/* Event Grid or Chronological Spine */}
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
        ) : viewMode === 'loom' ? (
          <ThreadLoomView
            story={story}
            events={filteredEvents}
            template={template}
            activeNarrationEventId={activeNarrationEvent?.id ?? null}
            onPlayFromIndex={startPlaybackAt}
            onEditEvent={onEditEvent}
            onJumpToCharacter={onJumpToCharacter}
          />
        ) : (
          <SortableContext
            items={filteredEvents.map((ev) => ev.id)}
            strategy={
              viewMode === 'grid' ? rectSortingStrategy : verticalListSortingStrategy
            }
          >
            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
                {filteredEvents.map((ev, index) => {
                  const globalIndex = sortedEvents.findIndex((item) => item.id === ev.id);
                  const isNarrating = narrationIndex === index;
                  const isDimmed = narrationIndex !== null && narrationIndex !== index;
                  return (
                    <SortableTimelineCard
                      key={ev.id}
                      ev={ev}
                      index={index}
                      viewMode="grid"
                      canMoveUp={globalIndex > 0}
                      canMoveDown={globalIndex < sortedEvents.length - 1}
                      isNarrating={isNarrating}
                      isDimmed={isDimmed}
                      narrationDurationMs={activeSpeed.ms}
                      isPlaying={isPlaying}
                      template={template}
                      charLookup={charLookup}
                      loreLookup={loreLookup}
                      registerRef={registerCardRef}
                      onPlayFromHere={() => startPlaybackAt(index)}
                      onReorderEvent={onReorderEvent}
                      onEditEvent={onEditEvent}
                      onDeleteEvent={onDeleteEvent}
                      onJumpToCharacter={onJumpToCharacter}
                    />
                  );
                })}
              </div>
            ) : (
              <div className="relative pl-6 sm:pl-10 space-y-5">
                {/* Continuous vertical timeline spine */}
                <div
                  className="absolute left-2.5 sm:left-4 top-3 bottom-3 w-px bg-stone-200 dark:bg-zinc-800"
                  aria-hidden="true"
                />

                {filteredEvents.map((ev, index) => {
                  const globalIndex = sortedEvents.findIndex((item) => item.id === ev.id);
                  const isNarrating = narrationIndex === index;
                  const isDimmed = narrationIndex !== null && narrationIndex !== index;
                  return (
                    <SortableTimelineCard
                      key={ev.id}
                      ev={ev}
                      index={index}
                      viewMode="spine"
                      canMoveUp={globalIndex > 0}
                      canMoveDown={globalIndex < sortedEvents.length - 1}
                      isNarrating={isNarrating}
                      isDimmed={isDimmed}
                      narrationDurationMs={activeSpeed.ms}
                      isPlaying={isPlaying}
                      template={template}
                      charLookup={charLookup}
                      loreLookup={loreLookup}
                      registerRef={registerCardRef}
                      onPlayFromHere={() => startPlaybackAt(index)}
                      onReorderEvent={onReorderEvent}
                      onEditEvent={onEditEvent}
                      onDeleteEvent={onDeleteEvent}
                      onJumpToCharacter={onJumpToCharacter}
                    />
                  );
                })}
              </div>
            )}
          </SortableContext>
        )}
      </div>

      {/* Lifted Drag Overlay Preview for Crisp 2D Visual Reordering */}
      <DragOverlay dropAnimation={{ duration: 200, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }}>
        {activeDragEvent ? (
          <div
            className={`rounded-xl border ${template.palette.borderClass} bg-white dark:bg-[#151923] shadow-2xl ring-2 ${template.palette.ringClass} p-4 rotate-[1.5deg] max-w-sm cursor-grabbing`}
          >
            <div className="flex items-center gap-2 text-[11px] text-stone-500 dark:text-zinc-400 mb-1.5">
              <GripVertical className="w-3.5 h-3.5 text-stone-400" />
              <span className={`font-mono font-semibold ${template.palette.accentTextClass}`}>
                {activeDragEvent.timeStamp}
              </span>
              <span>·</span>
              <span className="truncate">{activeDragEvent.arc}</span>
            </div>
            <div className="font-display text-base font-semibold text-stone-900 dark:text-zinc-50 leading-snug">
              {activeDragEvent.title}
            </div>
            {activeDragEvent.summary && (
              <p className="mt-1.5 text-xs text-stone-600 dark:text-zinc-400 line-clamp-2">
                {activeDragEvent.summary}
              </p>
            )}
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
