import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import type {
  Character,
  MysteryEntry,
  MysteryVisibility,
  StyleTemplate,
} from '../../types/story';
import { generateId } from '../../utils/storage';

interface MysteryModalProps {
  open: boolean;
  template: StyleTemplate;
  characters: Character[];
  editingMystery?: MysteryEntry | null;
  onClose: () => void;
  onSave: (entry: MysteryEntry) => void;
}

const VISIBILITY_OPTIONS: Array<{ value: MysteryVisibility; label: string; hint: string }> = [
  { value: 'hidden', label: 'Unknown to Reader', hint: 'Completely concealed author secret' },
  { value: 'foreshadowed', label: 'Foreshadowed', hint: 'Clues planted, truth not yet confirmed' },
  { value: 'revealed', label: 'Known / Revealed', hint: 'Truth already disclosed to the reader' },
];

export function MysteryModal({
  open,
  template,
  characters,
  editingMystery,
  onClose,
  onSave,
}: MysteryModalProps) {
  const [title, setTitle] = useState('');
  const [visibility, setVisibility] = useState<MysteryVisibility>('hidden');
  const [surfaceClue, setSurfaceClue] = useState('');
  const [hiddenTruth, setHiddenTruth] = useState('');
  const [revealTarget, setRevealTarget] = useState('');
  const [relatedCharacterIds, setRelatedCharacterIds] = useState<string[]>([]);

  useEffect(() => {
    if (!open) return;
    if (editingMystery) {
      setTitle(editingMystery.title);
      setVisibility(editingMystery.visibility);
      setSurfaceClue(editingMystery.surfaceClue);
      setHiddenTruth(editingMystery.hiddenTruth);
      setRevealTarget(editingMystery.revealTarget);
      setRelatedCharacterIds([...editingMystery.relatedCharacterIds]);
    } else {
      setTitle('');
      setVisibility('hidden');
      setSurfaceClue('');
      setHiddenTruth('');
      setRevealTarget('');
      setRelatedCharacterIds([]);
    }
  }, [open, editingMystery]);

  if (!open) return null;

  const toggleCharacter = (id: string) => {
    setRelatedCharacterIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    onSave({
      id: editingMystery ? editingMystery.id : generateId('mys'),
      title: trimmed,
      visibility,
      surfaceClue: surfaceClue.trim(),
      hiddenTruth: hiddenTruth.trim(),
      revealTarget: revealTarget.trim(),
      relatedCharacterIds,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 dark:bg-black/75 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mystery-modal-title"
    >
      <div className="w-full max-w-2xl rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] shadow-xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-stone-200 dark:border-zinc-800">
          <div>
            <h2 id="mystery-modal-title" className="font-display text-xl font-semibold text-stone-900 dark:text-zinc-100">
              {editingMystery ? 'Edit Mystery & Hidden Truth' : 'Add Mystery or Hidden Truth'}
            </h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
              Separate what the reader currently believes from the real truth behind the curtain.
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

        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5 space-y-4">
          <div>
            <label htmlFor="mys-title" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
              Mystery Question or Secret Title *
            </label>
            <input
              id="mys-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Who really sealed Lin Chen’s spirit veins?"
              className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="mys-visibility" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                Reader Knowledge Status
              </label>
              <select
                id="mys-visibility"
                value={visibility}
                onChange={(e) => setVisibility(e.target.value as MysteryVisibility)}
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
              >
                {VISIBILITY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="mys-reveal" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                Planned / Actual Reveal Chapter
              </label>
              <input
                id="mys-reveal"
                type="text"
                value={revealTarget}
                onChange={(e) => setRevealTarget(e.target.value)}
                placeholder="e.g. Arc 3 Climax · Ch. 82"
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm font-mono tabular-nums text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
              />
            </div>
          </div>

          <div>
            <label htmlFor="mys-surface" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
              What the Reader Sees / Clues So Far
            </label>
            <textarea
              id="mys-surface"
              rows={2}
              value={surfaceClue}
              onChange={(e) => setSurfaceClue(e.target.value)}
              placeholder="What do characters and readers currently assume or notice?"
              className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
            />
          </div>

          <div>
            <label htmlFor="mys-truth" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
              Hidden Truth (Author Knowledge)
            </label>
            <textarea
              id="mys-truth"
              rows={3}
              value={hiddenTruth}
              onChange={(e) => setHiddenTruth(e.target.value)}
              placeholder="The real answer, twist, or behind-the-scenes motivation..."
              className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
            />
          </div>

          {characters.length > 0 && (
            <div>
              <span className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-2">
                Characters Tied to This Mystery
              </span>
              <div className="flex flex-wrap gap-2">
                {characters.map((ch) => {
                  const selected = relatedCharacterIds.includes(ch.id);
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => toggleCharacter(ch.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                        selected
                          ? `${template.palette.softBgClass} ${template.palette.borderClass} ${template.palette.accentTextClass}`
                          : 'border-stone-200 dark:border-zinc-700 text-stone-600 dark:text-zinc-400 hover:bg-stone-100 dark:hover:bg-zinc-800'
                      }`}
                    >
                      {ch.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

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
              className={`px-5 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${template.palette.buttonBgClass}`}
            >
              {editingMystery ? 'Save Mystery' : 'Add Mystery'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
