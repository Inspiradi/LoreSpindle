import { useState, useEffect, useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { toast } from 'sonner';
import {
  ArrowLeft,
  BookOpen,
  Users,
  GitBranch,
  Network,
  ScrollText,
  Sparkles,
  Download,
  FileText,
  Settings,
  Menu,
  X,
  StickyNote,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  Search,
  FilePenLine,
  Maximize2,
  Minimize2,
  Type,
  ImageDown,
} from 'lucide-react';
import type {
  ChapterDraft,
  Character,
  LoreEntry,
  MysteryEntry,
  MysteryVisibility,
  NodePosition,
  PlotLine,
  PlotLineStatus,
  Relationship,
  StatusTone,
  Story,
  StyleTemplate,
  TimelineEvent,
  TypographyConfig,
  WritingGoalConfig,
} from '../types/story';
import { getStyleTemplate } from '../data/styleTemplates';
import {
  collectAllLibraryTags,
  exportJsonDownload,
  generateId,
  getLocalDateKey,
  normalizeWritingGoal,
} from '../utils/storage';
import { ThemeToggle } from './ThemeToggle';
import { AmbientBackground } from './AmbientBackground';
import { SaveSyncIndicator } from './SaveSyncIndicator';
import { FontPairingSelector } from './FontPairingSelector';
import { StudioAtmosphereMenu } from './StudioAtmosphereMenu';
import type { StudioSensoryPrefs } from '../utils/studioPrefs';
import { soundEngine } from '../utils/soundEngine';
import type { UndoItem } from './UndoToast';
import { OverviewTab } from './workspace/OverviewTab';
import { DraftPadTab } from './workspace/DraftPadTab';
import { CharactersTab } from './workspace/CharactersTab';
import { TimelineTab } from './workspace/TimelineTab';
import { RelationshipsTab } from './workspace/RelationshipsTab';
import { PlotMysteriesTab } from './workspace/PlotMysteriesTab';
import { LoreTab } from './workspace/LoreTab';
import { DailyWritingGoal } from './workspace/DailyWritingGoal';
import { CharacterModal } from './modals/CharacterModal';
import { TimelineEventModal } from './modals/TimelineEventModal';
import { RelationshipModal } from './modals/RelationshipModal';
import { LoreModal } from './modals/LoreModal';
import { MysteryModal } from './modals/MysteryModal';
import { PlotLineModal } from './modals/PlotLineModal';
import { StoryBiblePrintModal } from './modals/StoryBiblePrintModal';
import { StoryCardExportModal } from './modals/StoryCardExportModal';
import type { LegalTab } from './modals/LegalInfoModal';
import {
  WorkspaceSearchModal,
  type WorkspaceJumpTarget,
} from './modals/WorkspaceSearchModal';

export type WorkspaceTab =
  | 'overview'
  | 'draft'
  | 'characters'
  | 'timeline'
  | 'relationships'
  | 'plot'
  | 'lore';

interface StoryWorkspaceProps {
  story: Story;
  allStories: Story[];
  customTemplates?: StyleTemplate[];
  theme: 'light' | 'dark';
  typography: TypographyConfig;
  studioPrefs: StudioSensoryPrefs;
  lastSavedAt: number | null;
  initialTab?: WorkspaceTab;
  initialCharacterId?: string | null;
  onToggleTheme: () => void;
  onChangeTypography: (next: TypographyConfig) => void;
  onChangeStudioPrefs: (next: StudioSensoryPrefs) => void;
  onBackToLibrary: () => void;
  onSwitchStory: (storyId: string) => void;
  onEditStoryMeta: () => void;
  onUpdateStory: (updater: (prev: Story) => Story) => void;
  onShowUndo: (item: UndoItem) => void;
  onOpenLegal?: (tab: LegalTab) => void;
}

export function StoryWorkspace({
  story,
  allStories,
  customTemplates,
  theme,
  typography,
  studioPrefs,
  lastSavedAt,
  initialTab = 'overview',
  initialCharacterId = null,
  onToggleTheme,
  onChangeTypography,
  onChangeStudioPrefs,
  onBackToLibrary,
  onSwitchStory,
  onEditStoryMeta,
  onUpdateStory,
  onShowUndo,
  onOpenLegal,
}: StoryWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(initialTab);
  const [focusMode, setFocusMode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quickSearchOpen, setQuickSearchOpen] = useState(false);
  const [bibleModalOpen, setBibleModalOpen] = useState(false);
  const [shareCardOpen, setShareCardOpen] = useState(false);
  const [typographyModalOpen, setTypographyModalOpen] = useState(false);
  const [loreSearchSeed, setLoreSearchSeed] = useState('');

  // Sidebar Quick Notes state
  const [notesExpanded, setNotesExpanded] = useState(false);
  const [quickNoteDraft, setQuickNoteDraft] = useState('');

  // Character selection & modal state
  const [selectedCharacterId, setSelectedCharacterId] = useState<string | null>(initialCharacterId);
  const [charModalOpen, setCharModalOpen] = useState(false);
  const [editingCharacter, setEditingCharacter] = useState<Character | null>(null);

  // Timeline modal state
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<TimelineEvent | null>(null);

  // Relationship modal state
  const [relModalOpen, setRelModalOpen] = useState(false);
  const [editingRel, setEditingRel] = useState<Relationship | null>(null);
  const [relDefaultSourceId, setRelDefaultSourceId] = useState<string | undefined>(undefined);

  // Lore modal state
  const [loreModalOpen, setLoreModalOpen] = useState(false);
  const [editingLore, setEditingLore] = useState<LoreEntry | null>(null);

  // Mystery & PlotLine modals
  const [mysteryModalOpen, setMysteryModalOpen] = useState(false);
  const [editingMystery, setEditingMystery] = useState<MysteryEntry | null>(null);
  const [plotModalOpen, setPlotModalOpen] = useState(false);
  const [editingPlotLine, setEditingPlotLine] = useState<PlotLine | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
    setSelectedCharacterId(initialCharacterId);
  }, [story.id, initialTab, initialCharacterId]);

  // Global Ctrl+K Quick Search & Ctrl+Shift+F Focus Mode shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickSearchOpen((v) => !v);
      } else if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setFocusMode((prev) => {
          const next = !prev;
          if (next) setActiveTab('draft');
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleToggleFocusMode = (next?: boolean) => {
    setFocusMode((prev) => {
      const target = typeof next === 'boolean' ? next : !prev;
      if (target) {
        setActiveTab('draft');
        setMobileMenuOpen(false);
      }
      return target;
    });
  };

  const allTagSuggestions = useMemo(
    () => collectAllLibraryTags(allStories).map((t) => t.tag),
    [allStories]
  );

  const template = getStyleTemplate(story.styleId, customTemplates);
  const quickNotes = story.quickNotes ?? [];
  const mysteries = story.mysteries ?? [];
  const plotLines = story.plotLines ?? [];
  const drafts = story.drafts ?? [];

  const navItems: Array<{
    id: WorkspaceTab;
    label: string;
    shortLabel: string;
    count?: number;
    Icon: typeof BookOpen;
  }> = [
    { id: 'overview', label: 'Overview', shortLabel: 'Home', Icon: BookOpen },
    {
      id: 'draft',
      label: 'Chapter Draft Pad',
      shortLabel: 'Draft',
      count: drafts.length,
      Icon: FilePenLine,
    },
    {
      id: 'characters',
      label: 'Characters & Status',
      shortLabel: 'Cast',
      count: story.characters.length,
      Icon: Users,
    },
    {
      id: 'timeline',
      label: 'Timeline',
      shortLabel: 'Time',
      count: story.timeline.length,
      Icon: GitBranch,
    },
    {
      id: 'relationships',
      label: 'Relationships',
      shortLabel: 'Links',
      count: story.relationships.length,
      Icon: Network,
    },
    {
      id: 'plot',
      label: 'Plot & Mysteries',
      shortLabel: 'Plot',
      count: mysteries.length + plotLines.length,
      Icon: Sparkles,
    },
    {
      id: 'lore',
      label: 'Lore Codex',
      shortLabel: 'Lore',
      count: story.lore.length,
      Icon: ScrollText,
    },
  ];

  // Chapter Draft Pad handler (live typed words automatically fill the Daily Writing Goal ring)
  const handleSaveDrafts = (nextDrafts: ChapterDraft[], wordDeltaForGoal: number) => {
    onUpdateStory((prev) => {
      const next: Story = {
        ...prev,
        drafts: nextDrafts,
        updatedAt: new Date().toISOString(),
      };
      if (wordDeltaForGoal > 0) {
        const goal = normalizeWritingGoal(prev.writingGoal);
        next.writingGoal = {
          ...goal,
          todayWords: goal.todayWords + wordDeltaForGoal,
          lastLogDate: getLocalDateKey(),
        };
      }
      return next;
    });
  };

  const handleDeleteDraft = (draftId: string) => {
    const target = (story.drafts ?? []).find((d) => d.id === draftId);
    if (!target) return;
    const prevDrafts = story.drafts ?? [];
    onUpdateStory((prev) => ({
      ...prev,
      drafts: (prev.drafts ?? []).filter((d) => d.id !== draftId),
      updatedAt: new Date().toISOString(),
    }));
    onShowUndo({
      id: generateId('undo'),
      label: `Deleted draft "${target.title}"`,
      onUndo: () =>
        onUpdateStory((prev) => ({
          ...prev,
          drafts: prevDrafts,
          updatedAt: new Date().toISOString(),
        })),
    });
  };

  // Quick Notes Handlers
  const handleAddQuickNoteText = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    onUpdateStory((prev) => ({
      ...prev,
      quickNotes: [
        {
          id: generateId('qn'),
          text: trimmed,
          createdAt: new Date().toISOString(),
        },
        ...(prev.quickNotes ?? []),
      ],
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleAddQuickNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickNoteDraft.trim()) return;
    handleAddQuickNoteText(quickNoteDraft);
    setQuickNoteDraft('');
  };

  const handleDeleteQuickNote = (noteId: string) => {
    const prevNotes = story.quickNotes ?? [];
    if (!prevNotes.some((n) => n.id === noteId)) return;
    onUpdateStory((prev) => ({
      ...prev,
      quickNotes: (prev.quickNotes ?? []).filter((n) => n.id !== noteId),
      updatedAt: new Date().toISOString(),
    }));
    onShowUndo({
      id: generateId('undo'),
      label: 'Deleted quick note',
      onUndo: () =>
        onUpdateStory((prev) => ({
          ...prev,
          quickNotes: prevNotes,
          updatedAt: new Date().toISOString(),
        })),
    });
  };

  // Character Handlers
  const handleSaveCharacter = (character: Character) => {
    onUpdateStory((prev) => {
      const exists = prev.characters.some((c) => c.id === character.id);
      const nextChars = exists
        ? prev.characters.map((c) => (c.id === character.id ? character : c))
        : [...prev.characters, character];
      return { ...prev, characters: nextChars, updatedAt: new Date().toISOString() };
    });
  };

  const handleDeleteCharacter = (characterId: string) => {
    const target = story.characters.find((c) => c.id === characterId);
    if (!target) return;
    const snapshot: Story = JSON.parse(JSON.stringify(story));
    onUpdateStory((prev) => {
      const nextPositions = { ...(prev.relationshipPositions ?? {}) };
      delete nextPositions[characterId];
      return {
        ...prev,
        characters: prev.characters.filter((c) => c.id !== characterId),
        relationships: prev.relationships.filter(
          (r) => r.sourceId !== characterId && r.targetId !== characterId
        ),
        timeline: prev.timeline.map((ev) => ({
          ...ev,
          characterIds: ev.characterIds.filter((id) => id !== characterId),
        })),
        lore: prev.lore.map((entry) => ({
          ...entry,
          relatedCharacterIds: entry.relatedCharacterIds.filter((id) => id !== characterId),
        })),
        mysteries: (prev.mysteries ?? []).map((m) => ({
          ...m,
          relatedCharacterIds: m.relatedCharacterIds.filter((id) => id !== characterId),
        })),
        plotLines: (prev.plotLines ?? []).map((p) => ({
          ...p,
          relatedCharacterIds: p.relatedCharacterIds.filter((id) => id !== characterId),
        })),
        relationshipPositions: nextPositions,
        updatedAt: new Date().toISOString(),
      };
    });
    onShowUndo({
      id: generateId('undo'),
      label: `Deleted character "${target.name}"`,
      onUndo: () => onUpdateStory(() => ({ ...snapshot, updatedAt: new Date().toISOString() })),
    });
  };

  const handleQuickStatusUpdate = (
    characterId: string,
    presentStatus: string,
    statusTone: StatusTone
  ) => {
    onUpdateStory((prev) => ({
      ...prev,
      characters: prev.characters.map((c) => {
        if (c.id !== characterId) return c;
        const nextHistory = [
          ...(c.statusHistory ?? []),
          {
            id: generateId('sh'),
            status: presentStatus,
            tone: statusTone,
            chapter: prev.currentChapter,
            recordedAt: new Date().toISOString(),
          },
        ];
        return {
          ...c,
          presentStatus,
          statusTone,
          statusUpdatedAt: prev.currentChapter,
          statusHistory: nextHistory,
        };
      }),
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleLogStatusHistory = (
    characterId: string,
    entry: { status: string; tone: StatusTone; chapter: string; note: string }
  ) => {
    onUpdateStory((prev) => ({
      ...prev,
      characters: prev.characters.map((c) =>
        c.id === characterId
          ? {
              ...c,
              statusHistory: [
                ...(c.statusHistory ?? []),
                {
                  id: generateId('sh'),
                  status: entry.status,
                  tone: entry.tone,
                  chapter: entry.chapter,
                  note: entry.note || undefined,
                  recordedAt: new Date().toISOString(),
                },
              ],
            }
          : c
      ),
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleDeleteStatusHistory = (characterId: string, entryId: string) => {
    onUpdateStory((prev) => ({
      ...prev,
      characters: prev.characters.map((c) =>
        c.id === characterId
          ? {
              ...c,
              statusHistory: (c.statusHistory ?? []).filter((e) => e.id !== entryId),
            }
          : c
      ),
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleUpdateWritingGoal = (nextGoal: WritingGoalConfig) => {
    onUpdateStory((prev) => ({
      ...prev,
      writingGoal: nextGoal,
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleSearchJump = (target: WorkspaceJumpTarget) => {
    setMobileMenuOpen(false);
    if (target.tab === 'characters') {
      setActiveTab('characters');
      setSelectedCharacterId(target.characterId);
    } else if (target.tab === 'lore') {
      setLoreSearchSeed(target.loreQuery ?? '');
      setActiveTab('lore');
    } else {
      setActiveTab(target.tab);
    }
  };

  // Relationship Canvas Position Handlers
  const handleUpdateNodePosition = (characterId: string, pos: NodePosition) => {
    onUpdateStory((prev) => ({
      ...prev,
      relationshipPositions: {
        ...(prev.relationshipPositions ?? {}),
        [characterId]: pos,
      },
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleResetNodePositions = () => {
    onUpdateStory((prev) => ({
      ...prev,
      relationshipPositions: {},
      updatedAt: new Date().toISOString(),
    }));
  };

  // Timeline Handlers
  const handleSaveEvent = (event: TimelineEvent, newArcName?: string) => {
    onUpdateStory((prev) => {
      const exists = prev.timeline.some((e) => e.id === event.id);
      const nextTimeline = exists
        ? prev.timeline.map((e) => (e.id === event.id ? event : e))
        : [...prev.timeline, event];
      const nextArcs =
        newArcName && !prev.arcs.includes(newArcName) ? [...prev.arcs, newArcName] : prev.arcs;
      return {
        ...prev,
        arcs: nextArcs,
        timeline: nextTimeline,
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const handleDeleteEvent = (eventId: string) => {
    const target = story.timeline.find((e) => e.id === eventId);
    if (!target) return;
    const prevTimeline = story.timeline;
    onUpdateStory((prev) => ({
      ...prev,
      timeline: prev.timeline.filter((e) => e.id !== eventId),
      updatedAt: new Date().toISOString(),
    }));
    onShowUndo({
      id: generateId('undo'),
      label: `Deleted timeline beat "${target.title}"`,
      onUndo: () =>
        onUpdateStory((prev) => ({
          ...prev,
          timeline: prevTimeline,
          updatedAt: new Date().toISOString(),
        })),
    });
  };

  const handleReorderEvent = (eventId: string, direction: 'up' | 'down') => {
    onUpdateStory((prev) => {
      const sorted = [...prev.timeline].sort((a, b) => a.order - b.order);
      const idx = sorted.findIndex((e) => e.id === eventId);
      if (idx === -1) return prev;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= sorted.length) return prev;
      const copy = [...sorted];
      const [moved] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, moved);
      const reindexed = copy.map((ev, i) => ({ ...ev, order: i + 1 }));
      return { ...prev, timeline: reindexed, updatedAt: new Date().toISOString() };
    });
  };

  const handleMoveEvent = (draggedId: string, targetId: string) => {
    onUpdateStory((prev) => {
      const sorted = [...prev.timeline].sort((a, b) => a.order - b.order);
      const fromIdx = sorted.findIndex((e) => e.id === draggedId);
      const toIdx = sorted.findIndex((e) => e.id === targetId);
      if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return prev;
      const copy = [...sorted];
      const [moved] = copy.splice(fromIdx, 1);
      copy.splice(toIdx, 0, moved);
      const reindexed = copy.map((ev, i) => ({ ...ev, order: i + 1 }));
      return { ...prev, timeline: reindexed, updatedAt: new Date().toISOString() };
    });
  };

  const handleMoveEventToArc = (eventId: string, targetArc: string) => {
    onUpdateStory((prev) => ({
      ...prev,
      timeline: prev.timeline.map((ev) =>
        ev.id === eventId ? { ...ev, arc: targetArc } : ev
      ),
      updatedAt: new Date().toISOString(),
    }));
  };

  // Relationship Handlers
  const handleSaveRelationship = (rel: Relationship) => {
    onUpdateStory((prev) => {
      const exists = prev.relationships.some((r) => r.id === rel.id);
      const nextRels = exists
        ? prev.relationships.map((r) => (r.id === rel.id ? rel : r))
        : [...prev.relationships, rel];
      return { ...prev, relationships: nextRels, updatedAt: new Date().toISOString() };
    });
  };

  const handleDeleteRelationship = (relId: string) => {
    const prevRels = story.relationships;
    if (!prevRels.some((r) => r.id === relId)) return;
    onUpdateStory((prev) => ({
      ...prev,
      relationships: prev.relationships.filter((r) => r.id !== relId),
      updatedAt: new Date().toISOString(),
    }));
    onShowUndo({
      id: generateId('undo'),
      label: 'Deleted relationship connection',
      onUndo: () =>
        onUpdateStory((prev) => ({
          ...prev,
          relationships: prevRels,
          updatedAt: new Date().toISOString(),
        })),
    });
  };

  // Mysteries & Plot Lines Handlers
  const handleSaveMystery = (entry: MysteryEntry) => {
    onUpdateStory((prev) => {
      const current = prev.mysteries ?? [];
      const exists = current.some((m) => m.id === entry.id);
      const next = exists
        ? current.map((m) => (m.id === entry.id ? entry : m))
        : [entry, ...current];
      return { ...prev, mysteries: next, updatedAt: new Date().toISOString() };
    });
  };

  const handleDeleteMystery = (id: string) => {
    const prevMysteries = story.mysteries ?? [];
    const target = prevMysteries.find((m) => m.id === id);
    if (!target) return;
    onUpdateStory((prev) => ({
      ...prev,
      mysteries: (prev.mysteries ?? []).filter((m) => m.id !== id),
      updatedAt: new Date().toISOString(),
    }));
    onShowUndo({
      id: generateId('undo'),
      label: `Deleted mystery "${target.title}"`,
      onUndo: () =>
        onUpdateStory((prev) => ({
          ...prev,
          mysteries: prevMysteries,
          updatedAt: new Date().toISOString(),
        })),
    });
  };

  const handleCycleMysteryVisibility = (id: string, nextVis: MysteryVisibility) => {
    onUpdateStory((prev) => ({
      ...prev,
      mysteries: (prev.mysteries ?? []).map((m) =>
        m.id === id ? { ...m, visibility: nextVis } : m
      ),
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleSavePlotLine = (plotLine: PlotLine) => {
    onUpdateStory((prev) => {
      const current = prev.plotLines ?? [];
      const exists = current.some((p) => p.id === plotLine.id);
      const next = exists
        ? current.map((p) => (p.id === plotLine.id ? plotLine : p))
        : [plotLine, ...current];
      return { ...prev, plotLines: next, updatedAt: new Date().toISOString() };
    });
  };

  const handleDeletePlotLine = (id: string) => {
    const prevPlots = story.plotLines ?? [];
    const target = prevPlots.find((p) => p.id === id);
    if (!target) return;
    onUpdateStory((prev) => ({
      ...prev,
      plotLines: (prev.plotLines ?? []).filter((p) => p.id !== id),
      updatedAt: new Date().toISOString(),
    }));
    onShowUndo({
      id: generateId('undo'),
      label: `Deleted plot line "${target.title}"`,
      onUndo: () =>
        onUpdateStory((prev) => ({
          ...prev,
          plotLines: prevPlots,
          updatedAt: new Date().toISOString(),
        })),
    });
  };

  const handleTogglePlotLineStatus = (id: string, nextStatus: PlotLineStatus) => {
    onUpdateStory((prev) => ({
      ...prev,
      plotLines: (prev.plotLines ?? []).map((p) =>
        p.id === id
          ? {
              ...p,
              status: nextStatus,
              resolvedIn:
                nextStatus === 'solved' ? p.resolvedIn || prev.currentChapter : '',
            }
          : p
      ),
      updatedAt: new Date().toISOString(),
    }));
  };

  // Lore Handlers
  const handleSaveLore = (entry: LoreEntry) => {
    onUpdateStory((prev) => {
      const exists = prev.lore.some((l) => l.id === entry.id);
      const nextLore = exists
        ? prev.lore.map((l) => (l.id === entry.id ? entry : l))
        : [...prev.lore, entry];
      return { ...prev, lore: nextLore, updatedAt: new Date().toISOString() };
    });
  };

  const handleDeleteLore = (entryId: string) => {
    const target = story.lore.find((l) => l.id === entryId);
    if (!target) return;
    const snapshotLore = story.lore;
    const snapshotTimeline = story.timeline;
    onUpdateStory((prev) => ({
      ...prev,
      lore: prev.lore.filter((l) => l.id !== entryId),
      timeline: prev.timeline.map((ev) => ({
        ...ev,
        loreIds: ev.loreIds.filter((id) => id !== entryId),
      })),
      updatedAt: new Date().toISOString(),
    }));
    onShowUndo({
      id: generateId('undo'),
      label: `Deleted lore entry "${target.title}"`,
      onUndo: () =>
        onUpdateStory((prev) => ({
          ...prev,
          lore: snapshotLore,
          timeline: snapshotTimeline,
          updatedAt: new Date().toISOString(),
        })),
    });
  };

  const jumpToCharacter = (characterId: string) => {
    setActiveTab('characters');
    setSelectedCharacterId(characterId);
  };

  const handleExportSingleStory = () => {
    const slug = story.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    exportJsonDownload(story, `${slug || 'story'}-lorespindle.json`);
    toast.success(`Exported "${story.title}" JSON backup`);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Brand & Return to Library */}
      <div className="px-5 pt-5 pb-4 border-b border-stone-200 dark:border-zinc-800 space-y-3.5 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackToLibrary}
            className="inline-flex items-center gap-2 text-xs font-semibold text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-100 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Stories
          </button>
          <span className="font-display text-sm font-semibold text-stone-900 dark:text-zinc-100">
            LoreSpindle
          </span>
        </div>

        {/* Story Switcher */}
        <div>
          <label htmlFor="story-switcher" className="sr-only">
            Switch active story
          </label>
          <select
            id="story-switcher"
            value={story.id}
            onChange={(e) => {
              onSwitchStory(e.target.value);
              setSelectedCharacterId(null);
              setMobileMenuOpen(false);
            }}
            className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-900 px-3 py-2 text-xs font-semibold text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400 cursor-pointer"
          >
            {allStories.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>

          <div className="mt-2 flex items-center gap-2 text-[11px] text-stone-500 dark:text-zinc-400">
            <span
              className="w-3.5 h-2 rounded-xs shrink-0"
              style={{ backgroundColor: template.palette.swatchHex }}
              aria-hidden="true"
            />
            <span className="truncate">{template.shortName}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums shrink-0">{story.currentChapter}</span>
          </div>

          <div className="mt-1.5">
            <SaveSyncIndicator lastSavedAt={lastSavedAt} compact />
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => {
                setQuickSearchOpen(true);
                setMobileMenuOpen(false);
              }}
              className="flex items-center justify-between gap-1.5 rounded-lg border border-stone-200 dark:border-zinc-800 bg-stone-50/70 dark:bg-zinc-900/60 px-2.5 py-1.5 text-xs text-stone-500 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-100 hover:border-stone-300 dark:hover:border-zinc-700 transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5 truncate">
                <Search className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Search</span>
              </span>
              <kbd className="font-mono text-[9px] text-stone-400 dark:text-zinc-500 shrink-0">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => handleToggleFocusMode(!focusMode)}
              title="Expand distraction-free writing editor to full-screen (Ctrl+Shift+F)"
              className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                focusMode
                  ? `${template.palette.softBgClass} ${template.palette.borderClass} ${template.palette.accentTextClass}`
                  : 'border-stone-200 dark:border-zinc-800 bg-stone-50/70 dark:bg-zinc-900/60 text-stone-600 dark:text-zinc-300 hover:text-stone-900 dark:hover:text-zinc-100 hover:border-stone-300 dark:hover:border-zinc-700'
              }`}
            >
              {focusMode ? (
                <Minimize2 className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>Focus Mode</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation + Daily Writing Goal + Quick Notes Scroll Area */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
        <nav className="space-y-1" aria-label="Story sections">
          {navItems.map(({ id, label, count, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  if (activeTab !== id) {
                    soundEngine.playSfx('tabSwitch');
                  }
                  setActiveTab(id);
                  setMobileMenuOpen(false);
                }}
                className={`relative w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? template.palette.accentTextClass
                    : 'text-stone-600 dark:text-zinc-400 hover:bg-stone-100 dark:hover:bg-zinc-800/70 hover:text-stone-900 dark:hover:text-zinc-100'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId={mobileMenuOpen ? 'workspace-nav-mobile' : 'workspace-nav-desktop'}
                    transition={{ type: 'spring', stiffness: 440, damping: 36 }}
                    className={`absolute inset-0 rounded-lg ${template.palette.softBgClass}`}
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-2.5 truncate">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{label}</span>
                </span>
                {typeof count === 'number' && (
                  <span className="relative z-10 font-mono tabular-nums text-xs opacity-75">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Daily Writing Goal Ring Tracker & Sprint Timer */}
        <DailyWritingGoal
          writingGoal={story.writingGoal}
          template={template}
          onUpdateGoal={handleUpdateWritingGoal}
        />

        {/* Sidebar Quick Notes Scratchpad */}
        <section
          aria-label="Quick Notes"
          className="pt-4 border-t border-stone-200 dark:border-zinc-800 px-1.5 space-y-2.5"
        >
          <button
            type="button"
            onClick={() => setNotesExpanded((v) => !v)}
            className="w-full flex items-center justify-between gap-2 text-xs font-semibold text-stone-700 dark:text-zinc-300 hover:text-stone-900 dark:hover:text-zinc-100 cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5">
              <StickyNote className="w-3.5 h-3.5" />
              Quick Notes
              <span className="font-mono tabular-nums text-[11px] text-stone-400 dark:text-zinc-500">
                ({quickNotes.length})
              </span>
            </span>
            {notesExpanded ? (
              <ChevronUp className="w-3.5 h-3.5 text-stone-400" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
            )}
          </button>

          {notesExpanded && (
            <div className="space-y-2.5">
              <form onSubmit={handleAddQuickNote} className="space-y-1.5">
                <textarea
                  rows={2}
                  value={quickNoteDraft}
                  onChange={(e) => setQuickNoteDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                      handleAddQuickNote(e);
                    }
                  }}
                  placeholder="Jot down a stray quote, skill idea, or loose plot spark..."
                  className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-stone-50/80 dark:bg-zinc-900 px-2.5 py-2 text-xs text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-stone-400 resize-none"
                />
                <button
                  type="submit"
                  disabled={!quickNoteDraft.trim()}
                  className={`w-full inline-flex items-center justify-center gap-1 py-1.5 px-2.5 text-[11px] font-semibold rounded-md transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${template.palette.buttonBgClass}`}
                >
                  <Plus className="w-3 h-3" />
                  Save Note
                </button>
              </form>

              {quickNotes.length === 0 ? (
                <p className="text-[11px] text-stone-400 dark:text-zinc-500 leading-relaxed">
                  No loose notes yet. Ideas saved here stay attached to this story.
                </p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-0.5">
                  {quickNotes.map((note) => (
                    <div
                      key={note.id}
                      className="group rounded-lg border border-stone-200/80 dark:border-zinc-800 bg-stone-50/70 dark:bg-zinc-900/60 p-2.5 text-xs text-stone-700 dark:text-zinc-300 space-y-1"
                    >
                      <p className="leading-relaxed whitespace-pre-wrap break-words">
                        {note.text}
                      </p>
                      <div className="flex items-center justify-between text-[10px] text-stone-400 dark:text-zinc-500">
                        <span className="font-mono tabular-nums">
                          {new Date(note.createdAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteQuickNote(note.id)}
                          aria-label="Delete quick note"
                          className="p-0.5 text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Sidebar Utilities & Theme Toggle */}
      <div className="p-4 border-t border-stone-200 dark:border-zinc-800 space-y-2 shrink-0">
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={onEditStoryMeta}
            className="inline-flex items-center justify-center gap-1 px-2 py-2 text-[11px] font-medium rounded-lg border border-stone-200 dark:border-zinc-800 text-stone-700 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Settings className="w-3 h-3" />
            Story Info
          </button>
          <button
            type="button"
            onClick={handleExportSingleStory}
            title="Download JSON backup of this story"
            className="inline-flex items-center justify-center gap-1 px-2 py-2 text-[11px] font-medium rounded-lg border border-stone-200 dark:border-zinc-800 text-stone-700 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3 h-3" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => {
              setBibleModalOpen(true);
              setMobileMenuOpen(false);
            }}
            title="Open Printable Story Bible & Markdown Export"
            className="inline-flex items-center justify-center gap-1 px-2 py-2 text-[11px] font-medium rounded-lg border border-stone-200 dark:border-zinc-800 text-stone-700 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileText className="w-3 h-3" />
            Story Bible
          </button>
          <button
            type="button"
            onClick={() => {
              setShareCardOpen(true);
              setMobileMenuOpen(false);
            }}
            title="Render a shareable PNG Story Card"
            className="inline-flex items-center justify-center gap-1 px-2 py-2 text-[11px] font-medium rounded-lg border border-stone-200 dark:border-zinc-800 text-stone-700 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <ImageDown className="w-3 h-3" />
            Share Card
          </button>
        </div>

        <div className="flex items-center justify-between gap-1.5 pt-1">
          <div className="flex items-center gap-1.5">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} compact />
            <StudioAtmosphereMenu
              prefs={studioPrefs}
              genreId={story.styleId}
              compact
              direction="up"
              align="left"
              onChange={onChangeStudioPrefs}
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setTypographyModalOpen(true);
              setMobileMenuOpen(false);
            }}
            title="Change studio font pairings"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-600 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Type className="w-3 h-3" />
            Fonts
          </button>
        </div>

        {onOpenLegal && (
          <div className="flex items-center justify-center gap-2.5 pt-1 text-[10px] text-stone-400 dark:text-zinc-500">
            <button
              type="button"
              onClick={() => onOpenLegal('faq')}
              className="hover:text-stone-700 dark:hover:text-zinc-300 transition-colors cursor-pointer"
            >
              FAQ
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onOpenLegal('tos')}
              className="hover:text-stone-700 dark:hover:text-zinc-300 transition-colors cursor-pointer"
            >
              Terms
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onOpenLegal('privacy')}
              className="hover:text-stone-700 dark:hover:text-zinc-300 transition-colors cursor-pointer"
            >
              Privacy
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen flex bg-[#FAFAF9] dark:bg-[#0B0D11] text-stone-900 dark:text-zinc-100">
      <AmbientBackground
        accentHex={template.palette.swatchHex}
        liveAtmosphere={studioPrefs.liveAtmosphere}
        theme={theme}
      />

      {/* Desktop Sidebar (hidden in Focus Mode) */}
      {!focusMode && (
        <aside className="hidden lg:block relative z-20 w-[276px] shrink-0 border-r border-stone-200/80 dark:border-zinc-800 bg-white/90 dark:bg-[#11141B]/90 backdrop-blur-md sticky top-0 h-screen">
          {sidebarContent}
        </aside>
      )}

      {/* Mobile Drawer (includes Quick Notes & Story Switcher) */}
      {mobileMenuOpen && !focusMode && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-stone-950/60 backdrop-blur-xs"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-80 max-w-[88vw] bg-white dark:bg-[#11141B] h-full border-r border-stone-200 dark:border-zinc-800 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="absolute top-4 right-4 p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="relative z-10 flex-1 min-w-0 flex flex-col">
        {/* Mobile Top Header (hidden in Focus Mode) */}
        {!focusMode && (
          <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between gap-3 px-4 py-2.5 border-b border-stone-200/80 dark:border-zinc-800 bg-white/90 dark:bg-[#11141B]/90 backdrop-blur-md">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open story menu and quick notes"
                className="p-2 rounded-lg border border-stone-200 dark:border-zinc-800 text-stone-700 dark:text-zinc-200 cursor-pointer shrink-0"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="min-w-0">
                <div className="font-display text-sm font-semibold truncate">{story.title}</div>
                <div className="flex items-center gap-2 text-[10px] text-stone-500 dark:text-zinc-400">
                  <span className="truncate">
                    {template.shortName} · {story.currentChapter}
                  </span>
                  <SaveSyncIndicator lastSavedAt={lastSavedAt} compact />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <StudioAtmosphereMenu
                prefs={studioPrefs}
                genreId={story.styleId}
                compact
                onChange={onChangeStudioPrefs}
              />
              <button
                type="button"
                onClick={() => setQuickSearchOpen(true)}
                aria-label="Quick search inside story"
                className="p-2 rounded-lg border border-stone-200 dark:border-zinc-800 text-stone-700 dark:text-zinc-200 cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>
              <ThemeToggle theme={theme} onToggle={onToggleTheme} compact />
            </div>
          </header>
        )}

        <main className="flex-1 w-full max-w-[1220px] mx-auto px-4 sm:px-8 pt-6 pb-24 lg:py-8">
          {focusMode && activeTab === 'draft' ? (
            <DraftPadTab
              story={story}
              template={template}
              focusMode={focusMode}
              lastSavedAt={lastSavedAt}
              studioPrefs={studioPrefs}
              onChangeStudioPrefs={onChangeStudioPrefs}
              onToggleFocusMode={handleToggleFocusMode}
              onSaveDrafts={handleSaveDrafts}
              onDeleteDraft={handleDeleteDraft}
              onAddQuickNote={handleAddQuickNoteText}
              onTogglePlotLineStatus={handleTogglePlotLineStatus}
            />
          ) : (
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10, filter: 'blur(3px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -6, filter: 'blur(2px)' }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                {activeTab === 'overview' && (
                  <OverviewTab
                    story={story}
                    template={template}
                    parallaxDepth={studioPrefs.parallaxDepth}
                    onEditStory={onEditStoryMeta}
                    onOpenShareCard={() => setShareCardOpen(true)}
                    onUpdateStory={onUpdateStory}
                    onOpenAddCharacter={() => {
                      setEditingCharacter(null);
                      setCharModalOpen(true);
                    }}
                    onOpenAddEvent={() => {
                      setEditingEvent(null);
                      setEventModalOpen(true);
                    }}
                    onSelectCharacter={(ch) => jumpToCharacter(ch.id)}
                    onNavigateTab={(tab) => setActiveTab(tab)}
                  />
                )}

                {activeTab === 'draft' && (
                  <DraftPadTab
                    story={story}
                    template={template}
                    focusMode={focusMode}
                    lastSavedAt={lastSavedAt}
                    studioPrefs={studioPrefs}
                    onChangeStudioPrefs={onChangeStudioPrefs}
                    onToggleFocusMode={handleToggleFocusMode}
                    onSaveDrafts={handleSaveDrafts}
                    onDeleteDraft={handleDeleteDraft}
                    onAddQuickNote={handleAddQuickNoteText}
                    onTogglePlotLineStatus={handleTogglePlotLineStatus}
                  />
                )}

                {activeTab === 'characters' && (
                  <CharactersTab
                    story={story}
                    template={template}
                    selectedCharacterId={selectedCharacterId}
                    onSelectCharacterId={setSelectedCharacterId}
                    onAddCharacter={() => {
                      setEditingCharacter(null);
                      setCharModalOpen(true);
                    }}
                    onEditCharacter={(ch) => {
                      setEditingCharacter(ch);
                      setCharModalOpen(true);
                    }}
                    onDeleteCharacter={handleDeleteCharacter}
                    onQuickStatusUpdate={handleQuickStatusUpdate}
                    onLogStatusHistory={handleLogStatusHistory}
                    onDeleteStatusHistory={handleDeleteStatusHistory}
                    onAddRelationshipFor={(charId) => {
                      setEditingRel(null);
                      setRelDefaultSourceId(charId);
                      setRelModalOpen(true);
                    }}
                  />
                )}

                {activeTab === 'timeline' && (
                  <TimelineTab
                    story={story}
                    template={template}
                    onAddEvent={() => {
                      setEditingEvent(null);
                      setEventModalOpen(true);
                    }}
                    onEditEvent={(ev) => {
                      setEditingEvent(ev);
                      setEventModalOpen(true);
                    }}
                    onDeleteEvent={handleDeleteEvent}
                    onReorderEvent={handleReorderEvent}
                    onMoveEvent={handleMoveEvent}
                    onMoveEventToArc={handleMoveEventToArc}
                    onJumpToCharacter={jumpToCharacter}
                  />
                )}

                {activeTab === 'relationships' && (
                  <RelationshipsTab
                    story={story}
                    template={template}
                    onAddRelationship={(defaultSource) => {
                      setEditingRel(null);
                      setRelDefaultSourceId(defaultSource);
                      setRelModalOpen(true);
                    }}
                    onEditRelationship={(rel) => {
                      setEditingRel(rel);
                      setRelDefaultSourceId(undefined);
                      setRelModalOpen(true);
                    }}
                    onDeleteRelationship={handleDeleteRelationship}
                    onUpdateCharacter={handleSaveCharacter}
                    onUpdateNodePosition={handleUpdateNodePosition}
                    onResetNodePositions={handleResetNodePositions}
                    onJumpToCharacter={jumpToCharacter}
                  />
                )}

                {activeTab === 'plot' && (
                  <PlotMysteriesTab
                    story={story}
                    template={template}
                    onAddMystery={() => {
                      setEditingMystery(null);
                      setMysteryModalOpen(true);
                    }}
                    onEditMystery={(entry) => {
                      setEditingMystery(entry);
                      setMysteryModalOpen(true);
                    }}
                    onDeleteMystery={handleDeleteMystery}
                    onCycleMysteryVisibility={handleCycleMysteryVisibility}
                    onAddPlotLine={() => {
                      setEditingPlotLine(null);
                      setPlotModalOpen(true);
                    }}
                    onEditPlotLine={(pl) => {
                      setEditingPlotLine(pl);
                      setPlotModalOpen(true);
                    }}
                    onDeletePlotLine={handleDeletePlotLine}
                    onTogglePlotLineStatus={handleTogglePlotLineStatus}
                    onJumpToCharacter={jumpToCharacter}
                  />
                )}

                {activeTab === 'lore' && (
                  <LoreTab
                    story={story}
                    template={template}
                    initialSearchQuery={loreSearchSeed}
                    onAddLore={() => {
                      setEditingLore(null);
                      setLoreModalOpen(true);
                    }}
                    onEditLore={(entry) => {
                      setEditingLore(entry);
                      setLoreModalOpen(true);
                    }}
                    onDeleteLore={handleDeleteLore}
                    onJumpToCharacter={jumpToCharacter}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </main>

        {/* Thumb-Friendly Mobile Bottom Tab Bar (hidden in Focus Mode) */}
        {!focusMode && (
          <nav
            aria-label="Mobile story navigation"
            className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-stone-200/90 dark:border-zinc-800 bg-white/95 dark:bg-[#11141B]/95 backdrop-blur-md pb-safe"
          >
            <div className="grid grid-cols-7">
              {navItems.map(({ id, shortLabel, Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-medium transition-colors cursor-pointer ${
                      active
                        ? template.palette.accentTextClass
                        : 'text-stone-500 dark:text-zinc-400'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </div>

      {/* Modals */}
      <WorkspaceSearchModal
        open={quickSearchOpen}
        story={story}
        template={template}
        onClose={() => setQuickSearchOpen(false)}
        onJump={handleSearchJump}
      />

      <CharacterModal
        open={charModalOpen}
        template={template}
        defaultChapter={story.currentChapter}
        allTagSuggestions={allTagSuggestions}
        editingCharacter={editingCharacter}
        onClose={() => setCharModalOpen(false)}
        onSave={handleSaveCharacter}
      />

      <TimelineEventModal
        open={eventModalOpen}
        template={template}
        arcs={story.arcs}
        characters={story.characters}
        lore={story.lore}
        nextOrder={story.timeline.length + 1}
        editingEvent={editingEvent}
        onClose={() => setEventModalOpen(false)}
        onSave={handleSaveEvent}
      />

      <RelationshipModal
        open={relModalOpen}
        template={template}
        characters={story.characters}
        editingRelationship={editingRel}
        defaultSourceId={relDefaultSourceId}
        onClose={() => setRelModalOpen(false)}
        onSave={handleSaveRelationship}
      />

      <MysteryModal
        open={mysteryModalOpen}
        template={template}
        characters={story.characters}
        editingMystery={editingMystery}
        onClose={() => setMysteryModalOpen(false)}
        onSave={handleSaveMystery}
      />

      <PlotLineModal
        open={plotModalOpen}
        template={template}
        defaultChapter={story.currentChapter}
        characters={story.characters}
        editingPlotLine={editingPlotLine}
        onClose={() => setPlotModalOpen(false)}
        onSave={handleSavePlotLine}
      />

      <LoreModal
        open={loreModalOpen}
        template={template}
        characters={story.characters}
        allTagSuggestions={allTagSuggestions}
        editingEntry={editingLore}
        onClose={() => setLoreModalOpen(false)}
        onSave={handleSaveLore}
      />

      <StoryBiblePrintModal
        open={bibleModalOpen}
        story={story}
        template={template}
        onClose={() => setBibleModalOpen(false)}
      />

      <StoryCardExportModal
        open={shareCardOpen}
        story={story}
        template={template}
        onClose={() => setShareCardOpen(false)}
      />

      {typographyModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/65 dark:bg-black/80 backdrop-blur-xs overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Typography and font pairing settings"
          onClick={() => setTypographyModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] shadow-2xl p-6 space-y-4 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-stone-200 dark:border-zinc-800">
              <span className="font-display text-lg font-semibold text-stone-900 dark:text-zinc-100">
                Studio Typography Settings
              </span>
              <button
                type="button"
                onClick={() => setTypographyModalOpen(false)}
                aria-label="Close typography settings"
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-900 dark:hover:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <FontPairingSelector
              typography={typography}
              onChange={onChangeTypography}
              compact
            />
          </div>
        </div>
      )}
    </div>
  );
}
