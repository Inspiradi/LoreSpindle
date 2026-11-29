import { useState, useEffect, useRef, useMemo } from 'react';
import { toast } from 'sonner';
import {
  Plus,
  Trash2,
  Maximize2,
  Minimize2,
  PanelRightOpen,
  PanelRightClose,
  Users,
  Sparkles,
  StickyNote,
  Eye,
  EyeOff,
  Check,
  Copy,
  FilePenLine,
  History,
  Type,
  GitBranch,
  RotateCcw,
  CheckCircle2,
  Circle,
  Link2,
  BookOpen,
} from 'lucide-react';
import type {
  ChapterDraft,
  DraftSnapshot,
  EditorPrefs,
  PlotLineStatus,
  Story,
  StyleTemplate,
} from '../../types/story';
import {
  countWords,
  generateId,
  loadEditorPrefs,
  saveEditorPrefs,
} from '../../utils/storage';
import { StatusIndicator } from '../StatusIndicator';
import { SaveSyncIndicator } from '../SaveSyncIndicator';
import { StudioAtmosphereMenu } from '../StudioAtmosphereMenu';
import { BookReaderOverlay } from './BookReaderOverlay';
import type { StudioSensoryPrefs } from '../../utils/studioPrefs';

interface DraftPadTabProps {
  story: Story;
  template: StyleTemplate;
  focusMode: boolean;
  lastSavedAt: number | null;
  studioPrefs?: StudioSensoryPrefs;
  onChangeStudioPrefs?: (next: StudioSensoryPrefs) => void;
  onToggleFocusMode: (next?: boolean) => void;
  onSaveDrafts: (drafts: ChapterDraft[], wordDeltaForGoal: number) => void;
  onDeleteDraft: (draftId: string) => void;
  onAddQuickNote: (text: string) => void;
  onTogglePlotLineStatus: (plotLineId: string, nextStatus: PlotLineStatus) => void;
}

export function DraftPadTab({
  story,
  template,
  focusMode,
  lastSavedAt,
  studioPrefs,
  onChangeStudioPrefs,
  onToggleFocusMode,
  onSaveDrafts,
  onDeleteDraft,
  onAddQuickNote,
  onTogglePlotLineStatus,
}: DraftPadTabProps) {
  const drafts = story.drafts ?? [];
  const [activeDraftId, setActiveDraftId] = useState<string | null>(
    drafts[0]?.id ?? null
  );
  const [peekOpen, setPeekOpen] = useState(!focusMode);
  const [peekTab, setPeekTab] = useState<'beats' | 'cast' | 'mysteries' | 'notes'>('beats');
  const [revealedIds, setRevealedIds] = useState<Set<string>>(() => new Set());
  const [sessionLoggedWords, setSessionLoggedWords] = useState(0);
  const [copied, setCopied] = useState(false);
  const [noteInput, setNoteInput] = useState('');

  // Typography & Sepia paper preferences (localStorage persisted)
  const [editorPrefs, setEditorPrefs] = useState<EditorPrefs>(() => loadEditorPrefs());
  const [typoMenuOpen, setTypoMenuOpen] = useState(false);

  // Version Snapshots drawer state
  const [snapshotsOpen, setSnapshotsOpen] = useState(false);
  const [snapshotLabel, setSnapshotLabel] = useState('');
  const [bookViewOpen, setBookViewOpen] = useState(false);

  // Keep track of the active draft's previous word count so only positive writing deltas fill the Daily Writing Goal ring
  const prevWordCountRef = useRef<{ draftId: string; words: number }>({
    draftId: '',
    words: 0,
  });

  useEffect(() => {
    saveEditorPrefs(editorPrefs);
  }, [editorPrefs]);

  // Collapse side reference drawer automatically when entering Focus Mode for pure distraction-free writing
  useEffect(() => {
    if (focusMode) {
      setPeekOpen(false);
    }
  }, [focusMode]);

  useEffect(() => {
    if (!activeDraftId && drafts.length > 0) {
      setActiveDraftId(drafts[0].id);
    } else if (activeDraftId && !drafts.some((d) => d.id === activeDraftId)) {
      setActiveDraftId(drafts[0]?.id ?? null);
    }
  }, [drafts, activeDraftId]);

  const activeDraft = useMemo(
    () => drafts.find((d) => d.id === activeDraftId) ?? null,
    [drafts, activeDraftId]
  );

  // Reset baseline word count whenever user switches to a different draft
  useEffect(() => {
    if (activeDraft) {
      prevWordCountRef.current = {
        draftId: activeDraft.id,
        words: countWords(activeDraft.content),
      };
    }
  }, [activeDraft?.id]);

  // Escape exits focus mode
  useEffect(() => {
    if (!focusMode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onToggleFocusMode(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focusMode, onToggleFocusMode]);

  const handleCreateDraft = () => {
    const nextNum = drafts.length + 1;
    const fresh: ChapterDraft = {
      id: generateId('draft'),
      title: `Untitled Scene ${nextNum}`,
      chapterLabel: story.currentChapter || `Ch. ${nextNum}`,
      arc: story.arcs[0] ?? 'Arc 1',
      content: '',
      linkedEventIds: [],
      linkedPlotLineIds: [],
      snapshots: [],
      updatedAt: new Date().toISOString(),
    };
    onSaveDrafts([fresh, ...drafts], 0);
    setActiveDraftId(fresh.id);
    prevWordCountRef.current = { draftId: fresh.id, words: 0 };
  };

  const handleRemoveDraft = (id: string) => {
    onDeleteDraft(id);
    if (activeDraftId === id) {
      const next = drafts.find((d) => d.id !== id);
      setActiveDraftId(next?.id ?? null);
    }
  };

  const updateActiveDraft = (patch: Partial<ChapterDraft>, trackGoalDelta = true) => {
    if (!activeDraft) return;
    let delta = 0;

    if (typeof patch.content === 'string') {
      const nextCount = countWords(patch.content);
      if (trackGoalDelta && prevWordCountRef.current.draftId === activeDraft.id) {
        const diff = nextCount - prevWordCountRef.current.words;
        if (diff > 0) {
          delta = diff;
          setSessionLoggedWords((s) => s + diff);
        }
      }
      prevWordCountRef.current = { draftId: activeDraft.id, words: nextCount };
    }

    const updated = drafts.map((d) =>
      d.id === activeDraft.id
        ? { ...d, ...patch, updatedAt: new Date().toISOString() }
        : d
    );
    onSaveDrafts(updated, delta);
  };

  const handleSaveSnapshot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDraft) return;
    const existing = activeDraft.snapshots ?? [];
    const label = snapshotLabel.trim() || `Checkpoint ${existing.length + 1}`;
    const snap: DraftSnapshot = {
      id: generateId('snap'),
      label,
      content: activeDraft.content,
      wordCount: countWords(activeDraft.content),
      createdAt: new Date().toISOString(),
    };
    updateActiveDraft({ snapshots: [snap, ...existing].slice(0, 20) }, false);
    setSnapshotLabel('');
    toast.success(`Saved checkpoint "${snap.label}"`);
  };

  const handleRestoreSnapshot = (snap: DraftSnapshot) => {
    if (!activeDraft) return;
    const existing = activeDraft.snapshots ?? [];
    const nextSnaps =
      activeDraft.content.trim() && activeDraft.content !== snap.content
        ? [
            {
              id: generateId('snap'),
              label: `Auto-backup before "${snap.label}"`,
              content: activeDraft.content,
              wordCount: countWords(activeDraft.content),
              createdAt: new Date().toISOString(),
            },
            ...existing,
          ].slice(0, 20)
        : existing;

    updateActiveDraft({ content: snap.content, snapshots: nextSnaps }, false);
    toast.success(`Restored "${snap.label}"`);
  };

  const handleDeleteSnapshot = (snapId: string) => {
    if (!activeDraft) return;
    updateActiveDraft(
      { snapshots: (activeDraft.snapshots ?? []).filter((s) => s.id !== snapId) },
      false
    );
  };

  const toggleLinkedEvent = (eventId: string) => {
    if (!activeDraft) return;
    const current = activeDraft.linkedEventIds ?? [];
    const next = current.includes(eventId)
      ? current.filter((id) => id !== eventId)
      : [...current, eventId];
    updateActiveDraft({ linkedEventIds: next }, false);
  };

  const toggleLinkedPlot = (plotId: string) => {
    if (!activeDraft) return;
    const current = activeDraft.linkedPlotLineIds ?? [];
    const next = current.includes(plotId)
      ? current.filter((id) => id !== plotId)
      : [...current, plotId];
    updateActiveDraft({ linkedPlotLineIds: next }, false);
  };

  const handleCopyDraft = async () => {
    if (!activeDraft) return;
    try {
      await navigator.clipboard.writeText(
        `${activeDraft.chapterLabel ? `${activeDraft.chapterLabel} — ` : ''}${activeDraft.title}\n\n${activeDraft.content}`
      );
      setCopied(true);
      toast.success('Chapter text copied to clipboard');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error('Could not copy text to clipboard');
    }
  };

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const currentWordCount = activeDraft ? countWords(activeDraft.content) : 0;
  const currentCharCount = activeDraft ? activeDraft.content.length : 0;
  const readingMins = Math.max(1, Math.round(currentWordCount / 220));
  const readingTimeLabel =
    currentWordCount === 0
      ? '0 min read'
      : currentWordCount < 110
        ? '< 1 min read'
        : `~${readingMins} min read`;
  const openPlotLines = (story.plotLines ?? []).filter((p) => p.status === 'open');
  const allPlotLines = story.plotLines ?? [];
  const mysteries = story.mysteries ?? [];
  const quickNotes = story.quickNotes ?? [];
  const sortedEvents = useMemo(
    () => [...story.timeline].sort((a, b) => a.order - b.order),
    [story.timeline]
  );

  const linkedEventIds = activeDraft?.linkedEventIds ?? [];
  const linkedPlotLineIds = activeDraft?.linkedPlotLineIds ?? [];
  const activeSnapshots = activeDraft?.snapshots ?? [];

  const isSepia = editorPrefs.paper === 'sepia';
  const fontClass =
    editorPrefs.font === 'serif'
      ? 'font-serif'
      : editorPrefs.font === 'mono'
        ? 'font-mono text-[15px]'
        : 'font-sans';
  const spacingClass =
    editorPrefs.spacing === 'compact'
      ? 'text-[15px] leading-[1.65]'
      : editorPrefs.spacing === 'spacious'
        ? 'text-[17px] leading-[2.05]'
        : 'text-base leading-[1.85]';

  const wrapperClass = focusMode
    ? `fixed inset-0 z-50 flex flex-col overflow-hidden ${
        isSepia ? 'bg-[#EFE6D5] text-[#2B2118]' : 'bg-[#FAFAF9] dark:bg-[#0B0D11]'
      }`
    : 'space-y-5';

  const paperCanvasClass = isSepia
    ? 'border-[#DFD1B8] bg-[#F7F0E2] text-[#2B2118]'
    : 'border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D]';

  return (
    <div className={wrapperClass}>
      {/* Top Bar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 ${
          focusMode
            ? `px-5 py-3 border-b shrink-0 ${
                isSepia
                  ? 'border-[#DFD1B8] bg-[#F3E9D7]/95 text-[#2B2118]'
                  : 'border-stone-200 dark:border-zinc-800 bg-white/90 dark:bg-[#11141B]/90 backdrop-blur-md'
              }`
            : ''
        }`}
      >
        <div className="min-w-0">
          {!focusMode ? (
            <>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-zinc-50">
                Chapter Draft Pad
              </h1>
              <p className="text-sm text-stone-500 dark:text-zinc-400 mt-1">
                Distraction-free scene drafting with version snapshots, linked story beats, sepia mode, and live Daily Goal syncing.
              </p>
            </>
          ) : (
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span
                className="w-3 h-2 rounded-xs shrink-0"
                style={{ backgroundColor: template.palette.swatchHex }}
              />
              <span
                className={`font-semibold ${
                  isSepia ? 'text-[#2B2118]' : 'text-stone-900 dark:text-zinc-100'
                }`}
              >
                {story.title}
              </span>
              <span className="opacity-50">·</span>
              <span className="opacity-75">Focus Mode</span>
              <span className="opacity-50">·</span>
              <SaveSyncIndicator lastSavedAt={lastSavedAt} compact />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {focusMode && studioPrefs && onChangeStudioPrefs && (
            <StudioAtmosphereMenu
              prefs={studioPrefs}
              genreId={story.styleId}
              compact
              onChange={onChangeStudioPrefs}
            />
          )}

          <button
            type="button"
            onClick={handleCreateDraft}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${template.palette.buttonBgClass}`}
          >
            <Plus className="w-3.5 h-3.5" />
            New Scene
          </button>

          {/* Typography & Sepia Paper Controls */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setTypoMenuOpen((v) => !v);
                setSnapshotsOpen(false);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                typoMenuOpen || isSepia
                  ? 'border-amber-600/40 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200'
                  : 'border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800'
              }`}
            >
              <Type className="w-3.5 h-3.5" />
              {isSepia ? 'Sepia' : 'Type'}
            </button>

            {typoMenuOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-xl border border-stone-200 dark:border-zinc-700 bg-white dark:bg-[#161922] text-stone-900 dark:text-zinc-100 shadow-xl p-4 z-40 space-y-3.5">
                <div>
                  <div className="text-[11px] font-semibold text-stone-500 dark:text-zinc-400 mb-1.5">
                    Typeface
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'serif', label: 'Serif' },
                        { id: 'sans', label: 'Sans' },
                        { id: 'mono', label: 'Mono' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setEditorPrefs((p) => ({ ...p, font: opt.id }))}
                        className={`py-1.5 text-xs rounded-md border transition-colors cursor-pointer ${
                          editorPrefs.font === opt.id
                            ? 'bg-stone-900 text-white border-stone-900 dark:bg-zinc-100 dark:text-zinc-950 dark:border-zinc-100 font-semibold'
                            : 'border-stone-200 dark:border-zinc-700 text-stone-600 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-semibold text-stone-500 dark:text-zinc-400 mb-1.5">
                    Line Spacing
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'compact', label: 'Tight' },
                        { id: 'comfortable', label: 'Normal' },
                        { id: 'spacious', label: 'Airy' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setEditorPrefs((p) => ({ ...p, spacing: opt.id }))}
                        className={`py-1.5 text-xs rounded-md border transition-colors cursor-pointer ${
                          editorPrefs.spacing === opt.id
                            ? 'bg-stone-900 text-white border-stone-900 dark:bg-zinc-100 dark:text-zinc-950 dark:border-zinc-100 font-semibold'
                            : 'border-stone-200 dark:border-zinc-700 text-stone-600 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-semibold text-stone-500 dark:text-zinc-400 mb-1.5">
                    Paper Surface
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditorPrefs((p) => ({ ...p, paper: 'default' }))}
                      className={`py-1.5 text-xs rounded-md border transition-colors cursor-pointer ${
                        editorPrefs.paper === 'default'
                          ? 'bg-stone-900 text-white border-stone-900 dark:bg-zinc-100 dark:text-zinc-950 dark:border-zinc-100 font-semibold'
                          : 'border-stone-200 dark:border-zinc-700 text-stone-600 dark:text-zinc-300'
                      }`}
                    >
                      Theme Default
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditorPrefs((p) => ({ ...p, paper: 'sepia' }))}
                      className={`py-1.5 text-xs rounded-md border transition-colors cursor-pointer ${
                        editorPrefs.paper === 'sepia'
                          ? 'bg-[#E6D5B8] text-[#2B2118] border-[#B6986C] font-semibold'
                          : 'border-stone-200 dark:border-zinc-700 bg-[#F7F0E2] text-[#2B2118]'
                      }`}
                    >
                      Warm Sepia
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Version Snapshots Button */}
          {activeDraft && (
            <button
              type="button"
              onClick={() => {
                setSnapshotsOpen((v) => !v);
                setTypoMenuOpen(false);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                snapshotsOpen
                  ? `${template.palette.softBgClass} ${template.palette.borderClass} ${template.palette.accentTextClass}`
                  : 'border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              Snapshots ({activeSnapshots.length})
            </button>
          )}

          {/* Read as a Book Preview Mode Button */}
          {activeDraft && (
            <button
              type="button"
              onClick={() => {
                setTypoMenuOpen(false);
                setSnapshotsOpen(false);
                setBookViewOpen(true);
              }}
              title="Preview this chapter typeset as a published book spread"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Book View
            </button>
          )}

          <button
            type="button"
            onClick={() => setPeekOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            {peekOpen ? (
              <PanelRightClose className="w-3.5 h-3.5" />
            ) : (
              <PanelRightOpen className="w-3.5 h-3.5" />
            )}
            {peekOpen ? 'Hide Reference' : 'Peek Bible'}
          </button>

          <button
            type="button"
            onClick={() => onToggleFocusMode(!focusMode)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
              focusMode
                ? 'border-stone-900 bg-stone-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                : 'border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800'
            }`}
          >
            {focusMode ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                Exit Focus (Esc)
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                Focus Mode
              </>
            )}
          </button>
        </div>
      </div>

      {/* Draft Switcher Strip (hidden in Focus Mode unless multiple scenes exist, keeping Focus Mode ultra-clean) */}
      {drafts.length > 0 && !focusMode && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {drafts.map((draft) => {
            const active = draft.id === activeDraft?.id;
            const wCount = countWords(draft.content);
            return (
              <div
                key={draft.id}
                className={`group inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs transition-colors shrink-0 ${
                  active
                    ? `${template.palette.softBgClass} ${template.palette.borderClass} ${template.palette.accentTextClass}`
                    : 'border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] text-stone-600 dark:text-zinc-400 hover:bg-stone-100 dark:hover:bg-zinc-800'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveDraftId(draft.id)}
                  className="inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <FilePenLine className="w-3 h-3 shrink-0" />
                  <span className="font-medium max-w-[160px] truncate">{draft.title}</span>
                  <span className="font-mono tabular-nums text-[10px] opacity-70">
                    {wCount}w
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleRemoveDraft(draft.id)}
                  aria-label={`Delete draft ${draft.title}`}
                  className="opacity-50 hover:opacity-100 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Collapsible Revision Snapshots Bar */}
      {snapshotsOpen && activeDraft && (
        <section
          className={`rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] p-4 space-y-3 ${
            focusMode ? 'mx-5 mt-3 shrink-0' : ''
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-xs font-semibold text-stone-900 dark:text-zinc-100">
                Draft Revision Snapshots — {activeDraft.title}
              </h2>
              <p className="text-[11px] text-stone-500 dark:text-zinc-400">
                Save local checkpoints before bold rewrites. Restoring automatically backs up your current text first.
              </p>
            </div>
            <form onSubmit={handleSaveSnapshot} className="flex items-center gap-1.5 shrink-0">
              <input
                type="text"
                value={snapshotLabel}
                onChange={(e) => setSnapshotLabel(e.target.value)}
                placeholder="Checkpoint name (e.g. Draft 1)..."
                className="w-48 rounded-lg border border-stone-200 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-900 px-2.5 py-1.5 text-xs text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-stone-400"
              />
              <button
                type="submit"
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap ${template.palette.buttonBgClass}`}
              >
                Save Checkpoint
              </button>
            </form>
          </div>

          {activeSnapshots.length === 0 ? (
            <p className="text-xs text-stone-400 dark:text-zinc-500">
              No checkpoints saved for this draft yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-44 overflow-y-auto">
              {activeSnapshots.map((snap) => (
                <div
                  key={snap.id}
                  className="rounded-lg border border-stone-200/80 dark:border-zinc-800 bg-stone-50/70 dark:bg-zinc-900/50 p-2.5 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-stone-800 dark:text-zinc-200 truncate">
                      {snap.label}
                    </div>
                    <div className="text-[10px] font-mono text-stone-500 dark:text-zinc-400">
                      {snap.wordCount.toLocaleString()}w ·{' '}
                      {new Date(snap.createdAt).toLocaleString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleRestoreSnapshot(snap)}
                      title="Restore this snapshot"
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded border border-stone-200 dark:border-zinc-700 text-stone-700 dark:text-zinc-200 hover:bg-stone-200/70 dark:hover:bg-zinc-800 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Restore
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSnapshot(snap.id)}
                      aria-label={`Delete snapshot ${snap.label}`}
                      className="p-1 text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Main Editor + Reference Peek Split */}
      <div
        className={`grid grid-cols-1 ${
          peekOpen ? 'xl:grid-cols-12' : ''
        } gap-5 ${focusMode ? 'flex-1 overflow-hidden px-4 sm:px-8 pb-5 pt-4' : ''}`}
      >
        {/* Writing Canvas */}
        <div
          className={`${
            peekOpen ? 'xl:col-span-8' : focusMode ? 'w-full max-w-4xl mx-auto' : 'w-full'
          } rounded-xl border flex flex-col overflow-hidden transition-colors ${paperCanvasClass} ${
            focusMode ? 'h-full shadow-sm' : 'min-h-[560px]'
          }`}
        >
          {!activeDraft ? (
            <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
              <FilePenLine className="w-8 h-8 opacity-30 mb-3" />
              <p className="text-sm font-medium">
                No scene drafts started yet for {story.title}.
              </p>
              <p className="text-xs opacity-70 mt-1 max-w-sm">
                Start a chapter or scene draft here—your live word count will automatically update your Daily Writing Goal ring while you peek at cast status, beats, and mysteries.
              </p>
              <button
                type="button"
                onClick={handleCreateDraft}
                className={`mt-5 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer ${template.palette.buttonBgClass}`}
              >
                <Plus className="w-3.5 h-3.5" />
                Start First Draft
              </button>
            </div>
          ) : (
            <>
              {/* Draft Metadata Header */}
              <div
                className={`px-5 sm:px-8 pt-5 pb-4 border-b space-y-3 shrink-0 ${
                  isSepia
                    ? 'border-[#E2D4BC]'
                    : 'border-stone-100 dark:border-zinc-800/80'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <input
                    type="text"
                    value={activeDraft.chapterLabel}
                    onChange={(e) => updateActiveDraft({ chapterLabel: e.target.value })}
                    placeholder="Ch. 49"
                    aria-label="Chapter number or label"
                    className={`w-28 rounded-md border px-2.5 py-1 font-mono tabular-nums text-xs focus:outline-none focus:ring-1 focus:ring-stone-400 ${
                      isSepia
                        ? 'border-[#D9C7A9] bg-[#EFE5D1] text-[#2B2118]'
                        : 'border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-900 text-stone-800 dark:text-zinc-200'
                    }`}
                  />
                  <select
                    value={activeDraft.arc}
                    onChange={(e) => updateActiveDraft({ arc: e.target.value })}
                    aria-label="Draft arc"
                    className={`rounded-md border px-2.5 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-stone-400 ${
                      isSepia
                        ? 'border-[#D9C7A9] bg-[#EFE5D1] text-[#2B2118]'
                        : 'border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-900 text-stone-700 dark:text-zinc-300'
                    }`}
                  >
                    {story.arcs.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                    {!story.arcs.includes(activeDraft.arc) && (
                      <option value={activeDraft.arc}>{activeDraft.arc}</option>
                    )}
                  </select>

                  {(linkedEventIds.length > 0 || linkedPlotLineIds.length > 0) && (
                    <button
                      type="button"
                      onClick={() => {
                        setPeekOpen(true);
                        setPeekTab('beats');
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-medium opacity-75 hover:opacity-100 cursor-pointer"
                    >
                      <Link2 className="w-3 h-3" />
                      {linkedEventIds.length} beats · {linkedPlotLineIds.length} plots
                    </button>
                  )}

                  <div className="ml-auto flex flex-wrap items-center justify-end gap-x-3 gap-y-1.5">
                    <div
                      aria-live="polite"
                      title={`${currentCharCount.toLocaleString()} characters · ${currentWordCount.toLocaleString()} words · ${readingTimeLabel}`}
                      className={`inline-flex items-center gap-2 text-[11px] font-mono tabular-nums ${
                        isSepia
                          ? 'text-[#5D4B38]'
                          : 'text-stone-500 dark:text-zinc-400'
                      }`}
                    >
                      <span>
                        <strong
                          className={`font-semibold ${
                            isSepia ? 'text-[#2B2118]' : 'text-stone-800 dark:text-zinc-200'
                          }`}
                        >
                          {currentCharCount.toLocaleString()}
                        </strong>{' '}
                        {currentCharCount === 1 ? 'char' : 'chars'}
                      </span>
                      <span aria-hidden="true" className="opacity-50">
                        ·
                      </span>
                      <span
                        className={`font-medium ${
                          isSepia ? 'text-[#4A3B2C]' : 'text-stone-700 dark:text-zinc-300'
                        }`}
                      >
                        {readingTimeLabel}
                      </span>
                    </div>

                    <span
                      aria-hidden="true"
                      className={`hidden sm:inline-block h-3.5 w-px ${
                        isSepia ? 'bg-[#D9C7A9]' : 'bg-stone-200 dark:bg-zinc-800'
                      }`}
                    />

                    <button
                      type="button"
                      onClick={handleCopyDraft}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-md border cursor-pointer ${
                        isSepia
                          ? 'border-[#D9C7A9] text-[#4A3B2C] hover:bg-[#EFE5D1]'
                          : 'border-stone-200 dark:border-zinc-800 text-stone-600 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800'
                      }`}
                    >
                      {copied ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      {copied ? 'Copied' : 'Copy Text'}
                    </button>
                  </div>
                </div>

                <input
                  type="text"
                  value={activeDraft.title}
                  onChange={(e) => updateActiveDraft({ title: e.target.value })}
                  placeholder="Scene or Chapter Title..."
                  className={`w-full bg-transparent font-display text-2xl sm:text-3xl font-semibold focus:outline-none ${
                    isSepia
                      ? 'text-[#2B2118] placeholder:text-[#A9967B]'
                      : 'text-stone-900 dark:text-zinc-50 placeholder:text-stone-300 dark:placeholder:text-zinc-700'
                  }`}
                />
              </div>

              {/* Clean Distraction-Free Textarea */}
              <div className="flex-1 overflow-y-auto px-5 sm:px-10 py-6">
                <textarea
                  value={activeDraft.content}
                  onChange={(e) => updateActiveDraft({ content: e.target.value })}
                  placeholder="Begin writing your scene here... Your new words automatically sync into your Daily Writing Goal ring."
                  className={`w-full h-full min-h-[380px] max-w-3xl mx-auto block bg-transparent focus:outline-none resize-none ${fontClass} ${spacingClass} ${
                    isSepia
                      ? 'text-[#2B2118] placeholder:text-[#9D8B70]'
                      : 'text-stone-800 dark:text-zinc-200 placeholder:text-stone-400 dark:placeholder:text-zinc-600'
                  }`}
                />
              </div>

              {/* Bottom Live Word Telemetry Bar */}
              <div
                className={`px-5 sm:px-8 py-3 border-t flex flex-wrap items-center justify-between gap-2 text-xs shrink-0 ${
                  isSepia
                    ? 'border-[#E2D4BC] bg-[#EFE5D1]/70 text-[#5D4B38]'
                    : 'border-stone-100 dark:border-zinc-800/80 bg-stone-50/70 dark:bg-zinc-900/50 text-stone-500 dark:text-zinc-400'
                }`}
              >
                <div className="flex flex-wrap items-center gap-3 font-mono tabular-nums">
                  <span
                    className={`font-semibold ${
                      isSepia ? 'text-[#2B2118]' : 'text-stone-800 dark:text-zinc-200'
                    }`}
                  >
                    {currentWordCount.toLocaleString()} words
                  </span>
                  <span>·</span>
                  <span>{readingTimeLabel}</span>
                  {sessionLoggedWords > 0 && (
                    <>
                      <span>·</span>
                      <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                        +{sessionLoggedWords.toLocaleString()} synced to today’s goal
                      </span>
                    </>
                  )}
                </div>
                <SaveSyncIndicator lastSavedAt={lastSavedAt} compact />
              </div>
            </>
          )}
        </div>

        {/* Reference Peek Side Panel */}
        {peekOpen && (
          <aside className="xl:col-span-4 rounded-xl border border-stone-200 dark:border-zinc-800 bg-white/95 dark:bg-[#13161D]/95 text-stone-900 dark:text-zinc-100 flex flex-col overflow-hidden max-h-[640px] xl:max-h-full">
            <div className="px-3 py-2.5 border-b border-stone-200 dark:border-zinc-800 grid grid-cols-4 gap-1 bg-stone-50/70 dark:bg-zinc-900/50 shrink-0">
              {(
                [
                  {
                    id: 'beats',
                    label: 'Beats',
                    count: linkedEventIds.length + linkedPlotLineIds.length,
                    Icon: GitBranch,
                  },
                  { id: 'cast', label: 'Cast', count: story.characters.length, Icon: Users },
                  {
                    id: 'mysteries',
                    label: 'Secrets',
                    count: mysteries.length + openPlotLines.length,
                    Icon: Sparkles,
                  },
                  { id: 'notes', label: 'Notes', count: quickNotes.length, Icon: StickyNote },
                ] as const
              ).map(({ id, label, count, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPeekTab(id)}
                  className={`inline-flex items-center justify-center gap-1 px-1.5 py-1.5 text-[11px] font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    peekTab === id
                      ? `${template.palette.softBgClass} ${template.palette.accentTextClass}`
                      : 'text-stone-500 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-100'
                  }`}
                >
                  <Icon className="w-3 h-3 shrink-0" />
                  <span>{label}</span>
                  <span className="font-mono tabular-nums opacity-70">{count}</span>
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {peekTab === 'beats' && activeDraft && (
                <div className="space-y-4">
                  {/* Linked Timeline Beats */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-[11px] font-semibold text-stone-500 dark:text-zinc-400 uppercase tracking-wide">
                        Linked Timeline Beats ({linkedEventIds.length})
                      </h3>
                    </div>

                    {sortedEvents.length === 0 ? (
                      <p className="text-xs text-stone-400 dark:text-zinc-500">
                        Add events on the Timeline tab to attach scene beats here.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {sortedEvents.map((ev) => {
                          const linked = linkedEventIds.includes(ev.id);
                          return (
                            <div
                              key={ev.id}
                              className={`rounded-lg border p-2.5 text-xs transition-colors ${
                                linked
                                  ? `${template.palette.softBgClass} ${template.palette.borderClass}`
                                  : 'border-stone-200/80 dark:border-zinc-800 bg-stone-50/50 dark:bg-zinc-900/40'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="text-[10px] font-mono text-stone-500 dark:text-zinc-400">
                                    {ev.timeStamp} · {ev.arc}
                                  </div>
                                  <div className="font-semibold text-stone-900 dark:text-zinc-100">
                                    {ev.title}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => toggleLinkedEvent(ev.id)}
                                  className={`px-2 py-0.5 text-[10px] font-semibold rounded border cursor-pointer shrink-0 ${
                                    linked
                                      ? 'border-stone-900 bg-stone-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                                      : 'border-stone-300 dark:border-zinc-700 text-stone-600 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800'
                                  }`}
                                >
                                  {linked ? 'Linked' : 'Link'}
                                </button>
                              </div>
                              {linked && ev.summary && (
                                <p className="mt-1.5 text-[11px] text-stone-700 dark:text-zinc-300 leading-relaxed">
                                  {ev.summary}
                                </p>
                              )}
                              {linked && ev.statusImpact && (
                                <p className={`mt-1 text-[11px] font-medium ${template.palette.accentTextClass}`}>
                                  Impact: {ev.statusImpact}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Linked Plot Lines (check off solved directly while drafting) */}
                  <div className="space-y-2 pt-3 border-t border-stone-100 dark:border-zinc-800">
                    <h3 className="text-[11px] font-semibold text-stone-500 dark:text-zinc-400 uppercase tracking-wide">
                      Plot Lines to Advance ({linkedPlotLineIds.length})
                    </h3>
                    {allPlotLines.length === 0 ? (
                      <p className="text-xs text-stone-400 dark:text-zinc-500">
                        No plot lines tracked yet.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {allPlotLines.map((pl) => {
                          const linked = linkedPlotLineIds.includes(pl.id);
                          const isSolved = pl.status === 'solved';
                          return (
                            <div
                              key={pl.id}
                              className={`rounded-lg border p-2.5 text-xs space-y-1.5 ${
                                linked
                                  ? `${template.palette.softBgClass} ${template.palette.borderClass}`
                                  : 'border-stone-200/80 dark:border-zinc-800 bg-stone-50/50 dark:bg-zinc-900/40'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    onTogglePlotLineStatus(pl.id, isSolved ? 'open' : 'solved')
                                  }
                                  title={isSolved ? 'Mark plot line open' : 'Mark plot line solved'}
                                  className="inline-flex items-start gap-1.5 text-left cursor-pointer min-w-0"
                                >
                                  {isSolved ? (
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                                  ) : (
                                    <Circle className="w-3.5 h-3.5 text-stone-400 shrink-0 mt-0.5" />
                                  )}
                                  <span
                                    className={`font-semibold ${
                                      isSolved
                                        ? 'line-through text-stone-400 dark:text-zinc-500'
                                        : 'text-stone-900 dark:text-zinc-100'
                                    }`}
                                  >
                                    {pl.title}
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => toggleLinkedPlot(pl.id)}
                                  className={`px-2 py-0.5 text-[10px] font-semibold rounded border cursor-pointer shrink-0 ${
                                    linked
                                      ? 'border-stone-900 bg-stone-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                                      : 'border-stone-300 dark:border-zinc-700 text-stone-600 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800'
                                  }`}
                                >
                                  {linked ? 'Linked' : 'Link'}
                                </button>
                              </div>
                              {linked && pl.setupDetails && (
                                <p className="text-[11px] text-stone-600 dark:text-zinc-400 pl-5 leading-relaxed">
                                  {pl.setupDetails}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {peekTab === 'beats' && !activeDraft && (
                <p className="text-xs text-stone-400 dark:text-zinc-500 text-center py-8">
                  Create a draft first to link timeline beats and plot lines.
                </p>
              )}

              {peekTab === 'cast' &&
                (story.characters.length === 0 ? (
                  <p className="text-xs text-stone-400 dark:text-zinc-500 text-center py-8">
                    No character cards yet.
                  </p>
                ) : (
                  story.characters.map((ch) => {
                    const primaryKey = template.defaultFields[0]?.key;
                    const primaryVal = primaryKey ? ch.templateFields[primaryKey] : '';
                    return (
                      <div
                        key={ch.id}
                        className="rounded-lg border border-stone-200/80 dark:border-zinc-800 bg-stone-50/60 dark:bg-zinc-900/45 p-3 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-sm font-semibold text-stone-900 dark:text-zinc-100 truncate">
                            {ch.name}
                          </span>
                          <span className="text-[10px] font-mono text-stone-400 shrink-0">
                            {ch.role}
                          </span>
                        </div>
                        <StatusIndicator label={ch.presentStatus} tone={ch.statusTone} />
                        {primaryVal && (
                          <div className="text-[11px] text-stone-700 dark:text-zinc-300 font-mono">
                            {primaryVal}
                          </div>
                        )}
                        {ch.currentLocation && (
                          <div className="text-[11px] text-stone-500 dark:text-zinc-400">
                            Location: {ch.currentLocation}
                          </div>
                        )}
                        {ch.currentGoal && (
                          <p className="text-[11px] text-stone-600 dark:text-zinc-400 leading-relaxed">
                            Goal: {ch.currentGoal}
                          </p>
                        )}
                      </div>
                    );
                  })
                ))}

              {peekTab === 'mysteries' && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <h3 className="text-[11px] font-semibold text-stone-500 dark:text-zinc-400 uppercase tracking-wide">
                      Hidden Mysteries ({mysteries.length})
                    </h3>
                    {mysteries.length === 0 ? (
                      <p className="text-xs text-stone-400 dark:text-zinc-500">No mysteries logged.</p>
                    ) : (
                      mysteries.map((m) => {
                        const shown = revealedIds.has(m.id);
                        return (
                          <div
                            key={m.id}
                            className="rounded-lg border border-stone-200/80 dark:border-zinc-800 bg-stone-50/60 dark:bg-zinc-900/45 p-3 space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-stone-900 dark:text-zinc-100">
                                {m.title}
                              </span>
                              <button
                                type="button"
                                onClick={() => toggleReveal(m.id)}
                                className="inline-flex items-center gap-1 text-[10px] font-medium text-stone-500 hover:text-stone-900 dark:hover:text-zinc-100 cursor-pointer shrink-0"
                              >
                                {shown ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                                {shown ? 'Hide Truth' : 'Peek Truth'}
                              </button>
                            </div>
                            {m.surfaceClue && (
                              <p className="text-[11px] text-stone-600 dark:text-zinc-400">
                                Clue: {m.surfaceClue}
                              </p>
                            )}
                            {shown && m.hiddenTruth && (
                              <p className="text-[11px] font-medium text-amber-900 dark:text-amber-300 bg-amber-50/80 dark:bg-amber-950/40 rounded p-2">
                                Truth: {m.hiddenTruth}
                              </p>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>

                  <div className="space-y-2 pt-3 border-t border-stone-100 dark:border-zinc-800">
                    <h3 className="text-[11px] font-semibold text-stone-500 dark:text-zinc-400 uppercase tracking-wide">
                      Open Plot Lines ({openPlotLines.length})
                    </h3>
                    {openPlotLines.length === 0 ? (
                      <p className="text-xs text-stone-400 dark:text-zinc-500">All plot lines resolved.</p>
                    ) : (
                      openPlotLines.map((p) => (
                        <div
                          key={p.id}
                          className="rounded-lg border border-stone-200/80 dark:border-zinc-800 bg-stone-50/60 dark:bg-zinc-900/45 p-3 space-y-1"
                        >
                          <div className="text-xs font-semibold text-stone-900 dark:text-zinc-100">
                            {p.title}
                          </div>
                          <div className="text-[10px] text-stone-500 dark:text-zinc-400">
                            {p.priority} · Opened {p.openedIn || '—'}
                          </div>
                          {p.setupDetails && (
                            <p className="text-[11px] text-stone-600 dark:text-zinc-400">
                              {p.setupDetails}
                            </p>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {peekTab === 'notes' && (
                <div className="space-y-3">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!noteInput.trim()) return;
                      onAddQuickNote(noteInput.trim());
                      setNoteInput('');
                    }}
                    className="space-y-1.5"
                  >
                    <textarea
                      rows={2}
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      placeholder="Capture a quick idea mid-scene..."
                      className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-900 px-2.5 py-2 text-xs text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-stone-400 resize-none"
                    />
                    <button
                      type="submit"
                      disabled={!noteInput.trim()}
                      className={`w-full py-1.5 text-[11px] font-semibold rounded-md cursor-pointer disabled:opacity-40 ${template.palette.buttonBgClass}`}
                    >
                      Save Quick Note
                    </button>
                  </form>

                  {quickNotes.length === 0 ? (
                    <p className="text-xs text-stone-400 dark:text-zinc-500 text-center py-4">
                      No quick notes yet.
                    </p>
                  ) : (
                    quickNotes.map((n) => (
                      <div
                        key={n.id}
                        className="rounded-lg border border-stone-200/80 dark:border-zinc-800 bg-stone-50/60 dark:bg-zinc-900/45 p-2.5 text-xs text-stone-700 dark:text-zinc-300 whitespace-pre-wrap"
                      >
                        {n.text}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </aside>
        )}
      </div>

      <BookReaderOverlay
        open={bookViewOpen}
        story={story}
        template={template}
        drafts={drafts}
        activeDraftId={activeDraft?.id ?? null}
        onSelectDraft={(id) => setActiveDraftId(id)}
        onClose={() => setBookViewOpen(false)}
      />
    </div>
  );
}
