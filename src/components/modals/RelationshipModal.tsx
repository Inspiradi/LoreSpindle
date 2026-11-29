import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import type {
  Character,
  Relationship,
  RelationshipStanding,
  RelationshipType,
  StyleTemplate,
} from '../../types/story';
import { generateId } from '../../utils/storage';

interface RelationshipModalProps {
  open: boolean;
  template: StyleTemplate;
  characters: Character[];
  editingRelationship?: Relationship | null;
  defaultSourceId?: string;
  onClose: () => void;
  onSave: (relationship: Relationship) => void;
}

const RELATIONSHIP_TYPES: RelationshipType[] = [
  'Ally',
  'Rival',
  'Master & Disciple',
  'Romantic',
  'Family',
  'Nemesis',
  'Faction Tie',
  'Secret Bond',
];

const STANDINGS: RelationshipStanding[] = [
  'Trusted',
  'Complicated',
  'Hostile',
  'Hidden',
  'Broken',
];

export function RelationshipModal({
  open,
  template,
  characters,
  editingRelationship,
  defaultSourceId,
  onClose,
  onSave,
}: RelationshipModalProps) {
  const [sourceId, setSourceId] = useState('');
  const [targetId, setTargetId] = useState('');
  const [type, setType] = useState<RelationshipType>('Ally');
  const [directional, setDirectional] = useState(false);
  const [standing, setStanding] = useState<RelationshipStanding>('Trusted');
  const [sinceChapter, setSinceChapter] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingRelationship) {
      setSourceId(editingRelationship.sourceId);
      setTargetId(editingRelationship.targetId);
      setType(editingRelationship.type);
      setDirectional(editingRelationship.directional);
      setStanding(editingRelationship.standing);
      setSinceChapter(editingRelationship.sinceChapter);
      setDescription(editingRelationship.description);
    } else {
      const firstId = defaultSourceId || characters[0]?.id || '';
      const secondId = characters.find((c) => c.id !== firstId)?.id || '';
      setSourceId(firstId);
      setTargetId(secondId);
      setType('Ally');
      setDirectional(false);
      setStanding('Trusted');
      setSinceChapter('');
      setDescription('');
    }
  }, [open, editingRelationship, characters, defaultSourceId]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceId || !targetId) {
      setError('Select two characters to link.');
      return;
    }
    if (sourceId === targetId) {
      setError('A character cannot be linked to themselves.');
      return;
    }

    onSave({
      id: editingRelationship ? editingRelationship.id : generateId('rel'),
      sourceId,
      targetId,
      type,
      directional,
      standing,
      sinceChapter: sinceChapter.trim() || 'Unspecified',
      description: description.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 dark:bg-black/75 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rel-modal-title"
    >
      <div className="w-full max-w-xl rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] shadow-xl overflow-hidden my-auto">
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-stone-200 dark:border-zinc-800">
          <div>
            <h2 id="rel-modal-title" className="font-display text-xl font-semibold text-stone-900 dark:text-zinc-100">
              {editingRelationship ? 'Edit Relationship' : 'Link Two Characters'}
            </h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
              Track alliances, hidden tensions, oaths, and rivalries between cast members.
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

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {error && (
            <div className="rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="rel-source" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                First Character
              </label>
              <select
                id="rel-source"
                value={sourceId}
                onChange={(e) => setSourceId(e.target.value)}
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
              >
                {characters.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {ch.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="rel-target" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                Second Character
              </label>
              <select
                id="rel-target"
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
              >
                {characters.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {ch.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="rel-type" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                Bond Type
              </label>
              <select
                id="rel-type"
                value={type}
                onChange={(e) => setType(e.target.value as RelationshipType)}
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
              >
                {RELATIONSHIP_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="rel-standing" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                Current Standing
              </label>
              <select
                id="rel-standing"
                value={standing}
                onChange={(e) => setStanding(e.target.value as RelationshipStanding)}
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
              >
                {STANDINGS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <label htmlFor="rel-since" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                Established In (Chapter / Era)
              </label>
              <input
                id="rel-since"
                type="text"
                value={sinceChapter}
                onChange={(e) => setSinceChapter(e.target.value)}
                placeholder="e.g. Ch. 19 or Backstory"
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm font-mono tabular-nums text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
              />
            </div>

            <div className="pt-5">
              <label className="inline-flex items-center gap-2.5 text-xs font-medium text-stone-700 dark:text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={directional}
                  onChange={(e) => setDirectional(e.target.checked)}
                  className="rounded border-stone-300 dark:border-zinc-600"
                />
                <span>One-way dynamic (First → Second only)</span>
              </label>
            </div>
          </div>

          <div>
            <label htmlFor="rel-desc" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
              History & Present Tension
            </label>
            <textarea
              id="rel-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain how they view each other now, what secrets divide them, or how their bond shifted..."
              className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
            />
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
              className={`px-5 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${template.palette.buttonBgClass}`}
            >
              {editingRelationship ? 'Save Relationship' : 'Add Relationship'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
