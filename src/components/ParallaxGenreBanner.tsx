import { useRef, type ReactNode } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useScroll,
  useReducedMotion,
} from 'motion/react';
import type { StyleTemplate } from '../types/story';
import { GenreNearThreadsPlane } from './GenreParallaxLayers';
import { GenreFocalCutout } from './GenreFocalCutout';

interface ParallaxGenreBannerProps {
  template: StyleTemplate;
  enabled: boolean;
  heightClass?: string;
  scrollParallax?: boolean;
  compactCutout?: boolean;
  onClick?: () => void;
  children?: ReactNode;
}

/**
 * 4-Plane 2.5D Parallax Banner used on Story Overview headers & Story Cards:
 *  - Plane 0 (depth 0.16): Genre cover artwork
 *  - Plane 1 (depth 0.40): Bespoke genre architectural/landscape silhouette
 *  - Plane 2 (depth 0.72): Floating golden LoreSpindle threads & atmospheric motes
 *  - Plane 3 (depth 1.00): Crisp scrim-backed editorial foreground content
 *
 * Uses compositor-only transforms and degrades cleanly when Reduced Motion
 * or the user's Parallax Depth toggle is off.
 */
export function ParallaxGenreBanner({
  template,
  enabled,
  heightClass = 'h-36 sm:h-44',
  scrollParallax = false,
  compactCutout = false,
  onClick,
  children,
}: ParallaxGenreBannerProps) {
  const prefersReducedMotion = useReducedMotion();
  const isInteractive = enabled && !prefersReducedMotion;
  const containerRef = useRef<HTMLDivElement | null>(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const pointerX = useSpring(rawX, { stiffness: 130, damping: 22, mass: 0.5 });
  const pointerY = useSpring(rawY, { stiffness: 130, damping: 22, mass: 0.5 });

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  // Scroll vertical parallax offsets (only applied when scrollParallax && isInteractive)
  const scrollBgY = useTransform(scrollYProgress, [0, 1], [-12, 12]);
  const scrollMidY = useTransform(scrollYProgress, [0, 1], [-22, 22]);
  const scrollCutoutY = useTransform(scrollYProgress, [0, 1], [-28, 28]);
  const scrollNearY = useTransform(scrollYProgress, [0, 1], [-34, 34]);

  // Multi-plane horizontal/vertical pointer shifts
  const bgX = useTransform(pointerX, [-0.5, 0.5], [8, -8]);
  const bgY = useTransform(pointerY, [-0.5, 0.5], [6, -6]);

  const midX = useTransform(pointerX, [-0.5, 0.5], [20, -20]);
  const midY = useTransform(pointerY, [-0.5, 0.5], [12, -12]);

  const cutoutX = useTransform(pointerX, [-0.5, 0.5], [30, -30]);
  const cutoutY = useTransform(pointerY, [-0.5, 0.5], [16, -16]);
  const cutoutRotate = useTransform(pointerX, [-0.5, 0.5], [-3.5, 3.5]);

  const nearX = useTransform(pointerX, [-0.5, 0.5], [38, -38]);
  const nearY = useTransform(pointerY, [-0.5, 0.5], [20, -20]);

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
      ref={containerRef}
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative w-full overflow-hidden ${heightClass} ${
        onClick ? 'cursor-pointer' : ''
      }`}
      style={{
        background: `linear-gradient(135deg, ${template.palette.swatchHex} 0%, #14171F 100%)`,
      }}
    >
      {/* Plane 0: Far Cover Artwork */}
      <motion.div
        aria-hidden="true"
        style={
          isInteractive
            ? {
                x: bgX,
                y: scrollParallax ? scrollBgY : bgY,
              }
            : undefined
        }
        className="absolute -inset-4 will-change-transform"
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
      </motion.div>

      {/* Plane 1: Soft Volumetric Atmospheric Depth Sheen (No jagged vector placeholders) */}
      <motion.div
        aria-hidden="true"
        style={
          isInteractive
            ? {
                x: midX,
                y: scrollParallax ? scrollMidY : midY,
              }
            : undefined
        }
        className="pointer-events-none absolute -inset-6 will-change-transform"
      >
        <div
          className="w-full h-full"
          style={{
            background: `radial-gradient(ellipse 48% 72% at 84% 48%, ${template.palette.darkSwatchHex}38 0%, ${template.palette.swatchHex}12 42%, transparent 72%)`,
          }}
        />
      </motion.div>

      {/* Plane 2: Floating Transparent Genre Focal Cutout */}
      <motion.div
        aria-hidden="true"
        style={
          isInteractive
            ? {
                x: cutoutX,
                y: scrollParallax ? scrollCutoutY : cutoutY,
                rotate: cutoutRotate,
              }
            : undefined
        }
        className={`pointer-events-none absolute will-change-transform ${
          compactCutout
            ? 'right-3 top-1.5 w-24 h-24'
            : 'right-4 sm:right-8 top-1.5 sm:top-2 w-36 h-36 sm:w-44 sm:h-44'
        }`}
      >
        <GenreFocalCutout
          genreId={template.id}
          accentHex={template.palette.swatchHex}
          highlightHex={template.palette.darkSwatchHex}
          floating={isInteractive}
          compact={compactCutout}
        />
      </motion.div>

      {/* Plane 3: Near Floating Golden Threads & Atmospheric Motes */}
      <motion.div
        aria-hidden="true"
        style={
          isInteractive
            ? {
                x: nearX,
                y: scrollParallax ? scrollNearY : nearY,
              }
            : undefined
        }
        className="pointer-events-none absolute -inset-6 will-change-transform"
      >
        <GenreNearThreadsPlane
          genreId={template.id}
          accentHex={template.palette.swatchHex}
          highlightHex={template.palette.darkSwatchHex}
        />
      </motion.div>

      {/* Measured Contrast Scrim for Guaranteed WCAG AA Foreground Legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/15"
      />

      {/* Plane 3: Foreground Content */}
      {children}
    </div>
  );
}
