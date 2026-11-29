import { useState, useEffect, useRef } from 'react';
import { X, Plus, Trash2, Upload, Check } from 'lucide-react';
import type { StatusTone, StyleTemplate, TemplateFieldDef } from '../../types/story';
import { CUSTOM_PALETTE_PRESETS } from '../../data/styleTemplates';
import {
  compressCoverImageFile,
  generateId,
  MAX_PORTRAIT_LABEL,
} from '../../utils/storage';

interface CustomStyleModalProps {
  open: boolean;
  editingTemplate?: StyleTemplate | null;
  onClose: () => void;
  onSave: (template: StyleTemplate) => void;
}

export function CustomStyleModal({
  open,
  editingTemplate,
  onClose,
  onSave,
}: CustomStyleModalProps) {
  const [name, setName] = useState('');
  const [shortName, setShortName] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [paletteId, setPaletteId] = useState(CUSTOM_PALETTE_PRESETS[0].id);
  const [customHex, setCustomHex] = useState(CUSTOM_PALETTE_PRESETS[0].palette.swatchHex);
  const [coverImage, setCoverImage] = useState('');
  const [coverError, setCoverError] = useState('');

  const [powerLabel, setPowerLabel] = useState('Power / Specialty');
  const [factionLabel, setFactionLabel] = useState('Faction / House');
  const [arcLabel, setArcLabel] = useState('Arc');
  const [chapterPlaceholder, setChapterPlaceholder] = useState('Ch. 1');
  const [loreCategoriesText, setLoreCategoriesText] = useState(
    'World Rules, Factions, Key Locations, Artifacts & Relics'
  );
  const [starterArcsText, setStarterArcsText] = useState(
    'Arc 1: Opening Spark, Arc 2: Rising Conflict, Arc 3: Reckoning'
  );
  const [statusesText, setStatusesText] = useState(
    'Active, Injured, Missing, Compromised, Dormant'
  );

  const [fields, setFields] = useState<TemplateFieldDef[]>([
    { key: 'specialty', label: 'Primary Ability / Role', placeholder: 'e.g. Runic Smith' },
    { key: 'faction', label: 'Faction / Allegiance', placeholder: 'e.g. Obsidian Guild' },
    { key: 'rank', label: 'Tier / Standing', placeholder: 'e.g. Arch-Artisan' },
  ]);

  const coverInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setCoverError('');
    if (editingTemplate) {
      setName(editingTemplate.name);
      setShortName(editingTemplate.shortName);
      setTagline(editingTemplate.tagline);
      setDescription(editingTemplate.description);
      const matchedPreset =
        CUSTOM_PALETTE_PRESETS.find(
          (p) => p.palette.buttonBgClass === editingTemplate.palette.buttonBgClass
        ) ?? CUSTOM_PALETTE_PRESETS[0];
      setPaletteId(matchedPreset.id);
      setCustomHex(editingTemplate.palette.swatchHex);
      setCoverImage(editingTemplate.coverImage);
      setPowerLabel(editingTemplate.terminology.powerLabel);
      setFactionLabel(editingTemplate.terminology.factionLabel);
      setArcLabel(editingTemplate.terminology.arcLabel);
      setChapterPlaceholder(editingTemplate.terminology.chapterPlaceholder);
      setLoreCategoriesText(editingTemplate.terminology.loreCategories.join(', '));
      setStarterArcsText(editingTemplate.starterArcs.join(', '));
      setStatusesText(editingTemplate.suggestedStatuses.map((s) => s.label).join(', '));
      setFields(editingTemplate.defaultFields.map((f) => ({ ...f })));
    } else {
      setName('');
      setShortName('');
      setTagline('');
      setDescription('');
      setPaletteId(CUSTOM_PALETTE_PRESETS[0].id);
      setCustomHex(CUSTOM_PALETTE_PRESETS[0].palette.swatchHex);
      setCoverImage('');
      setPowerLabel('Power / Specialty');
      setFactionLabel('Faction / House');
      setArcLabel('Arc');
      setChapterPlaceholder('Ch. 1');
      setLoreCategoriesText('World Rules, Factions, Key Locations, Artifacts & Relics');
      setStarterArcsText('Arc 1: Opening Spark, Arc 2: Rising Conflict, Arc 3: Reckoning');
      setStatusesText('Active, Injured, Missing, Compromised, Dormant');
      setFields([
        { key: 'specialty', label: 'Primary Ability / Role', placeholder: 'e.g. Runic Smith' },
        { key: 'faction', label: 'Faction / Allegiance', placeholder: 'e.g. Obsidian Guild' },
        { key: 'rank', label: 'Tier / Standing', placeholder: 'e.g. Arch-Artisan' },
      ]);
    }
  }, [open, editingTemplate]);

  if (!open) return null;

  const selectedPreset =
    CUSTOM_PALETTE_PRESETS.find((p) => p.id === paletteId) ?? CUSTOM_PALETTE_PRESETS[0];

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverError('');
    try {
      const compressed = await compressCoverImageFile(file);
      setCoverImage(compressed);
    } catch (err) {
      setCoverError(
        err instanceof Error
          ? err.message
          : `Could not load cover. Keep images under ${MAX_PORTRAIT_LABEL}.`
      );
    } finally {
      if (coverInputRef.current) coverInputRef.current.value = '';
    }
  };

  const addField = () => {
    setFields((prev) => [
      ...prev,
      {
        key: `field_${Date.now().toString(36)}_${prev.length}`,
        label: '',
        placeholder: '',
      },
    ]);
  };

  const updateField = (idx: number, key: 'label' | 'placeholder', val: string) => {
    setFields((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [key]: val } : item))
    );
  };

  const removeField = (idx: number) => {
    setFields((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;

    const cleanFields = fields
      .filter((f) => f.label.trim().length > 0)
      .map((f, idx) => ({
        ...f,
        key:
          f.key ||
          f.label
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '_')
            .replace(/(^_|_$)/g, '') ||
          `custom_field_${idx}`,
        label: f.label.trim(),
        placeholder: f.placeholder.trim() || `Enter ${f.label.trim().toLowerCase()}...`,
      }));

    const finalFields =
      cleanFields.length > 0
        ? cleanFields
        : [{ key: 'specialty', label: 'Specialty', placeholder: 'Key trait or rank' }];

    const loreCategories = loreCategoriesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const starterArcs = starterArcsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const toneCycle: StatusTone[] = ['active', 'caution', 'critical', 'neutral'];
    const suggestedStatuses = statusesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((label, idx) => ({
        label,
        tone: toneCycle[idx % toneCycle.length],
      }));

    const template: StyleTemplate = {
      id: editingTemplate ? editingTemplate.id : generateId('custom-style'),
      name: trimmedName,
      shortName: shortName.trim() || trimmedName.slice(0, 18),
      tagline: tagline.trim() || 'Custom author writing style template',
      description:
        description.trim() ||
        'Bespoke genre workspace with custom character sheet fields, lore taxonomy, and color tile.',
      coverImage,
      imageClassName: 'object-cover object-center',
      palette: {
        ...selectedPreset.palette,
        swatchHex: customHex || selectedPreset.palette.swatchHex,
      },
      terminology: {
        powerLabel: powerLabel.trim() || 'Specialty',
        factionLabel: factionLabel.trim() || 'Faction',
        arcLabel: arcLabel.trim() || 'Arc',
        chapterPlaceholder: chapterPlaceholder.trim() || 'Ch. 1',
        loreCategories:
          loreCategories.length > 0
            ? loreCategories
            : ['World Rules', 'Factions', 'Locations', 'Artifacts'],
      },
      defaultFields: finalFields,
      suggestedStatuses:
        suggestedStatuses.length > 0
          ? suggestedStatuses
          : [
              { label: 'Active', tone: 'active' },
              { label: 'Injured', tone: 'caution' },
              { label: 'Missing', tone: 'critical' },
              { label: 'Dormant', tone: 'neutral' },
            ],
      starterArcs:
        starterArcs.length > 0 ? starterArcs : ['Arc 1: Beginning', 'Arc 2: Turning Point'],
      isCustom: true,
    };

    onSave(template);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 dark:bg-black/75 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-style-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] shadow-xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-stone-200 dark:border-zinc-800">
          <div>
            <h2
              id="custom-style-modal-title"
              className="font-display text-xl font-semibold text-stone-900 dark:text-zinc-100"
            >
              {editingTemplate ? 'Edit Custom Style Card' : 'Create Custom Style Card'}
            </h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
              Design your own genre template with custom color tiles, 4:3 cover upload, and custom character sheet fields.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close style creator"
            className="p-2 rounded-lg text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5 space-y-6 flex-1">
          {/* Live Card Preview + Cover Upload */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            <div className="md:col-span-5 space-y-2">
              <div
                className="relative aspect-4/3 w-full rounded-xl overflow-hidden border border-stone-200 dark:border-zinc-800"
                style={{
                  background: `linear-gradient(135deg, ${customHex} 0%, #18181B 100%)`,
                }}
              >
                {coverImage && (
                  <img
                    src={coverImage}
                    alt="Custom template cover preview"
                    className="w-full h-full object-cover"
                  />
                )}
                <div
                  className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute bottom-3 left-3.5 right-3.5">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span
                      className="w-3.5 h-2 rounded-xs shrink-0"
                      style={{ backgroundColor: customHex }}
                    />
                    <span className="text-[10px] font-medium text-white/85">Custom Template</span>
                  </div>
                  <div className="font-display text-base font-semibold text-white truncate">
                    {name.trim() || 'Your Custom Genre'}
                  </div>
                </div>
              </div>

              <input
                ref={coverInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleCoverUpload}
                className="hidden"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => coverInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-zinc-700 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {coverImage ? 'Change Cover' : 'Upload Cover'}
                </button>
                {coverImage && (
                  <button
                    type="button"
                    onClick={() => setCoverImage('')}
                    className="text-xs text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
              <p className="text-[11px] text-stone-400 dark:text-zinc-500">
                Optional 4:3 cover · Max {MAX_PORTRAIT_LABEL} (falls back to color tile gradient)
              </p>
              {coverError && (
                <p className="text-xs text-rose-600 dark:text-rose-400">{coverError}</p>
              )}
            </div>

            <div className="md:col-span-7 space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="cs-name" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1">
                    Genre / Template Name *
                  </label>
                  <input
                    id="cs-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Steampunk Alchemy"
                    className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                  />
                </div>
                <div>
                  <label htmlFor="cs-short" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1">
                    Short Filter Label
                  </label>
                  <input
                    id="cs-short"
                    type="text"
                    value={shortName}
                    onChange={(e) => setShortName(e.target.value)}
                    placeholder="e.g. Steampunk"
                    className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="cs-tagline" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1">
                  Tagline
                </label>
                <input
                  id="cs-tagline"
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="Airships, brass guilds, volatile elixirs, and clockwork conspiracies"
                  className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                />
              </div>

              <div>
                <label htmlFor="cs-desc" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1">
                  Template Description
                </label>
                <textarea
                  id="cs-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what this genre template helps you track..."
                  className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                />
              </div>

              {/* Color Tile Palette Picker */}
              <div>
                <span className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                  Color Tile Theme & Accent Hex
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {CUSTOM_PALETTE_PRESETS.map((preset) => {
                    const active = paletteId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setPaletteId(preset.id);
                          setCustomHex(preset.palette.swatchHex);
                        }}
                        title={preset.label}
                        className={`w-7 h-7 rounded-lg flex items-center justify-center border-2 transition-transform cursor-pointer ${
                          active
                            ? 'border-stone-900 dark:border-white scale-110'
                            : 'border-transparent hover:scale-105'
                        }`}
                        style={{ backgroundColor: preset.palette.swatchHex }}
                      >
                        {active && <Check className="w-3.5 h-3.5 text-white" />}
                      </button>
                    );
                  })}
                  <label className="inline-flex items-center gap-1.5 pl-2 text-[11px] font-mono text-stone-500 dark:text-zinc-400 cursor-pointer">
                    <input
                      type="color"
                      value={customHex}
                      onChange={(e) => setCustomHex(e.target.value)}
                      className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer"
                    />
                    {customHex.toUpperCase()}
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Custom Character Sheet Fields */}
          <div className="pt-4 border-t border-stone-200 dark:border-zinc-800 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-stone-900 dark:text-zinc-100">
                  Character Sheet Fields
                </h3>
                <p className="text-xs text-stone-500 dark:text-zinc-400">
                  Define the structured stats or traits every character in this genre template will carry.
                </p>
              </div>
              <button
                type="button"
                onClick={addField}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-zinc-700 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Field
              </button>
            </div>

            <div className="space-y-2">
              {fields.map((field, idx) => (
                <div key={field.key} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={field.label}
                    onChange={(e) => updateField(idx, 'label', e.target.value)}
                    placeholder="Field label (e.g. Aether Core)"
                    className="w-2/5 rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-stone-400"
                  />
                  <input
                    type="text"
                    value={field.placeholder}
                    onChange={(e) => updateField(idx, 'placeholder', e.target.value)}
                    placeholder="Example placeholder..."
                    className="flex-1 rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-stone-400"
                  />
                  {fields.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeField(idx)}
                      aria-label="Remove sheet field"
                      className="p-1.5 text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Terminology, Lore Categories & Starter Arcs */}
          <div className="pt-4 border-t border-stone-200 dark:border-zinc-800 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="cs-power" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1">
                Primary Power / System Label
              </label>
              <input
                id="cs-power"
                type="text"
                value={powerLabel}
                onChange={(e) => setPowerLabel(e.target.value)}
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs text-stone-900 dark:text-zinc-100"
              />
            </div>
            <div>
              <label htmlFor="cs-chapter" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1">
                Chapter / Episode Format
              </label>
              <input
                id="cs-chapter"
                type="text"
                value={chapterPlaceholder}
                onChange={(e) => setChapterPlaceholder(e.target.value)}
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-mono text-stone-900 dark:text-zinc-100"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="cs-lore" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1">
                Lore Categories (comma-separated)
              </label>
              <input
                id="cs-lore"
                type="text"
                value={loreCategoriesText}
                onChange={(e) => setLoreCategoriesText(e.target.value)}
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs text-stone-900 dark:text-zinc-100"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="cs-statuses" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1">
                Suggested Character Statuses (comma-separated)
              </label>
              <input
                id="cs-statuses"
                type="text"
                value={statusesText}
                onChange={(e) => setStatusesText(e.target.value)}
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs text-stone-900 dark:text-zinc-100"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="cs-arcs" className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1">
                Starter Arcs (comma-separated)
              </label>
              <input
                id="cs-arcs"
                type="text"
                value={starterArcsText}
                onChange={(e) => setStarterArcsText(e.target.value)}
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs text-stone-900 dark:text-zinc-100"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-200 dark:border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-stone-200 dark:border-zinc-700 text-stone-700 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`px-5 py-2 text-xs font-semibold rounded-lg cursor-pointer ${selectedPreset.palette.buttonBgClass}`}
            >
              {editingTemplate ? 'Save Style Card' : 'Create Style Card'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
