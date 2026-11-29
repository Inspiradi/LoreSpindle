import { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';
import type { GenreStyleId, Story, StoryStatus, StyleTemplate } from '../../types/story';
import { getAllStyleTemplates, getStyleTemplate } from '../../data/styleTemplates';
import { generateId, normalizeWritingGoal } from '../../utils/storage';

interface StoryModalProps {
  open: boolean;
  initialStyleId?: GenreStyleId;
  editingStory?: Story | null;
  customTemplates?: StyleTemplate[];
  onClose: () => void;
  onSave: (story: Story) => void;
}

const STORY_STATUSES: StoryStatus[] = ['Outlining', 'Drafting', 'Revising', 'Completed'];

export function StoryModal({
  open,
  initialStyleId = 'cultivation',
  editingStory,
  customTemplates,
  onClose,
  onSave,
}: StoryModalProps) {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [styleId, setStyleId] = useState<GenreStyleId>(initialStyleId);
  const [currentChapter, setCurrentChapter] = useState('');
  const [status, setStatus] = useState<StoryStatus>('Drafting');
  const [synopsis, setSynopsis] = useState('');
  const [writingStyleNotes, setWritingStyleNotes] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingStory) {
      setTitle(editingStory.title);
      setSubtitle(editingStory.subtitle);
      setStyleId(editingStory.styleId);
      setCurrentChapter(editingStory.currentChapter);
      setStatus(editingStory.status);
      setSynopsis(editingStory.synopsis);
      setWritingStyleNotes(editingStory.writingStyleNotes);
    } else {
      const tpl = getStyleTemplate(initialStyleId, customTemplates);
      setTitle('');
      setSubtitle('');
      setStyleId(initialStyleId);
      setCurrentChapter(tpl.terminology.chapterPlaceholder.replace(/\d+/, '1'));
      setStatus('Outlining');
      setSynopsis('');
      setWritingStyleNotes('');
    }
  }, [open, editingStory, initialStyleId, customTemplates]);

  if (!open) return null;

  const allTemplates = getAllStyleTemplates(customTemplates);
  const selectedTemplate = getStyleTemplate(styleId, customTemplates);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    const now = new Date().toISOString();
    if (editingStory) {
      onSave({
        ...editingStory,
        title: trimmedTitle,
        subtitle: subtitle.trim(),
        styleId,
        currentChapter: currentChapter.trim() || 'Ch. 1',
        status,
        synopsis: synopsis.trim(),
        writingStyleNotes: writingStyleNotes.trim(),
        updatedAt: now,
      });
    } else {
      onSave({
        id: generateId('story'),
        title: trimmedTitle,
        subtitle: subtitle.trim(),
        styleId,
        currentChapter: currentChapter.trim() || 'Ch. 1',
        status,
        synopsis: synopsis.trim(),
        writingStyleNotes: writingStyleNotes.trim(),
        arcs: [...selectedTemplate.starterArcs],
        characters: [],
        timeline: [],
        relationships: [],
        lore: [],
        quickNotes: [],
        mysteries: [],
        plotLines: [],
        drafts: [],
        relationshipPositions: {},
        writingGoal: normalizeWritingGoal(),
        createdAt: now,
        updatedAt: now,
      });
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 dark:bg-black/75 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="story-modal-title"
    >
      <div className="w-full max-w-3xl rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] shadow-xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-stone-200 dark:border-zinc-800">
          <div>
            <h2 id="story-modal-title" className="font-display text-xl font-semibold text-stone-900 dark:text-zinc-100">
              {editingStory ? 'Edit Story Details' : 'Create a New Story'}
            </h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
              Choose a writing style template to configure character fields, power systems, and visual color tiles.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-2 rounded-lg text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5 space-y-6">
          {/* Style Card Picker */}
          <div>
            <label className="block text-sm font-semibold text-stone-800 dark:text-zinc-200 mb-2.5">
              Writing Style & Genre Template
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {allTemplates.map((tpl) => {
                const isSelected = tpl.id === styleId;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      setStyleId(tpl.id);
                      if (!editingStory && !currentChapter) {
                        setCurrentChapter(tpl.terminology.chapterPlaceholder);
                      }
                    }}
                    className={`text-left rounded-lg border p-3.5 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-500 ${
                      isSelected
                        ? `${tpl.palette.softBgClass} ${tpl.palette.borderClass} ring-1 ring-inset`
                        : 'border-stone-200 dark:border-zinc-800 bg-stone-50/50 dark:bg-zinc-900/50 hover:border-stone-300 dark:hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span
                        className="w-5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: tpl.palette.swatchHex }}
                        aria-hidden="true"
                      />
                      {isSelected && <Check className={`w-4 h-4 ${tpl.palette.accentTextClass}`} />}
                    </div>
                    <div className="text-sm font-semibold text-stone-900 dark:text-zinc-100">
                      {tpl.shortName}
                    </div>
                    <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5 line-clamp-2">
                      {tpl.tagline}
                    </p>
                  </button>
                );
              })}
            </div>
            <div className="mt-2.5 text-xs text-stone-500 dark:text-zinc-400">
              Includes character fields:{' '}
              <span className="text-stone-700 dark:text-zinc-300 font-medium">
                {selectedTemplate.defaultFields.map((f) => f.label).join(' · ')}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label htmlFor="story-title" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                Story Title *
              </label>
              <input
                id="story-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Jade Meridian Chronicles"
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2.5 text-sm text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-stone-400 dark:focus:ring-zinc-500"
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="story-subtitle" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                One-Line Premise / Logline
              </label>
              <input
                id="story-subtitle"
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Short hook summarizing your central conflict"
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2.5 text-sm text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-stone-400 dark:focus:ring-zinc-500"
              />
            </div>

            <div>
              <label htmlFor="story-chapter" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                Present Chapter / Progress Marker
              </label>
              <input
                id="story-chapter"
                type="text"
                value={currentChapter}
                onChange={(e) => setCurrentChapter(e.target.value)}
                placeholder={selectedTemplate.terminology.chapterPlaceholder}
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2.5 text-sm font-mono tabular-nums text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-stone-400 dark:focus:ring-zinc-500"
              />
            </div>

            <div>
              <label htmlFor="story-status" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                Project Stage
              </label>
              <select
                id="story-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as StoryStatus)}
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2.5 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400 dark:focus:ring-zinc-500"
              >
                {STORY_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="story-synopsis" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                Synopsis
              </label>
              <textarea
                id="story-synopsis"
                rows={3}
                value={synopsis}
                onChange={(e) => setSynopsis(e.target.value)}
                placeholder="Core world premise, main stakes, and overarching narrative direction..."
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2.5 text-sm text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-stone-400 dark:focus:ring-zinc-500"
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="story-style-notes" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                Writing Style & Tone Rules
              </label>
              <textarea
                id="story-style-notes"
                rows={2}
                value={writingStyleNotes}
                onChange={(e) => setWritingStyleNotes(e.target.value)}
                placeholder="e.g. Keep power scaling grounded; first-person POV for protagonist chapters..."
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2.5 text-sm text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-stone-400 dark:focus:ring-zinc-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-200 dark:border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium rounded-lg border border-stone-200 dark:border-zinc-700 text-stone-700 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`px-5 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${selectedTemplate.palette.buttonBgClass}`}
            >
              {editingStory ? 'Save Story' : 'Create Story'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
