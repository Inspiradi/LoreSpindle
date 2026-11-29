import { useState, useEffect, useCallback, useRef } from 'react';
import type { GenreStyleId, Story, StyleTemplate, TypographyConfig } from './types/story';
import {
  applyTheme,
  generateId,
  loadStories,
  loadTheme,
  resetToSampleStories,
  saveStories,
} from './utils/storage';
import {
  applyTypography,
  loadTypography,
  saveTypography,
} from './utils/typography';
import {
  loadStudioPrefs,
  saveStudioPrefs,
  type StudioSensoryPrefs,
} from './utils/studioPrefs';
import { soundEngine } from './utils/soundEngine';
import { Toaster, toast } from 'sonner';
import { StoryLibrary } from './components/StoryLibrary';
import { StoryWorkspace, type WorkspaceTab } from './components/StoryWorkspace';
import { StoryModal } from './components/modals/StoryModal';
import { CustomStyleModal } from './components/modals/CustomStyleModal';
import { LegalInfoModal, type LegalTab } from './components/modals/LegalInfoModal';
import { GenreTransitionOverlay } from './components/GenreTransitionOverlay';
import type { UndoItem } from './components/UndoToast';
import { OfflineIndicator } from './components/OfflineIndicator';
import {
  getStyleTemplate,
  loadCustomStyleTemplates,
  saveCustomStyleTemplates,
} from './data/styleTemplates';

interface PendingTransition {
  styleId: GenreStyleId;
  title?: string;
  subtitle?: string;
  targetStoryId?: string;
  targetTab?: WorkspaceTab;
  targetCharacterId?: string | null;
  openCreateModalStyleId?: GenreStyleId;
}

export default function App() {
  const [stories, setStories] = useState<Story[]>(() => loadStories());
  const [customTemplates, setCustomTemplates] = useState<StyleTemplate[]>(() =>
    loadCustomStyleTemplates()
  );
  const [activeStoryId, setActiveStoryId] = useState<string | null>(null);
  const [workspaceInitialTab, setWorkspaceInitialTab] = useState<WorkspaceTab>('overview');
  const [workspaceInitialCharId, setWorkspaceInitialCharId] = useState<string | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());
  const [typography, setTypography] = useState<TypographyConfig>(() => loadTypography());
  const [studioPrefs, setStudioPrefs] = useState<StudioSensoryPrefs>(() => loadStudioPrefs());

  // Genre opening animation state
  const [transition, setTransition] = useState<PendingTransition | null>(null);

  // Story Create / Edit modal
  const [storyModalOpen, setStoryModalOpen] = useState(false);
  const [modalStyleId, setModalStyleId] = useState<GenreStyleId>('cultivation');
  const [editingStory, setEditingStory] = useState<Story | null>(null);

  // Custom Style Card Creator modal
  const [customStyleModalOpen, setCustomStyleModalOpen] = useState(false);
  const [editingCustomStyle, setEditingCustomStyle] = useState<StyleTemplate | null>(null);

  // Legal / FAQ Guardrails modal
  const [legalModalTab, setLegalModalTab] = useState<LegalTab | null>(null);

  // Subtle 'Changes Saved' sync indicator & global Sonner Undo toasts
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const storiesMountedRef = useRef(false);
  const stylesMountedRef = useRef(false);
  const typographyMountedRef = useRef(false);

  const showUndoToast = useCallback((item: UndoItem) => {
    toast(item.label, {
      id: item.id,
      duration: 6000,
      action: {
        label: 'Undo',
        onClick: () => {
          item.onUndo();
          toast.success('Restored previous state');
        },
      },
    });
  }, []);

  useEffect(() => {
    saveStories(stories);
    if (storiesMountedRef.current) {
      setLastSavedAt(Date.now());
    } else {
      storiesMountedRef.current = true;
    }
  }, [stories]);

  useEffect(() => {
    saveCustomStyleTemplates(customTemplates);
    if (stylesMountedRef.current) {
      setLastSavedAt(Date.now());
    } else {
      stylesMountedRef.current = true;
    }
  }, [customTemplates]);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    applyTypography(typography);
    saveTypography(typography);
    if (typographyMountedRef.current) {
      setLastSavedAt(Date.now());
    } else {
      typographyMountedRef.current = true;
    }
  }, [typography]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const activeStory = stories.find((s) => s.id === activeStoryId) ?? null;

  useEffect(() => {
    saveStudioPrefs(studioPrefs);
    soundEngine.setSfxEnabled(studioPrefs.sfxEnabled);
    const activeGenre = activeStory ? activeStory.styleId : 'library';
    void soundEngine.syncMusic(
      studioPrefs.musicEnabled,
      activeGenre,
      studioPrefs.musicVolume
    );
  }, [studioPrefs, activeStory]);

  const handleCompleteTransition = useCallback(() => {
    setTransition((current) => {
      if (!current) return null;
      if (current.targetStoryId) {
        setWorkspaceInitialTab(current.targetTab ?? 'overview');
        setWorkspaceInitialCharId(current.targetCharacterId ?? null);
        setActiveStoryId(current.targetStoryId);
      } else if (current.openCreateModalStyleId) {
        setEditingStory(null);
        setModalStyleId(current.openCreateModalStyleId);
        setStoryModalOpen(true);
      }
      return null;
    });
  }, []);

  const handleOpenStoryWithAnimation = useCallback(
    (story: Story) => {
      setTransition({
        styleId: story.styleId,
        title: story.title,
        subtitle:
          story.subtitle || getStyleTemplate(story.styleId, customTemplates).tagline,
        targetStoryId: story.id,
        targetTab: 'overview',
        targetCharacterId: null,
      });
    },
    [customTemplates]
  );

  const handleOpenTaggedItem = useCallback(
    (story: Story, tab: 'characters' | 'lore', characterId?: string) => {
      setWorkspaceInitialTab(tab);
      setWorkspaceInitialCharId(characterId ?? null);
      setActiveStoryId(story.id);
    },
    []
  );

  const handleStartFromStyleCard = useCallback(
    (styleId: GenreStyleId = 'cultivation') => {
      const tpl = getStyleTemplate(styleId, customTemplates);
      setTransition({
        styleId,
        title: tpl.name,
        subtitle: `Preparing your ${tpl.shortName} story template...`,
        openCreateModalStyleId: styleId,
      });
    },
    [customTemplates]
  );

  const handlePreviewGenreAnimation = useCallback(
    (styleId: GenreStyleId) => {
      const tpl = getStyleTemplate(styleId, customTemplates);
      setTransition({
        styleId,
        title: tpl.name,
        subtitle: tpl.tagline,
      });
    },
    [customTemplates]
  );

  const handleSaveCustomStyle = (template: StyleTemplate) => {
    setCustomTemplates((prev) => {
      const exists = prev.some((t) => t.id === template.id);
      if (exists) {
        return prev.map((t) => (t.id === template.id ? template : t));
      }
      return [...prev, template];
    });
  };

  const handleDeleteCustomStyle = (styleId: string) => {
    const target = customTemplates.find((t) => t.id === styleId);
    if (!target) return;
    const prevTemplates = customTemplates;
    setCustomTemplates((prev) => prev.filter((t) => t.id !== styleId));
    showUndoToast({
      id: generateId('undo'),
      label: `Removed custom style "${target.name}"`,
      onUndo: () => setCustomTemplates(prevTemplates),
    });
  };

  const handleOpenEditStory = (story: Story) => {
    setEditingStory(story);
    setModalStyleId(story.styleId);
    setStoryModalOpen(true);
  };

  const handleSaveStory = (savedStory: Story) => {
    setStories((prev) => {
      const exists = prev.some((s) => s.id === savedStory.id);
      if (exists) {
        return prev.map((s) => (s.id === savedStory.id ? savedStory : s));
      }
      return [savedStory, ...prev];
    });
    if (!editingStory) {
      setActiveStoryId(savedStory.id);
    }
  };

  const handleUpdateActiveStory = useCallback(
    (updater: (prev: Story) => Story) => {
      if (!activeStoryId) return;
      setStories((prev) =>
        prev.map((story) => (story.id === activeStoryId ? updater(story) : story))
      );
    },
    [activeStoryId]
  );

  const handleDuplicateStory = (story: Story) => {
    const now = new Date().toISOString();
    const cloned: Story = {
      ...JSON.parse(JSON.stringify(story)),
      id: generateId('story'),
      title: `${story.title} (Copy)`,
      createdAt: now,
      updatedAt: now,
    };
    setStories((prev) => [cloned, ...prev]);
    toast.success(`Duplicated "${story.title}"`);
  };

  const handleDeleteStory = (storyId: string) => {
    const target = stories.find((s) => s.id === storyId);
    if (!target) return;
    const prevStories = stories;
    setStories((prev) => prev.filter((s) => s.id !== storyId));
    if (activeStoryId === storyId) {
      setActiveStoryId(null);
    }
    showUndoToast({
      id: generateId('undo'),
      label: `Deleted story "${target.title}"`,
      onUndo: () => setStories(prevStories),
    });
  };

  const handleImportBackup = (
    importedStories: Story[],
    importedTemplates: StyleTemplate[],
    mode: 'merge' | 'replace'
  ) => {
    if (mode === 'replace') {
      setStories(importedStories);
      if (importedTemplates.length > 0) {
        setCustomTemplates(importedTemplates);
      }
      return;
    }
    setStories((prev) => {
      const existingIds = new Set(prev.map((s) => s.id));
      const sanitized = importedStories.map((s) =>
        existingIds.has(s.id) ? { ...s, id: generateId('story') } : s
      );
      return [...sanitized, ...prev];
    });
    if (importedTemplates.length > 0) {
      setCustomTemplates((prev) => {
        const existingIds = new Set(prev.map((t) => t.id));
        const additions = importedTemplates.filter((t) => !existingIds.has(t.id));
        return [...prev, ...additions];
      });
    }
  };

  const handleResetSamples = () => {
    const fresh = resetToSampleStories();
    setStories(fresh);
    setActiveStoryId(null);
    toast.success('Restored sample stories');
  };

  const handleSwitchStoryInWorkspace = useCallback(
    (nextId: string) => {
      const target = stories.find((s) => s.id === nextId);
      if (!target) return;
      setTransition({
        styleId: target.styleId,
        title: target.title,
        subtitle:
          target.subtitle || getStyleTemplate(target.styleId, customTemplates).tagline,
        targetStoryId: target.id,
      });
    },
    [stories, customTemplates]
  );

  return (
    <>
      {activeStory ? (
        <StoryWorkspace
          story={activeStory}
          allStories={stories}
          customTemplates={customTemplates}
          theme={theme}
          typography={typography}
          studioPrefs={studioPrefs}
          lastSavedAt={lastSavedAt}
          initialTab={workspaceInitialTab}
          initialCharacterId={workspaceInitialCharId}
          onToggleTheme={toggleTheme}
          onChangeTypography={setTypography}
          onChangeStudioPrefs={setStudioPrefs}
          onBackToLibrary={() => {
            setActiveStoryId(null);
            setWorkspaceInitialTab('overview');
            setWorkspaceInitialCharId(null);
          }}
          onSwitchStory={handleSwitchStoryInWorkspace}
          onEditStoryMeta={() => handleOpenEditStory(activeStory)}
          onUpdateStory={handleUpdateActiveStory}
          onShowUndo={showUndoToast}
          onOpenLegal={(tab) => setLegalModalTab(tab)}
        />
      ) : (
        <StoryLibrary
          stories={stories}
          customTemplates={customTemplates}
          theme={theme}
          typography={typography}
          studioPrefs={studioPrefs}
          lastSavedAt={lastSavedAt}
          onToggleTheme={toggleTheme}
          onChangeTypography={setTypography}
          onChangeStudioPrefs={setStudioPrefs}
          onOpenStory={handleOpenStoryWithAnimation}
          onOpenTaggedItem={handleOpenTaggedItem}
          onCreateStory={handleStartFromStyleCard}
          onPreviewGenreAnimation={handlePreviewGenreAnimation}
          onCreateCustomStyle={() => {
            setEditingCustomStyle(null);
            setCustomStyleModalOpen(true);
          }}
          onEditCustomStyle={(tpl) => {
            setEditingCustomStyle(tpl);
            setCustomStyleModalOpen(true);
          }}
          onDeleteCustomStyle={handleDeleteCustomStyle}
          onEditStory={handleOpenEditStory}
          onDuplicateStory={handleDuplicateStory}
          onDeleteStory={handleDeleteStory}
          onImportBackup={handleImportBackup}
          onResetSamples={handleResetSamples}
          onOpenLegal={(tab) => setLegalModalTab(tab)}
        />
      )}

      <StoryModal
        open={storyModalOpen}
        initialStyleId={modalStyleId}
        editingStory={editingStory}
        customTemplates={customTemplates}
        onClose={() => setStoryModalOpen(false)}
        onSave={handleSaveStory}
      />

      <CustomStyleModal
        open={customStyleModalOpen}
        editingTemplate={editingCustomStyle}
        onClose={() => setCustomStyleModalOpen(false)}
        onSave={handleSaveCustomStyle}
      />

      <LegalInfoModal
        open={legalModalTab !== null}
        initialTab={legalModalTab ?? 'faq'}
        onClose={() => setLegalModalTab(null)}
      />

      <GenreTransitionOverlay
        styleId={transition?.styleId ?? null}
        title={transition?.title}
        subtitle={transition?.subtitle}
        onComplete={handleCompleteTransition}
      />

      <Toaster
        theme={theme}
        position="bottom-right"
        closeButton
        toastOptions={{
          className: 'font-sans',
        }}
      />
      <OfflineIndicator />
    </>
  );
}
