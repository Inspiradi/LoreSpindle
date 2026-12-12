import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowRight, Play } from 'lucide-react';
import type { GenreStyleId, StyleTemplate } from '../types/story';
import { GenreMidFarPlane, GenreNearThreadsPlane } from './GenreParallaxLayers';
import { GenreFocalCutout } from './GenreFocalCutout';
import { soundEngine } from '../utils/soundEngine';

interface StoryLibraryHeroStageProps {
  templates: StyleTemplate[];
  activeFilterId: 'all' | GenreStyleId;
  enabled: boolean;
  onCreateStory: (styleId: GenreStyleId) => void;
  onPreviewReveal: (styleId: GenreStyleId) => void;
}

/**
 * Interactive 4-Plane 2.5D Literary Diorama for the Story Library Hero.
 * Authors stepping onto LoreSpindle can move their cursor or scroll to watch
 * each genre realm separate across 4 spatial depth planes, and switch realms
 * live to preview worlds before launching a new story.
 */
export function StoryLibraryHeroStage({
  templates,
  activeFilterId,
  enabled,
  onCreateStory,
  onPreviewReveal,
}: StoryLibraryHeroStageProps) {
  const prefersReducedMotion = useReducedMotion();
  const isInteractive = enabled && !prefersReducedMotion;
  const stageRef = useRef<HTMLDivElement | null>(null);

  const showcaseTemplates = templates.slice(0, 8);
  const [selectedId, setSelectedId] = useState<GenreStyleId>(
    showcaseTemplates[0]?.id ?? 'cultivation'
  );

  // Sync diorama realm when user picks a specific style filter in the library
  useEffect(() => {
    if (activeFilterId !== 'all') {
      setSelectedId(activeFilterId);
    }
  }, [activeFilterId]);

  const activeTemplate =
    templates.find((t) => t.id === selectedId) ?? showcaseTemplates[0];

  // Pointer normalized coordinates (-0.5 .. 0.5)
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const pointerX = useSpring(rawX, { stiffness: 120, damping: 20, mass: 0.55 });
  const pointerY = useSpring(rawY, { stiffness: 120, damping: 20, mass: 0.55 });

  // Scroll-driven vertical parallax for mobile & desktop browsing
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start end', 'end start'],
  });
  const scrollBgY = useTransform(scrollYProgress, [0, 1], [-14, 14]);
  const scrollMidY = useTransform(scrollYProgress, [0, 1], [-26, 26]);
  const scrollNearY = useTransform(scrollYProgress, [0, 1], [-38, 38]);

  // Subtle 3D tilt of the whole diorama window
  const tiltRotateY = useTransform(pointerX, [-0.5, 0.5], [-4.5, 4.5]);
  const tiltRotateX = useTransform(pointerY, [-0.5, 0.5], [3.5, -3.5]);

  // Differential 4-plane lateral shifts (Plane 0 slowest -> Plane 3 crisp foreground lift)
  const plane0X = useTransform(pointerX, [-0.5, 0.5], [10, -10]);
  const plane0Y = useTransform(pointerY, [-0.5, 0.5], [7, -7]);

  const plane1X = useTransform(pointerX, [-0.5, 0.5], [24, -24]);
  const plane1Y = useTransform(pointerY, [-0.5, 0.5], [14, -14]);

  const cutoutX = useTransform(pointerX, [-0.5, 0.5], [34, -34]);
  const cutoutY = useTransform(pointerY, [-0.5, 0.5], [20, -20]);
  const cutoutRotate = useTransform(pointerX, [-0.5, 0.5], [-4, 4]);
  const scrollCutoutY = useTransform(scrollYProgress, [0, 1], [-34, 34]);

  const plane2X = useTransform(pointerX, [-0.5, 0.5], [46, -46]);
  const plane2Y = useTransform(pointerY, [-0.5, 0.5], [24, -24]);

  const plane3X = useTransform(pointerX, [-0.5, 0.5], [-8, 8]);
  const plane3Y = useTransform(pointerY, [-0.5, 0.5], [-5, 5]);

  // Soft specular light sheen tracking the cursor
  const sheenPctX = useTransform(pointerX, [-0.5, 0.5], [15, 85]);
  const sheenPctY = useTransform(pointerY, [-0.5, 0.5], [12, 88]);
  const sheenBackground = useMotionTemplate`radial-gradient(380px circle at ${sheenPctX}% ${sheenPctY}%, rgba(255,255,255,0.16), transparent 65%)`;

  if (!activeTemplate) return null;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isInteractive || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    rawX.set((e.clientX - rect.left) / rect.width - 0.5);
    rawY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <div
      ref={stageRef}
      className="flex flex-col h-full gap-3"
      style={{ perspective: '1100px' }}
    >
      {/* Interactive 4-Plane 2.5D Diorama Frame */}
      <motion.div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={
          isInteractive
            ? {
                rotateX: tiltRotateX,
                rotateY: tiltRotateY,
                transformStyle: 'preserve-3d',
              }
            : undefined
        }
        className="relative flex-1 min-h-[290px] sm:min-h-[340px] w-full rounded-2xl border border-stone-300/80 dark:border-zinc-700/80 overflow-hidden shadow-xl will-change-transform"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTemplate.id}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
            style={{
              background: `linear-gradient(135deg, ${activeTemplate.palette.swatchHex} 0%, #10131B 100%)`,
            }}
          >
            {/* Plane 0: Far Sky & Genre Cover Artwork */}
            <motion.div
              aria-hidden="true"
              style={
                isInteractive
                  ? { x: plane0X, y: plane0Y }
                  : undefined
              }
              className="absolute -inset-6 will-change-transform"
            >
              <motion.div
                style={isInteractive ? { y: scrollBgY } : undefined}
                className="w-full h-full"
              >
                {activeTemplate.coverImage && (
                  <img
                    src={activeTemplate.coverImage}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                    className={`w-full h-full opacity-90 ${activeTemplate.imageClassName ?? 'object-cover'}`}
                  />
                )}
              </motion.div>
            </motion.div>

            {/* Atmospheric Radial Tint */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: `radial-gradient(circle at 78% 22%, ${activeTemplate.palette.darkSwatchHex}3A 0%, transparent 56%)`,
              }}
            />

            {/* Plane 1: Far-Mid Genre Silhouette Cutout */}
            <motion.div
              aria-hidden="true"
              style={isInteractive ? { x: plane1X, y: plane1Y } : undefined}
              className="pointer-events-none absolute -inset-7 will-change-transform"
            >
              <motion.div
                style={isInteractive ? { y: scrollMidY } : undefined}
                className="w-full h-full"
              >
                <GenreMidFarPlane
                  genreId={activeTemplate.id}
                  accentHex={activeTemplate.palette.swatchHex}
                  highlightHex={activeTemplate.palette.darkSwatchHex}
                />
              </motion.div>
            </motion.div>

            {/* Plane 2: Floating Transparent Genre Focal Cutout (True 2.5D Depth Hero Subject) */}
            <motion.div
              aria-hidden="true"
              style={
                isInteractive
                  ? {
                      x: cutoutX,
                      y: cutoutY,
                      rotate: cutoutRotate,
                    }
                  : undefined
              }
              className="pointer-events-none absolute right-2 sm:right-5 top-5 sm:top-6 w-44 h-44 sm:w-56 sm:h-56 will-change-transform"
            >
              <motion.div
                style={isInteractive ? { y: scrollCutoutY } : undefined}
                className="w-full h-full"
              >
                <GenreFocalCutout
                  genreId={activeTemplate.id}
                  accentHex={activeTemplate.palette.swatchHex}
                  highlightHex={activeTemplate.palette.darkSwatchHex}
                  floating={isInteractive}
                />
              </motion.div>
            </motion.div>

            {/* Plane 3: Near-Foreground Floating Threads & Motes */}
            <motion.div
              aria-hidden="true"
              style={isInteractive ? { x: plane2X, y: plane2Y } : undefined}
              className="pointer-events-none absolute -inset-8 will-change-transform"
            >
              <motion.div
                style={isInteractive ? { y: scrollNearY } : undefined}
                className="w-full h-full"
              >
                <GenreNearThreadsPlane
                  genreId={activeTemplate.id}
                  accentHex={activeTemplate.palette.swatchHex}
                  highlightHex={activeTemplate.palette.darkSwatchHex}
                />
              </motion.div>
            </motion.div>

            {/* Subtle Cursor Specular Glint */}
            {isInteractive && (
              <motion.div
                aria-hidden="true"
                style={{ background: sheenBackground }}
                className="pointer-events-none absolute inset-0"
              />
            )}

            {/* Measured Editorial Scrim for Crisp WCAG AA Text Readability */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/88 via-black/42 to-black/18"
            />
          </motion.div>
        </AnimatePresence>

        {/* Fine Archival Corner Hairline Frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 rounded-xl border border-white/15"
        />

        {/* Plane 3: Foreground Editorial Folio Plate (Counter-glides slightly for true Z-separation) */}
        <motion.div
          style={isInteractive ? { x: plane3X, y: plane3Y } : undefined}
          className="relative z-10 h-full flex flex-col justify-between p-6 sm:p-7 will-change-transform"
        >
          {/* Top quiet editorial caption */}
          <div className="flex items-center justify-between gap-3 text-[11px] text-white/85">
            <span className="inline-flex items-center gap-2 font-medium">
              <span
                className="w-3.5 h-2 rounded-xs shrink-0"
                style={{ backgroundColor: activeTemplate.palette.darkSwatchHex }}
                aria-hidden="true"
              />
              <span>{activeTemplate.shortName} Realm</span>
            </span>
            <span className="font-mono tabular-nums text-white/75">
              {activeTemplate.defaultFields.length} fields · {activeTemplate.starterArcs.length} arcs
            </span>
          </div>

          {/* Bottom Realm Showcase Copy & Actions */}
          <div className="space-y-3.5 max-w-[78%] sm:max-w-[66%]">
            <div className="space-y-1.5">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white tracking-tight leading-tight text-balance">
                {activeTemplate.name}
              </h2>
              <p className="text-xs sm:text-sm text-white/85 leading-relaxed line-clamp-2">
                {activeTemplate.tagline}. {activeTemplate.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
              <button
                type="button"
                onClick={() => onCreateStory(activeTemplate.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-white text-stone-950 hover:bg-stone-100 transition-colors cursor-pointer whitespace-nowrap shadow-sm"
              >
                <span>Start in {activeTemplate.shortName}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => onPreviewReveal(activeTemplate.id)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-white/25 bg-black/35 text-white/95 hover:bg-black/55 backdrop-blur-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>Preview Intro</span>
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Interactive Realm Switcher Strip */}
      <div
        role="tablist"
        aria-label="Preview genre worlds in 2.5D diorama"
        className="flex items-center gap-1.5 overflow-x-auto pb-0.5"
      >
        {showcaseTemplates.map((tpl) => {
          const active = tpl.id === activeTemplate.id;
          return (
            <button
              key={tpl.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                if (tpl.id !== selectedId) {
                  soundEngine.playSfx('tabSwitch');
                  setSelectedId(tpl.id);
                }
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                active
                  ? 'border-stone-900 bg-stone-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950 font-semibold'
                  : 'border-stone-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/70 text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-100 hover:border-stone-300 dark:hover:border-zinc-700'
              }`}
            >
              <span
                className="w-2.5 h-1.5 rounded-xs shrink-0"
                style={{ backgroundColor: tpl.palette.swatchHex }}
                aria-hidden="true"
              />
              <span>{tpl.shortName}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
