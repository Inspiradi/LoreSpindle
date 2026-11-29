import { LiveAtmosphereCanvas } from './LiveAtmosphereCanvas';

interface AmbientBackgroundProps {
  accentHex?: string;
  liveAtmosphere?: boolean;
  theme?: 'light' | 'dark';
}

interface FloatingRelic {
  id: string;
  kind: 'book' | 'sword' | 'artifact' | 'heart' | 'glasses' | 'atk' | 'quill' | 'crown';
  top: string;
  left: string;
  size: number;
  anim: 'animate-float-a' | 'animate-float-b' | 'animate-float-c';
  delay: string;
  rotate: number;
  hideOnMobile?: boolean;
}

const FLOATING_RELICS: FloatingRelic[] = [
  { id: 'r1', kind: 'book', top: '7%', left: '4%', size: 42, anim: 'animate-float-a', delay: '0s', rotate: -10 },
  { id: 'r2', kind: 'sword', top: '12%', left: '89%', size: 44, anim: 'animate-float-b', delay: '1.2s', rotate: 18 },
  { id: 'r3', kind: 'heart', top: '26%', left: '93%', size: 32, anim: 'animate-float-c', delay: '2.1s', rotate: 12, hideOnMobile: true },
  { id: 'r4', kind: 'artifact', top: '34%', left: '2.5%', size: 36, anim: 'animate-float-b', delay: '0.6s', rotate: -6, hideOnMobile: true },
  { id: 'r5', kind: 'glasses', top: '52%', left: '91%', size: 44, anim: 'animate-float-a', delay: '1.8s', rotate: -8 },
  { id: 'r6', kind: 'atk', top: '63%', left: '3.5%', size: 48, anim: 'animate-float-c', delay: '2.8s', rotate: 6 },
  { id: 'r7', kind: 'quill', top: '78%', left: '92%', size: 38, anim: 'animate-float-b', delay: '0.9s', rotate: -15, hideOnMobile: true },
  { id: 'r8', kind: 'crown', top: '86%', left: '5%', size: 36, anim: 'animate-float-a', delay: '3.2s', rotate: 8, hideOnMobile: true },
  { id: 'r9', kind: 'heart', top: '44%', left: '48%', size: 26, anim: 'animate-float-c', delay: '4.1s', rotate: -14, hideOnMobile: true },
  { id: 'r10', kind: 'book', top: '74%', left: '46%', size: 34, anim: 'animate-float-b', delay: '1.5s', rotate: 9, hideOnMobile: true },
  { id: 'r11', kind: 'sword', top: '18%', left: '54%', size: 30, anim: 'animate-float-a', delay: '2.4s', rotate: -24, hideOnMobile: true },
  { id: 'r12', kind: 'artifact', top: '90%', left: '78%', size: 32, anim: 'animate-float-c', delay: '0.4s', rotate: 15 },
];

function RelicSvg({ kind, size }: { kind: FloatingRelic['kind']; size: number }) {
  switch (kind) {
    case 'book':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 12c6-2 12-1 18 3 6-4 12-5 18-3v24c-6-2-12-1-18 3-6-4-12-5-18-3V12z" />
          <path d="M24 15v24" />
          <path d="M11 19h7M11 25h7M30 19h7M30 25h7" opacity="0.65" />
        </svg>
      );
    case 'sword':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M36 8l4 4-20 20-5-5L35 7z" />
          <path d="M12 24l12 12" />
          <path d="M15 33l-6 6" />
          <circle cx="8" cy="40" r="2" />
          <path d="M24 20l6-6" opacity="0.55" />
        </svg>
      );
    case 'artifact':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="24 4 38 18 24 44 10 18 24 4" />
          <path d="M10 18h28M24 4l-6 14 6 26 6-26-6-14z" opacity="0.6" />
          <circle cx="24" cy="18" r="2.2" fill="currentColor" opacity="0.5" />
        </svg>
      );
    case 'heart':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M24 40S8 29.5 8 17.8C8 12.2 12.4 8 17.5 8c3.2 0 5.4 1.7 6.5 3.8C25.1 9.7 27.3 8 30.5 8 35.6 8 40 12.2 40 17.8 40 29.5 24 40 24 40z" />
          <path d="M15 16c0-2 1.4-3.5 3.4-3.5" opacity="0.6" />
        </svg>
      );
    case 'glasses':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="14" cy="26" r="8" />
          <circle cx="34" cy="26" r="8" />
          <path d="M22 25c1.3-1.3 2.7-1.3 4 0" />
          <path d="M6 25l3-10M42 25l-3-10" opacity="0.65" />
        </svg>
      );
    case 'atk':
      return (
        <svg width={size} height={size} viewBox="0 0 56 40" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="8 6 48 6 53 20 48 34 8 34 3 20" />
          <text
            x="28"
            y="24"
            textAnchor="middle"
            fill="currentColor"
            stroke="none"
            fontSize="11"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
            letterSpacing="1.5"
          >
            ATK+
          </text>
        </svg>
      );
    case 'quill':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M39 9C27 10 17 19 13 33l-4 6 6-4c14-4 23-14 24-26z" />
          <path d="M13 33L33 13" opacity="0.6" />
          <path d="M22 24h7M18 28h6" opacity="0.5" />
        </svg>
      );
    case 'crown':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 34L5 15l11 8 8-12 8 12 11-8-3 19H8z" />
          <path d="M9 38h30" opacity="0.65" />
        </svg>
      );
  }
}

export function AmbientBackground({
  accentHex = '#0F766E',
  liveAtmosphere = false,
  theme = 'light',
}: AmbientBackgroundProps) {
  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none"
      aria-hidden="true"
    >
      {/* Optional battery-conscious WebGL atmospheric mist shader (off by default) */}
      {liveAtmosphere && (
        <LiveAtmosphereCanvas accentHex={accentHex} theme={theme} />
      )}

      {/* Subtle atmospheric glow orbs (dramatic in dark mode, warm subtle wash in light mode) */}
      <div
        className="absolute -top-32 -left-24 w-[480px] h-[480px] rounded-full blur-[120px] opacity-[0.09] dark:opacity-[0.16] transition-colors duration-700"
        style={{ backgroundColor: accentHex }}
      />
      <div
        className="absolute top-1/3 -right-32 w-[460px] h-[460px] rounded-full blur-[130px] opacity-[0.07] dark:opacity-[0.13] transition-colors duration-700"
        style={{ backgroundColor: accentHex === '#0F766E' ? '#DB2777' : accentHex }}
      />
      <div
        className="absolute -bottom-32 left-1/3 w-[420px] h-[420px] rounded-full blur-[130px] opacity-[0.06] dark:opacity-[0.11] transition-colors duration-700"
        style={{ backgroundColor: '#4338CA' }}
      />

      {/* Subtle architectural dot pattern */}
      <div
        className="absolute inset-0 opacity-[0.28] dark:opacity-[0.16]"
        style={{
          backgroundImage:
            'radial-gradient(circle, currentColor 0.75px, transparent 0.75px)',
          backgroundSize: '36px 36px',
        }}
      />

      {/* Whisper-subtle tactile paper & film grain overlay */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.032] dark:opacity-[0.045] mix-blend-multiply dark:mix-blend-screen"
        xmlns="http://www.w3.org/2000/svg"
      >
        <filter id="lorespindle-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.78"
            numOctaves="2"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#lorespindle-grain)" />
      </svg>

      {/* Floating Storytelling Relics */}
      {FLOATING_RELICS.map((relic) => (
        <div
          key={relic.id}
          className={`absolute text-stone-400/35 dark:text-zinc-400/20 ${relic.anim} ${
            relic.hideOnMobile ? 'hidden md:block' : 'block'
          }`}
          style={{
            top: relic.top,
            left: relic.left,
            animationDelay: relic.delay,
          }}
        >
          <div style={{ transform: `rotate(${relic.rotate}deg)` }}>
            <RelicSvg kind={relic.kind} size={relic.size} />
          </div>
        </div>
      ))}
    </div>
  );
}
