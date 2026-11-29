import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Download, Copy, Check, ImageDown } from 'lucide-react';
import { toast } from 'sonner';
import type { Story, StyleTemplate } from '../../types/story';
import { computeStoryProgress } from '../../utils/storyProgress';

interface StoryCardExportModalProps {
  open: boolean;
  story: Story;
  template: StyleTemplate;
  onClose: () => void;
}

type CardTheme = 'collector' | 'editorial' | 'banner';
type CardAspect = 'landscape' | 'portrait';

const ASPECT_DIMENSIONS: Record<CardAspect, { w: number; h: number; label: string }> = {
  landscape: { w: 1200, h: 675, label: 'Landscape 16:9' },
  portrait: { w: 1080, h: 1350, label: 'Portrait 4:5' },
};

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) {
        // Fill last line and truncate with ellipsis if needed
        const restIdx = words.indexOf(word);
        let tail = words.slice(restIdx).join(' ');
        while (ctx.measureText(tail).width > maxWidth && tail.length > 3) {
          tail = `${tail.slice(0, -4).trim()}…`;
        }
        lines.push(tail);
        return lines;
      }
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function StoryCardExportModal({
  open,
  story,
  template,
  onClose,
}: StoryCardExportModalProps) {
  const [cardTheme, setCardTheme] = useState<CardTheme>('collector');
  const [aspect, setAspect] = useState<CardAspect>('landscape');
  const [showProgress, setShowProgress] = useState(true);
  const [showCast, setShowCast] = useState(true);
  const [showStamp, setShowStamp] = useState(true);
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progress = useMemo(() => computeStoryProgress(story), [story]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  // Render high-res card directly on HTML5 Canvas
  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    const renderCard = async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const { w, h } = ASPECT_DIMENSIONS[aspect];
      const scale = 2; // 2x Retina export sharpness
      canvas.width = w * scale;
      canvas.height = h * scale;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.save();
      ctx.scale(scale, scale);

      // Resolve active user typography from CSS variables
      const rootStyles = getComputedStyle(document.documentElement);
      const displayFont =
        rootStyles.getPropertyValue('--font-display').trim() ||
        'Georgia, "Times New Roman", serif';
      const sansFont =
        rootStyles.getPropertyValue('--font-sans').trim() ||
        'system-ui, -apple-system, sans-serif';
      const monoFont =
        rootStyles.getPropertyValue('--font-mono').trim() ||
        'ui-monospace, monospace';

      const accent = template.palette.swatchHex;
      const darkAccent = template.palette.darkSwatchHex || accent;
      const isLight = cardTheme === 'editorial';
      const isBanner = cardTheme === 'banner';

      // 1. Background Base
      if (isLight) {
        ctx.fillStyle = '#FAF8F3';
        ctx.fillRect(0, 0, w, h);
        const wash = ctx.createRadialGradient(w * 0.88, h * 0.14, 20, w * 0.88, h * 0.14, w * 0.55);
        wash.addColorStop(0, `${accent}1F`);
        wash.addColorStop(1, 'rgba(250,248,243,0)');
        ctx.fillStyle = wash;
        ctx.fillRect(0, 0, w, h);
      } else if (isBanner) {
        const bgGrad = ctx.createLinearGradient(0, 0, w, h);
        bgGrad.addColorStop(0, accent);
        bgGrad.addColorStop(0.55, '#171A24');
        bgGrad.addColorStop(1, '#0C0E14');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, w, h);
      } else {
        // Dark Collector
        const bgGrad = ctx.createLinearGradient(0, 0, w, h);
        bgGrad.addColorStop(0, '#141720');
        bgGrad.addColorStop(1, '#0B0D12');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, w, h);
        const glow = ctx.createRadialGradient(w * 0.85, h * 0.18, 10, w * 0.85, h * 0.18, w * 0.55);
        glow.addColorStop(0, `${accent}42`);
        glow.addColorStop(1, 'rgba(11,13,18,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);
      }

      // 2. Attempt CORS-safe cover artwork accent strip/backdrop (graceful fallback if unavailable)
      if (template.coverImage) {
        try {
          const img = await new Promise<HTMLImageElement | null>((resolve) => {
            const el = new Image();
            el.crossOrigin = 'anonymous';
            el.onload = () => resolve(el);
            el.onerror = () => resolve(null);
            el.src = template.coverImage;
          });
          if (cancelled) return;
          if (img) {
            ctx.save();
            if (aspect === 'landscape') {
              // Subtle right-side atmospheric artwork panel blended cleanly into card
              ctx.globalAlpha = isLight ? 0.14 : isBanner ? 0.28 : 0.22;
              const ratio = Math.max((w * 0.52) / img.width, h / img.height);
              const drawW = img.width * ratio;
              const drawH = img.height * ratio;
              ctx.drawImage(img, w - drawW * 0.85, (h - drawH) / 2, drawW, drawH);
              ctx.globalAlpha = 1;
              const fade = ctx.createLinearGradient(w * 0.35, 0, w * 0.88, 0);
              const bgSolid = isLight ? '#FAF8F3' : '#0E1118';
              fade.addColorStop(0, bgSolid);
              fade.addColorStop(0.55, isLight ? 'rgba(250,248,243,0.78)' : 'rgba(14,17,24,0.68)');
              fade.addColorStop(1, isLight ? 'rgba(250,248,243,0.35)' : 'rgba(14,17,24,0.35)');
              ctx.fillStyle = fade;
              ctx.fillRect(0, 0, w, h);
            } else {
              // Top header band on portrait card
              const bandH = 340;
              ctx.save();
              ctx.beginPath();
              ctx.rect(0, 0, w, bandH);
              ctx.clip();
              ctx.globalAlpha = isLight ? 0.24 : 0.4;
              const ratio = Math.max(w / img.width, bandH / img.height);
              const drawW = img.width * ratio;
              const drawH = img.height * ratio;
              ctx.drawImage(img, (w - drawW) / 2, (bandH - drawH) / 2, drawW, drawH);
              ctx.restore();
              const vFade = ctx.createLinearGradient(0, 0, 0, bandH);
              vFade.addColorStop(0, isLight ? 'rgba(250,248,243,0.1)' : 'rgba(11,13,18,0.15)');
              vFade.addColorStop(1, isLight ? '#FAF8F3' : '#0E1118');
              ctx.fillStyle = vFade;
              ctx.fillRect(0, 0, w, bandH + 4);
            }
            ctx.restore();
          }
        } catch {
          // Graceful pure-gradient fallback
        }
      }

      if (cancelled) return;

      // 3. Decorative Archival Inner Frame
      const pad = aspect === 'landscape' ? 42 : 52;
      ctx.strokeStyle = isLight ? 'rgba(28, 25, 23, 0.14)' : 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 1.5;
      drawRoundedRect(ctx, pad, pad, w - pad * 2, h - pad * 2, 18);
      ctx.stroke();

      // Top Accent Hairline
      ctx.fillStyle = accent;
      ctx.fillRect(pad + 36, pad, aspect === 'landscape' ? 120 : 140, 4);

      const contentX = pad + 44;
      const contentW = w - (pad + 44) * 2;
      let cursorY = pad + (aspect === 'landscape' ? 68 : 96);

      const primaryText = isLight ? '#1C1917' : '#FAFAF9';
      const secondaryText = isLight ? '#57534E' : '#C4C8D4';
      const mutedText = isLight ? '#78716C' : '#8E94A5';

      // 4. Genre & Status Metadata Kicker (Unboxed Typographic Style)
      ctx.fillStyle = accent;
      ctx.fillRect(contentX, cursorY - 12, 16, 10);

      ctx.font = `600 18px ${sansFont}`;
      ctx.fillStyle = isLight ? accent : darkAccent;
      const kickerGenre = template.name;
      ctx.fillText(kickerGenre, contentX + 26, cursorY);

      const genreW = ctx.measureText(kickerGenre).width;
      ctx.font = `500 17px ${monoFont}`;
      ctx.fillStyle = mutedText;
      ctx.fillText(`  ·  ${story.status}  ·  ${story.currentChapter}`, contentX + 26 + genreW, cursorY);

      cursorY += aspect === 'landscape' ? 58 : 74;

      // 5. Story Title
      const titleSize = aspect === 'landscape' ? 56 : 64;
      ctx.font = `700 ${titleSize}px ${displayFont}`;
      ctx.fillStyle = primaryText;
      const titleLines = wrapCanvasText(ctx, story.title || 'Untitled Story', contentW, 2);
      titleLines.forEach((line) => {
        ctx.fillText(line, contentX, cursorY);
        cursorY += titleSize * 1.15;
      });

      // 6. Subtitle / Synopsis Excerpt
      const blurb = (story.subtitle || story.synopsis || template.tagline).trim();
      if (blurb) {
        cursorY += 8;
        const blurbSize = aspect === 'landscape' ? 22 : 25;
        ctx.font = `400 ${blurbSize}px ${sansFont}`;
        ctx.fillStyle = secondaryText;
        const maxBlurbLines = aspect === 'landscape' ? 3 : 5;
        const blurbLines = wrapCanvasText(ctx, blurb, contentW * (aspect === 'landscape' ? 0.88 : 1), maxBlurbLines);
        blurbLines.forEach((line) => {
          ctx.fillText(line, contentX, cursorY);
          cursorY += blurbSize * 1.48;
        });
      }

      // 7. Story Progress Bar Section
      const footerH = 74;
      const bottomLimit = h - pad - footerH;
      let blockY = aspect === 'landscape' ? Math.max(cursorY + 24, bottomLimit - 210) : Math.max(cursorY + 48, bottomLimit - 370);

      if (showProgress) {
        ctx.font = `600 16px ${sansFont}`;
        ctx.fillStyle = primaryText;
        ctx.fillText('Story Progress', contentX, blockY);

        ctx.font = `600 18px ${monoFont}`;
        ctx.fillStyle = isLight ? accent : darkAccent;
        const pctLabel = `${progress.percent}%`;
        const pctW = ctx.measureText(pctLabel).width;
        ctx.fillText(pctLabel, contentX + contentW - pctW, blockY);

        // Progress Track
        const trackY = blockY + 14;
        const trackH = 12;
        ctx.fillStyle = isLight ? 'rgba(28,25,23,0.1)' : 'rgba(255,255,255,0.12)';
        drawRoundedRect(ctx, contentX, trackY, contentW, trackH, 6);
        ctx.fill();

        const fillW = Math.max(12, (contentW * progress.percent) / 100);
        ctx.fillStyle = accent;
        drawRoundedRect(ctx, contentX, trackY, fillW, trackH, 6);
        ctx.fill();

        ctx.font = `400 15px ${monoFont}`;
        ctx.fillStyle = mutedText;
        ctx.fillText(progress.headline, contentX, trackY + 34);

        blockY = trackY + (aspect === 'landscape' ? 68 : 88);
      }

      // 8. Cast Strip (Top 4 characters)
      if (showCast && story.characters.length > 0) {
        ctx.font = `600 14px ${sansFont}`;
        ctx.fillStyle = mutedText;
        ctx.fillText('FEATURED CAST', contentX, blockY);

        const castNames = story.characters
          .slice(0, aspect === 'landscape' ? 4 : 5)
          .map((c) => c.name);
        const castLine =
          castNames.join('  ·  ') +
          (story.characters.length > castNames.length
            ? `  +${story.characters.length - castNames.length} more`
            : '');

        ctx.font = `600 ${aspect === 'landscape' ? 19 : 22}px ${displayFont}`;
        ctx.fillStyle = primaryText;
        const wrappedCast = wrapCanvasText(ctx, castLine, contentW, 2);
        let cy = blockY + 30;
        wrappedCast.forEach((line) => {
          ctx.fillText(line, contentX, cy);
          cy += 28;
        });
      }

      // 9. Bottom Divider & Live Telemetry Strip + Optional Colophon
      const divY = h - pad - 68;
      ctx.strokeStyle = isLight ? 'rgba(28,25,23,0.12)' : 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(contentX, divY);
      ctx.lineTo(contentX + contentW, divY);
      ctx.stroke();

      const statsText = `${story.characters.length} Characters  ·  ${story.timeline.length} Beats  ·  ${story.lore.length} Lore  ·  ${(story.drafts ?? []).length} Drafts`;
      ctx.font = `500 16px ${monoFont}`;
      ctx.fillStyle = secondaryText;
      ctx.fillText(statsText, contentX, divY + 36);

      if (showStamp) {
        const brand = 'LoreSpindle';
        ctx.font = `600 18px ${displayFont}`;
        ctx.fillStyle = mutedText;
        const bw = ctx.measureText(brand).width;
        ctx.fillText(brand, contentX + contentW - bw, divY + 36);
      }

      ctx.restore();
    };

    renderCard();
    return () => {
      cancelled = true;
    };
  }, [open, story, template, progress, cardTheme, aspect, showProgress, showCast, showStamp]);

  if (!open) return null;

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setExporting(true);
    try {
      canvas.toBlob((blob) => {
        setExporting(false);
        if (!blob) {
          toast.error('Could not generate PNG image.');
          return;
        }
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        const slug = (story.title || 'story')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');
        link.href = url;
        link.download = `${slug || 'story'}-card-${aspect}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        toast.success('Story card PNG downloaded.');
      }, 'image/png');
    } catch {
      setExporting(false);
      toast.error('Export failed in this browser.');
    }
  };

  const handleCopyImage = async () => {
    const canvas = canvasRef.current;
    if (!canvas || typeof ClipboardItem === 'undefined' || !navigator.clipboard?.write) {
      toast.info('Direct image copy isn’t supported in this browser — use Download PNG instead.');
      return;
    }
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/png')
      );
      if (!blob) return;
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      setCopied(true);
      toast.success('Story card copied to clipboard.');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.info('Clipboard image permission unavailable — use Download PNG instead.');
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Export shareable story card"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 dark:bg-black/80 backdrop-blur-xs overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone-200 dark:border-zinc-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <ImageDown className={`w-5 h-5 shrink-0 ${template.palette.accentTextClass}`} />
            <div className="min-w-0">
              <h2 className="font-display text-lg font-semibold text-stone-900 dark:text-zinc-50 truncate">
                Shareable Story Card Studio
              </h2>
              <p className="text-xs text-stone-500 dark:text-zinc-400 truncate">
                Render a crisp 2× Retina PNG progress card for Discord, Reddit, RoyalRoad, or social posts — 100% locally.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Story Card Studio"
            className="p-2 rounded-lg text-stone-400 hover:text-stone-900 dark:hover:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body: Live Preview + Controls */}
        <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Live Canvas Preview */}
          <div className="lg:col-span-8 flex flex-col items-center justify-center rounded-xl border border-stone-200 dark:border-zinc-800 bg-stone-100/80 dark:bg-[#0B0D11] p-4 min-h-[280px]">
            <canvas
              ref={canvasRef}
              className={`max-w-full rounded-lg shadow-xl border border-black/10 dark:border-white/10 ${
                aspect === 'portrait' ? 'max-h-[420px] w-auto' : 'w-full h-auto'
              }`}
            />
            <div className="mt-3 text-[11px] font-mono tabular-nums text-stone-500 dark:text-zinc-400">
              Export resolution: {ASPECT_DIMENSIONS[aspect].w * 2} × {ASPECT_DIMENSIONS[aspect].h * 2} px (Retina PNG)
            </div>
          </div>

          {/* Style & Format Controls */}
          <div className="lg:col-span-4 space-y-5">
            {/* Theme Style */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-stone-700 dark:text-zinc-300">
                Card Style
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {(
                  [
                    { id: 'collector', label: 'Dark Collector', desc: 'Obsidian ground with genre glow' },
                    { id: 'editorial', label: 'Editorial Folio', desc: 'Archival ivory print aesthetic' },
                    { id: 'banner', label: 'Genre Gradient', desc: 'Bold chromatic accent backdrop' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCardTheme(opt.id)}
                    className={`text-left px-3 py-2 rounded-lg border transition-colors cursor-pointer ${
                      cardTheme === opt.id
                        ? `${template.palette.softBgClass} ${template.palette.borderClass}`
                        : 'border-stone-200 dark:border-zinc-800 hover:bg-stone-50 dark:hover:bg-zinc-900'
                    }`}
                  >
                    <div
                      className={`text-xs font-semibold ${
                        cardTheme === opt.id
                          ? template.palette.accentTextClass
                          : 'text-stone-900 dark:text-zinc-100'
                      }`}
                    >
                      {opt.label}
                    </div>
                    <div className="text-[11px] text-stone-500 dark:text-zinc-400">
                      {opt.desc}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Aspect Ratio */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-stone-700 dark:text-zinc-300">
                Format
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {(['landscape', 'portrait'] as const).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setAspect(key)}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                      aspect === key
                        ? 'bg-stone-900 text-white border-stone-900 dark:bg-zinc-100 dark:text-zinc-950 dark:border-zinc-100 font-semibold'
                        : 'border-stone-200 dark:border-zinc-700 text-stone-700 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800'
                    }`}
                  >
                    {ASPECT_DIMENSIONS[key].label}
                  </button>
                ))}
              </div>
            </div>

            {/* Visibility Toggles */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-stone-700 dark:text-zinc-300">
                Include on Card
              </div>
              <div className="space-y-2 text-xs text-stone-700 dark:text-zinc-300">
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span>Story progress bar</span>
                  <input
                    type="checkbox"
                    checked={showProgress}
                    onChange={(e) => setShowProgress(e.target.checked)}
                    className="rounded accent-stone-900 dark:accent-zinc-100 cursor-pointer"
                  />
                </label>
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span>Featured cast strip</span>
                  <input
                    type="checkbox"
                    checked={showCast}
                    onChange={(e) => setShowCast(e.target.checked)}
                    className="rounded accent-stone-900 dark:accent-zinc-100 cursor-pointer"
                  />
                </label>
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span>LoreSpindle colophon</span>
                  <input
                    type="checkbox"
                    checked={showStamp}
                    onChange={(e) => setShowStamp(e.target.checked)}
                    className="rounded accent-stone-900 dark:accent-zinc-100 cursor-pointer"
                  />
                </label>
              </div>
            </div>

            {/* Export Actions */}
            <div className="pt-2 space-y-2">
              <button
                type="button"
                disabled={exporting}
                onClick={handleDownloadPng}
                className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-50 ${template.palette.buttonBgClass}`}
              >
                <Download className="w-4 h-4" />
                {exporting ? 'Rendering PNG...' : 'Download PNG Card'}
              </button>
              <button
                type="button"
                onClick={handleCopyImage}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border border-stone-200 dark:border-zinc-700 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    Copied to Clipboard
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy Image
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
