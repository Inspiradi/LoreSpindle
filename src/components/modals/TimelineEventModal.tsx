import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import type {
  Character,
  EventType,
  LoreEntry,
  StyleTemplate,
  TimelineEvent,
} from '../../types/story';
import { generateId } from '../../utils/storage';

interface TimelineEventModalProps {
  open: boolean;
  template: StyleTemplate;
  arcs: string[];
  characters: Character[];
  lore: LoreEntry[];
  nextOrder: number;
  editingEvent?: TimelineEvent | null;
  onClose: () => void;
  onSave: (event: TimelineEvent, newArcName?: string) => void;
}

const EVENT_TYPES: EventType[] = [
  'Turning Point',
  'Battle',
  'Revelation',
  'Character Arc',
  'World Event',
  'Backstory',
];

export function TimelineEventModal({
  open,
  template,
  arcs,
  characters,
  lore,
  nextOrder,
  editingEvent,
  onClose,
  onSave,
}: TimelineEventModalProps) {
  const [title, setTitle] = useState('');
  const [arc, setArc] = useState('');
  const [customArc, setCustomArc] = useState('');
  const [timeStamp, setTimeStamp] = useState('');
  const [location, setLocation] = useState('');
  const [eventType, setEventType] = useState<EventType>('Turning Point');
  const [summary, setSummary] = useState('');
  const [statusImpact, setStatusImpact] = useState('');
  const [characterIds, setCharacterIds] = useState<string[]>([]);
  const [loreIds, setLoreIds] = useState<string[]>([]);

  useEffect(() => {
    if (!open) return;
    if (editingEvent) {
      setTitle(editingEvent.title);
      setArc(editingEvent.arc);
      setCustomArc('');
      setTimeStamp(editingEvent.timeStamp);
      setLocation(editingEvent.location);
      setEventType(editingEvent.eventType);
      setSummary(editingEvent.summary);
      setStatusImpact(editingEvent.statusImpact);
      setCharacterIds([...editingEvent.characterIds]);
      setLoreIds([...editingEvent.loreIds]);
    } else {
      setTitle('');
      setArc(arcs[0] ?? '__new__');
      setCustomArc('');
      setTimeStamp('');
      setLocation('');
      setEventType('Turning Point');
      setSummary('');
      setStatusImpact('');
      setCharacterIds([]);
      setLoreIds([]);
    }
  }, [open, editingEvent, arcs]);

  if (!open) return null;

  const toggleId = (id: string, list: string[], setter: (next: string[]) => void) => {
    setter(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    const finalArc = arc === '__new__' ? customArc.trim() || 'Main Arc' : arc;
    const isNewArc = !arcs.includes(finalArc);

    onSave(
      {
        id: editingEvent ? editingEvent.id : generateId('ev'),
        order: editingEvent ? editingEvent.order : nextOrder,
        arc: finalArc,
        timeStamp: timeStamp.trim() || 'Unassigned',
        title: trimmedTitle,
        location: location.trim(),
        eventType,
        summary: summary.trim(),
        statusImpact: statusImpact.trim(),
        characterIds,
        loreIds,
      },
      isNewArc ? finalArc : undefined
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 dark:bg-black/75 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-modal-title"
    >
      <div className="w-full max-w-2xl rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] shadow-xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-stone-200 dark:border-zinc-800">
          <div>
            <h2 id="event-modal-title" className="font-display text-xl font-semibold text-stone-900 dark:text-zinc-100">
              {editingEvent ? 'Edit Timeline Event' : 'Add Timeline Event'}
            </h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
              Pin chronological beats, link participating cast members, and note status changes.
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
            <label htmlFor="ev-title" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
              Event Title *
            </label>
            <input
              id="ev-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Ambush at the Third-Tier Stele"
              className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ev-arc" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                {template.terminology.arcLabel}
              </label>
              <select
                id="ev-arc"
                value={arc}
                onChange={(e) => setArc(e.target.value)}
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
              >
                {arcs.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
                <option value="__new__">+ Create New Arc...</option>
              </select>
            </div>

            <div>
              <label htmlFor="ev-timestamp" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                Chapter / Date Stamp
              </label>
              <input
                id="ev-timestamp"
                type="text"
                value={timeStamp}
                onChange={(e) => setTimeStamp(e.target.value)}
                placeholder="e.g. Ch. 45–48 or Year 1024 · Autumn"
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm font-mono tabular-nums text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
              />
            </div>

            {arc === '__new__' && (
              <div className="sm:col-span-2">
                <label htmlFor="ev-custom-arc" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                  New Arc Name
                </label>
                <input
                  id="ev-custom-arc"
                  type="text"
                  required
                  value={customArc}
                  onChange={(e) => setCustomArc(e.target.value)}
                  placeholder="e.g. Arc 4: Heavenly Tribulation"
                  className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                />
              </div>
            )}

            <div>
              <label htmlFor="ev-type" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                Event Category
              </label>
              <select
                id="ev-type"
                value={eventType}
                onChange={(e) => setEventType(e.target.value as EventType)}
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
              >
                {EVENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ev-location" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                Location
              </label>
              <input
                id="ev-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Where does this scene occur?"
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
              />
            </div>
          </div>

          <div>
            <label htmlFor="ev-summary" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
              What Happens
            </label>
            <textarea
              id="ev-summary"
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Outline key plot beats, dialogue reveals, or tactical shifts..."
              className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
            />
          </div>

          <div>
            <label htmlFor="ev-impact" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
              Status & Continuity Impact
            </label>
            <input
              id="ev-impact"
              type="text"
              value={statusImpact}
              onChange={(e) => setStatusImpact(e.target.value)}
              placeholder="e.g. Character advances realm, loses an artifact, or shifts allegiance"
              className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
            />
          </div>

          {characters.length > 0 && (
            <div>
              <span className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-2">
                Characters Involved
              </span>
              <div className="flex flex-wrap gap-2">
                {characters.map((ch) => {
                  const selected = characterIds.includes(ch.id);
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => toggleId(ch.id, characterIds, setCharacterIds)}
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

          {lore.length > 0 && (
            <div>
              <span className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-2">
                Related Lore Entries
              </span>
              <div className="flex flex-wrap gap-2">
                {lore.map((entry) => {
                  const selected = loreIds.includes(entry.id);
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => toggleId(entry.id, loreIds, setLoreIds)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                        selected
                          ? `${template.palette.softBgClass} ${template.palette.borderClass} ${template.palette.accentTextClass}`
                          : 'border-stone-200 dark:border-zinc-700 text-stone-600 dark:text-zinc-400 hover:bg-stone-100 dark:hover:bg-zinc-800'
                      }`}
                    >
                      {entry.title}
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
              {editingEvent ? 'Save Event' : 'Add to Timeline'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
