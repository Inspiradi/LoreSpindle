import { useState, useEffect, useRef } from 'react';
import { X, Plus, Trash2, Upload } from 'lucide-react';
import type {
  Character,
  CharacterRole,
  CustomAttribute,
  StatusTone,
  StyleTemplate,
} from '../../types/story';
import {
  compressPortraitFile,
  generateId,
  getDefaultMeterLabel,
} from '../../utils/storage';
import { TagInput } from '../TagInput';

interface CharacterModalProps {
  open: boolean;
  template: StyleTemplate;
  defaultChapter: string;
  allTagSuggestions?: string[];
  editingCharacter?: Character | null;
  onClose: () => void;
  onSave: (character: Character) => void;
}

const ROLES: CharacterRole[] = [
  'Protagonist',
  'Deuteragonist',
  'Antagonist',
  'Mentor',
  'Supporting',
  'Faction Leader',
  'Minor',
];

const TONES: Array<{ value: StatusTone; label: string }> = [
  { value: 'active', label: 'Stable / Active' },
  { value: 'caution', label: 'Caution / Injured' },
  { value: 'critical', label: 'Critical / Danger' },
  { value: 'neutral', label: 'Dormant / Neutral' },
];

type EditorSection = 'status' | 'template' | 'lore';

export function CharacterModal({
  open,
  template,
  defaultChapter,
  allTagSuggestions = [],
  editingCharacter,
  onClose,
  onSave,
}: CharacterModalProps) {
  const [section, setSection] = useState<EditorSection>('status');
  const [name, setName] = useState('');
  const [alias, setAlias] = useState('');
  const [role, setRole] = useState<CharacterRole>('Supporting');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [presentStatus, setPresentStatus] = useState('');
  const [statusTone, setStatusTone] = useState<StatusTone>('active');
  const [currentLocation, setCurrentLocation] = useState('');
  const [currentGoal, setCurrentGoal] = useState('');
  const [statusUpdatedAt, setStatusUpdatedAt] = useState('');
  const [templateFields, setTemplateFields] = useState<Record<string, string>>({});
  const [customAttributes, setCustomAttributes] = useState<CustomAttribute[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [meterEnabled, setMeterEnabled] = useState(false);
  const [meterLabel, setMeterLabel] = useState('');
  const [meterValue, setMeterValue] = useState(50);
  const [summary, setSummary] = useState('');
  const [appearance, setAppearance] = useState('');
  const [personality, setPersonality] = useState('');
  const [backstory, setBackstory] = useState('');
  const [secrets, setSecrets] = useState('');
  const [inventory, setInventory] = useState('');
  const [notes, setNotes] = useState('');
  const [uploadError, setUploadError] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setSection('status');
    setUploadError('');

    if (editingCharacter) {
      setName(editingCharacter.name);
      setAlias(editingCharacter.alias);
      setRole(editingCharacter.role);
      setAvatarUrl(editingCharacter.avatarUrl ?? '');
      setPresentStatus(editingCharacter.presentStatus);
      setStatusTone(editingCharacter.statusTone);
      setCurrentLocation(editingCharacter.currentLocation);
      setCurrentGoal(editingCharacter.currentGoal);
      setStatusUpdatedAt(editingCharacter.statusUpdatedAt);
      setTemplateFields({ ...editingCharacter.templateFields });
      setCustomAttributes(editingCharacter.customAttributes.map((a) => ({ ...a })));
      setTags([...(editingCharacter.tags ?? [])]);
      setMeterEnabled(editingCharacter.meterValue !== undefined);
      setMeterLabel(editingCharacter.meterLabel || getDefaultMeterLabel(template.id));
      setMeterValue(editingCharacter.meterValue ?? 50);
      setSummary(editingCharacter.summary);
      setAppearance(editingCharacter.appearance);
      setPersonality(editingCharacter.personality);
      setBackstory(editingCharacter.backstory);
      setSecrets(editingCharacter.secrets);
      setInventory(editingCharacter.inventory);
      setNotes(editingCharacter.notes);
    } else {
      const initialFields: Record<string, string> = {};
      template.defaultFields.forEach((f) => {
        initialFields[f.key] = '';
      });
      setName('');
      setAlias('');
      setRole('Supporting');
      setAvatarUrl('');
      setPresentStatus(template.suggestedStatuses[0]?.label ?? 'Active');
      setStatusTone(template.suggestedStatuses[0]?.tone ?? 'active');
      setCurrentLocation('');
      setCurrentGoal('');
      setStatusUpdatedAt(defaultChapter || 'Ch. 1');
      setTemplateFields(initialFields);
      setCustomAttributes([]);
      setTags([]);
      setMeterEnabled(false);
      setMeterLabel(getDefaultMeterLabel(template.id));
      setMeterValue(50);
      setSummary('');
      setAppearance('');
      setPersonality('');
      setBackstory('');
      setSecrets('');
      setInventory('');
      setNotes('');
    }
  }, [open, editingCharacter, template, defaultChapter]);

  if (!open) return null;

  const handlePortraitChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    try {
      const compressed = await compressPortraitFile(file);
      setAvatarUrl(compressed);
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : 'Could not process that image. Please use a JPG or PNG under 2 MB.'
      );
    }
  };

  const addCustomAttribute = () => {
    setCustomAttributes((prev) => [
      ...prev,
      { id: generateId('attr'), label: '', value: '' },
    ]);
  };

  const updateCustomAttribute = (id: string, key: 'label' | 'value', val: string) => {
    setCustomAttributes((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [key]: val } : item))
    );
  };

  const removeCustomAttribute = (id: string) => {
    setCustomAttributes((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;

    const cleanedCustom = customAttributes.filter(
      (a) => a.label.trim().length > 0 || a.value.trim().length > 0
    );

    const nextStatus = presentStatus.trim() || 'Active';
    const nextChapter = statusUpdatedAt.trim() || defaultChapter;
    const prevHistory = editingCharacter?.statusHistory ?? [];
    const statusChanged =
      !editingCharacter ||
      editingCharacter.presentStatus !== nextStatus ||
      editingCharacter.statusTone !== statusTone;
    const nextHistory = statusChanged
      ? [
          ...prevHistory,
          {
            id: generateId('sh'),
            status: nextStatus,
            tone: statusTone,
            chapter: nextChapter,
            recordedAt: new Date().toISOString(),
          },
        ]
      : prevHistory;

    onSave({
      id: editingCharacter ? editingCharacter.id : generateId('char'),
      name: trimmedName,
      alias: alias.trim(),
      role,
      avatarUrl: avatarUrl || undefined,
      presentStatus: nextStatus,
      statusTone,
      currentLocation: currentLocation.trim(),
      currentGoal: currentGoal.trim(),
      statusUpdatedAt: nextChapter,
      templateFields,
      customAttributes: cleanedCustom,
      tags,
      statusHistory: nextHistory,
      meterLabel: meterEnabled ? meterLabel.trim() || getDefaultMeterLabel(template.id) : undefined,
      meterValue: meterEnabled ? meterValue : undefined,
      summary: summary.trim(),
      appearance: appearance.trim(),
      personality: personality.trim(),
      backstory: backstory.trim(),
      secrets: secrets.trim(),
      inventory: inventory.trim(),
      notes: notes.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 dark:bg-black/75 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="character-modal-title"
    >
      <div className="w-full max-w-3xl rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] shadow-xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-stone-200 dark:border-zinc-800">
          <div>
            <h2 id="character-modal-title" className="font-display text-xl font-semibold text-stone-900 dark:text-zinc-100">
              {editingCharacter ? `Edit ${editingCharacter.name}` : 'New Character Card'}
            </h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
              {template.name} character sheet · Saved directly in your browser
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

        {/* Section Tabs */}
        <div className="px-6 pt-3 pb-0 border-b border-stone-200 dark:border-zinc-800 flex items-center gap-1 overflow-x-auto">
          {(
            [
              { id: 'status', label: 'Identity & Present Status' },
              { id: 'template', label: `${template.shortName} Sheet & Stats` },
              { id: 'lore', label: 'Lore, Backstory & Secrets' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={`px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                section === tab.id
                  ? `${template.palette.accentTextClass} border-current`
                  : 'text-stone-500 dark:text-zinc-400 border-transparent hover:text-stone-900 dark:hover:text-zinc-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5 space-y-5 flex-1">
          {section === 'status' && (
            <div className="space-y-5">
              {/* Portrait + Identity Row */}
              <div className="flex flex-col sm:flex-row gap-5 items-start">
                <div className="shrink-0">
                  <div className="w-24 h-24 rounded-xl border border-stone-200 dark:border-zinc-700 bg-stone-100 dark:bg-zinc-900 overflow-hidden flex items-center justify-center">
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt={name || 'Character portrait'}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="font-display text-2xl font-semibold text-stone-400 dark:text-zinc-500">
                        {(name.trim() || '?').slice(0, 2).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePortraitChange}
                    className="hidden"
                  />
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1 text-xs font-medium text-stone-700 dark:text-zinc-300 hover:underline cursor-pointer"
                    >
                      <Upload className="w-3 h-3" />
                      Upload
                    </button>
                    {avatarUrl && (
                      <button
                        type="button"
                        onClick={() => setAvatarUrl('')}
                        className="text-xs text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  {uploadError && <p className="text-[11px] text-rose-600 mt-1 max-w-[120px]">{uploadError}</p>}
                </div>

                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                  <div>
                    <label htmlFor="char-name" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                      Character Name *
                    </label>
                    <input
                      id="char-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                    />
                  </div>
                  <div>
                    <label htmlFor="char-alias" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                      Title / Epithet / Alias
                    </label>
                    <input
                      id="char-alias"
                      type="text"
                      value={alias}
                      onChange={(e) => setAlias(e.target.value)}
                      placeholder="e.g. Frost-Edge Senior Sister"
                      className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                    />
                  </div>
                  <div>
                    <label htmlFor="char-role" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                      Narrative Role
                    </label>
                    <select
                      id="char-role"
                      value={role}
                      onChange={(e) => setRole(e.target.value as CharacterRole)}
                      className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="char-updated" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                      Status As Of (Chapter / Timestamp)
                    </label>
                    <input
                      id="char-updated"
                      type="text"
                      value={statusUpdatedAt}
                      onChange={(e) => setStatusUpdatedAt(e.target.value)}
                      placeholder={template.terminology.chapterPlaceholder}
                      className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm font-mono tabular-nums text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                    />
                  </div>
                </div>
              </div>

              {/* Present Status Quick Presets + Manual Input */}
              <div className="pt-4 border-t border-stone-200 dark:border-zinc-800 space-y-4">
                <div>
                  <span className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-2">
                    Quick Present Status Presets ({template.shortName})
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {template.suggestedStatuses.map((preset) => {
                      const active = presentStatus === preset.label;
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            setPresentStatus(preset.label);
                            setStatusTone(preset.tone);
                          }}
                          className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                            active
                              ? `${template.palette.softBgClass} ${template.palette.borderClass} ${template.palette.accentTextClass}`
                              : 'border-stone-200 dark:border-zinc-700 text-stone-600 dark:text-zinc-400 hover:bg-stone-100 dark:hover:bg-zinc-800'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="char-status-text" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                      Present Status (Custom or Preset)
                    </label>
                    <input
                      id="char-status-text"
                      type="text"
                      value={presentStatus}
                      onChange={(e) => setPresentStatus(e.target.value)}
                      placeholder="e.g. Meridians Injured, In Hiding, Alive"
                      className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                    />
                  </div>
                  <div>
                    <label htmlFor="char-status-tone" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                      Condition Level
                    </label>
                    <select
                      id="char-status-tone"
                      value={statusTone}
                      onChange={(e) => setStatusTone(e.target.value as StatusTone)}
                      className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                    >
                      {TONES.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="char-location" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                      Current Location
                    </label>
                    <input
                      id="char-location"
                      type="text"
                      value={currentLocation}
                      onChange={(e) => setCurrentLocation(e.target.value)}
                      placeholder="Where is this character right now in your story?"
                      className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                    />
                  </div>
                  <div>
                    <label htmlFor="char-goal" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                      Immediate Objective / Arc Goal
                    </label>
                    <input
                      id="char-goal"
                      type="text"
                      value={currentGoal}
                      onChange={(e) => setCurrentGoal(e.target.value)}
                      placeholder="What are they trying to do in the current arc?"
                      className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="char-summary" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                    Short Character Summary
                  </label>
                  <textarea
                    id="char-summary"
                    rows={2}
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="Concise overview displayed on the character card..."
                    className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                  />
                </div>

                <div className="pt-2 border-t border-stone-100 dark:border-zinc-800/80">
                  <TagInput
                    tags={tags}
                    onChange={setTags}
                    suggestions={allTagSuggestions}
                    template={template}
                    label="Character Keyword Tags"
                    helperText="Tag motifs, factions, bloodlines, or archetypes to filter across stories."
                  />
                </div>
              </div>
            </div>
          )}

          {section === 'template' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-stone-900 dark:text-zinc-100 mb-1">
                  {template.name} Fields
                </h3>
                <p className="text-xs text-stone-500 dark:text-zinc-400 mb-4">
                  Structured progression and lore traits tailored to this story template.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {template.defaultFields.map((field) => (
                    <div key={field.key} className={field.fullWidth ? 'sm:col-span-2' : ''}>
                      <label
                        htmlFor={`tpl-${field.key}`}
                        className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5"
                      >
                        {field.label}
                      </label>
                      <input
                        id={`tpl-${field.key}`}
                        type="text"
                        value={templateFields[field.key] ?? ''}
                        onChange={(e) =>
                          setTemplateFields((prev) => ({ ...prev, [field.key]: e.target.value }))
                        }
                        placeholder={field.placeholder}
                        className={`w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-stone-400 ${
                          field.isNumeric ? 'font-mono tabular-nums' : ''
                        }`}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Genre Progress Meter */}
              <div className="pt-4 border-t border-stone-200 dark:border-zinc-800 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-stone-900 dark:text-zinc-100">
                      Visual Progress Meter (Optional)
                    </h3>
                    <p className="text-xs text-stone-500 dark:text-zinc-400">
                      Display a compact genre-tinted progress bar on this character card (e.g. {getDefaultMeterLabel(template.id)}).
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-700 dark:text-zinc-300 cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={meterEnabled}
                      onChange={(e) => setMeterEnabled(e.target.checked)}
                      className="rounded border-stone-300 dark:border-zinc-700 cursor-pointer"
                    />
                    Show on card
                  </label>
                </div>

                {meterEnabled && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-lg border border-stone-200 dark:border-zinc-800 bg-stone-50/70 dark:bg-zinc-900/50 p-3.5">
                    <div>
                      <label htmlFor="char-meter-label" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1">
                        Meter Label
                      </label>
                      <input
                        id="char-meter-label"
                        type="text"
                        value={meterLabel}
                        onChange={(e) => setMeterLabel(e.target.value)}
                        placeholder={getDefaultMeterLabel(template.id)}
                        className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1">
                        <label htmlFor="char-meter-val">Current Value</label>
                        <span className="font-mono tabular-nums">{meterValue}%</span>
                      </div>
                      <input
                        id="char-meter-val"
                        type="range"
                        min={0}
                        max={100}
                        value={meterValue}
                        onChange={(e) => setMeterValue(Number(e.target.value))}
                        className="w-full accent-stone-800 dark:accent-zinc-200 cursor-pointer"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-stone-200 dark:border-zinc-800">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div>
                    <h3 className="text-sm font-semibold text-stone-900 dark:text-zinc-100">
                      Custom Manual Attributes
                    </h3>
                    <p className="text-xs text-stone-500 dark:text-zinc-400">
                      Add any extra stats, bloodlines, debts, mana pools, or custom trackers.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addCustomAttribute}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-zinc-700 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Field
                  </button>
                </div>

                {customAttributes.length === 0 ? (
                  <p className="text-xs text-stone-500 dark:text-zinc-400 py-3">
                    No custom fields yet. Click “Add Field” to define your own character metrics.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {customAttributes.map((attr) => (
                      <div key={attr.id} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={attr.label}
                          onChange={(e) => updateCustomAttribute(attr.id, 'label', e.target.value)}
                          placeholder="Field name (e.g. Karma, Mana Pool)"
                          className="w-2/5 rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-xs text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                        />
                        <input
                          type="text"
                          value={attr.value}
                          onChange={(e) => updateCustomAttribute(attr.id, 'value', e.target.value)}
                          placeholder="Current value"
                          className="flex-1 rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-xs text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                        />
                        <button
                          type="button"
                          onClick={() => removeCustomAttribute(attr.id)}
                          aria-label="Remove custom attribute"
                          className="p-2 rounded-lg text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {section === 'lore' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="char-appearance" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                  Appearance & Visual Cues
                </label>
                <textarea
                  id="char-appearance"
                  rows={3}
                  value={appearance}
                  onChange={(e) => setAppearance(e.target.value)}
                  placeholder="Distinctive traits, attire, scars, aura..."
                  className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                />
              </div>
              <div>
                <label htmlFor="char-personality" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                  Personality & Habits
                </label>
                <textarea
                  id="char-personality"
                  rows={3}
                  value={personality}
                  onChange={(e) => setPersonality(e.target.value)}
                  placeholder="Temperament, speech mannerisms, flaws..."
                  className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="char-backstory" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                  Backstory & Origin Lore
                </label>
                <textarea
                  id="char-backstory"
                  rows={3}
                  value={backstory}
                  onChange={(e) => setBackstory(e.target.value)}
                  placeholder="Past events that shaped their present path..."
                  className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="char-secrets" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                  Hidden Secrets & Foreshadowing Hooks
                </label>
                <textarea
                  id="char-secrets"
                  rows={2}
                  value={secrets}
                  onChange={(e) => setSecrets(e.target.value)}
                  placeholder="Plot twists, hidden lineage, secret agendas..."
                  className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                />
              </div>
              <div>
                <label htmlFor="char-inventory" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                  Current Inventory & Carried Items
                </label>
                <textarea
                  id="char-inventory"
                  rows={2}
                  value={inventory}
                  onChange={(e) => setInventory(e.target.value)}
                  placeholder="Weapons, potions, talismans, key items..."
                  className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                />
              </div>
              <div>
                <label htmlFor="char-notes" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                  Author Continuity Notes
                </label>
                <textarea
                  id="char-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Reminders for upcoming arcs or constraints..."
                  className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                />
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
              {editingCharacter ? 'Save Changes' : 'Add Character'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
