import { useRef, useState, type ReactNode, type CSSProperties } from 'react';

interface SpotlightCardProps {
  accentHex: string;
  darkAccentHex?: string;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
}

const HOVER_PARTICLES = [
  { id: 'p1', left: '14%', top: '76%', size: 3.5, dur: '2.1s', delay: '0s', drift: '10px' },
  { id: 'p2', left: '28%', top: '84%', size: 2.5, dur: '2.6s', delay: '0.35s', drift: '-12px' },
  { id: 'p3', left: '42%', top: '70%', size: 4, dur: '1.9s', delay: '0.15s', drift: '8px' },
  { id: 'p4', left: '58%', top: '82%', size: 3, dur: '2.4s', delay: '0.55s', drift: '-8px' },
  { id: 'p5', left: '72%', top: '74%', size: 3.5, dur: '2.2s', delay: '0.25s', drift: '14px' },
  { id: 'p6', left: '84%', top: '80%', size: 2.5, dur: '2.8s', delay: '0.65s', drift: '-10px' },
  { id: 'p7', left: '22%', top: '52%', size: 2.5, dur: '2.5s', delay: '0.9s', drift: '6px' },
  { id: 'p8', left: '64%', top: '48%', size: 3, dur: '2.0s', delay: '0.75s', drift: '-12px' },
  { id: 'p9', left: '48%', top: '60%', size: 2.5, dur: '2.7s', delay: '1.1s', drift: '11px' },
  { id: 'p10', left: '80%', top: '55%', size: 3.5, dur: '2.3s', delay: '0.45s', drift: '-6px' },
];

export function SpotlightCard({
  accentHex,
  darkAccentHex,
  className = '',
  children,
  onClick,
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [coords, setCoords] = useState({ x: 50, y: 50 });

  const glowColor = darkAccentHex || accentHex;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    setCoords({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onMouseMove={handleMouseMove}
      className={`group/spot relative rounded-xl border border-stone-200/90 dark:border-zinc-800 bg-white/95 dark:bg-[#13161D]/95 backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-stone-300 dark:hover:border-zinc-700 hover:shadow-lg dark:hover:shadow-[0_14px_38px_-14px_rgba(0,0,0,0.85)] overflow-hidden ${className}`}
    >
      {/* Light-mode subtle warm sheen spotlight */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-200 dark:hidden"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(280px circle at ${coords.x}px ${coords.y}px, ${accentHex}18, transparent 70%)`,
        }}
        aria-hidden="true"
      />

      {/* Dark-mode dramatic luminous spotlight beam */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-200 hidden dark:block"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(320px circle at ${coords.x}px ${coords.y}px, ${glowColor}34, ${accentHex}12 42%, transparent 74%)`,
        }}
        aria-hidden="true"
      />

      {/* Illuminated animated border beam shimmer on hover in dark mode */}
      <div
        className="pointer-events-none absolute inset-0 rounded-xl p-[1.25px] transition-opacity duration-300 hidden dark:block"
        style={{
          opacity: hovered ? 1 : 0,
          WebkitMask:
            'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
        }}
        aria-hidden="true"
      >
        <div
          className="absolute left-1/2 top-1/2 h-[220%] w-[220%] animate-border-beam"
          style={{
            background: `conic-gradient(from 0deg, transparent 0deg, transparent 250deg, ${glowColor}CC 305deg, #FDE68ACC 330deg, transparent 360deg)`,
          }}
        />
      </div>

      {/* Subtle static inner rim glow on hover in dark mode */}
      <div
        className="pointer-events-none absolute inset-0 rounded-xl transition-opacity duration-200 hidden dark:block"
        style={{
          opacity: hovered ? 0.65 : 0,
          boxShadow: `inset 0 0 0 1px ${glowColor}44`,
        }}
        aria-hidden="true"
      />

      {/* Dramatic floating light particles inside the spotlight on hover */}
      {hovered && (
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden z-10"
          aria-hidden="true"
        >
          {HOVER_PARTICLES.map((p) => (
            <span
              key={p.id}
              className="absolute rounded-full animate-particle-up opacity-0 dark:opacity-100"
              style={
                {
                  left: p.left,
                  top: p.top,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  backgroundColor: glowColor,
                  boxShadow: `0 0 8px 2px ${glowColor}AA`,
                  '--dur': p.dur,
                  '--delay': p.delay,
                  '--drift-x': p.drift,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Card actual content */}
      <div className="relative z-20 flex flex-col h-full">{children}</div>
    </div>
  );
}
