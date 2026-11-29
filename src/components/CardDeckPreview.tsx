import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Layers, ArrowDownRight } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

export interface DeckCardPreviewItem {
  id: string;
  title: string;
  eyebrow: string;
  meta?: string;
  accentHex: string;
  darkAccentHex: string;
  coverImage?: string;
  imageClassName?: string;
  progressPercent?: number;
}

interface CardDeckPreviewProps {
  items: DeckCardPreviewItem[];
  totalCount: number;
  deckLabel: string;
  actionLabel: string;
  justStacked?: boolean;
  externalBurst?: boolean;
  onOpenDeck: () => void;
}

export function CardDeckPreview({
  items,
  totalCount,
  deckLabel,
  actionLabel,
  justStacked = false,
  externalBurst = false,
  onOpenDeck,
}: CardDeckPreviewProps) {
  const prefersReducedMotion = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);
  const [isBursting, setIsBursting] = useState(false);
  const [hoveredCardIdx, setHoveredCardIdx] = useState<number | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const openTimerRef = useRef<number | null>(null);
  const [stageWidth, setStageWidth] = useState(960);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const update = () => setStageWidth(el.clientWidth || 960);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      if (openTimerRef.current !== null) {
        window.clearTimeout(openTimerRef.current);
      }
    };
  }, []);

  const handleTriggerOpen = () => {
    if (isBursting) return;
    soundEngine.playSfx('cardDeal');
    if (prefersReducedMotion) {
      onOpenDeck();
      return;
    }
    setIsBursting(true);
    openTimerRef.current = window.setTimeout(() => {
      onOpenDeck();
    }, 260);
  };

  const visibleItems = items.slice(0, 6);
  const count = visibleItems.length;
  const mid = (count - 1) / 2;
  const isCompact = stageWidth < 540;
  const cardWidth = isCompact ? 156 : 204;
  const cardHeight = isCompact ? 194 : 236;

  // Safe horizontal spread so fanned cards fill the stage cleanly without overflowing
  const usableWidth = Math.max(0, stageWidth - cardWidth - (isCompact ? 20 : 32));
  const restStep =
    count > 1 ? Math.min(isCompact ? 14 : 20, usableWidth / (count - 1)) : 0;
  const expandedStep =
    count > 1
      ? Math.min(cardWidth * (isCompact ? 0.54 : 0.8), usableWidth / (count - 1))
      : 0;

  const isFanned = isHovered || isBursting || externalBurst;

  return (
    <motion.div
      role="button"
      tabIndex={0}
      aria-label={`${deckLabel} — ${actionLabel}`}
      onClick={handleTriggerOpen}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleTriggerOpen();
        }
      }}
      onMouseEnter={() => {
        setIsHovered(true);
        soundEngine.playSfx('cardFan');
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        setHoveredCardIdx(null);
      }}
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={
        prefersReducedMotion
          ? { opacity: 0, transition: { duration: 0.12 } }
          : {
              opacity: 0,
              scale: 0.98,
              transition: { duration: 0.22, ease: [0.32, 0.72, 0, 1] },
            }
      }
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="group/deck relative rounded-2xl border border-stone-200/90 dark:border-zinc-800/90 bg-gradient-to-b from-white/90 via-stone-50/75 to-stone-100/60 dark:from-[#13161D]/90 dark:via-[#101319]/85 dark:to-[#0C0E14]/90 backdrop-blur-xs overflow-hidden cursor-pointer select-none transition-colors hover:border-stone-300 dark:hover:border-zinc-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/60"
    >
      {/* Subtle radial glow that brightens as cards fan open */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
          isFanned ? 'opacity-100' : 'opacity-45'
        }`}
        style={{
          background:
            'radial-gradient(64% 74% at 50% 45%, rgba(20, 184, 166, 0.11), transparent 72%)',
        }}
      />

      {/* Interactive Card Stage */}
      <div
        ref={stageRef}
        className="relative w-full flex items-center justify-center px-3 sm:px-4 pt-9 pb-6 sm:pt-11 sm:pb-7"
        style={{ minHeight: `${cardHeight + (isCompact ? 76 : 82)}px` }}
      >
        {visibleItems.map((item, idx) => {
          const offsetFromCenter = idx - mid;
          const isTopCard = idx === count - 1;
          const isThisHovered = isHovered && !isBursting && hoveredCardIdx === idx;

          // Resting: unmistakable overlapping card stack with fanned corner edges
          const restX = offsetFromCenter * restStep;
          const restY = Math.abs(offsetFromCenter) * (isCompact ? 4.5 : 3.5);
          const restRotate = offsetFromCenter * (isCompact ? 3.8 : 2.8);

          // Fanned / Bursting: dramatic arched playing-card fan visible on mobile & desktop
          const fanX = offsetFromCenter * expandedStep;
          const fanY = isThisHovered
            ? -24
            : Math.abs(offsetFromCenter) * (isCompact ? 9 : 8) - (isCompact ? 18 : 14);
          const fanRotate = isThisHovered
            ? 0
            : offsetFromCenter * (isCompact ? 8.5 : 5.4);

          // When re-stacking from the expanded grid, cards swoop inward from a wide spread
          const stackEntranceInitial =
            prefersReducedMotion
              ? { opacity: 1 }
              : justStacked
                ? {
                    x: offsetFromCenter * (expandedStep * 1.05),
                    y: -36 + Math.abs(offsetFromCenter) * 8,
                    rotate: offsetFromCenter * (isCompact ? 10 : 7),
                    scale: 0.9,
                    opacity: 0,
                  }
                : {
                    x: restX,
                    y: restY + 12,
                    rotate: restRotate,
                    scale: 0.94,
                    opacity: 0,
                  };

          return (
            <motion.div
              key={item.id}
              onMouseEnter={() => setHoveredCardIdx(idx)}
              onMouseLeave={() =>
                setHoveredCardIdx((prev) => (prev === idx ? null : prev))
              }
              initial={stackEntranceInitial}
              animate={{
                x: isFanned ? fanX : restX,
                y: isFanned ? fanY : restY,
                rotate: isFanned ? fanRotate : restRotate,
                scale: isThisHovered
                  ? 1.07
                  : isBursting || externalBurst
                    ? 1.04
                    : isFanned
                      ? 1.02
                      : isTopCard
                        ? 1
                        : 0.96,
                opacity: 1,
              }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : {
                      x: offsetFromCenter * (expandedStep * 1.2),
                      y: 44,
                      rotate: offsetFromCenter * (isCompact ? 11 : 8),
                      scale: 0.88,
                      opacity: 0,
                      transition: {
                        duration: 0.22,
                        delay: idx * 0.022,
                        ease: [0.32, 0.72, 0, 1],
                      },
                    }
              }
              transition={
                prefersReducedMotion
                  ? { duration: 0.01 }
                  : {
                      type: 'spring',
                      stiffness: isFanned ? 260 : 230,
                      damping: isFanned ? 20 : 21,
                      mass: 0.85,
                      delay: isFanned
                        ? idx * 0.042
                        : justStacked
                          ? (count - 1 - idx) * 0.055
                          : idx * 0.025,
                    }
              }
              style={{
                width: `${cardWidth}px`,
                height: `${cardHeight}px`,
                zIndex: isThisHovered ? 40 : idx + 1,
                transformOrigin: '50% 88%',
              }}
              className="will-change-transform absolute rounded-xl border border-stone-200/95 dark:border-zinc-700/90 ring-1 ring-stone-900/5 dark:ring-white/8 bg-white dark:bg-[#151923] shadow-[0_14px_30px_-10px_rgba(15,23,42,0.3)] dark:shadow-[0_18px_36px_-10px_rgba(0,0,0,0.72)] overflow-hidden flex flex-col"
            >
              {/* Artwork Header */}
              <div
                className="relative h-[55%] w-full overflow-hidden shrink-0"
                style={{
                  background: `linear-gradient(135deg, ${item.accentHex} 0%, #18181B 100%)`,
                }}
              >
                {item.coverImage && (
                  <img
                    src={item.coverImage}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                    className={`w-full h-full opacity-92 ${item.imageClassName ?? 'object-cover'}`}
                  />
                )}
                <div
                  className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between gap-1.5 text-[10px] text-white/90">
                  <span className="inline-flex items-center gap-1.5 font-semibold truncate">
                    <span
                      className="w-2.5 h-1.5 rounded-xs shrink-0"
                      style={{ backgroundColor: item.darkAccentHex }}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.eyebrow}</span>
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-2.5 sm:p-3 flex-1 flex flex-col justify-between gap-1.5 bg-white dark:bg-[#151923]">
                <h3 className="font-display text-[13px] sm:text-sm font-semibold text-stone-900 dark:text-zinc-50 leading-snug line-clamp-2">
                  {item.title}
                </h3>

                <div className="space-y-1.5">
                  {typeof item.progressPercent === 'number' && (
                    <div className="h-1 w-full rounded-full bg-stone-200 dark:bg-zinc-800 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${item.progressPercent}%`,
                          backgroundColor: item.accentHex,
                        }}
                      />
                    </div>
                  )}
                  {item.meta && (
                    <p className="font-mono tabular-nums text-[10px] text-stone-500 dark:text-zinc-400 truncate">
                      {item.meta}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Bottom Interactive Deck Strip */}
      <div className="relative z-20 px-4 sm:px-6 py-3.5 border-t border-stone-200/75 dark:border-zinc-800/80 bg-white/85 dark:bg-zinc-900/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 text-xs text-stone-600 dark:text-zinc-300">
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-stone-100 dark:bg-zinc-800 text-stone-700 dark:text-zinc-200 shrink-0">
            <Layers className="w-3.5 h-3.5" />
          </span>
          <div>
            <div className="font-semibold text-stone-900 dark:text-zinc-100">
              {deckLabel}{' '}
              <span className="font-mono tabular-nums font-normal text-stone-500 dark:text-zinc-400">
                ({totalCount} {totalCount === 1 ? 'card' : 'cards'})
              </span>
            </div>
            <p className="text-[11px] text-stone-500 dark:text-zinc-400">
              <span className="hidden sm:inline">
                Hover to fan cards · Click anywhere to deal all cards one by one
              </span>
              <span className="sm:hidden">
                Tap deck to fan open &amp; deal all {totalCount} cards
              </span>
            </p>
          </div>
        </div>

        <span className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-stone-900 group-hover/deck:bg-stone-800 text-white dark:bg-zinc-100 dark:group-hover/deck:bg-white dark:text-zinc-950 transition-colors whitespace-nowrap shrink-0 min-h-[40px]">
          {isBursting || externalBurst ? 'Dealing Deck…' : actionLabel}
          <ArrowDownRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover/deck:translate-x-0.5 group-hover/deck:translate-y-0.5" />
        </span>
      </div>
    </motion.div>
  );
}
