import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import type { Character, LoreEntry, StyleTemplate } from '../../types/story';
import { generateId } from '../../utils/storage';
import { TagInput } from '../TagInput';

interface LoreModalProps {
  open: boolean;
  template: StyleTemplate;
  characters: Character[];
  allTagSuggestions?: string[];
  editingEntry?: LoreEntry | null;
  onClose: () => void;
  onSave: (entry: LoreEntry) => void;
}

export function LoreModal({
  open,
  template,
  characters,
  allTagSuggestions = [],
  editingEntry,
  onClose,
  onSave,
}: LoreModalProps) {
  const [category, setCategory] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [summary, setSummary] = useState('');
  const [details, setDetails] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [relatedCharacterIds, setRelatedCharacterIds] = useState<string[]>([]);

  useEffect(() => {
    if (!open) return;
    const defaults = template.terminology.loreCategories;
    if (editingEntry) {
      const isPreset = defaults.includes(editingEntry.category);
      setCategory(isPreset ? editingEntry.category : '__custom__');
      setCustomCategory(isPreset ? '' : editingEntry.category);
      setTitle(editingEntry.title);
      setSubtitle(editingEntry.subtitle);
      setSummary(editingEntry.summary);
      setDetails(editingEntry.details);
      setTags([...(editingEntry.tags ?? [])]);
      setRelatedCharacterIds([...editingEntry.relatedCharacterIds]);
    } else {
      setCategory(defaults[0] ?? 'World Rule');
      setCustomCategory('');
      setTitle('');
      setSubtitle('');
      setSummary('');
      setDetails('');
      setTags([]);
      setRelatedCharacterIds([]);
    }
  }, [open, editingEntry, template]);

  if (!open) return null;

  const toggleCharacter = (id: string) => {
    setRelatedCharacterIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    const resolvedCategory =
      category === '__custom__' ? customCategory.trim() || 'Lore' : category;

    onSave({
      id: editingEntry ? editingEntry.id : generateId('lore'),
      category: resolvedCategory,
      title: trimmedTitle,
      subtitle: subtitle.trim(),
      summary: summary.trim(),
      details: details.trim(),
      tags,
      relatedCharacterIds,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 dark:bg-black/75 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lore-modal-title"
    >
      <div className="w-full max-w-2xl rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] shadow-xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-stone-200 dark:border-zinc-800">
          <div>
            <h2 id="lore-modal-title" className="font-display text-xl font-semibold text-stone-900 dark:text-zinc-100">
              {editingEntry ? 'Edit Lore Entry' : 'Add Lore Entry'}
            </h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
              Document power rules, factions, realms, relics, and worldbuilding facts.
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="lore-category" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                Category
              </label>
              <select
                id="lore-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
              >
                {template.terminology.loreCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value="__custom__">Custom Category...</option>
              </select>
            </div>

            <div>
              <label htmlFor="lore-subtitle" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                Classification / Rank / Tagline
              </label>
              <input
                id="lore-subtitle"
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="e.g. Orthodox Northern Sect, Class-4 Event"
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
              />
            </div>

            {category === '__custom__' && (
              <div className="sm:col-span-2">
                <label htmlFor="lore-custom-cat" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                  Custom Category Name
                </label>
                <input
                  id="lore-custom-cat"
                  type="text"
                  required
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  placeholder="e.g. Currency & Trade, Ancient Languages"
                  className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                />
              </div>
            )}
          </div>

          <div>
            <label htmlFor="lore-title" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
              Entry Title *
            </label>
            <input
              id="lore-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. The Six Mortal-to-Immortal Realms"
              className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
            />
          </div>

          <div>
            <label htmlFor="lore-summary" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
              Quick Summary
            </label>
            <input
              id="lore-summary"
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="One-sentence reference summary"
              className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
            />
          </div>

          <div>
            <label htmlFor="lore-details" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
              Full Lore Details & Rules
            </label>
            <textarea
              id="lore-details"
              rows={5}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Write mechanics, history, limitations, or exceptions..."
              className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
            />
          </div>

          <TagInput
            tags={tags}
            onChange={setTags}
            suggestions={allTagSuggestions}
            template={template}
            label="Worldbuilding Keyword Tags"
            helperText="Add custom keywords to filter and cross-reference lore entries across all your stories."
          />

          {characters.length > 0 && (
            <div>
              <span className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-2">
                Connected Characters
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
              {editingEntry ? 'Save Entry' : 'Add to Codex'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
