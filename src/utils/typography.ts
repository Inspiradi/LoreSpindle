import type { TypographyConfig } from '../types/story';

export interface FontOption {
  id: string;
  name: string;
  vibe: string;
  cssValue: string;
  googleFamily?: string;
}

export interface FontPairingPreset {
  id: string;
  name: string;
  note: string;
  serifId: string;
  sansId: string;
  monoId: string;
}

export const SERIF_FONTS: FontOption[] = [
  {
    id: 'fraunces',
    name: 'Fraunces',
    vibe: 'Editorial Ink',
    cssValue: '"Fraunces", Georgia, serif',
    googleFamily: 'Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700',
  },
  {
    id: 'playfair',
    name: 'Playfair Display',
    vibe: 'Classic Novel',
    cssValue: '"Playfair Display", Georgia, serif',
    googleFamily: 'Playfair+Display:ital,wght@0,500;0,600;0,700;1,500',
  },
  {
    id: 'cormorant',
    name: 'Cormorant Garamond',
    vibe: 'Folio & Fantasy',
    cssValue: '"Cormorant Garamond", Georgia, serif',
    googleFamily: 'Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500',
  },
  {
    id: 'lora',
    name: 'Lora',
    vibe: 'Warm Literary',
    cssValue: '"Lora", Georgia, serif',
    googleFamily: 'Lora:ital,wght@0,500;0,600;0,700;1,500',
  },
  {
    id: 'source_serif',
    name: 'Source Serif 4',
    vibe: 'Modern Press',
    cssValue: '"Source Serif 4", Georgia, serif',
    googleFamily: 'Source+Serif+4:ital,opsz,wght@0,8..60,500;0,8..60,600;0,8..60,700;1,8..60,500',
  },
];

export const SANS_FONTS: FontOption[] = [
  {
    id: 'plus_jakarta',
    name: 'Plus Jakarta Sans',
    vibe: 'Studio Crisp',
    cssValue: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
    googleFamily: 'Plus+Jakarta+Sans:wght@400;500;600;700',
  },
  {
    id: 'dm_sans',
    name: 'DM Sans',
    vibe: 'Clean Editorial',
    cssValue: '"DM Sans", ui-sans-serif, system-ui, sans-serif',
    googleFamily: 'DM+Sans:wght@400;500;600;700',
  },
  {
    id: 'manrope',
    name: 'Manrope',
    vibe: 'Modern Geometric',
    cssValue: '"Manrope", ui-sans-serif, system-ui, sans-serif',
    googleFamily: 'Manrope:wght@400;500;600;700',
  },
  {
    id: 'outfit',
    name: 'Outfit',
    vibe: 'Contemporary Soft',
    cssValue: '"Outfit", ui-sans-serif, system-ui, sans-serif',
    googleFamily: 'Outfit:wght@400;500;600;700',
  },
  {
    id: 'bricolage',
    name: 'Bricolage Grotesque',
    vibe: 'Expressive Indie',
    cssValue: '"Bricolage Grotesque", ui-sans-serif, system-ui, sans-serif',
    googleFamily: 'Bricolage+Grotesque:wght@400;500;600;700',
  },
];

export const MONO_FONTS: FontOption[] = [
  {
    id: 'ibm_plex',
    name: 'IBM Plex Mono',
    vibe: 'Editorial Data',
    cssValue: '"IBM Plex Mono", ui-monospace, SFMono-Regular, monospace',
    googleFamily: 'IBM+Plex+Mono:wght@400;500;600',
  },
  {
    id: 'jetbrains',
    name: 'JetBrains Mono',
    vibe: 'Crisp Tabular',
    cssValue: '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace',
    googleFamily: 'JetBrains+Mono:wght@400;500;600',
  },
  {
    id: 'fira_code',
    name: 'Fira Code',
    vibe: 'Technical Sharp',
    cssValue: '"Fira Code", ui-monospace, SFMono-Regular, monospace',
    googleFamily: 'Fira+Code:wght@400;500;600',
  },
  {
    id: 'space_mono',
    name: 'Space Mono',
    vibe: 'Typewriter Print',
    cssValue: '"Space Mono", ui-monospace, SFMono-Regular, monospace',
    googleFamily: 'Space+Mono:wght@400;700',
  },
];

export const FONT_PAIRING_PRESETS: FontPairingPreset[] = [
  {
    id: 'studio_classic',
    name: 'Studio Classic',
    note: 'Fraunces · Plus Jakarta · IBM Plex',
    serifId: 'fraunces',
    sansId: 'plus_jakarta',
    monoId: 'ibm_plex',
  },
  {
    id: 'novel_folio',
    name: 'Novel Folio',
    note: 'Playfair · DM Sans · JetBrains',
    serifId: 'playfair',
    sansId: 'dm_sans',
    monoId: 'jetbrains',
  },
  {
    id: 'high_fantasy',
    name: 'High Fantasy',
    note: 'Cormorant · Manrope · IBM Plex',
    serifId: 'cormorant',
    sansId: 'manrope',
    monoId: 'ibm_plex',
  },
  {
    id: 'warm_manuscript',
    name: 'Warm Manuscript',
    note: 'Lora · Outfit · Space Mono',
    serifId: 'lora',
    sansId: 'outfit',
    monoId: 'space_mono',
  },
  {
    id: 'indie_press',
    name: 'Indie Press',
    note: 'Source Serif · Bricolage · Fira',
    serifId: 'source_serif',
    sansId: 'bricolage',
    monoId: 'fira_code',
  },
];

export const DEFAULT_TYPOGRAPHY: TypographyConfig = {
  serifId: 'fraunces',
  sansId: 'plus_jakarta',
  monoId: 'ibm_plex',
};

const TYPOGRAPHY_STORAGE_KEY = 'storyloom_typography_v1';
const DYNAMIC_FONT_LINK_ID = 'lorespindle-dynamic-fonts';
const PREVIEW_FONT_LINK_ID = 'lorespindle-preview-fonts';

export function getFontOption(list: FontOption[], id: string): FontOption {
  return list.find((f) => f.id === id) ?? list[0];
}

export function loadTypography(): TypographyConfig {
  try {
    const raw = localStorage.getItem(TYPOGRAPHY_STORAGE_KEY);
    if (!raw) return DEFAULT_TYPOGRAPHY;
    const parsed = JSON.parse(raw);
    return {
      serifId: SERIF_FONTS.some((f) => f.id === parsed?.serifId)
        ? parsed.serifId
        : DEFAULT_TYPOGRAPHY.serifId,
      sansId: SANS_FONTS.some((f) => f.id === parsed?.sansId)
        ? parsed.sansId
        : DEFAULT_TYPOGRAPHY.sansId,
      monoId: MONO_FONTS.some((f) => f.id === parsed?.monoId)
        ? parsed.monoId
        : DEFAULT_TYPOGRAPHY.monoId,
    };
  } catch {
    return DEFAULT_TYPOGRAPHY;
  }
}

export function saveTypography(config: TypographyConfig): void {
  try {
    localStorage.setItem(TYPOGRAPHY_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // ignore storage errors
  }
}

function injectFontStylesheet(linkId: string, families: string[]): void {
  if (typeof document === 'undefined' || families.length === 0) return;
  const href = `https://fonts.googleapis.com/css2?${families
    .map((f) => `family=${f}`)
    .join('&')}&display=swap`;
  let link = document.getElementById(linkId) as HTMLLinkElement | null;
  if (link) {
    if (link.href !== href) {
      link.href = href;
    }
    return;
  }
  link = document.createElement('link');
  link.id = linkId;
  link.rel = 'stylesheet';
  link.href = href;
  document.head.appendChild(link);
}

/** Preloads all selectable font families when the user opens the font picker so previews render live. */
export function preloadAllPreviewFonts(): void {
  const families = [
    ...SERIF_FONTS,
    ...SANS_FONTS,
    ...MONO_FONTS,
  ]
    .map((f) => f.googleFamily)
    .filter((f): f is string => Boolean(f));
  injectFontStylesheet(PREVIEW_FONT_LINK_ID, families);
}

/** Updates CSS root variables (--font-serif, --font-sans, --font-mono) and ensures chosen fonts are loaded. */
export function applyTypography(config: TypographyConfig): void {
  if (typeof document === 'undefined') return;
  const serif = getFontOption(SERIF_FONTS, config.serifId);
  const sans = getFontOption(SANS_FONTS, config.sansId);
  const mono = getFontOption(MONO_FONTS, config.monoId);

  const nonDefaultFamilies = [serif, sans, mono]
    .filter(
      (f) =>
        f.id !== DEFAULT_TYPOGRAPHY.serifId &&
        f.id !== DEFAULT_TYPOGRAPHY.sansId &&
        f.id !== DEFAULT_TYPOGRAPHY.monoId
    )
    .map((f) => f.googleFamily)
    .filter((f): f is string => Boolean(f));

  if (nonDefaultFamilies.length > 0) {
    injectFontStylesheet(DYNAMIC_FONT_LINK_ID, nonDefaultFamilies);
  }

  const root = document.documentElement.style;
  root.setProperty('--font-serif', serif.cssValue);
  root.setProperty('--font-sans', sans.cssValue);
  root.setProperty('--font-mono', mono.cssValue);
}
