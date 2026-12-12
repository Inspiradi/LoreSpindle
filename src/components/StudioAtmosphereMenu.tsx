import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Music,
  Volume2,
  VolumeX,
  Sparkles,
  SlidersHorizontal,
  BatteryCharging,
  Layers,
} from 'lucide-react';
import type { GenreStyleId } from '../types/story';
import type { StudioSensoryPrefs } from '../utils/studioPrefs';
import { getSoundscapeLabel } from '../utils/soundEngine';

interface StudioAtmosphereMenuProps {
  prefs: StudioSensoryPrefs;
  genreId: GenreStyleId | 'library';
  compact?: boolean;
  align?: 'left' | 'right';
  direction?: 'down' | 'up';
  onChange: (next: StudioSensoryPrefs) => void;
}

export function StudioAtmosphereMenu({
  prefs,
  genreId,
  compact = false,
  align = 'right',
  direction = 'down',
  onChange,
}: StudioAtmosphereMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const anyActive = prefs.musicEnabled || prefs.sfxEnabled || prefs.liveAtmosphere;
  const anyAudio = prefs.musicEnabled || prefs.sfxEnabled;
  const soundscapeName = getSoundscapeLabel(genreId);

  const toggleMusic = () =>
    onChange({ ...prefs, musicEnabled: !prefs.musicEnabled });
  const toggleSfx = () => onChange({ ...prefs, sfxEnabled: !prefs.sfxEnabled });
  const toggleAtmosphere = () =>
    onChange({ ...prefs, liveAtmosphere: !prefs.liveAtmosphere });
  const toggleParallax = () =>
    onChange({ ...prefs, parallaxDepth: !prefs.parallaxDepth });

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Sound, music, and live atmosphere settings"
        title="Music, Sound FX & Live Atmosphere"
        className={`relative inline-flex items-center gap-1.5 rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
          compact ? 'px-2 py-1.5 text-[11px]' : 'px-3 py-2 text-xs'
        } font-medium ${
          open || anyActive
            ? 'border-teal-700/45 dark:border-teal-400/45 bg-teal-50/85 dark:bg-teal-950/45 text-teal-800 dark:text-teal-200'
            : 'border-stone-200 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/90 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800'
        }`}
      >
        {anyAudio ? (
          <Music className={compact ? 'w-3.5 h-3.5' : 'w-3.5 h-3.5'} />
        ) : prefs.liveAtmosphere ? (
          <Sparkles className="w-3.5 h-3.5" />
        ) : (
          <VolumeX className="w-3.5 h-3.5 opacity-75" />
        )}
        <span>{compact ? 'Audio' : 'Sound & FX'}</span>
        {anyActive && (
          <span
            className="w-1.5 h-1.5 rounded-full bg-teal-600 dark:bg-teal-400 shrink-0"
            aria-hidden="true"
          />
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: direction === 'up' ? 8 : -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: direction === 'up' ? 6 : -6, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className={`absolute z-50 w-72 sm:w-80 rounded-xl border border-stone-200 dark:border-zinc-700 bg-white/98 dark:bg-[#151923]/98 backdrop-blur-md text-stone-900 dark:text-zinc-100 shadow-2xl p-4 space-y-3.5 ${
              align === 'right' ? 'right-0' : 'left-0'
            } ${direction === 'up' ? 'bottom-full mb-2' : 'top-full mt-2'}`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-900 dark:text-zinc-100">
                <SlidersHorizontal className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                Studio Sound &amp; Atmosphere
              </div>
              {anyAudio && (
                <button
                  type="button"
                  onClick={() =>
                    onChange({ ...prefs, musicEnabled: false, sfxEnabled: false })
                  }
                  className="text-[11px] font-medium text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100 cursor-pointer"
                >
                  Mute All
                </button>
              )}
            </div>

            {/* Ambient Music Toggle */}
            <div className="rounded-lg border border-stone-200/80 dark:border-zinc-800 bg-stone-50/70 dark:bg-zinc-900/50 p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-900 dark:text-zinc-100">
                    <Music className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />
                    Ambient Music
                  </div>
                  <p className="text-[11px] text-stone-500 dark:text-zinc-400 truncate mt-0.5">
                    {soundscapeName} · Generated locally
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={prefs.musicEnabled}
                  onClick={toggleMusic}
                  className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                    prefs.musicEnabled
                      ? 'bg-teal-600 dark:bg-teal-500'
                      : 'bg-stone-300 dark:bg-zinc-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                      prefs.musicEnabled ? 'translate-x-5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {prefs.musicEnabled && (
                <label className="flex items-center gap-2.5 pt-1 text-[11px] text-stone-500 dark:text-zinc-400">
                  <span className="shrink-0">Volume</span>
                  <input
                    type="range"
                    min={0.1}
                    max={1}
                    step={0.05}
                    value={prefs.musicVolume}
                    onChange={(e) =>
                      onChange({
                        ...prefs,
                        musicVolume: Number(e.target.value),
                      })
                    }
                    className="flex-1 accent-teal-600 dark:accent-teal-400 cursor-pointer"
                  />
                  <span className="font-mono tabular-nums w-8 text-right">
                    {Math.round(prefs.musicVolume * 100)}%
                  </span>
                </label>
              )}
            </div>

            {/* Tactile Sound FX Toggle */}
            <div className="rounded-lg border border-stone-200/80 dark:border-zinc-800 bg-stone-50/70 dark:bg-zinc-900/50 p-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-900 dark:text-zinc-100">
                  {prefs.sfxEnabled ? (
                    <Volume2 className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5 text-stone-400 dark:text-zinc-500 shrink-0" />
                  )}
                  Sound FX
                </div>
                <p className="text-[11px] text-stone-500 dark:text-zinc-400 mt-0.5">
                  Card deck fan/deal, tabs &amp; timeline chimes
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={prefs.sfxEnabled}
                onClick={toggleSfx}
                className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  prefs.sfxEnabled
                    ? 'bg-teal-600 dark:bg-teal-500'
                    : 'bg-stone-300 dark:bg-zinc-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                    prefs.sfxEnabled ? 'translate-x-5' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Optional Live WebGL Shader Atmosphere Toggle */}
            <div className="rounded-lg border border-stone-200/80 dark:border-zinc-800 bg-stone-50/70 dark:bg-zinc-900/50 p-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-900 dark:text-zinc-100">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  Live Shader Atmosphere
                </div>
                <p className="text-[11px] text-stone-500 dark:text-zinc-400 mt-0.5 inline-flex items-center gap-1">
                  <BatteryCharging className="w-3 h-3 shrink-0 opacity-75" />
                  <span>Optional GPU mist · Off saves battery</span>
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={prefs.liveAtmosphere}
                onClick={toggleAtmosphere}
                className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  prefs.liveAtmosphere
                    ? 'bg-amber-600 dark:bg-amber-500'
                    : 'bg-stone-300 dark:bg-zinc-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                    prefs.liveAtmosphere ? 'translate-x-5' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* 2.5D Multi-Plane Parallax Toggle */}
            <div className="rounded-lg border border-stone-200/80 dark:border-zinc-800 bg-stone-50/70 dark:bg-zinc-900/50 p-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-900 dark:text-zinc-100">
                  <Layers className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />
                  2.5D Depth Parallax
                </div>
                <p className="text-[11px] text-stone-500 dark:text-zinc-400 mt-0.5">
                  Multi-plane diorama motion on hero &amp; banners
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={prefs.parallaxDepth}
                onClick={toggleParallax}
                className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  prefs.parallaxDepth
                    ? 'bg-teal-600 dark:bg-teal-500'
                    : 'bg-stone-300 dark:bg-zinc-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                    prefs.parallaxDepth ? 'translate-x-5' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
