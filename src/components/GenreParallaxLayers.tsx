import type { GenreStyleId } from '../types/story';

interface GenreLayerProps {
  genreId: GenreStyleId;
  accentHex: string;
  highlightHex: string;
}

/**
 * Plane 1 (Mid-Far Architectural / Landscape Depth Silhouette)
 * Pure vector depth cutouts tailored to each LoreSpindle genre so flat cover
 * artwork separates into authentic multi-plane 2.5D dioramas.
 */
export function GenreMidFarPlane({
  genreId,
  accentHex,
  highlightHex,
}: GenreLayerProps) {
  switch (genreId) {
    case 'cultivation':
      return (
        <svg
          viewBox="0 0 1200 420"
          preserveAspectRatio="xMidYMax slice"
          className="w-full h-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="cult-mist" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={highlightHex} stopOpacity="0.22" />
              <stop offset="100%" stopColor="#071314" stopOpacity="0.88" />
            </linearGradient>
          </defs>
          {/* Distant ink-wash mountain spires */}
          <path
            d="M-40 420 L95 235 L165 290 L280 140 L365 255 L465 185 L590 315 L725 160 L820 260 L965 118 L1085 255 L1240 195 L1240 420 Z"
            fill="url(#cult-mist)"
          />
          {/* Floating Dao mist ribbon */}
          <path
            d="M-60 295 Q 240 250, 520 292 T 1260 278 L1260 355 Q 880 322, 540 348 T -60 340 Z"
            fill={highlightHex}
            opacity="0.14"
          />
          {/* Distant cliffside pavilion silhouette */}
          <g transform="translate(925, 92)" fill="#061112" opacity="0.82">
            <path d="M12 24 L40 8 L68 24 L60 24 L60 35 L20 35 L20 24 Z" />
            <path d="M4 37 L40 22 L76 37 L64 37 L64 56 L16 56 L16 37 Z" />
          </g>
        </svg>
      );

    case 'system_leveling':
      return (
        <svg
          viewBox="0 0 1200 420"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="sys-obelisk" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={highlightHex} stopOpacity="0.26" />
              <stop offset="100%" stopColor="#070B18" stopOpacity="0.88" />
            </linearGradient>
          </defs>
          {/* Distant geometric dungeon monoliths */}
          <path
            d="M-20 420 L70 190 L130 190 L160 280 L230 120 L295 120 L335 270 L450 220 L515 220 L555 315 L765 155 L830 155 L885 265 L995 100 L1075 100 L1145 250 L1220 215 L1220 420 Z"
            fill="url(#sys-obelisk)"
          />
          {/* Subtle System Gate Hexagonal Halo */}
          <g
            transform="translate(860, 185)"
            fill="none"
            stroke={highlightHex}
            opacity="0.34"
          >
            <polygon
              points="0,-118 102,-59 102,59 0,118 -102,59 -102,-59"
              strokeWidth="1.5"
            />
            <polygon
              points="0,-86 74,-43 74,43 0,86 -74,43 -74,-43"
              strokeWidth="1"
              strokeDasharray="6 6"
            />
            <circle cx="0" cy="0" r="142" strokeWidth="0.9" strokeDasharray="3 9" />
          </g>
        </svg>
      );

    case 'isekai':
      return (
        <svg
          viewBox="0 0 1200 420"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="isekai-isle" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={highlightHex} stopOpacity="0.26" />
              <stop offset="100%" stopColor="#1B1207" stopOpacity="0.85" />
            </linearGradient>
          </defs>
          {/* Floating sky islands */}
          <path
            d="M120 175 Q 190 150, 265 170 Q 225 225, 195 258 Q 160 222, 120 175 Z"
            fill="url(#isekai-isle)"
          />
          <path
            d="M845 140 Q 945 108, 1055 136 Q 1005 215, 955 264 Q 905 212, 845 140 Z"
            fill="url(#isekai-isle)"
          />
          {/* Ancient portal arch ring */}
          <g
            transform="translate(620, 215)"
            fill="none"
            stroke={highlightHex}
            opacity="0.32"
          >
            <circle cx="0" cy="0" r="126" strokeWidth="2" strokeDasharray="18 8" />
            <circle cx="0" cy="0" r="98" strokeWidth="1" />
          </g>
          {/* Distant horizon ridges */}
          <path
            d="M-30 420 Q 190 300, 440 345 T 920 315 T 1240 340 L1240 420 Z"
            fill="#140D05"
            opacity="0.72"
          />
        </svg>
      );

    case 'romance':
      return (
        <svg
          viewBox="0 0 1200 420"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="rom-glow" cx="76%" cy="28%" r="42%">
              <stop offset="0%" stopColor={highlightHex} stopOpacity="0.34" />
              <stop offset="100%" stopColor={accentHex} stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1200" height="420" fill="url(#rom-glow)" />
          {/* Conservatory / botanical garden archways */}
          <g
            fill="none"
            stroke={highlightHex}
            opacity="0.24"
            strokeWidth="1.4"
          >
            <path d="M120 420 L120 185 A 160 160 0 0 1 440 185 L440 420" />
            <path d="M760 420 L760 175 A 180 180 0 0 1 1120 175 L1120 420" />
          </g>
          {/* Soft draped wisteria silhouettes from top */}
          <path
            d="M0 0 L1200 0 L1200 72 Q 1125 130, 1085 65 Q 1030 148, 975 70 Q 915 125, 865 55 Q 720 95, 595 45 Q 460 115, 365 55 Q 250 145, 165 72 Q 80 138, 0 84 Z"
            fill="#1D0914"
            opacity="0.5"
          />
        </svg>
      );

    case 'drama':
      return (
        <svg
          viewBox="0 0 1200 420"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full"
          aria-hidden="true"
        >
          {/* Grand velvet curtains / opera colonnade */}
          <path
            d="M0 0 L240 0 Q 175 185, 85 330 L0 420 Z"
            fill="#12071D"
            opacity="0.62"
          />
          <path
            d="M1200 0 L960 0 Q 1025 185, 1115 330 L1200 420 Z"
            fill="#12071D"
            opacity="0.62"
          />
          {/* Gilded balustrade arches */}
          <g
            fill="none"
            stroke={highlightHex}
            opacity="0.25"
            strokeWidth="1.2"
          >
            <path d="M240 420 L240 245 A 120 120 0 0 1 480 245 L480 420" />
            <path d="M480 420 L480 245 A 120 120 0 0 1 720 245 L720 420" />
            <path d="M720 420 L720 245 A 120 120 0 0 1 960 245 L960 420" />
          </g>
        </svg>
      );

    case 'dark_fantasy':
      return (
        <svg
          viewBox="0 0 1200 420"
          preserveAspectRatio="xMidYMax slice"
          className="w-full h-full"
          aria-hidden="true"
        >
          {/* Eclipse halo */}
          <circle
            cx="890"
            cy="128"
            r="68"
            fill="none"
            stroke={highlightHex}
            strokeWidth="2.2"
            opacity="0.45"
          />
          <circle cx="890" cy="128" r="62" fill="#0B0609" opacity="0.72" />
          {/* Jagged gothic citadel & cathedral spires */}
          <path
            d="M-20 420 L55 245 L88 265 L125 140 L162 255 L220 230 L270 315 L365 250 L430 330 L560 275 L640 340 L745 205 L785 260 L828 155 L865 258 L948 188 L1002 275 L1068 122 L1118 265 L1225 220 L1225 420 Z"
            fill="#12060A"
            opacity="0.82"
          />
        </svg>
      );

    case 'scifi_opera':
      return (
        <svg
          viewBox="0 0 1200 420"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full"
          aria-hidden="true"
        >
          {/* Ringed exoplanet & orbital megastructure */}
          <g transform="translate(895, 165)">
            <circle cx="0" cy="0" r="88" fill="#05131E" opacity="0.68" />
            <circle
              cx="0"
              cy="0"
              r="88"
              fill="none"
              stroke={highlightHex}
              strokeWidth="1.5"
              opacity="0.4"
            />
            <ellipse
              cx="0"
              cy="6"
              rx="185"
              ry="34"
              transform="rotate(-16)"
              fill="none"
              stroke={highlightHex}
              strokeWidth="1.6"
              opacity="0.42"
            />
            <ellipse
              cx="0"
              cy="6"
              rx="154"
              ry="26"
              transform="rotate(-16)"
              fill="none"
              stroke={accentHex}
              strokeWidth="1"
              strokeDasharray="10 8"
              opacity="0.5"
            />
          </g>
          {/* Sweeping orbital horizon arc */}
          <path
            d="M-80 390 Q 560 265, 1280 385 L1280 440 L-80 440 Z"
            fill="#040C14"
            opacity="0.78"
          />
        </svg>
      );

    case 'urban_thriller':
      return (
        <svg
          viewBox="0 0 1200 420"
          preserveAspectRatio="xMidYMax slice"
          className="w-full h-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="noir-beam" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={highlightHex} stopOpacity="0.22" />
              <stop offset="100%" stopColor={highlightHex} stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* Diagonal noir light shafts */}
          <polygon points="710,0 855,0 1090,420 845,420" fill="url(#noir-beam)" />
          <polygon points="180,0 275,0 440,420 265,420" fill="url(#noir-beam)" opacity="0.6" />
          {/* Rainy metropolis skyline */}
          <path
            d="M-10 420 L-10 250 L62 250 L62 195 L138 195 L138 285 L195 285 L195 148 L268 148 L268 265 L350 265 L350 218 L435 218 L435 305 L560 305 L560 232 L635 232 L635 280 L745 280 L745 165 L828 165 L828 245 L912 245 L912 128 L996 128 L996 238 L1085 238 L1085 182 L1162 182 L1162 275 L1220 275 L1220 420 Z"
            fill="#090C11"
            opacity="0.82"
          />
        </svg>
      );

    default:
      return (
        <svg
          viewBox="0 0 1200 420"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full"
          aria-hidden="true"
        >
          <g fill="none" stroke={highlightHex} opacity="0.28">
            <ellipse
              cx="880"
              cy="190"
              rx="220"
              ry="78"
              transform="rotate(-22 880 190)"
              strokeWidth="1.5"
              strokeDasharray="16 8"
            />
            <circle cx="880" cy="190" r="92" strokeWidth="1" />
          </g>
          <path
            d="M-40 420 Q 320 295, 680 340 T 1240 305 L1240 420 Z"
            fill="#0C0F16"
            opacity="0.72"
          />
        </svg>
      );
  }
}

/**
 * Plane 2 (Near-Foreground Floating Motifs & LoreSpindle Golden Narrative Threads)
 * Moves faster than the background & mid-far plane to create unmistakable
 * 2.5D spatial separation without blocking text legibility.
 */
export function GenreNearThreadsPlane({
  genreId,
  highlightHex,
}: GenreLayerProps) {
  const showPetals = genreId === 'romance';
  const showRain = genreId === 'urban_thriller';
  const showEmbers = genreId === 'dark_fantasy' || genreId === 'cultivation';

  return (
    <svg
      viewBox="0 0 1200 420"
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-full"
      aria-hidden="true"
    >
      {/* Sweeping signature LoreSpindle woven narrative threads */}
      <path
        d="M-60 320 C 220 185, 490 365, 810 175 C 980 75, 1120 135, 1260 85"
        fill="none"
        stroke={highlightHex}
        strokeWidth="1.4"
        strokeOpacity="0.42"
      />
      <path
        d="M-40 355 C 280 250, 580 390, 910 215 C 1065 135, 1150 180, 1260 145"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="0.9"
        strokeOpacity="0.22"
        strokeDasharray="6 10"
      />

      {/* Glowing story-beat knots along the woven thread */}
      <g fill={highlightHex}>
        <circle cx="242" cy="242" r="3.2" opacity="0.82" />
        <circle cx="242" cy="242" r="9" opacity="0.18" />
        <circle cx="655" cy="245" r="3.8" opacity="0.85" />
        <circle cx="655" cy="245" r="11" opacity="0.18" />
        <circle cx="965" cy="116" r="4.2" opacity="0.92" />
        <circle cx="965" cy="116" r="13" opacity="0.22" />
      </g>

      {/* Genre-tailored foreground atmospheric motes */}
      {showRain ? (
        <g stroke="#FFFFFF" strokeWidth="1" strokeOpacity="0.24" strokeLinecap="round">
          <line x1="160" y1="30" x2="132" y2="115" />
          <line x1="390" y1="65" x2="362" y2="155" />
          <line x1="640" y1="22" x2="612" y2="108" />
          <line x1="875" y1="55" x2="845" y2="148" />
          <line x1="1065" y1="38" x2="1035" y2="128" />
        </g>
      ) : showPetals ? (
        <g fill={highlightHex} opacity="0.52">
          <ellipse cx="215" cy="96" rx="7" ry="3.5" transform="rotate(-28 215 96)" />
          <ellipse cx="525" cy="138" rx="6" ry="3" transform="rotate(22 525 138)" />
          <ellipse cx="835" cy="88" rx="8" ry="3.8" transform="rotate(-18 835 88)" />
          <ellipse cx="1045" cy="162" rx="6.5" ry="3.2" transform="rotate(34 1045 162)" />
        </g>
      ) : (
        <g fill={showEmbers ? highlightHex : '#FFFFFF'}>
          <circle cx="145" cy="118" r="2.2" opacity="0.6" />
          <circle cx="330" cy="82" r="1.7" opacity="0.45" />
          <circle cx="510" cy="152" r="2.4" opacity="0.5" />
          <circle cx="772" cy="76" r="2.6" opacity="0.65" />
          <circle cx="1088" cy="94" r="2.2" opacity="0.55" />
          <circle cx="1125" cy="232" r="1.8" opacity="0.45" />
        </g>
      )}
    </svg>
  );
}
