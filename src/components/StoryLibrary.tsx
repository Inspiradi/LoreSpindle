import { useState, useRef, useMemo, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { toast } from 'sonner';
import {
  Plus,
  Search,
  ArrowRight,
  Copy,
  Trash2,
  Edit3,
  Download,
  Upload,
  RotateCcw,
  SlidersHorizontal,
  Play,
  X,
  Type,
  ChevronDown,
  Layers,
  LayoutGrid,
} from 'lucide-react';
import type {
  GenreStyleId,
  Story,
  StyleTemplate,
  TypographyConfig,
} from '../types/story';
import { getAllStyleTemplates, getStyleTemplate } from '../data/styleTemplates';
import {
  createBackupBundle,
  exportJsonDownload,
  getLastBackupAt,
  getStorageUsageStats,
  parseImportedBackup,
  recordBackupNow,
} from '../utils/storage';
import { computeStoryProgress } from '../utils/storyProgress';
import {
  FONT_PAIRING_PRESETS,
  SERIF_FONTS,
  SANS_FONTS,
  getFontOption,
} from '../utils/typography';
import { ThemeToggle } from './ThemeToggle';
import { AmbientBackground } from './AmbientBackground';
import { SpotlightCard } from './SpotlightCard';
import { TagExplorerSection } from './TagExplorerSection';
import { SaveSyncIndicator } from './SaveSyncIndicator';
import { PWAInstallButton } from './PWAInstallButton';
import { FontPairingSelector } from './FontPairingSelector';
import { CardDeckPreview, type DeckCardPreviewItem } from './CardDeckPreview';
import { StudioAtmosphereMenu } from './StudioAtmosphereMenu';
import type { StudioSensoryPrefs } from '../utils/studioPrefs';
import { soundEngine } from '../utils/soundEngine';
import type { LegalTab } from './modals/LegalInfoModal';

interface StoryLibraryProps {
  stories: Story[];
  customTemplates: StyleTemplate[];
  theme: 'light' | 'dark';
  typography: TypographyConfig;
  studioPrefs: StudioSensoryPrefs;
  lastSavedAt: number | null;
  onToggleTheme: () => void;
  onChangeTypography: (next: TypographyConfig) => void;
  onChangeStudioPrefs: (next: StudioSensoryPrefs) => void;
  onOpenStory: (story: Story) => void;
  onOpenTaggedItem: (
    story: Story,
    tab: 'characters' | 'lore',
    characterId?: string
  ) => void;
  onCreateStory: (styleId?: GenreStyleId) => void;
  onPreviewGenreAnimation: (styleId: GenreStyleId) => void;
  onCreateCustomStyle: () => void;
  onEditCustomStyle: (template: StyleTemplate) => void;
  onDeleteCustomStyle: (styleId: string) => void;
  onEditStory: (story: Story) => void;
  onDuplicateStory: (story: Story) => void;
  onDeleteStory: (storyId: string) => void;
  onImportBackup: (
    importedStories: Story[],
    importedTemplates: StyleTemplate[],
    mode: 'merge' | 'replace'
  ) => void;
  onResetSamples: () => void;
  onOpenLegal: (tab: LegalTab) => void;
}

const DECK_GRID_VARIANTS = {
  hidden: { opacity: 1 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.075,
      delayChildren: 0.02,
    },
  },
  exit: {
    opacity: 1,
    transition: {
      staggerChildren: 0.045,
      staggerDirection: -1,
    },
  },
};

const DECK_CARD_VARIANTS = {
  hidden: (idx: number) => ({
    opacity: 0,
    y: -68,
    x: idx % 2 === 0 ? -18 : 18,
    scale: 0.8,
    rotate: idx % 2 === 0 ? -6.5 : 6.5,
  }),
  visible: {
    opacity: 1,
    y: 0,
    x: 0,
    scale: 1,
    rotate: 0,
    transition: {
      type: 'spring' as const,
      stiffness: 230,
      damping: 21,
      mass: 0.9,
    },
  },
  exit: (idx: number) => ({
    opacity: 0,
    y: -62,
    x: idx % 2 === 0 ? 14 : -14,
    scale: 0.78,
    rotate: idx % 2 === 0 ? 6 : -6,
    transition: {
      duration: 0.24,
      ease: [0.32, 0.72, 0, 1] as const,
    },
  }),
};

export function StoryLibrary({
  stories,
  customTemplates,
  theme,
  typography,
  studioPrefs,
  lastSavedAt,
  onToggleTheme,
  onChangeTypography,
  onChangeStudioPrefs,
  onOpenStory,
  onOpenTaggedItem,
  onCreateStory,
  onPreviewGenreAnimation,
  onCreateCustomStyle,
  onEditCustomStyle,
  onDeleteCustomStyle,
  onEditStory,
  onDuplicateStory,
  onDeleteStory,
  onImportBackup,
  onResetSamples,
  onOpenLegal,
}: StoryLibraryProps) {
  const prefersReducedMotion = useReducedMotion();
  const [search, setSearch] = useState('');
  const [styleFilter, setStyleFilter] = useState<'all' | GenreStyleId>('all');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [fontsOpen, setFontsOpen] = useState(false);
  const [storiesDeckOpen, setStoriesDeckOpen] = useState(false);
  const [storiesDeckBursting, setStoriesDeckBursting] = useState(false);
  const [storiesJustStacked, setStoriesJustStacked] = useState(false);
  const [templatesDeckOpen, setTemplatesDeckOpen] = useState(false);
  const [templatesDeckBursting, setTemplatesDeckBursting] = useState(false);
  const [templatesJustStacked, setTemplatesJustStacked] = useState(false);
  const [tagExpandSignal, setTagExpandSignal] = useState(0);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDeleteStyleId, setConfirmDeleteStyleId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const [lastBackupAt, setLastBackupAt] = useState<string | null>(() => getLastBackupAt());
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const storiesShelfRef = useRef<HTMLDivElement | null>(null);
  const templatesSectionRef = useRef<HTMLElement | null>(null);
  const burstTimersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      burstTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const handleOpenStoriesDeck = (fromHeaderButton = false) => {
    setStoriesJustStacked(false);
    if (!fromHeaderButton || prefersReducedMotion) {
      setStoriesDeckBursting(false);
      setStoriesDeckOpen(true);
      return;
    }
    if (storiesDeckBursting) return;
    setStoriesDeckBursting(true);
    const id = window.setTimeout(() => {
      setStoriesDeckBursting(false);
      setStoriesDeckOpen(true);
    }, 260);
    burstTimersRef.current.push(id);
  };

  const handleCloseStoriesDeck = (scrollIntoView = false) => {
    soundEngine.playSfx('cardStack');
    setStoriesJustStacked(true);
    setStoriesDeckBursting(false);
    setStoriesDeckOpen(false);
    if (scrollIntoView && storiesShelfRef.current) {
      storiesShelfRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenTemplatesDeck = (fromHeaderButton = false) => {
    setTemplatesJustStacked(false);
    if (!fromHeaderButton || prefersReducedMotion) {
      setTemplatesDeckBursting(false);
      setTemplatesDeckOpen(true);
      return;
    }
    if (templatesDeckBursting) return;
    setTemplatesDeckBursting(true);
    const id = window.setTimeout(() => {
      setTemplatesDeckBursting(false);
      setTemplatesDeckOpen(true);
    }, 260);
    burstTimersRef.current.push(id);
  };

  const handleCloseTemplatesDeck = (scrollIntoView = false) => {
    soundEngine.playSfx('cardStack');
    setTemplatesJustStacked(true);
    setTemplatesDeckBursting(false);
    setTemplatesDeckOpen(false);
    if (scrollIntoView && templatesSectionRef.current) {
      templatesSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const storageStats = useMemo(
    () => getStorageUsageStats(),
    [stories, customTemplates, lastSavedAt]
  );

  const backupAgeDays = useMemo(() => {
    if (!lastBackupAt) return null;
    const ms = Date.now() - new Date(lastBackupAt).getTime();
    return Math.floor(ms / (1000 * 60 * 60 * 24));
  }, [lastBackupAt]);

  const needsBackupNudge = backupAgeDays === null || backupAgeDays >= 7;

  const allTemplates = useMemo(
    () => getAllStyleTemplates(customTemplates),
    [customTemplates]
  );

  const activeAccentHex = useMemo(() => {
    if (styleFilter !== 'all') {
      return getStyleTemplate(styleFilter, customTemplates).palette.swatchHex;
    }
    return '#0F766E';
  }, [styleFilter, customTemplates]);

  const filteredStories = useMemo(() => {
    const q = search.trim().toLowerCase();
    return stories.filter((s) => {
      if (styleFilter !== 'all' && s.styleId !== styleFilter) return false;
      if (!q) return true;
      const tpl = getStyleTemplate(s.styleId, customTemplates);
      const storyTags = [
        ...s.characters.flatMap((c) => c.tags ?? []),
        ...s.lore.flatMap((l) => l.tags ?? []),
      ]
        .join(' ')
        .toLowerCase();
      return (
        s.title.toLowerCase().includes(q) ||
        s.subtitle.toLowerCase().includes(q) ||
        s.synopsis.toLowerCase().includes(q) ||
        tpl.name.toLowerCase().includes(q) ||
        storyTags.includes(q)
      );
    });
  }, [stories, search, styleFilter, customTemplates]);

  const isFilteringStories = search.trim().length > 0 || styleFilter !== 'all';
  const showStoriesGrid = storiesDeckOpen || isFilteringStories;

  const activeFontSummary = useMemo(() => {
    const preset = FONT_PAIRING_PRESETS.find(
      (p) =>
        p.serifId === typography.serifId &&
        p.sansId === typography.sansId &&
        p.monoId === typography.monoId
    );
    if (preset) return preset.name;
    const serif = getFontOption(SERIF_FONTS, typography.serifId);
    const sans = getFontOption(SANS_FONTS, typography.sansId);
    return `${serif.name} + ${sans.name}`;
  }, [typography]);

  const storyDeckItems = useMemo<DeckCardPreviewItem[]>(
    () =>
      filteredStories.map((story) => {
        const tpl = getStyleTemplate(story.styleId, customTemplates);
        const progress = computeStoryProgress(story);
        return {
          id: story.id,
          title: story.title,
          eyebrow: tpl.shortName,
          meta: `${story.currentChapter} · ${progress.percent}%`,
          accentHex: tpl.palette.swatchHex,
          darkAccentHex: tpl.palette.darkSwatchHex,
          coverImage: tpl.coverImage,
          imageClassName: tpl.imageClassName,
          progressPercent: progress.percent,
        };
      }),
    [filteredStories, customTemplates]
  );

  const templateDeckItems = useMemo<DeckCardPreviewItem[]>(
    () =>
      allTemplates.map((tpl) => {
        const storyCount = stories.filter((s) => s.styleId === tpl.id).length;
        return {
          id: tpl.id,
          title: tpl.name,
          eyebrow: tpl.isCustom ? 'Custom Style' : tpl.shortName,
          meta: `${storyCount} ${storyCount === 1 ? 'story' : 'stories'} · ${tpl.defaultFields.length} fields`,
          accentHex: tpl.palette.swatchHex,
          darkAccentHex: tpl.palette.darkSwatchHex,
          coverImage: tpl.coverImage,
          imageClassName: tpl.imageClassName,
        };
      }),
    [allTemplates, stories]
  );

  const handleExportDatabase = () => {
    const bundle = createBackupBundle(stories, customTemplates);
    exportJsonDownload(
      bundle,
      `lorespindle-backup-${new Date().toISOString().slice(0, 10)}.json`
    );
    const ts = recordBackupNow();
    setLastBackupAt(ts);
    const tplNote =
      customTemplates.length > 0
        ? ` and ${customTemplates.length} custom style ${customTemplates.length === 1 ? 'card' : 'cards'}`
        : '';
    const msg = `Exported ${stories.length} ${stories.length === 1 ? 'story' : 'stories'}${tplNote} as a JSON backup.`;
    setStatusMessage({ type: 'ok', text: msg });
    toast.success(msg);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatusMessage(null);
    try {
      const text = await file.text();
      const parsed = parseImportedBackup(text);
      if (!parsed) {
        const errMsg = 'File is not a valid LoreSpindle JSON backup.';
        setStatusMessage({ type: 'err', text: errMsg });
        toast.error(errMsg);
      } else {
        onImportBackup(parsed.stories, parsed.customTemplates, 'merge');
        const tplNote =
          parsed.customTemplates.length > 0
            ? ` and ${parsed.customTemplates.length} custom style ${parsed.customTemplates.length === 1 ? 'card' : 'cards'}`
            : '';
        const okMsg = `Imported ${parsed.stories.length} ${parsed.stories.length === 1 ? 'story' : 'stories'}${tplNote} into your browser library.`;
        setStatusMessage({ type: 'ok', text: okMsg });
        toast.success(okMsg);
      }
    } catch {
      const errMsg = 'Could not read that file.';
      setStatusMessage({ type: 'err', text: errMsg });
      toast.error(errMsg);
    } finally {
      if (importInputRef.current) importInputRef.current.value = '';
    }
  };

  return (
    <div className="relative min-h-screen bg-[#FAFAF9] dark:bg-[#0B0D11] text-stone-900 dark:text-zinc-100">
      <AmbientBackground
        accentHex={activeAccentHex}
        liveAtmosphere={studioPrefs.liveAtmosphere}
        theme={theme}
      />

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-stone-200/80 dark:border-zinc-800/80 bg-[#FAFAF9]/85 dark:bg-[#0B0D11]/85 backdrop-blur-md">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#library"
            className="group relative inline-flex items-center gap-2.5 py-1.5 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/50 rounded-md"
          >
            {/* Subtle ambient glow aura on hover */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-3 -inset-y-1 rounded-full bg-gradient-to-r from-teal-500/0 via-teal-500/18 to-amber-500/18 dark:from-teal-400/0 dark:via-teal-400/22 dark:to-amber-300/22 opacity-0 blur-md transition-opacity duration-500 group-hover:opacity-100"
            />

            {/* Artisanal Spindle & Golden Thread Emblem */}
            <span
              aria-hidden="true"
              className="relative flex h-7 w-7 items-center justify-center rounded-lg border border-stone-300/80 dark:border-zinc-700/80 bg-gradient-to-br from-white via-stone-50 to-amber-50/70 dark:from-zinc-900 dark:via-zinc-900 dark:to-teal-950/60 shadow-xs transition-all duration-300 group-hover:border-teal-600/50 dark:group-hover:border-teal-400/50 group-hover:shadow-[0_0_14px_rgba(15,118,110,0.28)] dark:group-hover:shadow-[0_0_16px_rgba(94,234,212,0.32)]"
            >
              <svg
                viewBox="0 0 28 28"
                fill="none"
                className="h-5 w-5 transition-transform duration-500 ease-out group-hover:rotate-12 group-hover:scale-105"
              >
                {/* Woven orbital thread loop */}
                <ellipse
                  cx="14"
                  cy="14"
                  rx="10.5"
                  ry="5.2"
                  transform="rotate(-32 14 14)"
                  className="stroke-amber-600/75 dark:stroke-amber-300/80 transition-colors duration-300 group-hover:stroke-amber-500 dark:group-hover:stroke-amber-200"
                  strokeWidth="1.35"
                  strokeDasharray="24 4"
                />
                {/* Vertical spindle / calligraphic nib */}
                <path
                  d="M14 3.5L17.2 14L14 24.5L10.8 14L14 3.5Z"
                  className="fill-teal-700/15 stroke-teal-800 dark:fill-teal-400/20 dark:stroke-teal-300 transition-colors duration-300"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
                {/* Glowing golden spool core */}
                <circle
                  cx="14"
                  cy="14"
                  r="2.1"
                  className="fill-amber-500 dark:fill-amber-300"
                />
              </svg>
            </span>

            {/* Editorial Wordmark + Unspooling Thread Underline */}
            <span className="relative flex flex-col">
              <span className="font-display text-[21px] leading-none tracking-tight transition-all duration-300 group-hover:drop-shadow-[0_0_10px_rgba(15,118,110,0.25)] dark:group-hover:drop-shadow-[0_0_12px_rgba(94,234,212,0.35)]">
                <span className="font-semibold text-stone-900 dark:text-zinc-50">
                  Lore
                </span>
                <span className="italic font-medium bg-gradient-to-r from-teal-700 via-emerald-700 to-amber-700 dark:from-teal-300 dark:via-emerald-200 dark:to-amber-300 bg-clip-text text-transparent">
                  Spindle
                </span>
                <span
                  aria-hidden="true"
                  className="ml-0.5 inline-block text-[10px] align-super text-amber-600 dark:text-amber-300 opacity-75 transition-transform duration-300 group-hover:rotate-45 group-hover:scale-125 group-hover:opacity-100"
                >
                  ✦
                </span>
              </span>

              {/* Animated woven-thread underline */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-1.5 left-0 right-0 h-[2px] origin-left scale-x-0 rounded-full bg-gradient-to-r from-teal-600 via-amber-500 to-teal-400 dark:from-teal-300 dark:via-amber-300 dark:to-teal-200 shadow-[0_0_8px_rgba(20,184,166,0.55)] transition-transform duration-300 ease-out group-hover:scale-x-100"
              />
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600 dark:text-zinc-400">
            <a
              href="#library"
              className="hover:text-stone-900 dark:hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0"
            >
              My Stories
            </a>
            <a
              href="#tag-index"
              onClick={() => setTagExpandSignal((n) => n + 1)}
              className="hover:text-stone-900 dark:hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0"
            >
              Tag Index
            </a>
            <a
              href="#templates"
              className="hover:text-stone-900 dark:hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0"
            >
              Style Cards
            </a>
            <a
              href="#backup"
              className="hover:text-stone-900 dark:hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0"
            >
              Library Settings
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:flex">
              <SaveSyncIndicator lastSavedAt={lastSavedAt} compact />
            </div>
            <button
              type="button"
              onClick={() => onCreateStory('cultivation')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-stone-900 hover:bg-stone-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              New Story
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-14 sm:space-y-16">
        {/* Studio Intro + Settings/Export/Theme Utility Row */}
        <section id="library" className="space-y-7 scroll-mt-24">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-medium text-stone-500 dark:text-zinc-400">
                Multi-Genre Story Studio · {allTemplates.length} Writing Style Templates · Saved in Browser
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-stone-900 dark:text-zinc-50 leading-[1.08]">
                Sort every world, timeline, and character status in one place.
              </h1>
              <p className="text-sm sm:text-base text-stone-600 dark:text-zinc-400 leading-relaxed">
                Separate your stories by writing style—Cultivation, System Leveling, Isekai, Romance, Drama, Dark Fantasy, Sci-Fi, or Urban Thriller—with custom character sheets, arc timelines, and dramatic dark mode focus.
              </p>
            </div>

            {/* Library Settings, PWA Install & Theme Controls */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <PWAInstallButton />

              <button
                type="button"
                onClick={handleExportDatabase}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-stone-200 dark:border-zinc-700 bg-white/90 dark:bg-zinc-900/90 text-stone-800 dark:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                Export
              </button>

              <button
                type="button"
                onClick={() => setSettingsOpen((prev) => !prev)}
                aria-expanded={settingsOpen}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                  settingsOpen
                    ? 'border-stone-900 bg-stone-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                    : 'border-stone-200 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/90 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Library Settings
              </button>

              <StudioAtmosphereMenu
                prefs={studioPrefs}
                genreId="library"
                onChange={onChangeStudioPrefs}
              />

              <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            </div>
          </div>

          {/* Collapsible Quick Library Settings Panel */}
          {settingsOpen && (
            <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white/95 dark:bg-[#13161D]/95 backdrop-blur-sm p-5 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-base font-semibold text-stone-900 dark:text-zinc-100">
                    Story Library Settings & Database Backup
                  </h2>
                  <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
                    Download your full browser story database as JSON, import a previous backup, or restore starter examples.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSettingsOpen(false)}
                  aria-label="Close library settings"
                  className="p-1.5 rounded-lg text-stone-400 hover:text-stone-900 dark:hover:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Storage Budget Gauge & Backup Status */}
              <div className="rounded-lg border border-stone-200/80 dark:border-zinc-800 bg-stone-50/70 dark:bg-zinc-900/50 p-3.5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-stone-700 dark:text-zinc-300">
                    Browser Storage Used
                  </span>
                  <span className="font-mono tabular-nums text-stone-600 dark:text-zinc-400">
                    {storageStats.formattedUsed} / {storageStats.formattedQuota} ({storageStats.usedPercent}%)
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-stone-200 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      storageStats.usedPercent >= 85
                        ? 'bg-rose-600'
                        : storageStats.usedPercent >= 65
                          ? 'bg-amber-500'
                          : 'bg-teal-600 dark:bg-teal-400'
                    }`}
                    style={{ width: `${Math.max(2, storageStats.usedPercent)}%` }}
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-500 dark:text-zinc-400">
                  <span>
                    {lastBackupAt
                      ? `Last JSON backup: ${new Date(lastBackupAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`
                      : 'No JSON backup downloaded yet — export periodically to keep a personal copy.'}
                  </span>
                  {needsBackupNudge && (
                    <span className="font-semibold text-amber-700 dark:text-amber-400">
                      Backup recommended
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleExportDatabase}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-stone-900 hover:bg-stone-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export Stories & Custom Styles (.json)
                </button>

                <button
                  type="button"
                  onClick={() => importInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-stone-200 dark:border-zinc-700 text-stone-800 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Import Backup (.json)
                </button>

                <button
                  type="button"
                  onClick={() => setConfirmReset((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Restore Sample Stories
                </button>

                {confirmReset && (
                  <button
                    type="button"
                    onClick={() => {
                      onResetSamples();
                      setConfirmReset(false);
                      setStatusMessage({
                        type: 'ok',
                        text: 'Restored all 5 sample stories including Romance and Drama.',
                      });
                    }}
                    className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-rose-700 hover:bg-rose-800 text-white cursor-pointer whitespace-nowrap"
                  >
                    Confirm Restore
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Top-Level Typography & Font Pairings Bar (Above Story Cards) */}
          <div className="rounded-xl border border-stone-200/90 dark:border-zinc-800 bg-white/85 dark:bg-[#13161D]/85 backdrop-blur-xs overflow-hidden">
            <div className="px-4 py-3 sm:px-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 shrink-0">
                  <Type className="w-3.5 h-3.5" />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                    <span className="font-semibold text-stone-900 dark:text-zinc-100">
                      Typography & Font Pairing
                    </span>
                    <span className="font-mono text-[11px] text-stone-500 dark:text-zinc-400 truncate">
                      {activeFontSummary}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {/* 1-Click Preset Buttons on Desktop */}
                <div className="hidden lg:flex items-center gap-1 mr-1">
                  {FONT_PAIRING_PRESETS.map((preset) => {
                    const active =
                      typography.serifId === preset.serifId &&
                      typography.sansId === preset.sansId &&
                      typography.monoId === preset.monoId;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() =>
                          onChangeTypography({
                            serifId: preset.serifId,
                            sansId: preset.sansId,
                            monoId: preset.monoId,
                          })
                        }
                        aria-pressed={active}
                        className={`px-2.5 py-1.5 text-[11px] font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'border-teal-700/50 dark:border-teal-400/50 bg-teal-50/80 dark:bg-teal-950/40 text-teal-800 dark:text-teal-200 font-semibold'
                            : 'border-transparent text-stone-600 dark:text-zinc-400 hover:bg-stone-100 dark:hover:bg-zinc-800/80 hover:text-stone-900 dark:hover:text-zinc-100'
                        }`}
                      >
                        {preset.name}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setFontsOpen((prev) => !prev)}
                  aria-expanded={fontsOpen}
                  aria-controls="top-typography-panel"
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                    fontsOpen
                      ? 'border-stone-900 bg-stone-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                      : 'border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  <span>{fontsOpen ? 'Hide Fonts' : 'Customize Fonts'}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-300 ${
                      fontsOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>
            </div>

            <AnimatePresence initial={false}>
              {fontsOpen && (
                <motion.div
                  id="top-typography-panel"
                  key="top-typography-drawer"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="px-4 pb-5 pt-4 sm:px-5 border-t border-stone-200/80 dark:border-zinc-800">
                    <FontPairingSelector
                      typography={typography}
                      onChange={onChangeTypography}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {statusMessage && (
            <div
              className={`rounded-lg border px-4 py-2.5 text-xs font-medium flex items-center justify-between gap-3 ${
                statusMessage.type === 'ok'
                  ? 'border-emerald-200 dark:border-emerald-900/70 bg-emerald-50/90 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                  : 'border-rose-200 dark:border-rose-900/70 bg-rose-50/90 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300'
              }`}
            >
              <span>{statusMessage.text}</span>
              <button
                type="button"
                onClick={() => setStatusMessage(null)}
                aria-label="Dismiss notification"
                className="p-0.5 hover:opacity-75 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Hidden File Input shared by settings & backup footer */}
          <input
            ref={importInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />

          {/* Search & Genre Filter Bar */}
          <div
            ref={storiesShelfRef}
            className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-2 pb-4 border-b border-stone-200/80 dark:border-zinc-800 scroll-mt-24"
          >
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setStyleFilter('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  styleFilter === 'all'
                    ? 'bg-stone-900 text-white border-stone-900 dark:bg-zinc-100 dark:text-zinc-950 dark:border-zinc-100'
                    : 'border-stone-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/70 text-stone-600 dark:text-zinc-400 hover:bg-stone-100 dark:hover:bg-zinc-800'
                }`}
              >
                All Stories ({stories.length})
              </button>
              {allTemplates.map((tpl) => {
                const count = stories.filter((s) => s.styleId === tpl.id).length;
                const active = styleFilter === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setStyleFilter(tpl.id)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? `${tpl.palette.softBgClass} ${tpl.palette.borderClass} ${tpl.palette.accentTextClass}`
                        : 'border-stone-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/70 text-stone-600 dark:text-zinc-400 hover:bg-stone-100 dark:hover:bg-zinc-800'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-xs shrink-0"
                      style={{ backgroundColor: tpl.palette.swatchHex }}
                      aria-hidden="true"
                    />
                    <span>{tpl.shortName}</span>
                    <span className="font-mono tabular-nums opacity-70">{count}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2.5 w-full lg:w-auto shrink-0">
              <div className="relative flex-1 lg:w-64">
                <Search className="w-4 h-4 text-stone-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search stories, genres, or #tags..."
                  className="w-full rounded-lg border border-stone-200 dark:border-zinc-800 bg-white/95 dark:bg-[#13161D]/95 pl-9 pr-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-stone-400"
                />
              </div>

              {filteredStories.length > 0 && !isFilteringStories && (
                <button
                  type="button"
                  onClick={() =>
                    showStoriesGrid
                      ? handleCloseStoriesDeck(false)
                      : handleOpenStoriesDeck(true)
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-stone-200 dark:border-zinc-700 bg-white/95 dark:bg-zinc-900 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {showStoriesGrid ? (
                    <>
                      <Layers className="w-3.5 h-3.5" />
                      <span>Stack Deck</span>
                    </>
                  ) : (
                    <>
                      <LayoutGrid className="w-3.5 h-3.5" />
                      <span>Deal All</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Stories Shelf: Interactive Card Deck or Laid-Out Grid */}
          {filteredStories.length === 0 ? (
            <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white/90 dark:bg-[#13161D]/90 p-12 text-center">
              <p className="text-sm font-medium text-stone-700 dark:text-zinc-300">
                {stories.length === 0
                  ? 'You have no stories yet.'
                  : 'No stories found in this style category yet.'}
              </p>
              <p className="text-xs text-stone-500 dark:text-zinc-400 mt-1">
                Pick any Style Card below to launch a new story workspace.
              </p>
              <button
                type="button"
                onClick={() =>
                  onCreateStory(styleFilter === 'all' ? 'cultivation' : styleFilter)
                }
                className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-stone-900 hover:bg-stone-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Create Story
              </button>
            </div>
          ) : (
            <AnimatePresence mode="wait" initial={false}>
              {!showStoriesGrid ? (
                <CardDeckPreview
                  key="stories-deck"
                  items={storyDeckItems}
                  totalCount={filteredStories.length}
                  deckLabel="Your Story Deck"
                  actionLabel="Deal All Stories"
                  justStacked={storiesJustStacked}
                  externalBurst={storiesDeckBursting}
                  onOpenDeck={() => handleOpenStoriesDeck(false)}
                />
              ) : (
                <motion.div
                  key="stories-grid"
                  variants={DECK_GRID_VARIANTS}
                  initial={prefersReducedMotion ? false : 'hidden'}
                  animate="visible"
                  exit={prefersReducedMotion ? { opacity: 0 } : 'exit'}
                  className="space-y-5"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredStories.map((story, idx) => {
                      const tpl = getStyleTemplate(story.styleId, customTemplates);
                      const progress = computeStoryProgress(story);
                      return (
                        <motion.div
                          key={story.id}
                          custom={idx}
                          variants={DECK_CARD_VARIANTS}
                          className="will-change-transform flex"
                        >
                          <SpotlightCard
                            accentHex={tpl.palette.swatchHex}
                            darkAccentHex={tpl.palette.darkSwatchHex}
                            className="w-full"
                          >
                    {/* Atmospheric Visual Header Strip using Genre Artwork */}
                    <div
                      onClick={() => onOpenStory(story)}
                      className="relative h-24 w-full overflow-hidden cursor-pointer"
                      style={{
                        background: `linear-gradient(135deg, ${tpl.palette.swatchHex} 0%, #18181B 100%)`,
                      }}
                    >
                      {tpl.coverImage && (
                        <img
                          src={tpl.coverImage}
                          alt=""
                          aria-hidden="true"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                          className={`w-full h-full opacity-90 transition-transform duration-500 group-hover/spot:scale-105 ${tpl.imageClassName ?? 'object-cover'}`}
                        />
                      )}
                      <div
                        className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/10"
                        aria-hidden="true"
                      />
                      <div className="absolute bottom-2.5 left-5 right-5 flex items-center justify-between gap-2 text-xs text-white/90">
                        <span className="inline-flex items-center gap-2 font-semibold">
                          <span
                            className="w-3 h-2 rounded-xs shrink-0"
                            style={{ backgroundColor: tpl.palette.darkSwatchHex }}
                            aria-hidden="true"
                          />
                          {tpl.shortName}
                        </span>
                        <span className="font-mono tabular-nums text-[11px] text-white/85">
                          {story.currentChapter}
                        </span>
                      </div>
                    </div>

                    <div
                      onClick={() => onOpenStory(story)}
                      className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4 cursor-pointer"
                    >
                      <div className="space-y-2">
                        <h2 className="font-display text-2xl font-semibold text-stone-900 dark:text-zinc-50 group-hover/spot:underline decoration-1 underline-offset-4">
                          {story.title}
                        </h2>

                        <p className="text-xs text-stone-600 dark:text-zinc-400 leading-relaxed line-clamp-3">
                          {story.subtitle || story.synopsis || 'Open workspace to add characters, timeline events, and lore.'}
                        </p>
                      </div>

                      <div className="space-y-3">
                        {/* Compact Story Progress Bar */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="text-stone-500 dark:text-zinc-400 truncate">
                              {progress.headline}
                            </span>
                            <span className="font-mono tabular-nums font-semibold text-stone-800 dark:text-zinc-200 shrink-0">
                              {progress.percent}%
                            </span>
                          </div>
                          <div
                            role="progressbar"
                            aria-label={`${story.title} progress`}
                            aria-valuenow={progress.percent}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            className="h-1.5 w-full rounded-full bg-stone-200/90 dark:bg-zinc-800 overflow-hidden"
                          >
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{
                                width: `${progress.percent}%`,
                                backgroundColor: tpl.palette.swatchHex,
                              }}
                            />
                          </div>
                        </div>

                        <div className="pt-3 border-t border-stone-100 dark:border-zinc-800/80 flex items-center justify-between text-xs text-stone-500 dark:text-zinc-400 font-mono tabular-nums">
                          <span>
                            {story.characters.length} cast · {story.timeline.length} events ·{' '}
                            {story.relationships.length} ties
                          </span>
                          <span className="font-sans text-stone-700 dark:text-zinc-300 font-medium">
                            {story.status}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="px-5 sm:px-6 py-3.5 border-t border-stone-100 dark:border-zinc-800/80 bg-stone-50/70 dark:bg-zinc-900/50 flex items-center justify-between gap-2">
                      {confirmDeleteId === story.id ? (
                        <div className="flex items-center justify-between gap-2 w-full">
                          <span className="text-xs font-medium text-rose-700 dark:text-rose-400">
                            Delete story?
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1 text-xs rounded border border-stone-200 dark:border-zinc-700 text-stone-600 dark:text-zinc-300 cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteStory(story.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1 text-xs font-semibold rounded bg-rose-700 hover:bg-rose-800 text-white cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => onOpenStory(story)}
                            className={`inline-flex items-center gap-1.5 text-xs font-semibold hover:underline cursor-pointer ${tpl.palette.accentTextClass}`}
                          >
                            Enter Story
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onEditStory(story)}
                              aria-label={`Edit ${story.title}`}
                              className="p-2 rounded-md text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-stone-200/60 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDuplicateStory(story)}
                              aria-label={`Duplicate ${story.title}`}
                              className="p-2 rounded-md text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-stone-200/60 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(story.id)}
                              aria-label={`Delete ${story.title}`}
                              className="p-2 rounded-md text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-stone-200/60 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                          </SpotlightCard>
                        </motion.div>
                      );
                    })}
                  </div>

                  {!isFilteringStories && (
                    <div className="flex justify-center pt-1">
                      <button
                        type="button"
                        onClick={() => handleCloseStoriesDeck(true)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg border border-stone-200 dark:border-zinc-700 bg-white/95 dark:bg-zinc-900 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer min-h-[42px]"
                      >
                        <Layers className="w-3.5 h-3.5" />
                        Stack Stories Back into Deck
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </section>

        {/* Cross-Story Tag Explorer for Characters & Worldbuilding Lore */}
        <TagExplorerSection
          stories={stories}
          expandSignal={tagExpandSignal}
          onOpenTaggedItem={onOpenTaggedItem}
        />

        {/* Genre Style Cards Gallery (Built-In + Custom Style Templates) */}
        <section
          ref={templatesSectionRef}
          id="templates"
          className="space-y-6 pt-4 border-t border-stone-200/80 dark:border-zinc-800 scroll-mt-24"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-zinc-50">
                Writing Style Cards & Genre Templates
              </h2>
              <p className="text-sm text-stone-600 dark:text-zinc-400 leading-relaxed">
                Every genre carries its own color tile, tailored character sheet, lore taxonomy, and opening animation. Design your own custom style templates anytime.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-auto">
              <button
                type="button"
                onClick={() =>
                  templatesDeckOpen
                    ? handleCloseTemplatesDeck(false)
                    : handleOpenTemplatesDeck(true)
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                {templatesDeckOpen ? (
                  <>
                    <Layers className="w-3.5 h-3.5" />
                    Stack Deck
                  </>
                ) : (
                  <>
                    <LayoutGrid className="w-3.5 h-3.5" />
                    Deal All ({allTemplates.length})
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onCreateCustomStyle}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                Custom Style Card
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {!templatesDeckOpen ? (
              <CardDeckPreview
                key="templates-deck"
                items={templateDeckItems}
                totalCount={allTemplates.length}
                deckLabel="Writing Style Card Deck"
                actionLabel="Deal Style Cards"
                justStacked={templatesJustStacked}
                externalBurst={templatesDeckBursting}
                onOpenDeck={() => handleOpenTemplatesDeck(false)}
              />
            ) : (
              <motion.div
                key="templates-grid"
                variants={DECK_GRID_VARIANTS}
                initial={prefersReducedMotion ? false : 'hidden'}
                animate="visible"
                exit={prefersReducedMotion ? { opacity: 0 } : 'exit'}
                className="space-y-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {allTemplates.map((tpl, idx) => {
                    const storyCount = stories.filter((s) => s.styleId === tpl.id).length;
                    return (
                      <motion.div
                        key={tpl.id}
                        custom={idx}
                        variants={DECK_CARD_VARIANTS}
                        className="will-change-transform flex"
                      >
                        <SpotlightCard
                          accentHex={tpl.palette.swatchHex}
                          darkAccentHex={tpl.palette.darkSwatchHex}
                          className="w-full"
                        >
                  {/* 4:3 Editorial Cover Artwork with Measured Contrast Scrim */}
                  <div
                    className="relative aspect-4/3 w-full overflow-hidden"
                    style={{
                      background: `linear-gradient(135deg, ${tpl.palette.swatchHex} 0%, #18181B 100%)`,
                    }}
                  >
                    {tpl.coverImage && (
                      <img
                        src={tpl.coverImage}
                        alt={`${tpl.name} template artwork`}
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className={`w-full h-full transition-transform duration-500 group-hover/spot:scale-105 ${tpl.imageClassName ?? 'object-cover'}`}
                      />
                    )}
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
                      aria-hidden="true"
                    />

                    {/* Custom badge indicator when user-created */}
                    {tpl.isCustom && (
                      <span className="absolute top-2.5 left-2.5 px-2 py-0.5 text-[10px] font-semibold rounded bg-black/60 text-white backdrop-blur-xs">
                        Custom
                      </span>
                    )}

                    {/* Preview Genre Animation Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onPreviewGenreAnimation(tpl.id);
                      }}
                      aria-label={`Preview ${tpl.shortName} opening animation`}
                      title="Preview genre animation"
                      className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-md bg-black/55 hover:bg-black/80 text-white backdrop-blur-xs transition-colors cursor-pointer"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      Preview
                    </button>

                    <div className="absolute bottom-3 left-4 right-4">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className="w-4 h-2 rounded-xs shrink-0"
                          style={{ backgroundColor: tpl.palette.darkSwatchHex }}
                          aria-hidden="true"
                        />
                        <span className="text-[11px] font-medium text-white/85">
                          {storyCount} {storyCount === 1 ? 'story' : 'stories'}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-semibold text-white leading-snug">
                        {tpl.name}
                      </h3>
                    </div>
                  </div>

                  {/* Template Schema Preview */}
                  <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      <p className="text-xs text-stone-600 dark:text-zinc-400 leading-relaxed line-clamp-3">
                        {tpl.description}
                      </p>

                      <div className="pt-2.5 border-t border-stone-100 dark:border-zinc-800/80">
                        <div className="text-[11px] font-semibold text-stone-500 dark:text-zinc-400 mb-0.5">
                          Sheet Fields
                        </div>
                        <p className="text-[11px] text-stone-700 dark:text-zinc-300 leading-relaxed line-clamp-2">
                          {tpl.defaultFields.map((f) => f.label).join(' · ')}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <button
                        type="button"
                        onClick={() => onCreateStory(tpl.id)}
                        className={`w-full py-2.5 px-3 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${tpl.palette.buttonBgClass}`}
                      >
                        Start {tpl.shortName}
                      </button>

                      {tpl.isCustom && (
                        <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                          {confirmDeleteStyleId === tpl.id ? (
                            <div className="flex items-center justify-between gap-2 w-full">
                              <span className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">
                                Remove card?
                              </span>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteStyleId(null)}
                                  className="px-2 py-0.5 text-[11px] rounded border border-stone-200 dark:border-zinc-700 text-stone-600 dark:text-zinc-300 cursor-pointer"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteCustomStyle(tpl.id);
                                    setConfirmDeleteStyleId(null);
                                    if (styleFilter === tpl.id) setStyleFilter('all');
                                  }}
                                  className="px-2 py-0.5 text-[11px] font-semibold rounded bg-rose-700 text-white cursor-pointer"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => onEditCustomStyle(tpl)}
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-100 cursor-pointer"
                              >
                                <Edit3 className="w-3 h-3" />
                                Edit Template
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteStyleId(tpl.id)}
                                className="inline-flex items-center gap-1 text-[11px] text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                        </SpotlightCard>
                      </motion.div>
                    );
                  })}
                </div>

                <div className="flex justify-center pt-1">
                  <button
                    type="button"
                    onClick={() => handleCloseTemplatesDeck(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg border border-stone-200 dark:border-zinc-700 bg-white/95 dark:bg-zinc-900 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer min-h-[42px]"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    Stack Style Cards Back into Deck
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Local Browser Storage & Library Settings Section */}
        <section
          id="backup"
          className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white/95 dark:bg-[#13161D]/95 backdrop-blur-xs p-6 sm:p-8 scroll-mt-24 space-y-5"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-2xl">
              <h2 className="font-display text-xl font-semibold text-stone-900 dark:text-zinc-50">
                Library Settings & Browser Backup
              </h2>
              <p className="text-sm text-stone-600 dark:text-zinc-400 leading-relaxed">
                Every edit saves automatically to your browser’s local storage. Export your complete story database—including your custom style templates—as a single JSON file anytime to transfer worlds between devices.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <PWAInstallButton />
              <button
                type="button"
                onClick={handleExportDatabase}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-lg bg-stone-900 hover:bg-stone-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                Export JSON Backup
              </button>

              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-zinc-700 text-stone-800 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                Import JSON
              </button>

              {confirmReset ? (
                <div className="inline-flex items-center gap-2 pl-1">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-3 py-2 text-xs rounded-lg border border-stone-200 dark:border-zinc-700 text-stone-600 dark:text-zinc-300 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onResetSamples();
                      setConfirmReset(false);
                    }}
                    className="px-3 py-2 text-xs font-semibold rounded-lg bg-rose-700 hover:bg-rose-800 text-white cursor-pointer"
                  >
                    Restore Samples
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium rounded-lg text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Restore Samples
                </button>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-stone-100 dark:border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3 flex-1 max-w-md">
              <span className="text-stone-500 dark:text-zinc-400 whitespace-nowrap">
                Local storage:
              </span>
              <div className="h-1.5 flex-1 rounded-full bg-stone-200 dark:bg-zinc-800 overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    storageStats.usedPercent >= 85
                      ? 'bg-rose-600'
                      : storageStats.usedPercent >= 65
                        ? 'bg-amber-500'
                        : 'bg-teal-600 dark:bg-teal-400'
                  }`}
                  style={{ width: `${Math.max(2, storageStats.usedPercent)}%` }}
                />
              </div>
              <span className="font-mono tabular-nums text-stone-600 dark:text-zinc-300 whitespace-nowrap">
                {storageStats.formattedUsed} / {storageStats.formattedQuota}
              </span>
            </div>
            <span className="text-stone-500 dark:text-zinc-400">
              {lastBackupAt
                ? `Last backed up ${new Date(lastBackupAt).toLocaleDateString()}`
                : 'Tip: Download a JSON backup after major writing sessions.'}
            </span>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-stone-200/80 dark:border-zinc-800 py-8 mt-8">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-stone-500 dark:text-zinc-500">
          <div className="flex flex-col sm:flex-row items-center gap-1.5 sm:gap-3 text-center sm:text-left">
            <span className="font-semibold text-stone-700 dark:text-zinc-300">
              LoreSpindle — Private Browser-Saved Story Bible
            </span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span>All timelines, character cards, drafts, and lore stay locally on your device.</span>
          </div>

          <nav aria-label="Help and legal information" className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => onOpenLegal('faq')}
              className="hover:text-stone-900 dark:hover:text-zinc-200 transition-colors cursor-pointer"
            >
              FAQ
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('tos')}
              className="hover:text-stone-900 dark:hover:text-zinc-200 transition-colors cursor-pointer"
            >
              Terms of Service
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('privacy')}
              className="hover:text-stone-900 dark:hover:text-zinc-200 transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
          </nav>
        </div>
      </footer>
    </div>
  );
}
