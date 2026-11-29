import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  BookOpen,
} from 'lucide-react';
import type { ChapterDraft, Story, StyleTemplate } from '../../types/story';
import { soundEngine } from '../../utils/soundEngine';

interface BookReaderOverlayProps {
  open: boolean;
  story: Story;
  template: StyleTemplate;
  drafts: ChapterDraft[];
  activeDraftId: string | null;
  onSelectDraft: (draftId: string) => void;
  onClose: () => void;
}

type BookTheme = 'ivory' | 'sepia' | 'midnight';
type FontScale = 'sm' | 'md' | 'lg';

interface ParsedBlock {
  type: 'paragraph' | 'divider';
  text: string;
}

const SCENE_BREAK_RE = /^(\*\s*\*\s*\*|-\s*-\s*-|~\s*~\s*~|✦|◆|•\s*•\s*•)$/;

function parseContentToBlocks(content: string): ParsedBlock[] {
  const rawParagraphs = content
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (rawParagraphs.length === 0) return [];

  return rawParagraphs.map((p) => {
    if (SCENE_BREAK_RE.test(p)) {
      return { type: 'divider', text: p };
    }
    return { type: 'paragraph', text: p.replace(/\n+/g, ' ') };
  });
}

function paginateBlocks(blocks: ParsedBlock[], wordsPerPage: number): ParsedBlock[][] {
  if (blocks.length === 0) return [[]];
  const pages: ParsedBlock[][] = [];
  let current: ParsedBlock[] = [];
  let count = 0;

  blocks.forEach((block, idx) => {
    // Page 1 has chapter heading, so slightly less vertical room
    const pageLimit = pages.length === 0 ? Math.round(wordsPerPage * 0.72) : wordsPerPage;
    const blockWords =
      block.type === 'divider'
        ? 18
        : block.text.split(/\s+/).filter(Boolean).length;

    if (current.length > 0 && count + blockWords > pageLimit) {
      pages.push(current);
      current = [];
      count = 0;
    }

    current.push(block);
    count += blockWords;

    if (idx === blocks.length - 1 && current.length > 0) {
      pages.push(current);
    }
  });

  return pages.length > 0 ? pages : [[]];
}

const THEME_STYLES: Record<
  BookTheme,
  {
    label: string;
    backdrop: string;
    pageBg: string;
    pageBorder: string;
    text: string;
    muted: string;
    chromeBg: string;
    gutterShadow: string;
  }
> = {
  ivory: {
    label: 'Ivory Paper',
    backdrop: 'bg-[#E9E4DA]',
    pageBg: 'bg-[#FCF9F2]',
    pageBorder: 'border-[#DFD8CA]',
    text: 'text-[#211E1A]',
    muted: 'text-[#736B5E]',
    chromeBg: 'bg-[#F5F1E8]/95 border-[#DFD8CA] text-[#211E1A]',
    gutterShadow: 'from-black/[0.07] via-black/[0.02] to-transparent',
  },
  sepia: {
    label: 'Warm Sepia',
    backdrop: 'bg-[#DFD0B5]',
    pageBg: 'bg-[#F3E7D1]',
    pageBorder: 'border-[#D5C09D]',
    text: 'text-[#2C2014]',
    muted: 'text-[#786147]',
    chromeBg: 'bg-[#EADBC0]/95 border-[#D5C09D] text-[#2C2014]',
    gutterShadow: 'from-[#3B260F]/[0.1] via-[#3B260F]/[0.03] to-transparent',
  },
  midnight: {
    label: 'Midnight Ink',
    backdrop: 'bg-[#090B10]',
    pageBg: 'bg-[#141720]',
    pageBorder: 'border-[#252A38]',
    text: 'text-[#E7E5DF]',
    muted: 'text-[#8D93A5]',
    chromeBg: 'bg-[#10131B]/95 border-[#252A38] text-[#E7E5DF]',
    gutterShadow: 'from-black/45 via-black/15 to-transparent',
  },
};

const FONT_SCALE_CONFIG: Record<
  FontScale,
  { label: string; textClass: string; wordsPerPage: number }
> = {
  sm: { label: 'S', textClass: 'text-[14.5px] leading-[1.82]', wordsPerPage: 265 },
  md: { label: 'M', textClass: 'text-[16.5px] leading-[1.86]', wordsPerPage: 220 },
  lg: { label: 'L', textClass: 'text-[18.5px] leading-[1.9]', wordsPerPage: 175 },
};

function OrnamentalDivider({ accentHex }: { accentHex: string }) {
  return (
    <div
      className="my-6 flex items-center justify-center gap-3 opacity-75"
      aria-hidden="true"
    >
      <span className="h-px w-12" style={{ backgroundColor: accentHex, opacity: 0.45 }} />
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <path
          d="M7 0.8L8.8 5.2L13.2 7L8.8 8.8L7 13.2L5.2 8.8L0.8 7L5.2 5.2L7 0.8Z"
          fill={accentHex}
        />
      </svg>
      <span className="h-px w-12" style={{ backgroundColor: accentHex, opacity: 0.45 }} />
    </div>
  );
}

export function BookReaderOverlay({
  open,
  story,
  template,
  drafts,
  activeDraftId,
  onSelectDraft,
  onClose,
}: BookReaderOverlayProps) {
  const [bookTheme, setBookTheme] = useState<BookTheme>('ivory');
  const [fontScale, setFontScale] = useState<FontScale>('md');
  const [pageIndex, setPageIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isDesktopSpread, setIsDesktopSpread] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  const activeDraft = useMemo(
    () => drafts.find((d) => d.id === activeDraftId) ?? drafts[0] ?? null,
    [drafts, activeDraftId]
  );

  // Track viewport width to toggle 2-page desktop spread vs 1-page mobile view
  useEffect(() => {
    if (!open) return;
    const onResize = () => setIsDesktopSpread(window.innerWidth >= 1024);
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [open]);

  const blocks = useMemo(
    () => (activeDraft ? parseContentToBlocks(activeDraft.content) : []),
    [activeDraft]
  );

  const pages = useMemo(
    () => paginateBlocks(blocks, FONT_SCALE_CONFIG[fontScale].wordsPerPage),
    [blocks, fontScale]
  );

  const stepSize = isDesktopSpread ? 2 : 1;

  // Reset to page 0 when chapter or font scale changes
  useEffect(() => {
    setPageIndex(0);
  }, [activeDraft?.id, fontScale]);

  // Keep page index aligned to even spread on desktop
  useEffect(() => {
    if (isDesktopSpread && pageIndex % 2 === 1) {
      setPageIndex((p) => Math.max(0, p - 1));
    }
  }, [isDesktopSpread, pageIndex]);

  const canPrev = pageIndex > 0;
  const canNext = pageIndex + stepSize < pages.length;

  const goPrev = () => {
    if (!canPrev) return;
    setDirection(-1);
    setPageIndex((p) => Math.max(0, p - stepSize));
    soundEngine.playSfx('tabSwitch');
  };

  const goNext = () => {
    if (!canNext) return;
    setDirection(1);
    setPageIndex((p) => Math.min(pages.length - 1, p + stepSize));
    soundEngine.playSfx('tabSwitch');
  };

  // Keyboard navigation & body scroll lock
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        if (pageIndex + stepSize < pages.length) {
          setDirection(1);
          setPageIndex((p) => Math.min(pages.length - 1, p + stepSize));
          soundEngine.playSfx('tabSwitch');
        }
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        if (pageIndex > 0) {
          setDirection(-1);
          setPageIndex((p) => Math.max(0, p - stepSize));
          soundEngine.playSfx('tabSwitch');
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose, pageIndex, stepSize, pages.length]);

  if (!open || !activeDraft) return null;

  const tStyle = THEME_STYLES[bookTheme];
  const fConfig = FONT_SCALE_CONFIG[fontScale];

  const leftPage = pages[pageIndex] ?? [];
  const rightPage = isDesktopSpread ? pages[pageIndex + 1] ?? null : null;

  const renderPageContent = (
    pageBlocks: ParsedBlock[],
    absolutePageIdx: number,
    isRightSide: boolean
  ) => {
    const isOpeningPage = absolutePageIdx === 0;
    let firstParaRendered = false;

    return (
      <div
        className={`relative flex flex-col justify-between h-full px-7 sm:px-11 lg:px-14 py-8 sm:py-10 ${tStyle.pageBg} ${tStyle.text}`}
      >
        {/* Subtle inner book-spine crease shadow on desktop spreads */}
        {isDesktopSpread && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 w-10 ${
              isRightSide
                ? `left-0 bg-gradient-to-r ${tStyle.gutterShadow}`
                : `right-0 bg-gradient-to-l ${tStyle.gutterShadow}`
            }`}
          />
        )}

        {/* Running Header */}
        <header
          className={`flex items-center justify-between text-[11px] tracking-wide pb-4 mb-2 border-b ${tStyle.pageBorder} ${tStyle.muted}`}
        >
          <span className="truncate font-display italic">
            {isRightSide ? activeDraft.title : story.title}
          </span>
          <span className="font-mono tabular-nums shrink-0 ml-3">
            {activeDraft.chapterLabel || activeDraft.arc}
          </span>
        </header>

        {/* Body Prose */}
        <div className="flex-1 overflow-y-auto py-3">
          {isOpeningPage && (
            <div className="mb-8 text-center space-y-2 pt-2">
              {activeDraft.chapterLabel && (
                <div
                  className="text-xs font-mono tracking-[0.2em] uppercase"
                  style={{ color: template.palette.swatchHex }}
                >
                  {activeDraft.chapterLabel}
                </div>
              )}
              <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight leading-snug text-balance">
                {activeDraft.title}
              </h1>
              <OrnamentalDivider accentHex={template.palette.swatchHex} />
            </div>
          )}

          {pageBlocks.length === 0 ? (
            <div className={`py-16 text-center text-sm italic ${tStyle.muted}`}>
              {isOpeningPage
                ? 'This scene has no prose yet. Return to the editor to begin writing.'
                : 'End of chapter.'}
            </div>
          ) : (
            <div className={`font-serif space-y-4 ${fConfig.textClass}`}>
              {pageBlocks.map((block, bIdx) => {
                if (block.type === 'divider') {
                  return (
                    <OrnamentalDivider
                      key={`div-${absolutePageIdx}-${bIdx}`}
                      accentHex={template.palette.swatchHex}
                    />
                  );
                }

                const useDropCap = isOpeningPage && !firstParaRendered && block.text.length >= 24;
                if (!firstParaRendered) firstParaRendered = true;

                if (useDropCap) {
                  const firstChar = block.text.charAt(0);
                  const restText = block.text.slice(1);
                  return (
                    <p
                      key={`p-${absolutePageIdx}-${bIdx}`}
                      className="text-pretty"
                    >
                      <span
                        className="float-left font-display font-semibold text-5xl sm:text-[3.4rem] leading-[0.82] pr-2.5 pt-1"
                        style={{ color: template.palette.swatchHex }}
                      >
                        {firstChar}
                      </span>
                      {restText}
                    </p>
                  );
                }

                return (
                  <p
                    key={`p-${absolutePageIdx}-${bIdx}`}
                    className={`${bIdx > 0 ? 'indent-6' : ''} text-pretty`}
                  >
                    {block.text}
                  </p>
                );
              })}
            </div>
          )}
        </div>

        {/* Running Footer with Folio Number */}
        <footer
          className={`pt-4 mt-2 flex items-center justify-between text-[11px] font-mono tabular-nums ${tStyle.muted}`}
        >
          <span>{isRightSide ? '' : `${absolutePageIdx + 1}`}</span>
          <span className="opacity-65">
            {absolutePageIdx + 1} / {pages.length}
          </span>
          <span>{isRightSide ? `${absolutePageIdx + 1}` : ''}</span>
        </footer>
      </div>
    );
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Read as a Book preview: ${activeDraft.title}`}
      className={`fixed inset-0 z-50 flex flex-col ${tStyle.backdrop} transition-colors duration-300`}
    >
      {/* Top Reader Chrome */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b backdrop-blur-md shrink-0 ${tStyle.chromeBg}`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <BookOpen className="w-4 h-4 shrink-0 opacity-80" />
          <span className="font-display text-sm font-semibold truncate hidden sm:inline">
            {story.title}
          </span>

          {/* Chapter Switcher */}
          {drafts.length > 1 ? (
            <select
              aria-label="Switch chapter"
              value={activeDraft.id}
              onChange={(e) => onSelectDraft(e.target.value)}
              className={`max-w-[200px] sm:max-w-[260px] rounded-lg border px-2.5 py-1.5 text-xs font-medium bg-transparent cursor-pointer focus:outline-none ${tStyle.pageBorder}`}
            >
              {drafts.map((d) => (
                <option
                  key={d.id}
                  value={d.id}
                  className="text-stone-900 bg-white"
                >
                  {d.chapterLabel ? `${d.chapterLabel} — ` : ''}
                  {d.title}
                </option>
              ))}
            </select>
          ) : (
            <span className="text-xs opacity-75 truncate">{activeDraft.title}</span>
          )}
        </div>

        {/* Paper Theme + Font Size + Close */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Paper Theme Switcher */}
          <div
            role="group"
            aria-label="Book paper theme"
            className={`inline-flex items-center p-0.5 rounded-lg border text-[11px] ${tStyle.pageBorder}`}
          >
            {(['ivory', 'sepia', 'midnight'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setBookTheme(mode)}
                aria-pressed={bookTheme === mode}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  bookTheme === mode
                    ? bookTheme === 'midnight'
                      ? 'bg-zinc-100 text-zinc-950 font-semibold'
                      : 'bg-stone-900 text-white font-semibold'
                    : 'opacity-70 hover:opacity-100'
                }`}
              >
                {mode === 'ivory' ? 'Paper' : mode === 'sepia' ? 'Sepia' : 'Ink'}
              </button>
            ))}
          </div>

          {/* Font Size Switcher */}
          <div
            role="group"
            aria-label="Reading text size"
            className={`hidden sm:inline-flex items-center p-0.5 rounded-lg border text-[11px] ${tStyle.pageBorder}`}
          >
            {(['sm', 'md', 'lg'] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setFontScale(sz)}
                aria-pressed={fontScale === sz}
                className={`px-2 py-1 rounded-md font-mono font-semibold transition-colors cursor-pointer ${
                  fontScale === sz
                    ? bookTheme === 'midnight'
                      ? 'bg-zinc-100 text-zinc-950'
                      : 'bg-stone-900 text-white'
                    : 'opacity-65 hover:opacity-100'
                }`}
              >
                {FONT_SCALE_CONFIG[sz].label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Book View"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${tStyle.pageBorder} hover:opacity-80`}
          >
            <X className="w-3.5 h-3.5" />
            <span>Close</span>
          </button>
        </div>
      </div>

      {/* Book Spread Stage */}
      <div className="flex-1 min-h-0 flex items-center justify-center p-3 sm:p-6 lg:p-8 overflow-hidden">
        <div className="relative w-full max-w-[1080px] h-full max-h-[760px] flex items-center gap-2 sm:gap-4">
          {/* Desktop Left Page Turn Button */}
          <button
            type="button"
            disabled={!canPrev}
            onClick={goPrev}
            aria-label="Previous page"
            className={`hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-full border shrink-0 transition-all cursor-pointer disabled:opacity-25 disabled:cursor-not-allowed ${tStyle.chromeBg}`}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Animated Book Spread */}
          <div className="flex-1 h-full min-w-0 relative">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${activeDraft.id}-${pageIndex}-${isDesktopSpread ? '2p' : '1p'}`}
                initial={{ opacity: 0, x: direction * 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -20 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className={`w-full h-full rounded-xl border overflow-hidden shadow-2xl grid ${
                  isDesktopSpread ? 'grid-cols-2' : 'grid-cols-1'
                } ${tStyle.pageBorder}`}
              >
                {renderPageContent(leftPage, pageIndex, false)}

                {isDesktopSpread && (
                  <div className={`border-l h-full ${tStyle.pageBorder}`}>
                    {rightPage !== null ? (
                      renderPageContent(rightPage, pageIndex + 1, true)
                    ) : (
                      <div
                        className={`relative h-full flex flex-col items-center justify-center px-12 text-center ${tStyle.pageBg} ${tStyle.muted}`}
                      >
                        <div
                          aria-hidden="true"
                          className={`pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r ${tStyle.gutterShadow}`}
                        />
                        <OrnamentalDivider accentHex={template.palette.swatchHex} />
                        <p className="font-display italic text-sm">
                          End of {activeDraft.chapterLabel || activeDraft.title}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Desktop Right Page Turn Button */}
          <button
            type="button"
            disabled={!canNext}
            onClick={goNext}
            aria-label="Next page"
            className={`hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-full border shrink-0 transition-all cursor-pointer disabled:opacity-25 disabled:cursor-not-allowed ${tStyle.chromeBg}`}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Bottom Mobile Navigation & Progress Bar */}
      <div
        className={`flex items-center justify-between gap-4 px-4 sm:px-6 py-2.5 border-t shrink-0 ${tStyle.chromeBg}`}
      >
        <button
          type="button"
          disabled={!canPrev}
          onClick={goPrev}
          className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed sm:hidden ${tStyle.pageBorder}`}
        >
          <ChevronLeft className="w-4 h-4" />
          Prev
        </button>

        <div className="flex-1 max-w-md mx-auto flex items-center gap-3 text-[11px] font-mono tabular-nums opacity-80">
          <span>
            {isDesktopSpread && rightPage !== null
              ? `Pages ${pageIndex + 1}–${pageIndex + 2} of ${pages.length}`
              : `Page ${pageIndex + 1} of ${pages.length}`}
          </span>
          <div className="flex-1 h-1 rounded-full bg-current/15 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${Math.min(100, Math.round(((pageIndex + stepSize) / Math.max(pages.length, 1)) * 100))}%`,
                backgroundColor: template.palette.swatchHex,
              }}
            />
          </div>
        </div>

        <button
          type="button"
          disabled={!canNext}
          onClick={goNext}
          className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed sm:hidden ${tStyle.pageBorder}`}
        >
          Next
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>,
    document.body
  );
}
