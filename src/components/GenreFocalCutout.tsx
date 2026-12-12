import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import type { GenreStyleId } from '../types/story';
import {
  extractTransparentCutout,
  getCachedTransparentCutout,
} from '../utils/transparentCutout';

/**
 * Generated transparent-ready focal cutouts for all 8 built-in LoreSpindle
 * writing genres, with a refined celestial spindle emblem for custom styles.
 */
const GENRE_CUTOUT_ASSETS: Partial<Record<GenreStyleId, { src: string; alt: string }>> = {
  cultivation: {
    src: '/src/assets/images/parallax_cultivation_cutout_1796801429274.jpg',
    alt: 'Floating jade celestial spirit sword and glowing lotus',
  },
  system_leveling: {
    src: '/src/assets/images/parallax_system_cutout_1796801430042.jpg',
    alt: 'Floating sapphire dungeon mana prism and runic rings',
  },
  isekai: {
    src: '/src/assets/images/parallax_isekai_cutout_1796801430357.jpg',
    alt: 'Antique brass celestial astrolabe and glowing portal compass',
  },
  romance: {
    src: '/src/assets/images/parallax_romance_cutout_1796801431458.jpg',
    alt: 'Illuminated wisteria blossoms with wax-sealed letter',
  },
  drama: {
    src: '/src/assets/images/parallax_drama_cutout_1796803681586.jpg',
    alt: 'Gilded Venetian masquerade mask with amethyst filigree and crystal drops',
  },
  dark_fantasy: {
    src: '/src/assets/images/parallax_dark_fantasy_cutout_1796801433520.jpg',
    alt: 'Gothic thorn crown framed by scarlet eclipse halo',
  },
  scifi_opera: {
    src: '/src/assets/images/parallax_scifi_cutout_1796801431827.jpg',
    alt: 'Brass and cyan starship flying through holographic orbital gate',
  },
  urban_thriller: {
    src: '/src/assets/images/parallax_urban_thriller_cutout_1796803680580.jpg',
    alt: 'Rain-lit wrought-iron noir streetlamp lantern and antique brass compass',
  },
};

interface GenreFocalCutoutProps {
  genreId: GenreStyleId;
  accentHex: string;
  highlightHex: string;
  floating?: boolean;
  compact?: boolean;
}

function CustomSpindleCenterpieceSvg({
  accentHex,
  highlightHex,
}: {
  accentHex: string;
  highlightHex: string;
}) {
  return (
    <svg viewBox="0 0 260 260" fill="none" className="w-full h-full" aria-hidden="true">
      <defs>
        <radialGradient id="spindle-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={highlightHex} stopOpacity="0.4" />
          <stop offset="100%" stopColor={accentHex} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="130" cy="130" r="102" fill="url(#spindle-halo)" />
      <ellipse cx="130" cy="130" rx="88" ry="38" transform="rotate(-28 130 130)" stroke={highlightHex} strokeWidth="2" strokeDasharray="14 6" opacity="0.78" />
      <ellipse cx="130" cy="130" rx="74" ry="30" transform="rotate(24 130 130)" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.45" />
      <path d="M130 46 L154 130 L130 214 L106 130 Z" fill="#0F172A" fillOpacity="0.78" stroke={highlightHex} strokeWidth="2.2" />
      <circle cx="130" cy="130" r="10" fill={highlightHex} />
      <circle cx="130" cy="130" r="4.5" fill="#FFFFFF" />
    </svg>
  );
}

/**
 * Renders the genre's floating 2.5D transparent foreground focal subject.
 * Automatically extracts a clean transparent RGBA cutout on client canvas
 * (with instant mix-blend-screen fallback during first-frame extraction).
 */
export function GenreFocalCutout({
  genreId,
  accentHex,
  highlightHex,
  floating = true,
  compact = false,
}: GenreFocalCutoutProps) {
  const asset = GENRE_CUTOUT_ASSETS[genreId];
  const [transparentUrl, setTransparentUrl] = useState<string | null>(() =>
    asset ? getCachedTransparentCutout(asset.src) : null
  );
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
    if (!asset) {
      setTransparentUrl(null);
      return;
    }

    const cached = getCachedTransparentCutout(asset.src);
    if (cached) {
      setTransparentUrl(cached);
      return;
    }

    let cancelled = false;
    setTransparentUrl(null);
    extractTransparentCutout(asset.src).then((url) => {
      if (!cancelled && url) {
        setTransparentUrl(url);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [asset]);

  const innerContent = asset && !imgError ? (
    transparentUrl ? (
      <img
        src={transparentUrl}
        alt={asset.alt}
        draggable={false}
        className="w-full h-full object-contain select-none"
        style={{
          filter: `drop-shadow(0 12px 24px rgba(0, 0, 0, 0.5)) drop-shadow(0 0 20px ${highlightHex}4D)`,
        }}
      />
    ) : (
      /* First-frame instant zero-seam blend fallback while RGBA alpha map builds (~8ms) */
      <img
        src={asset.src}
        alt={asset.alt}
        draggable={false}
        onError={() => setImgError(true)}
        className="w-full h-full object-contain select-none mix-blend-screen"
        style={{
          WebkitMaskImage:
            'radial-gradient(circle at center, black 58%, transparent 94%)',
          maskImage:
            'radial-gradient(circle at center, black 58%, transparent 94%)',
        }}
      />
    )
  ) : (
    <CustomSpindleCenterpieceSvg accentHex={accentHex} highlightHex={highlightHex} />
  );

  return (
    <motion.div
      animate={
        floating
          ? {
              y: [0, compact ? -4 : -8, 0],
            }
          : { y: 0 }
      }
      transition={
        floating
          ? {
              duration: 5.4,
              repeat: Infinity,
              ease: 'easeInOut',
            }
          : undefined
      }
      className="w-full h-full will-change-transform"
    >
      {innerContent}
    </motion.div>
  );
}
