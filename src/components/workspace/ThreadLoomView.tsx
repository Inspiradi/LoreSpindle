import { useMemo, useState, useEffect, useRef } from 'react';
import {
  Play,
  Edit3,
  MapPin,
  Users,
  Eye,
  X,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import type { Character, Story, StyleTemplate, TimelineEvent } from '../../types/story';

interface ThreadLoomViewProps {
  story: Story;
  events: TimelineEvent[];
  template: StyleTemplate;
  activeNarrationEventId: string | null;
  onPlayFromIndex: (index: number) => void;
  onEditEvent: (event: TimelineEvent) => void;
  onJumpToCharacter: (characterId: string) => void;
}

const THREAD_COLORS = [
  '#4F46E5', // Indigo
  '#C2410C', // Terracotta
  '#0F766E', // Deep Teal
  '#B45309', // Burnished Amber
  '#9D174D', // Crimson Rose
  '#6D28D9', // Royal Violet
  '#15803D', // Forest Emerald
  '#0369A1', // Cerulean Ink
  '#7C2D12', // Umber
  '#475569', // Slate
];

interface CharacterThreadStats {
  character: Character;
  color: string;
  appearances: number[];
  longestGap: number;
  laneIndex: number;
}

export function ThreadLoomView({
  story,
  events,
  template,
  activeNarrationEventId,
  onPlayFromIndex,
  onEditEvent,
  onJumpToCharacter,
}: ThreadLoomViewProps) {
  const [spotlightCharId, setSpotlightCharId] = useState<string | null>(null);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [showAllCast, setShowAllCast] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // Rank characters by appearances in visible timeline beats (leads prioritized on ties)
  const rankedThreads = useMemo<CharacterThreadStats[]>(() => {
    const rolePriority: Record<string, number> = {
      Protagonist: 0,
      Deuteragonist: 1,
      Antagonist: 2,
      Mentor: 3,
      'Faction Leader': 4,
      Supporting: 5,
      Minor: 6,
    };

    const raw = story.characters.map((ch) => {
      const appearances: number[] = [];
      events.forEach((ev, idx) => {
        if (ev.characterIds.includes(ch.id)) {
          appearances.push(idx);
        }
      });

      let longestGap = 0;
      for (let i = 1; i < appearances.length; i++) {
        const gap = appearances[i] - appearances[i - 1] - 1;
        if (gap > longestGap) longestGap = gap;
      }

      return {
        character: ch,
        appearances,
        longestGap,
        priority: rolePriority[ch.role] ?? 10,
      };
    });

    raw.sort((a, b) => {
      if (b.appearances.length !== a.appearances.length) {
        return b.appearances.length - a.appearances.length;
      }
      return a.priority - b.priority;
    });

    const limit = showAllCast ? raw.length : Math.min(raw.length, 8);
    return raw.slice(0, limit).map((item, idx) => ({
      character: item.character,
      color: THREAD_COLORS[idx % THREAD_COLORS.length],
      appearances: item.appearances,
      longestGap: item.longestGap,
      laneIndex: idx,
    }));
  }, [story.characters, events, showAllCast]);

  const threadMap = useMemo(() => {
    const m = new Map<string, CharacterThreadStats>();
    rankedThreads.forEach((t) => m.set(t.character.id, t));
    return m;
  }, [rankedThreads]);

  // SVG layout geometry
  const LEFT_LABEL_W = 168;
  const COL_W = 164;
  const RIGHT_PAD = 72;
  const TOP_HEADER_H = 74;
  const LANE_H = 54;
  const BOTTOM_PAD = 36;

  const laneCount = Math.max(rankedThreads.length, 1);
  const svgWidth = LEFT_LABEL_W + Math.max(events.length, 1) * COL_W + RIGHT_PAD;
  const svgHeight = TOP_HEADER_H + laneCount * LANE_H + BOTTOM_PAD;

  const getBeatX = (colIdx: number) => LEFT_LABEL_W + colIdx * COL_W + COL_W / 2;
  const getLaneY = (laneIdx: number) => TOP_HEADER_H + laneIdx * LANE_H + LANE_H / 2;

  // Compute convergence knot Y coordinate for each beat (average lane Y of visible cast in that beat)
  const beatNodes = useMemo(() => {
    return events.map((ev, colIdx) => {
      const presentThreads = rankedThreads.filter((t) =>
        ev.characterIds.includes(t.character.id)
      );
      const x = getBeatX(colIdx);
      let knotY = TOP_HEADER_H + (laneCount * LANE_H) / 2;
      if (presentThreads.length > 0) {
        const sumY = presentThreads.reduce((acc, t) => acc + getLaneY(t.laneIndex), 0);
        knotY = sumY / presentThreads.length;
      }
      return {
        event: ev,
        colIdx,
        x,
        knotY,
        presentThreads,
        isSharedKnot: presentThreads.length >= 2,
      };
    });
  }, [events, rankedThreads, laneCount]);

  // Scroll active narration beat horizontally into center view
  useEffect(() => {
    if (!activeNarrationEventId || !scrollContainerRef.current) return;
    const colIdx = events.findIndex((e) => e.id === activeNarrationEventId);
    if (colIdx === -1) return;
    const targetX = getBeatX(colIdx);
    const container = scrollContainerRef.current;
    const desiredScrollLeft = Math.max(0, targetX - container.clientWidth / 2);
    container.scrollTo({ left: desiredScrollLeft, behavior: 'smooth' });
  }, [activeNarrationEventId, events]);

  const inspectedBeat = useMemo(() => {
    const id = selectedEventId ?? activeNarrationEventId;
    if (!id) return null;
    const idx = events.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    return { event: events[idx], index: idx };
  }, [selectedEventId, activeNarrationEventId, events]);

  const spotlightThread = spotlightCharId ? threadMap.get(spotlightCharId) ?? null : null;

  if (events.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {/* Loom Legend & Spotlight Controls */}
      <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base sm:text-lg font-semibold text-stone-900 dark:text-zinc-50">
              The Thread Loom
            </h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400">
              Each silk strand follows a character across beats. Glowing knots show shared scenes; dashed lines highlight absence gaps of 2+ beats.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {story.characters.length > 8 && (
              <button
                type="button"
                onClick={() => setShowAllCast((v) => !v)}
                className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-zinc-700 text-stone-600 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                {showAllCast ? 'Top 8 Strands' : `Show All ${story.characters.length} Cast`}
              </button>
            )}
            {spotlightCharId && (
              <button
                type="button"
                onClick={() => setSpotlightCharId(null)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-zinc-700 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                <X className="w-3 h-3" />
                Clear Focus
              </button>
            )}
          </div>
        </div>

        {/* Character Strand Toggles */}
        {rankedThreads.length === 0 ? (
          <p className="text-xs text-stone-500 dark:text-zinc-400">
            Add characters and link them to timeline beats to weave their narrative threads here.
          </p>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5">
            {rankedThreads.map((t) => {
              const isFocused = spotlightCharId === t.character.id;
              const isMuted = spotlightCharId !== null && !isFocused;
              return (
                <button
                  key={t.character.id}
                  type="button"
                  onClick={() =>
                    setSpotlightCharId((prev) =>
                      prev === t.character.id ? null : t.character.id
                    )
                  }
                  aria-pressed={isFocused}
                  className={`inline-flex items-center gap-2 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-all cursor-pointer whitespace-nowrap ${
                    isFocused
                      ? 'border-stone-900 dark:border-zinc-100 bg-stone-900 dark:bg-zinc-100 text-white dark:text-zinc-950 shadow-xs'
                      : isMuted
                        ? 'border-stone-200/70 dark:border-zinc-800/70 text-stone-400 dark:text-zinc-500 hover:text-stone-700 dark:hover:text-zinc-300'
                        : 'border-stone-200 dark:border-zinc-800 bg-stone-50/70 dark:bg-zinc-900/50 text-stone-800 dark:text-zinc-200 hover:border-stone-300 dark:hover:border-zinc-700'
                  }`}
                >
                  <span
                    className="w-3 h-1 rounded-full shrink-0"
                    style={{ backgroundColor: t.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate max-w-[140px]">{t.character.name}</span>
                  <span className="font-mono tabular-nums text-[10px] opacity-70">
                    {t.appearances.length}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Spotlight Character Pacing Readout (Unboxed Editorial Telemetry) */}
        {spotlightThread && (
          <div className="pt-2.5 border-t border-stone-100 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600 dark:text-zinc-300">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span className="font-semibold text-stone-900 dark:text-zinc-50">
                {spotlightThread.character.name}
              </span>
              <span aria-hidden="true" className="text-stone-300 dark:text-zinc-600">·</span>
              <span className="font-mono tabular-nums">
                In {spotlightThread.appearances.length}/{events.length} visible beats
              </span>
              <span aria-hidden="true" className="text-stone-300 dark:text-zinc-600">·</span>
              <span className="font-mono tabular-nums">
                Longest absence: {spotlightThread.longestGap}{' '}
                {spotlightThread.longestGap === 1 ? 'beat' : 'beats'}
              </span>
              <span aria-hidden="true" className="text-stone-300 dark:text-zinc-600">·</span>
              <span>Status: {spotlightThread.character.presentStatus}</span>
            </div>
            <button
              type="button"
              onClick={() => onJumpToCharacter(spotlightThread.character.id)}
              className={`inline-flex items-center gap-1 font-semibold hover:underline cursor-pointer whitespace-nowrap ${template.palette.accentTextClass}`}
            >
              Open Character Card
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Interactive Braided Silk-Thread Canvas */}
      <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#10131A] overflow-hidden">
        <div
          ref={scrollContainerRef}
          className="overflow-x-auto overscroll-x-contain"
        >
          <svg
            width={svgWidth}
            height={svgHeight}
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            role="img"
            aria-label={`Thread Loom weaving ${rankedThreads.length} character strands across ${events.length} timeline beats`}
            className="block select-none"
          >
            <defs>
              <filter id="loom-knot-glow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Horizontal subtle lane guides & Left character labels */}
            {rankedThreads.map((t) => {
              const y = getLaneY(t.laneIndex);
              const isFocused = spotlightCharId === t.character.id;
              const isDimmed = spotlightCharId !== null && !isFocused;
              return (
                <g
                  key={`lane-${t.character.id}`}
                  opacity={isDimmed ? 0.28 : 1}
                  className="transition-opacity duration-200"
                >
                  <line
                    x1={LEFT_LABEL_W}
                    y1={y}
                    x2={svgWidth - 24}
                    y2={y}
                    stroke="currentColor"
                    className="text-stone-200/70 dark:text-zinc-800/80"
                    strokeWidth={1}
                    strokeDasharray="2 6"
                  />
                  {/* Left character lane label (clickable to spotlight) */}
                  <g
                    onClick={() =>
                      setSpotlightCharId((prev) =>
                        prev === t.character.id ? null : t.character.id
                      )
                    }
                    className="cursor-pointer"
                  >
                    <rect
                      x={12}
                      y={y - 16}
                      width={LEFT_LABEL_W - 24}
                      height={32}
                      rx={8}
                      fill="transparent"
                    />
                    <rect
                      x={16}
                      y={y - 5}
                      width={10}
                      height={10}
                      rx={3}
                      fill={t.color}
                    />
                    <text
                      x={34}
                      y={y + 4}
                      fontSize={12}
                      fontWeight={isFocused ? 700 : 600}
                      className="fill-stone-800 dark:fill-zinc-200"
                    >
                      {t.character.name.length > 15
                        ? `${t.character.name.slice(0, 14)}…`
                        : t.character.name}
                    </text>
                  </g>
                </g>
              );
            })}

            {/* Vertical Beat Columns + Active Narration / Selected Column Band */}
            {beatNodes.map((node) => {
              const isNarrating = activeNarrationEventId === node.event.id;
              const isSelected = inspectedBeat?.event.id === node.event.id;
              return (
                <g key={`col-${node.event.id}`}>
                  {(isNarrating || isSelected) && (
                    <rect
                      x={node.x - COL_W / 2 + 8}
                      y={8}
                      width={COL_W - 16}
                      height={svgHeight - 16}
                      rx={12}
                      fill={template.palette.swatchHex}
                      opacity={isNarrating ? 0.1 : 0.06}
                    />
                  )}
                  <line
                    x1={node.x}
                    y1={TOP_HEADER_H - 6}
                    x2={node.x}
                    y2={svgHeight - BOTTOM_PAD + 8}
                    stroke={isNarrating ? template.palette.swatchHex : 'currentColor'}
                    className={
                      isNarrating
                        ? ''
                        : 'text-stone-200/80 dark:text-zinc-800/80'
                    }
                    strokeWidth={isNarrating ? 2 : 1}
                    strokeDasharray={isNarrating ? undefined : '3 4'}
                  />

                  {/* Top Beat Column Header (clickable) */}
                  <g
                    onClick={() => setSelectedEventId(node.event.id)}
                    className="cursor-pointer"
                  >
                    <text
                      x={node.x}
                      y={26}
                      textAnchor="middle"
                      fontSize={10}
                      fontFamily="var(--font-mono, monospace)"
                      fontWeight={600}
                      fill={isNarrating ? template.palette.swatchHex : undefined}
                      className={
                        isNarrating
                          ? ''
                          : 'fill-stone-500 dark:fill-zinc-400'
                      }
                    >
                      {String(node.colIdx + 1).padStart(2, '0')} ·{' '}
                      {node.event.timeStamp.length > 12
                        ? `${node.event.timeStamp.slice(0, 11)}…`
                        : node.event.timeStamp}
                    </text>
                    <text
                      x={node.x}
                      y={46}
                      textAnchor="middle"
                      fontSize={12}
                      fontWeight={isSelected || isNarrating ? 700 : 600}
                      className="fill-stone-900 dark:fill-zinc-100"
                    >
                      {node.event.title.length > 18
                        ? `${node.event.title.slice(0, 17)}…`
                        : node.event.title}
                    </text>
                    <text
                      x={node.x}
                      y={60}
                      textAnchor="middle"
                      fontSize={10}
                      className="fill-stone-400 dark:fill-zinc-500"
                    >
                      {node.event.arc.length > 20
                        ? `${node.event.arc.slice(0, 19)}…`
                        : node.event.arc}
                    </text>
                  </g>
                </g>
              );
            })}

            {/* Silk Character Threads Weaving Across Beats */}
            {rankedThreads.map((t) => {
              if (t.appearances.length === 0) return null;
              const isFocused = spotlightCharId === t.character.id;
              const isDimmed = spotlightCharId !== null && !isFocused;
              const baseY = getLaneY(t.laneIndex);

              // Anchor points for each appearance (pulling into shared convergence knots!)
              const points = t.appearances.map((colIdx) => {
                const bNode = beatNodes[colIdx];
                if (!bNode.isSharedKnot) {
                  return { colIdx, x: bNode.x, y: baseY };
                }
                // Slight vertical braid offset inside shared knots so strands remain legible
                const idxInKnot = bNode.presentThreads.findIndex(
                  (pt) => pt.character.id === t.character.id
                );
                const spread = (idxInKnot - (bNode.presentThreads.length - 1) / 2) * 5;
                return { colIdx, x: bNode.x, y: bNode.knotY + spread };
              });

              const segments: Array<{
                key: string;
                d: string;
                isGap: boolean;
                gapCount: number;
                midX: number;
                midY: number;
              }> = [];

              // Subtle entry lead-in from lane start to first appearance
              const firstPt = points[0];
              const entryStartX = Math.max(LEFT_LABEL_W + 4, firstPt.x - COL_W * 0.45);
              segments.push({
                key: `${t.character.id}-lead`,
                d: `M ${entryStartX} ${baseY} C ${(entryStartX + firstPt.x) / 2} ${baseY}, ${(entryStartX + firstPt.x) / 2} ${firstPt.y}, ${firstPt.x} ${firstPt.y}`,
                isGap: false,
                gapCount: 0,
                midX: (entryStartX + firstPt.x) / 2,
                midY: (baseY + firstPt.y) / 2,
              });

              for (let i = 0; i < points.length - 1; i++) {
                const a = points[i];
                const b = points[i + 1];
                const gapCount = b.colIdx - a.colIdx - 1;
                const isGap = gapCount >= 2;
                const dx = (b.x - a.x) * 0.48;

                // When skipping beats, relax gently back toward the character's home lane
                const d = isGap
                  ? `M ${a.x} ${a.y} C ${a.x + dx * 0.65} ${baseY}, ${b.x - dx * 0.65} ${baseY}, ${b.x} ${b.y}`
                  : `M ${a.x} ${a.y} C ${a.x + dx} ${a.y}, ${b.x - dx} ${b.y}, ${b.x} ${b.y}`;

                segments.push({
                  key: `${t.character.id}-seg-${i}`,
                  d,
                  isGap,
                  gapCount,
                  midX: (a.x + b.x) / 2,
                  midY: isGap ? baseY - 8 : (a.y + b.y) / 2,
                });
              }

              // Subtle exit tail after last appearance
              const lastPt = points[points.length - 1];
              const exitEndX = Math.min(svgWidth - 28, lastPt.x + COL_W * 0.42);
              segments.push({
                key: `${t.character.id}-tail`,
                d: `M ${lastPt.x} ${lastPt.y} C ${(lastPt.x + exitEndX) / 2} ${lastPt.y}, ${(lastPt.x + exitEndX) / 2} ${baseY}, ${exitEndX} ${baseY}`,
                isGap: false,
                gapCount: 0,
                midX: (lastPt.x + exitEndX) / 2,
                midY: (lastPt.y + baseY) / 2,
              });

              return (
                <g
                  key={`strand-${t.character.id}`}
                  opacity={isDimmed ? 0.14 : 1}
                  className="transition-opacity duration-200"
                >
                  {segments.map((seg) => (
                    <g key={seg.key}>
                      <path
                        d={seg.d}
                        fill="none"
                        stroke={t.color}
                        strokeWidth={isFocused ? 3.5 : seg.isGap ? 2 : 2.6}
                        strokeLinecap="round"
                        strokeDasharray={seg.isGap ? '5 5' : undefined}
                        opacity={seg.isGap ? (isFocused ? 0.85 : 0.45) : 0.9}
                      />
                      {seg.isGap && isFocused && (
                        <text
                          x={seg.midX}
                          y={seg.midY}
                          textAnchor="middle"
                          fontSize={10}
                          fontFamily="var(--font-mono, monospace)"
                          fill={t.color}
                          fontWeight={600}
                        >
                          {seg.gapCount} beats absent
                        </text>
                      )}
                    </g>
                  ))}
                </g>
              );
            })}

            {/* Beat Knots & Solo Nodes (Rendered on top of threads for crisp click targets) */}
            {beatNodes.map((node) => {
              const isNarrating = activeNarrationEventId === node.event.id;
              const isSelected = inspectedBeat?.event.id === node.event.id;

              if (node.presentThreads.length === 0) {
                // World/unassigned beat marker along vertical spine
                const midY = TOP_HEADER_H + (laneCount * LANE_H) / 2;
                return (
                  <g
                    key={`empty-node-${node.event.id}`}
                    onClick={() => setSelectedEventId(node.event.id)}
                    className="cursor-pointer"
                  >
                    <circle cx={node.x} cy={midY} r={18} fill="transparent" />
                    <circle
                      cx={node.x}
                      cy={midY}
                      r={isSelected || isNarrating ? 6.5 : 5}
                      className="fill-white dark:fill-[#10131A] stroke-stone-400 dark:stroke-zinc-500"
                      strokeWidth={2}
                    />
                  </g>
                );
              }

              if (node.isSharedKnot) {
                const includesSpotlight =
                  !spotlightCharId ||
                  node.presentThreads.some((t) => t.character.id === spotlightCharId);
                return (
                  <g
                    key={`knot-${node.event.id}`}
                    onClick={() => setSelectedEventId(node.event.id)}
                    opacity={includesSpotlight ? 1 : 0.25}
                    className="cursor-pointer transition-opacity duration-200"
                  >
                    {/* Generous touch target */}
                    <circle cx={node.x} cy={node.knotY} r={22} fill="transparent" />
                    {/* Outer halo glow for shared convergence knots */}
                    <circle
                      cx={node.x}
                      cy={node.knotY}
                      r={isNarrating || isSelected ? 14 : 11}
                      fill={template.palette.swatchHex}
                      opacity={isNarrating ? 0.3 : 0.18}
                      filter="url(#loom-knot-glow)"
                    />
                    <circle
                      cx={node.x}
                      cy={node.knotY}
                      r={isNarrating || isSelected ? 9 : 7.5}
                      fill={template.palette.swatchHex}
                      stroke="#ffffff"
                      strokeWidth={2}
                    />
                    <text
                      x={node.x}
                      y={node.knotY + 3.5}
                      textAnchor="middle"
                      fontSize={9}
                      fontWeight={700}
                      fontFamily="var(--font-mono, monospace)"
                      fill="#ffffff"
                    >
                      {node.presentThreads.length}
                    </text>
                  </g>
                );
              }

              // Solo character beat node
              const soloThread = node.presentThreads[0];
              const y = getLaneY(soloThread.laneIndex);
              const isDimmed =
                spotlightCharId !== null && spotlightCharId !== soloThread.character.id;

              return (
                <g
                  key={`solo-${node.event.id}`}
                  onClick={() => setSelectedEventId(node.event.id)}
                  opacity={isDimmed ? 0.2 : 1}
                  className="cursor-pointer transition-opacity duration-200"
                >
                  <circle cx={node.x} cy={y} r={18} fill="transparent" />
                  <circle
                    cx={node.x}
                    cy={y}
                    r={isNarrating || isSelected ? 7.5 : 6}
                    fill={soloThread.color}
                    stroke="#ffffff"
                    strokeWidth={2}
                  />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Bottom Legend Strip */}
        <div className="px-4 py-2.5 border-t border-stone-100 dark:border-zinc-800/80 bg-stone-50/60 dark:bg-zinc-900/40 flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-500 dark:text-zinc-400">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>Numbered knots = shared multi-character scenes</span>
            <span aria-hidden="true">·</span>
            <span>Dashed strand = 2+ beat absence gap</span>
          </div>
          <span>Click any knot or column to inspect beat</span>
        </div>
      </div>

      {/* Selected Beat Inspector Drawer */}
      {inspectedBeat && (
        <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] p-5 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-zinc-400">
                <span className="font-mono tabular-nums font-semibold text-stone-900 dark:text-zinc-100">
                  Beat {String(inspectedBeat.index + 1).padStart(2, '0')}
                </span>
                <span aria-hidden="true">·</span>
                <span className={`font-mono font-semibold ${template.palette.accentTextClass}`}>
                  {inspectedBeat.event.timeStamp}
                </span>
                <span aria-hidden="true">·</span>
                <span>{inspectedBeat.event.arc}</span>
                <span aria-hidden="true">·</span>
                <span>{inspectedBeat.event.eventType}</span>
              </div>
              <h3 className="font-display text-lg font-semibold text-stone-900 dark:text-zinc-50">
                {inspectedBeat.event.title}
              </h3>
              {inspectedBeat.event.location && (
                <div className="inline-flex items-center gap-1 text-xs text-stone-500 dark:text-zinc-400">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{inspectedBeat.event.location}</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => onPlayFromIndex(inspectedBeat.index)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${template.palette.buttonBgClass}`}
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Play from Here
              </button>
              <button
                type="button"
                onClick={() => onEditEvent(inspectedBeat.event)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-zinc-700 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Edit Beat
              </button>
              {selectedEventId && (
                <button
                  type="button"
                  onClick={() => setSelectedEventId(null)}
                  aria-label="Close beat inspector"
                  className="p-1.5 rounded-lg text-stone-400 hover:text-stone-900 dark:hover:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {inspectedBeat.event.summary && (
            <p className="text-sm text-stone-700 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
              {inspectedBeat.event.summary}
            </p>
          )}

          {inspectedBeat.event.statusImpact && (
            <div
              className={`rounded-lg px-3.5 py-2.5 text-xs ${template.palette.softBgClass} border ${template.palette.borderClass}`}
            >
              <span className={`font-semibold ${template.palette.accentTextClass}`}>
                Continuity Shift:{' '}
              </span>
              <span className="text-stone-800 dark:text-zinc-200">
                {inspectedBeat.event.statusImpact}
              </span>
            </div>
          )}

          {inspectedBeat.event.characterIds.length > 0 ? (
            <div className="pt-2.5 border-t border-stone-100 dark:border-zinc-800/80 flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 text-stone-500 dark:text-zinc-400 font-medium">
                <Users className="w-3.5 h-3.5" />
                Interwoven Cast:
              </span>
              {inspectedBeat.event.characterIds.map((cid, idx) => {
                const ch = story.characters.find((c) => c.id === cid);
                if (!ch) return null;
                const thread = threadMap.get(cid);
                return (
                  <span key={cid} className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onJumpToCharacter(cid)}
                      className="inline-flex items-center gap-1.5 font-semibold text-stone-800 dark:text-zinc-200 hover:underline cursor-pointer"
                    >
                      {thread && (
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: thread.color }}
                          aria-hidden="true"
                        />
                      )}
                      {ch.name}
                    </button>
                    {idx < inspectedBeat.event.characterIds.length - 1 && (
                      <span className="text-stone-300 dark:text-zinc-600">·</span>
                    )}
                  </span>
                );
              })}
            </div>
          ) : (
            <div className="pt-2 border-t border-stone-100 dark:border-zinc-800/80 flex items-center gap-1.5 text-xs text-stone-500 dark:text-zinc-400">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>No characters linked to this beat yet. Edit beat to weave cast threads through it.</span>
            </div>
          )}
        </div>
      )}

      {/* Subtle hint if user hasn't clicked a beat yet */}
      {!inspectedBeat && events.length > 0 && (
        <div className="flex items-center justify-center gap-2 py-2 text-xs text-stone-500 dark:text-zinc-400">
          <Eye className="w-3.5 h-3.5" />
          <span>Select any glowing knot above to inspect the scene, cast convergence, or start Play Story from that beat.</span>
        </div>
      )}
    </div>
  );
}
