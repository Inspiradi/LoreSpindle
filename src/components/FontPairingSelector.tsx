import { useEffect } from 'react';
import { Check, RotateCcw, Type } from 'lucide-react';
import type { TypographyConfig } from '../types/story';
import {
  DEFAULT_TYPOGRAPHY,
  FONT_PAIRING_PRESETS,
  MONO_FONTS,
  SANS_FONTS,
  SERIF_FONTS,
  getFontOption,
  preloadAllPreviewFonts,
} from '../utils/typography';

interface FontPairingSelectorProps {
  typography: TypographyConfig;
  onChange: (next: TypographyConfig) => void;
  compact?: boolean;
}

export function FontPairingSelector({
  typography,
  onChange,
  compact = false,
}: FontPairingSelectorProps) {
  useEffect(() => {
    preloadAllPreviewFonts();
  }, []);

  const isDefault =
    typography.serifId === DEFAULT_TYPOGRAPHY.serifId &&
    typography.sansId === DEFAULT_TYPOGRAPHY.sansId &&
    typography.monoId === DEFAULT_TYPOGRAPHY.monoId;

  const activeSerif = getFontOption(SERIF_FONTS, typography.serifId);
  const activeSans = getFontOption(SANS_FONTS, typography.sansId);
  const activeMono = getFontOption(MONO_FONTS, typography.monoId);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-900 dark:text-zinc-100">
            <Type className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
            Typography & Font Pairings
          </h3>
          <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
            Choose a curated pairing or mix serif, sans-serif, and monospace faces to update the entire studio live.
          </p>
        </div>

        {!isDefault && (
          <button
            type="button"
            onClick={() => onChange(DEFAULT_TYPOGRAPHY)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium rounded-lg border border-stone-200 dark:border-zinc-700 text-stone-600 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3 h-3" />
            Reset Default
          </button>
        )}
      </div>

      {/* Curated 1-Click Pairing Presets */}
      <div
        className={`grid grid-cols-1 ${
          compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-5'
        } gap-2.5`}
      >
        {FONT_PAIRING_PRESETS.map((preset) => {
          const active =
            typography.serifId === preset.serifId &&
            typography.sansId === preset.sansId &&
            typography.monoId === preset.monoId;
          const presetSerif = getFontOption(SERIF_FONTS, preset.serifId);
          const presetSans = getFontOption(SANS_FONTS, preset.sansId);

          return (
            <button
              key={preset.id}
              type="button"
              onClick={() =>
                onChange({
                  serifId: preset.serifId,
                  sansId: preset.sansId,
                  monoId: preset.monoId,
                })
              }
              aria-pressed={active}
              className={`group text-left rounded-lg border p-3 transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                active
                  ? 'border-teal-700/60 dark:border-teal-400/60 bg-teal-50/70 dark:bg-teal-950/35 ring-1 ring-teal-700/20 dark:ring-teal-400/20'
                  : 'border-stone-200 dark:border-zinc-800 bg-stone-50/60 dark:bg-zinc-900/50 hover:border-stone-300 dark:hover:border-zinc-700 hover:bg-white dark:hover:bg-zinc-900'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className="text-xl font-semibold leading-none text-stone-900 dark:text-zinc-50"
                  style={{ fontFamily: presetSerif.cssValue }}
                >
                  Aa
                </span>
                {active && (
                  <Check className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />
                )}
              </div>
              <div>
                <div
                  className="text-xs font-semibold text-stone-900 dark:text-zinc-100 leading-snug"
                  style={{ fontFamily: presetSans.cssValue }}
                >
                  {preset.name}
                </div>
                <div className="text-[10px] text-stone-500 dark:text-zinc-400 mt-0.5 truncate">
                  {preset.note}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Individual Root Variable Selectors */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <label className="block space-y-1">
          <span className="flex items-center justify-between text-[11px] font-semibold text-stone-600 dark:text-zinc-300">
            <span>Display & Serif</span>
            <span className="font-mono text-[10px] font-normal text-stone-400 dark:text-zinc-500">
              {activeSerif.vibe}
            </span>
          </span>
          <select
            value={typography.serifId}
            onChange={(e) => onChange({ ...typography, serifId: e.target.value })}
            aria-label="Serif display font"
            className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-xs font-medium text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-teal-600/40 cursor-pointer"
          >
            {SERIF_FONTS.map((font) => (
              <option key={font.id} value={font.id}>
                {font.name} — {font.vibe}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="flex items-center justify-between text-[11px] font-semibold text-stone-600 dark:text-zinc-300">
            <span>Body & Sans-Serif</span>
            <span className="font-mono text-[10px] font-normal text-stone-400 dark:text-zinc-500">
              {activeSans.vibe}
            </span>
          </span>
          <select
            value={typography.sansId}
            onChange={(e) => onChange({ ...typography, sansId: e.target.value })}
            aria-label="Sans-serif interface font"
            className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-xs font-medium text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-teal-600/40 cursor-pointer"
          >
            {SANS_FONTS.map((font) => (
              <option key={font.id} value={font.id}>
                {font.name} — {font.vibe}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="flex items-center justify-between text-[11px] font-semibold text-stone-600 dark:text-zinc-300">
            <span>Metrics & Monospace</span>
            <span className="font-mono text-[10px] font-normal text-stone-400 dark:text-zinc-500">
              {activeMono.vibe}
            </span>
          </span>
          <select
            value={typography.monoId}
            onChange={(e) => onChange({ ...typography, monoId: e.target.value })}
            aria-label="Monospace metrics font"
            className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-xs font-medium text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-teal-600/40 cursor-pointer"
          >
            {MONO_FONTS.map((font) => (
              <option key={font.id} value={font.id}>
                {font.name} — {font.vibe}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Live Specimen Strip */}
      <div className="pt-3 border-t border-stone-100 dark:border-zinc-800/80 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
        <div className="space-y-0.5 min-w-0">
          <div className="font-display text-base font-semibold text-stone-900 dark:text-zinc-50 truncate">
            Chapter IV — The Lantern Above the Cloud Sea
          </div>
          <p className="text-xs text-stone-600 dark:text-zinc-400 truncate">
            Every arc, secret bond, and character turning point stays clear at a glance.
          </p>
        </div>
        <div className="font-mono tabular-nums text-[11px] text-stone-500 dark:text-zinc-400 shrink-0">
          Ch. 48 · 42,600 words · 53%
        </div>
      </div>
    </div>
  );
}
