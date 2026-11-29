import { useState } from 'react';
import { Hash, Plus, X } from 'lucide-react';
import type { StyleTemplate } from '../types/story';

interface TagInputProps {
  tags: string[];
  onChange: (nextTags: string[]) => void;
  suggestions?: string[];
  template?: StyleTemplate;
  placeholder?: string;
  label?: string;
  helperText?: string;
}

export function TagInput({
  tags,
  onChange,
  suggestions = [],
  template,
  placeholder = 'Type a keyword and press Enter (e.g. Forbidden Art, Noble Clan)...',
  label = 'Custom Keyword Tags',
  helperText = 'Filter this entry inside this story or across your entire library by keyword.',
}: TagInputProps) {
  const [draft, setDraft] = useState('');

  const addTag = (raw: string) => {
    const cleaned = raw.trim().replace(/^#+/, '').replace(/\s+/g, ' ');
    if (!cleaned) return;
    if (tags.some((t) => t.toLowerCase() === cleaned.toLowerCase())) {
      setDraft('');
      return;
    }
    onChange([...tags, cleaned]);
    setDraft('');
  };

  const removeTag = (target: string) => {
    onChange(tags.filter((t) => t.toLowerCase() !== target.toLowerCase()));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(draft);
    } else if (e.key === 'Backspace' && !draft && tags.length > 0) {
      onChange(tags.slice(0, -1));
    }
  };

  const unusedSuggestions = suggestions
    .filter((s) => !tags.some((t) => t.toLowerCase() === s.toLowerCase()))
    .filter((s) =>
      draft.trim() ? s.toLowerCase().includes(draft.trim().toLowerCase()) : true
    )
    .slice(0, 8);

  return (
    <div className="space-y-2">
      <div>
        <label className="block text-xs font-semibold text-stone-700 dark:text-zinc-300">
          {label}
        </label>
        {helperText && (
          <p className="text-[11px] text-stone-500 dark:text-zinc-400 mt-0.5">{helperText}</p>
        )}
      </div>

      {/* Active tags + inline add input */}
      <div className="rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 space-y-2 focus-within:ring-2 focus-within:ring-stone-400">
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-mono rounded-md border ${
                  template
                    ? `${template.palette.softBgClass} ${template.palette.borderClass} ${template.palette.accentTextClass}`
                    : 'border-stone-200 dark:border-zinc-700 bg-stone-100 dark:bg-zinc-800 text-stone-800 dark:text-zinc-200'
                }`}
              >
                <span className="opacity-65">#</span>
                <span>{tag}</span>
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  aria-label={`Remove tag ${tag}`}
                  className="ml-0.5 hover:opacity-75 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2">
          <Hash className="w-3.5 h-3.5 text-stone-400 dark:text-zinc-500 shrink-0" />
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="flex-1 min-w-0 bg-transparent text-sm text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => addTag(draft)}
            disabled={!draft.trim()}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border border-stone-200 dark:border-zinc-700 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 disabled:opacity-40 cursor-pointer shrink-0"
          >
            <Plus className="w-3 h-3" />
            Add
          </button>
        </div>
      </div>

      {/* Existing library tag suggestions */}
      {unusedSuggestions.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-stone-500 dark:text-zinc-400">
          <span className="font-medium">Library keywords:</span>
          {unusedSuggestions.map((sug) => (
            <button
              key={sug}
              type="button"
              onClick={() => addTag(sug)}
              className="font-mono hover:text-stone-900 dark:hover:text-zinc-100 underline decoration-stone-300 dark:decoration-zinc-700 underline-offset-2 cursor-pointer"
            >
              +{sug}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
