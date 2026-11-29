import { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { GenreStyleId } from '../types/story';
import { getStyleTemplate } from '../data/styleTemplates';
import { soundEngine } from '../utils/soundEngine';

interface GenreTransitionOverlayProps {
  styleId: GenreStyleId | null;
  title?: string;
  subtitle?: string;
  onComplete: () => void;
}

function CultivationScene() {
  return (
    <svg viewBox="0 0 420 220" className="w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id="cult-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#042F2E" />
          <stop offset="55%" stopColor="#0F4C4A" />
          <stop offset="100%" stopColor="#115E59" />
        </linearGradient>
        <linearGradient id="sword-qi" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#5EEAD4" stopOpacity="0" />
          <stop offset="50%" stopColor="#5EEAD4" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#F0FDFA" stopOpacity="1" />
        </linearGradient>
      </defs>
      <rect width="420" height="220" fill="url(#cult-sky)" />
      {/* Pale celadon moon */}
      <circle cx="330" cy="54" r="24" fill="#CCFBF1" opacity="0.22" />
      <circle cx="330" cy="54" r="18" fill="#CCFBF1" opacity="0.78" />

      {/* Distant misty karst peaks */}
      <path
        d="M0 220 L38 140 L78 182 L122 118 L175 185 L230 128 L286 176 L345 110 L420 175 L420 220 Z"
        fill="#042F2E"
        opacity="0.55"
      />

      {/* Drifting layered clouds */}
      <g className="animate-cloud-pan" opacity="0.55">
        <path
          d="M-40 178 Q10 156 62 172 Q104 150 154 174 Q208 156 265 174 Q322 148 380 172 Q430 156 490 178 L490 225 L-40 225 Z"
          fill="#CCFBF1"
        />
        <ellipse cx="95" cy="148" rx="48" ry="12" fill="#99F6E4" opacity="0.4" />
        <ellipse cx="310" cy="142" rx="64" ry="14" fill="#99F6E4" opacity="0.35" />
      </g>

      {/* Flying Swordsman soaring on glowing jade sword */}
      <g className="animate-sword-soar">
        {/* Qi slipstream trail */}
        <path
          d="M42 118 Q115 124 195 116"
          stroke="url(#sword-qi)"
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M68 126 Q130 130 188 122"
          stroke="#5EEAD4"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.6"
          fill="none"
        />

        {/* Glowing Spirit Sword */}
        <polygon points="154,118 266,113 278,116 265,120 154,122" fill="#E6FFFA" />
        <polygon points="168,118 264,114 274,116 264,119 168,120" fill="#2DD4BF" opacity="0.7" />
        <rect x="148" y="114" width="6" height="12" rx="2" fill="#FDE68A" />

        {/* Swordsman silhouette standing poised on the blade */}
        {/* Flowing wind-swept robes */}
        <path
          d="M210 113 C202 98 205 84 214 78 C221 82 223 95 220 113 Z"
          fill="#0B1316"
        />
        {/* Trailing silk ribbon & long sleeves */}
        <path
          d="M207 88 C186 85 170 92 152 84 C168 96 188 99 207 97 Z"
          fill="#134E4A"
        />
        <path
          d="M206 100 C184 102 164 111 142 106 C164 115 186 113 208 109 Z"
          fill="#0F172A"
        />
        {/* Head & topknot with hair ribbon */}
        <circle cx="215" cy="70" r="6.5" fill="#0B1316" />
        <path d="M210 68 C196 63 184 66 172 61" stroke="#5EEAD4" strokeWidth="1.6" fill="none" />
      </g>

      {/* Foreground mist wisps */}
      <g className="animate-cloud-pan" style={{ animationDuration: '2.5s' }} opacity="0.82">
        <path
          d="M-20 205 Q45 184 115 198 Q185 182 255 200 Q325 184 395 198 Q465 184 530 205 L530 230 L-20 230 Z"
          fill="#F0FDFA"
          opacity="0.22"
        />
      </g>
    </svg>
  );
}

function SystemLevelingScene() {
  return (
    <svg viewBox="0 0 420 220" className="w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id="sys-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#090F1E" />
          <stop offset="100%" stopColor="#172554" />
        </linearGradient>
        <radialGradient id="sys-gate" cx="50%" cy="55%" r="50%">
          <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.9" />
          <stop offset="60%" stopColor="#2563EB" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#1E3A8A" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="420" height="220" fill="url(#sys-bg)" />
      {/* Grid floor */}
      <path d="M0 175 H420 M0 195 H420 M110 160 L50 220 M210 160 L210 220 M310 160 L370 220" stroke="#3B82F6" strokeOpacity="0.25" strokeWidth="1" />
      {/* Dungeon Gate Arch */}
      <ellipse cx="210" cy="116" rx="88" ry="82" fill="url(#sys-gate)" />
      <path
        d="M150 185 V105 A60 60 0 0 1 270 105 V185"
        fill="none"
        stroke="#93C5FD"
        strokeWidth="3"
      />
      <path
        d="M166 185 V108 A44 44 0 0 1 254 108 V185"
        fill="none"
        stroke="#60A5FA"
        strokeWidth="1.5"
        strokeDasharray="6 4"
      />

      {/* Rising level-up chevrons & stat shards */}
      {[
        { x: 118, y: 145, label: '+ATK', delay: '0s' },
        { x: 295, y: 138, label: '+AGI', delay: '0.35s' },
        { x: 210, y: 120, label: 'LV UP', delay: '0.15s' },
      ].map((item) => (
        <g
          key={item.label}
          className="animate-ember-rise"
          style={{ animationDelay: item.delay }}
        >
          <text
            x={item.x}
            y={item.y}
            textAnchor="middle"
            fill="#BFDBFE"
            fontSize="13"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
          >
            {item.label}
          </text>
        </g>
      ))}

      {/* Hovering arcane crystal prisms */}
      <g className="animate-sword-soar">
        <polygon points="94,82 104,64 114,82 104,98" fill="#60A5FA" opacity="0.85" />
        <polygon points="312,72 321,56 330,72 321,88" fill="#93C5FD" opacity="0.85" />
        <path d="M196 112 L210 96 L224 112" fill="none" stroke="#DBEAFE" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M196 126 L210 110 L224 126" fill="none" stroke="#60A5FA" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

function IsekaiScene() {
  return (
    <svg viewBox="0 0 420 220" className="w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id="ise-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="60%" stopColor="#78350F" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <radialGradient id="ise-vortex" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="50%" stopColor="#F59E0B" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#B45309" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="420" height="220" fill="url(#ise-sky)" />
      {/* Swirling Golden Portal */}
      <circle cx="210" cy="112" r="68" fill="url(#ise-vortex)" />
      <g style={{ transformOrigin: '210px 112px' }} className="animate-portal-spin">
        <circle cx="210" cy="112" r="54" fill="none" stroke="#FDE68A" strokeWidth="2" strokeDasharray="14 8" />
        <circle cx="210" cy="112" r="38" fill="none" stroke="#FBBF24" strokeWidth="1.5" strokeDasharray="6 6" />
        <polygon points="210,58 214,70 206,70" fill="#FEF3C7" />
        <polygon points="210,166 214,154 206,154" fill="#FEF3C7" />
      </g>

      {/* Stone Arch Frame */}
      <path
        d="M148 195 V112 A62 62 0 0 1 272 112 V195"
        fill="none"
        stroke="#292524"
        strokeWidth="12"
      />
      <path
        d="M148 195 V112 A62 62 0 0 1 272 112 V195"
        fill="none"
        stroke="#FCD34D"
        strokeWidth="1.5"
        opacity="0.7"
      />

      {/* Floating Star Sparkles */}
      {[120, 175, 250, 305].map((x, i) => (
        <circle
          key={x}
          cx={x}
          cy={145 - i * 12}
          r={3}
          fill="#FEF3C7"
          className="animate-ember-rise"
          style={{ animationDelay: `${i * 0.25}s` }}
        />
      ))}
    </svg>
  );
}

function RomanceScene() {
  return (
    <svg viewBox="0 0 420 220" className="w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id="rom-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3B0A24" />
          <stop offset="55%" stopColor="#831843" />
          <stop offset="100%" stopColor="#9D174D" />
        </linearGradient>
        <radialGradient id="rom-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FBCFE8" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#DB2777" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="420" height="220" fill="url(#rom-bg)" />
      <circle cx="210" cy="110" r="88" fill="url(#rom-glow)" />

      {/* Intertwined glowing heart & golden ribbons */}
      <g className="animate-sword-soar">
        <path
          d="M210 156 C210 156 154 120 154 84 C154 66 168 54 184 54 C196 54 205 62 210 72 C215 62 224 54 236 54 C252 54 266 66 266 84 C266 120 210 156 210 156 Z"
          fill="none"
          stroke="#FDE68A"
          strokeWidth="2.4"
        />
        <path
          d="M210 144 C210 144 166 115 166 87 C166 74 176 66 188 66 C198 66 206 72 210 80 C214 72 222 66 232 66 C244 66 254 74 254 87 C254 115 210 144 210 144 Z"
          fill="#F472B6"
          opacity="0.28"
        />
      </g>

      {/* Drifting Wisteria & Rose Petals */}
      {[
        { x: 92, y: 155, delay: '0s', fill: '#F9A8D4' },
        { x: 145, y: 170, delay: '0.35s', fill: '#FBCFE8' },
        { x: 205, y: 165, delay: '0.65s', fill: '#FDE68A' },
        { x: 268, y: 160, delay: '0.2s', fill: '#F472B6' },
        { x: 320, y: 148, delay: '0.5s', fill: '#FBCFE8' },
        { x: 172, y: 130, delay: '0.8s', fill: '#F9A8D4' },
      ].map((p, idx) => (
        <ellipse
          key={idx}
          cx={p.x}
          cy={p.y}
          rx="7"
          ry="4"
          fill={p.fill}
          className="animate-petal-drift"
          style={{ animationDelay: p.delay }}
        />
      ))}
    </svg>
  );
}

function DramaScene() {
  return (
    <svg viewBox="0 0 420 220" className="w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id="dra-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E0B2E" />
          <stop offset="100%" stopColor="#3B0764" />
        </linearGradient>
        <linearGradient id="dra-beam" x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="420" height="220" fill="url(#dra-bg)" />

      {/* Sweeping Stage Spotlight */}
      <g style={{ transformOrigin: '210px 0px' }} className="animate-spotlight-sweep">
        <polygon points="196,0 224,0 296,220 124,220" fill="url(#dra-beam)" />
      </g>

      {/* Velvet Curtains Parting */}
      <motion.path
        initial={{ x: 0 }}
        animate={{ x: -34 }}
        transition={{ duration: 1.3, ease: [0.16, 1, 0.3, 1] }}
        d="M0 0 H150 Q125 110 155 220 H0 Z"
        fill="#581C87"
      />
      <motion.path
        initial={{ x: 0 }}
        animate={{ x: 34 }}
        transition={{ duration: 1.3, ease: [0.16, 1, 0.3, 1] }}
        d="M420 0 H270 Q295 110 265 220 H420 Z"
        fill="#581C87"
      />

      {/* Gilded Chandelier & Theatre Crest */}
      <g className="animate-sword-soar">
        <path d="M210 20 V56" stroke="#FDE68A" strokeWidth="2" />
        <path d="M182 64 Q210 82 238 64" fill="none" stroke="#FDE68A" strokeWidth="2.5" />
        <circle cx="210" cy="68" r="5" fill="#FEF08A" />
        <circle cx="184" cy="60" r="3" fill="#FEF08A" />
        <circle cx="236" cy="60" r="3" fill="#FEF08A" />
      </g>

      {/* Falling golden chandelier sparkles */}
      {[155, 210, 265].map((x, idx) => (
        <circle
          key={x}
          cx={x}
          cy={140}
          r={2.8}
          fill="#FDE68A"
          className="animate-ember-rise"
          style={{ animationDelay: `${idx * 0.3}s` }}
        />
      ))}
    </svg>
  );
}

function DarkFantasyScene() {
  return (
    <svg viewBox="0 0 420 220" className="w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id="df-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#14090D" />
          <stop offset="65%" stopColor="#4C0519" />
          <stop offset="100%" stopColor="#18181B" />
        </linearGradient>
      </defs>
      <rect width="420" height="220" fill="url(#df-bg)" />
      {/* Crimson Eclipse */}
      <circle cx="210" cy="78" r="34" fill="#FB7185" opacity="0.85" />
      <circle cx="216" cy="75" r="29" fill="#18080D" />

      {/* Gothic Spire Silhouette */}
      <path
        d="M150 220 L166 136 L176 146 L192 92 L210 56 L228 92 L244 146 L254 136 L270 220 Z"
        fill="#09090B"
      />
      <rect x="206" y="128" width="8" height="18" rx="4" fill="#FDA4AF" opacity="0.7" />

      {/* Rising Embers */}
      {[95, 148, 198, 255, 312].map((x, idx) => (
        <circle
          key={x}
          cx={x}
          cy={185}
          r={2.8}
          fill="#FB7185"
          className="animate-ember-rise"
          style={{ animationDelay: `${idx * 0.25}s` }}
        />
      ))}
    </svg>
  );
}

function SciFiScene() {
  return (
    <svg viewBox="0 0 420 220" className="w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id="sf-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#040B14" />
          <stop offset="100%" stopColor="#083344" />
        </linearGradient>
      </defs>
      <rect width="420" height="220" fill="url(#sf-bg)" />
      {/* Planet Horizon */}
      <ellipse cx="210" cy="245" rx="230" ry="102" fill="#0E7490" opacity="0.45" />
      <ellipse cx="210" cy="245" rx="230" ry="96" fill="#04121E" stroke="#22D3EE" strokeWidth="2" />

      {/* Orbital Ring */}
      <path d="M55 155 Q210 42 365 155" fill="none" stroke="#67E8F9" strokeWidth="2.5" strokeDasharray="8 4" opacity="0.75" />

      {/* Star streaks & cruising vessel */}
      <g className="animate-sword-soar">
        <line x1="65" y1="96" x2="150" y2="96" stroke="#22D3EE" strokeWidth="2" opacity="0.7" />
        <line x1="95" y1="104" x2="148" y2="104" stroke="#A5F3FC" strokeWidth="1.2" opacity="0.5" />
        <polygon points="154,96 226,90 250,98 222,106 154,102" fill="#ECFEFF" />
        <polygon points="175,90 194,78 212,92" fill="#22D3EE" />
      </g>
    </svg>
  );
}

function UrbanThrillerScene() {
  return (
    <svg viewBox="0 0 420 220" className="w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id="ut-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#1E1B4B" />
        </linearGradient>
      </defs>
      <rect width="420" height="220" fill="url(#ut-bg)" />

      {/* Sweeping Searchlight */}
      <g style={{ transformOrigin: '210px 220px' }} className="animate-spotlight-sweep">
        <polygon points="198,220 222,220 280,0 140,0" fill="#818CF8" opacity="0.22" />
      </g>

      {/* Skyline Blocks */}
      <rect x="42" y="102" width="54" height="118" fill="#090D1F" />
      <rect x="112" y="68" width="66" height="152" fill="#0B1126" />
      <rect x="200" y="88" width="58" height="132" fill="#090D1F" />
      <rect x="278" y="56" width="76" height="164" fill="#0B1126" />
      {/* Warm Lit Windows */}
      <g fill="#FBBF24" opacity="0.85">
        <rect x="126" y="84" width="10" height="6" />
        <rect x="148" y="84" width="10" height="6" />
        <rect x="126" y="104" width="10" height="6" />
        <rect x="296" y="76" width="12" height="6" />
        <rect x="322" y="96" width="12" height="6" />
        <rect x="216" y="114" width="10" height="6" />
      </g>

      {/* Falling Rain Streaks */}
      {[60, 115, 170, 225, 285, 345, 390].map((x, idx) => (
        <line
          key={x}
          x1={x}
          y1={10}
          x2={x - 10}
          y2={36}
          stroke="#A5B4FC"
          strokeWidth="1.4"
          className="animate-rain-fall"
          style={{ animationDelay: `${idx * 0.14}s` }}
        />
      ))}
    </svg>
  );
}

function GenreSceneArtwork({ styleId }: { styleId: GenreStyleId }) {
  switch (styleId) {
    case 'cultivation':
      return <CultivationScene />;
    case 'system_leveling':
      return <SystemLevelingScene />;
    case 'isekai':
      return <IsekaiScene />;
    case 'romance':
      return <RomanceScene />;
    case 'drama':
      return <DramaScene />;
    case 'dark_fantasy':
      return <DarkFantasyScene />;
    case 'scifi_opera':
      return <SciFiScene />;
    case 'urban_thriller':
      return <UrbanThrillerScene />;
    default: {
      const tpl = getStyleTemplate(styleId);
      const primary = tpl.palette.swatchHex;
      const glow = tpl.palette.darkSwatchHex;
      return (
        <svg viewBox="0 0 420 220" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="custom-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0C1017" />
              <stop offset="55%" stopColor={primary} stopOpacity="0.65" />
              <stop offset="100%" stopColor="#090B10" />
            </linearGradient>
          </defs>
          <rect width="420" height="220" fill="url(#custom-bg)" />
          <g className="animate-portal-spin" style={{ transformOrigin: '210px 110px' }} opacity="0.35">
            <circle cx="210" cy="110" r="76" fill="none" stroke={glow} strokeWidth="1.2" strokeDasharray="6 6" />
            <circle cx="210" cy="110" r="52" fill="none" stroke="#FFFFFF" strokeWidth="0.9" strokeDasharray="3 8" />
          </g>
          <g className="animate-float-a">
            <path d="M168 128 Q210 112 252 128 L252 140 Q210 124 168 140 Z" fill="#FFFFFF" opacity="0.22" />
            <path d="M210 66 L218 102 L254 110 L218 118 L210 154 L202 118 L166 110 L202 102 Z" fill={glow} opacity="0.88" />
          </g>
          <g className="animate-ember-rise">
            <circle cx="135" cy="140" r="3" fill={glow} />
            <circle cx="285" cy="130" r="2.5" fill="#FFFFFF" />
            <circle cx="235" cy="160" r="2" fill={glow} />
          </g>
        </svg>
      );
    }
  }
}

export function GenreTransitionOverlay({
  styleId,
  title,
  subtitle,
  onComplete,
}: GenreTransitionOverlayProps) {
  useEffect(() => {
    if (!styleId) return;
    soundEngine.playSfx('genreOpen');
    const timer = window.setTimeout(() => {
      onComplete();
    }, 2150);
    return () => window.clearTimeout(timer);
  }, [styleId, onComplete]);

  const template = styleId ? getStyleTemplate(styleId) : null;

  return (
    <AnimatePresence>
      {styleId && template && (
        <motion.div
          key={styleId}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          onClick={onComplete}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/82 backdrop-blur-md cursor-pointer"
          role="status"
          aria-live="polite"
        >
          {/* Editorial Masked Curtain Reveal (Transitions.dev-inspired) */}
          <motion.div
            initial={{
              scale: 0.92,
              opacity: 0,
              y: 18,
              clipPath: 'inset(10% 4% 10% 4% round 24px)',
            }}
            animate={{
              scale: 1,
              opacity: 1,
              y: 0,
              clipPath: 'inset(0% 0% 0% 0% round 16px)',
            }}
            exit={{
              scale: 0.97,
              opacity: 0,
              y: -12,
              clipPath: 'inset(0% 0% 18% 0% round 20px)',
            }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-lg rounded-2xl overflow-hidden border border-white/15 bg-[#0F1219] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Animated 2-second Genre Scene with Soft Iris Zoom */}
            <motion.div
              initial={{ scale: 1.08 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="relative h-52 sm:h-56 w-full overflow-hidden"
            >
              <GenreSceneArtwork styleId={styleId} />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#0F1219] via-transparent to-black/25"
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={onComplete}
                className="absolute top-3 right-3 px-2.5 py-1 text-[11px] font-medium rounded-md bg-black/45 hover:bg-black/70 text-white/90 transition-colors cursor-pointer"
              >
                Skip
              </button>
            </motion.div>

            {/* Caption & Progress Bar */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="px-6 py-5 space-y-3"
            >
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <span
                  className="w-3.5 h-2 rounded-xs shrink-0"
                  style={{ backgroundColor: template.palette.darkSwatchHex }}
                  aria-hidden="true"
                />
                <span className="font-medium text-zinc-200">{template.name}</span>
              </div>

              <div>
                <h2 className="font-display text-2xl font-semibold text-white">
                  {title || template.name}
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  {subtitle || template.tagline}
                </p>
              </div>

              <div className="h-1 w-full rounded-full bg-zinc-800 overflow-hidden">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 2.05, ease: 'linear' }}
                  style={{
                    transformOrigin: 'left center',
                    backgroundColor: template.palette.darkSwatchHex,
                  }}
                  className="h-full w-full"
                />
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
