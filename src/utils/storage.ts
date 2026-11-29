import type {
  ChapterDraft,
  Character,
  DailyLogEntry,
  EditorPrefs,
  GenreStyleId,
  LoreEntry,
  StatusHistoryEntry,
  Story,
  StyleTemplate,
  WritingGoalConfig,
} from '../types/story';
import { SEED_STORIES } from '../data/seedStories';

const STORAGE_KEY = 'storyloom_stories_v1';
const THEME_KEY = 'storyloom_theme';
const LAST_BACKUP_KEY = 'storyloom_last_backup_at';
const EDITOR_PREFS_KEY = 'storyloom_editor_prefs_v1';
const GENRE_MIGRATION_KEY = 'storyloom_merged_romance_drama_v1';
const PLOT_NOTES_MIGRATION_KEY = 'storyloom_seeded_plot_notes_v1';
const TAGS_GOAL_MIGRATION_KEY = 'storyloom_tags_goal_v1';

export const MAX_PORTRAIT_BYTES = 2 * 1024 * 1024; // 2 MB limit
export const MAX_PORTRAIT_LABEL = '2 MB';
export const ESTIMATED_LOCAL_QUOTA_BYTES = 5 * 1024 * 1024; // ~5 MB typical browser quota

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDefaultMeterLabel(styleId: GenreStyleId): string {
  switch (styleId) {
    case 'cultivation':
      return 'Breakthrough Progress';
    case 'system_leveling':
      return 'XP to Next Level';
    case 'isekai':
      return 'Mana / Blessing Sync';
    case 'romance':
      return 'Emotional Tension';
    case 'drama':
      return 'Court Leverage';
    case 'dark_fantasy':
      return 'Sanity / Resolve';
    case 'scifi_opera':
      return 'Fleet Authority';
    case 'urban_thriller':
      return 'Case Exposure Risk';
    default:
      return 'Arc Progress';
  }
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function sanitizeTags(tags: unknown): string[] {
  if (!Array.isArray(tags)) return [];
  const seen = new Set<string>();
  const clean: string[] = [];
  for (const raw of tags) {
    if (typeof raw !== 'string') continue;
    const normalized = raw.trim().replace(/^#+/, '').replace(/\s+/g, ' ');
    if (!normalized) continue;
    const key = normalized.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      clean.push(normalized);
    }
  }
  return clean;
}

export function normalizeWritingGoal(goal?: WritingGoalConfig): WritingGoalConfig {
  const today = getLocalDateKey();
  if (!goal || typeof goal !== 'object') {
    return {
      dailyTarget: 1500,
      todayWords: 0,
      lastLogDate: today,
      history: [],
    };
  }

  const dailyTarget =
    typeof goal.dailyTarget === 'number' && goal.dailyTarget >= 50
      ? Math.round(goal.dailyTarget)
      : 1500;
  const history: DailyLogEntry[] = Array.isArray(goal.history)
    ? goal.history.filter(
        (h) =>
          h &&
          typeof h.date === 'string' &&
          typeof h.words === 'number' &&
          typeof h.target === 'number'
      )
    : [];

  const lastLogDate = typeof goal.lastLogDate === 'string' && goal.lastLogDate ? goal.lastLogDate : today;
  const prevTodayWords =
    typeof goal.todayWords === 'number' && goal.todayWords >= 0 ? Math.round(goal.todayWords) : 0;

  if (lastLogDate === today) {
    return {
      dailyTarget,
      todayWords: prevTodayWords,
      lastLogDate: today,
      history: history.slice(-14),
    };
  }

  // Roll over previous day into history if words were logged
  const updatedHistory = [...history.filter((h) => h.date !== lastLogDate)];
  if (prevTodayWords > 0) {
    updatedHistory.push({
      date: lastLogDate,
      words: prevTodayWords,
      target: dailyTarget,
    });
  }
  updatedHistory.sort((a, b) => a.date.localeCompare(b.date));

  return {
    dailyTarget,
    todayWords: 0,
    lastLogDate: today,
    history: updatedHistory.slice(-14),
  };
}

export function computeWritingStreak(goal: WritingGoalConfig): number {
  const normalized = normalizeWritingGoal(goal);
  const byDate = new Map<string, number>();
  normalized.history.forEach((h) => byDate.set(h.date, h.words));
  byDate.set(normalized.lastLogDate, normalized.todayWords);

  let streak = 0;
  const cursor = new Date();
  const todayKey = getLocalDateKey(cursor);
  // If user hasn't written today yet, count consecutive streak ending yesterday
  if ((byDate.get(todayKey) ?? 0) === 0) {
    cursor.setDate(cursor.getDate() - 1);
  }

  for (let i = 0; i < 30; i++) {
    const key = getLocalDateKey(cursor);
    if ((byDate.get(key) ?? 0) > 0) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

// Starter enrichments so existing sample stories immediately showcase cross-story tags, status logs, & daily goals
const STARTER_CHARACTER_META: Record<
  string,
  { tags: string[]; meterLabel?: string; meterValue?: number; statusHistory?: StatusHistoryEntry[] }
> = {
  'char-linchen': {
    tags: ['Protagonist', 'Hidden Lineage', 'Sword Arts', 'Sealed Power'],
    meterLabel: 'Nine-Veins Unsealed',
    meterValue: 44,
    statusHistory: [
      {
        id: 'sh-lc-1',
        status: 'Active',
        tone: 'active',
        chapter: 'Ch. 12',
        note: 'Survived Outer Sect trial using array counter-steps',
        recordedAt: '2026-11-10T10:00:00.000Z',
      },
      {
        id: 'sh-lc-2',
        status: 'Meridians Injured',
        tone: 'caution',
        chapter: 'Ch. 48',
        note: 'Forced open Fourth Vein during Sunken Jade Ruins ambush',
        recordedAt: '2026-11-24T18:30:00.000Z',
      },
    ],
  },
  'char-baixueying': {
    tags: ['Sword Arts', 'Noble Clan', 'Rival-to-Ally', 'Secret Key'],
    meterLabel: 'Sword Intent Mastery',
    meterValue: 78,
  },
  'char-eldershen': {
    tags: ['Mentor', 'Hidden Lineage', 'Conspiracy', 'Sealed Power'],
    meterLabel: 'Tribulation Suppression',
    meterValue: 32,
  },
  'char-sovereignmo': {
    tags: ['Antagonist', 'Forbidden Alchemy', 'Conspiracy'],
    meterLabel: 'Meridian Stability',
    meterValue: 26,
  },
  'char-kael': {
    tags: ['Protagonist', 'Hidden Lineage', 'System Glitch', 'Tactician'],
    meterLabel: 'XP to Lv. 65',
    meterValue: 82,
  },
  'char-yuna': {
    tags: ['Rival-to-Ally', 'Guild Politics', 'Sword Arts'],
    meterLabel: 'Synchronization',
    meterValue: 74,
  },
  'char-ren': {
    tags: ['Protagonist', 'Otherworlder', 'Cartography', 'Secret Key'],
    meterLabel: 'Portal Affinity',
    meterValue: 61,
  },
  'char-lyra': {
    tags: ['Noble Clan', 'Rival-to-Ally', 'Conspiracy'],
    meterLabel: 'Knightly Oath',
    meterValue: 88,
  },
  'char-clara': {
    tags: ['Protagonist', 'Slow Burn', 'Archivist', 'Secret Key'],
    meterLabel: 'Emotional Guard',
    meterValue: 58,
  },
  'char-julian': {
    tags: ['Slow Burn', 'Noble Clan', 'Rival-to-Ally', 'Hidden Lineage'],
    meterLabel: 'Trust Earned',
    meterValue: 71,
  },
  'char-camille': {
    tags: ['Protagonist', 'Noble Clan', 'Conspiracy', 'Court Politics'],
    meterLabel: 'Court Leverage',
    meterValue: 64,
  },
  'char-henrik': {
    tags: ['Antagonist', 'Court Politics', 'Conspiracy'],
    meterLabel: 'Public Standing',
    meterValue: 85,
  },
};

const STARTER_LORE_TAGS: Record<string, string[]> = {
  'lore-jade-realms': ['Power System', 'Ancient Ruins', 'Sealed Power'],
  'lore-jade-ruins': ['Ancient Ruins', 'Conspiracy', 'Secret Key'],
  'lore-sys-tower': ['Power System', 'System Glitch', 'Ancient Ruins'],
  'lore-isekai-ley': ['Power System', 'Cartography', 'Ancient Ruins'],
  'lore-rom-wisteria': ['Slow Burn', 'Archivist', 'Secret Key'],
  'lore-drama-ledger': ['Court Politics', 'Conspiracy', 'Noble Clan'],
};

function normalizeCharacter(ch: Character): Character {
  return {
    ...ch,
    customAttributes: Array.isArray(ch.customAttributes) ? ch.customAttributes : [],
    tags: sanitizeTags(ch.tags),
    statusHistory: Array.isArray(ch.statusHistory) ? ch.statusHistory : [],
  };
}

function normalizeLore(entry: LoreEntry): LoreEntry {
  return {
    ...entry,
    tags: sanitizeTags(entry.tags),
    relatedCharacterIds: Array.isArray(entry.relatedCharacterIds) ? entry.relatedCharacterIds : [],
  };
}

function applyStarterTagsAndGoal(story: Story): Story {
  let changed = false;
  const characters = story.characters.map((ch) => {
    const meta = STARTER_CHARACTER_META[ch.id];
    if (!meta) return ch;
    const next = { ...ch };
    if ((next.tags?.length ?? 0) === 0 && meta.tags.length > 0) {
      next.tags = meta.tags;
      changed = true;
    }
    if (next.meterValue === undefined && meta.meterValue !== undefined) {
      next.meterLabel = meta.meterLabel;
      next.meterValue = meta.meterValue;
      changed = true;
    }
    if ((next.statusHistory?.length ?? 0) === 0 && meta.statusHistory?.length) {
      next.statusHistory = meta.statusHistory;
      changed = true;
    }
    return next;
  });

  const lore = story.lore.map((entry) => {
    const starter = STARTER_LORE_TAGS[entry.id];
    if (starter && (entry.tags?.length ?? 0) === 0) {
      changed = true;
      return { ...entry, tags: starter };
    }
    return entry;
  });

  let writingGoal = story.writingGoal;
  if (!writingGoal && story.id === 'story-cultivation-jade') {
    const today = new Date();
    const d1 = new Date(today);
    d1.setDate(today.getDate() - 1);
    const d2 = new Date(today);
    d2.setDate(today.getDate() - 2);
    const d3 = new Date(today);
    d3.setDate(today.getDate() - 3);
    writingGoal = {
      dailyTarget: 1500,
      todayWords: 850,
      lastLogDate: getLocalDateKey(today),
      history: [
        { date: getLocalDateKey(d3), words: 1200, target: 1500 },
        { date: getLocalDateKey(d2), words: 1620, target: 1500 },
        { date: getLocalDateKey(d1), words: 1540, target: 1500 },
      ],
    };
    changed = true;
  }

  return changed ? { ...story, characters, lore, writingGoal } : story;
}

function normalizeDraft(draft: ChapterDraft): ChapterDraft {
  return {
    ...draft,
    linkedEventIds: Array.isArray(draft.linkedEventIds) ? draft.linkedEventIds : [],
    linkedPlotLineIds: Array.isArray(draft.linkedPlotLineIds) ? draft.linkedPlotLineIds : [],
    snapshots: Array.isArray(draft.snapshots) ? draft.snapshots : [],
  };
}

function normalizeStory(story: Story): Story {
  return {
    ...story,
    arcs: Array.isArray(story.arcs) ? story.arcs : [],
    characters: Array.isArray(story.characters) ? story.characters.map(normalizeCharacter) : [],
    timeline: Array.isArray(story.timeline) ? story.timeline : [],
    relationships: Array.isArray(story.relationships) ? story.relationships : [],
    lore: Array.isArray(story.lore) ? story.lore.map(normalizeLore) : [],
    quickNotes: Array.isArray(story.quickNotes) ? story.quickNotes : [],
    mysteries: Array.isArray(story.mysteries) ? story.mysteries : [],
    plotLines: Array.isArray(story.plotLines) ? story.plotLines : [],
    drafts: Array.isArray(story.drafts) ? story.drafts.map(normalizeDraft) : [],
    relationshipPositions:
      story.relationshipPositions && typeof story.relationshipPositions === 'object'
        ? story.relationshipPositions
        : {},
    writingGoal: normalizeWritingGoal(story.writingGoal),
  };
}

export function loadStories(): Story[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = SEED_STORIES.map((s) => normalizeStory(applyStarterTagsAndGoal(s)));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      localStorage.setItem(GENRE_MIGRATION_KEY, '1');
      localStorage.setItem(PLOT_NOTES_MIGRATION_KEY, '1');
      localStorage.setItem(TAGS_GOAL_MIGRATION_KEY, '1');
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      let current: Story[] = parsed.map(normalizeStory);
      let changed = false;

      if (!localStorage.getItem(GENRE_MIGRATION_KEY)) {
        const existingIds = new Set(current.map((s) => s.id));
        const additions = SEED_STORIES.filter(
          (s) =>
            (s.styleId === 'romance' || s.styleId === 'drama') && !existingIds.has(s.id)
        ).map((s) => normalizeStory(applyStarterTagsAndGoal(s)));
        if (additions.length > 0) {
          current = [...current, ...additions];
          changed = true;
        }
        localStorage.setItem(GENRE_MIGRATION_KEY, '1');
      }

      if (!localStorage.getItem(PLOT_NOTES_MIGRATION_KEY)) {
        const seedMap = new Map(SEED_STORIES.map((s) => [s.id, s]));
        current = current.map((story) => {
          const seed = seedMap.get(story.id);
          if (!seed) return story;
          const next = { ...story };
          if ((next.quickNotes?.length ?? 0) === 0 && seed.quickNotes?.length) {
            next.quickNotes = seed.quickNotes;
            changed = true;
          }
          if ((next.mysteries?.length ?? 0) === 0 && seed.mysteries?.length) {
            next.mysteries = seed.mysteries;
            changed = true;
          }
          if ((next.plotLines?.length ?? 0) === 0 && seed.plotLines?.length) {
            next.plotLines = seed.plotLines;
            changed = true;
          }
          return next;
        });
        localStorage.setItem(PLOT_NOTES_MIGRATION_KEY, '1');
      }

      if (!localStorage.getItem(TAGS_GOAL_MIGRATION_KEY)) {
        current = current.map((s) => normalizeStory(applyStarterTagsAndGoal(s)));
        changed = true;
        localStorage.setItem(TAGS_GOAL_MIGRATION_KEY, '1');
      }

      if (changed) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
      }
      return current;
    }
    return SEED_STORIES.map((s) => normalizeStory(applyStarterTagsAndGoal(s)));
  } catch {
    return SEED_STORIES.map((s) => normalizeStory(applyStarterTagsAndGoal(s)));
  }
}

export function saveStories(stories: Story[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stories));
    return true;
  } catch {
    return false;
  }
}

export function resetToSampleStories(): Story[] {
  const normalized = SEED_STORIES.map((s) => normalizeStory(applyStarterTagsAndGoal(s)));
  saveStories(normalized);
  return normalized;
}

export function collectAllLibraryTags(stories: Story[]): Array<{ tag: string; count: number }> {
  const counts = new Map<string, { display: string; count: number }>();
  const record = (rawTag: string) => {
    const key = rawTag.toLowerCase();
    const existing = counts.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      counts.set(key, { display: rawTag, count: 1 });
    }
  };

  for (const story of stories) {
    for (const ch of story.characters) {
      (ch.tags ?? []).forEach(record);
    }
    for (const l of story.lore) {
      (l.tags ?? []).forEach(record);
    }
  }

  return Array.from(counts.values())
    .sort((a, b) => b.count - a.count || a.display.localeCompare(b.display))
    .map((item) => ({ tag: item.display, count: item.count }));
}

export function loadTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // ignore storage errors
  }
  return 'light';
}

export function applyTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore storage errors
  }
  if (theme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}

export function exportJsonDownload(data: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportStoryMarkdown(story: Story, template: StyleTemplate): void {
  const lines: string[] = [];
  lines.push(`# ${story.title}`);
  if (story.subtitle) lines.push(`> ${story.subtitle}`);
  lines.push('');
  lines.push(
    `**Style Template:** ${template.name} · **Current Progress:** ${story.currentChapter} · **Stage:** ${story.status}`
  );
  lines.push('');

  if (story.synopsis) {
    lines.push('## Synopsis', '', story.synopsis, '');
  }
  if (story.writingStyleNotes) {
    lines.push('## Writing Style & Tone Rules', '', story.writingStyleNotes, '');
  }

  lines.push(`## Characters & Present Status (${story.characters.length})`, '');
  story.characters.forEach((ch) => {
    lines.push(`### ${ch.name}${ch.alias ? ` — ${ch.alias}` : ''}`);
    lines.push(
      `- **Role:** ${ch.role} · **Present Status:** ${ch.presentStatus} (${ch.statusUpdatedAt})`
    );
    if (ch.currentLocation) lines.push(`- **Location:** ${ch.currentLocation}`);
    if (ch.currentGoal) lines.push(`- **Current Goal:** ${ch.currentGoal}`);
    if (ch.tags && ch.tags.length > 0) {
      lines.push(`- **Tags:** ${ch.tags.map((t) => `#${t}`).join(' ')}`);
    }
    template.defaultFields.forEach((f) => {
      const val = ch.templateFields[f.key];
      if (val) lines.push(`- **${f.label}:** ${val}`);
    });
    if (ch.summary) lines.push('', ch.summary);
    if (ch.secrets) lines.push('', `**Secrets:** ${ch.secrets}`);
    lines.push('');
  });

  if (story.timeline.length > 0) {
    lines.push(`## Chronological Timeline (${story.timeline.length})`, '');
    [...story.timeline]
      .sort((a, b) => a.order - b.order)
      .forEach((ev) => {
        lines.push(`### ${ev.timeStamp} — ${ev.title} (${ev.arc})`);
        if (ev.summary) lines.push(ev.summary);
        if (ev.statusImpact) lines.push(`- **Status Impact:** ${ev.statusImpact}`);
        lines.push('');
      });
  }

  if (story.lore.length > 0) {
    lines.push(`## Worldbuilding & Lore Codex (${story.lore.length})`, '');
    story.lore.forEach((entry) => {
      lines.push(`### [${entry.category}] ${entry.title}`);
      if (entry.subtitle) lines.push(`*${entry.subtitle}*`);
      if (entry.tags && entry.tags.length > 0) {
        lines.push(`Tags: ${entry.tags.map((t) => `#${t}`).join(' ')}`);
      }
      if (entry.summary) lines.push('', entry.summary);
      if (entry.details) lines.push('', entry.details);
      lines.push('');
    });
  }

  if ((story.mysteries?.length ?? 0) > 0) {
    lines.push(`## Hidden Mysteries & Secrets (${story.mysteries!.length})`, '');
    story.mysteries!.forEach((m) => {
      lines.push(`- **${m.title}** [${m.visibility.toUpperCase()}]`);
      if (m.surfaceClue) lines.push(`  - *Reader Knows:* ${m.surfaceClue}`);
      if (m.hiddenTruth) lines.push(`  - *Hidden Truth:* ${m.hiddenTruth}`);
    });
    lines.push('');
  }

  if ((story.plotLines?.length ?? 0) > 0) {
    lines.push(`## Plot Lines (${story.plotLines!.length})`, '');
    story.plotLines!.forEach((p) => {
      lines.push(
        `- [${p.status === 'solved' ? 'x' : ' '}] **${p.title}** (${p.priority} · Opened ${p.openedIn || '—'}${p.resolvedIn ? ` · Solved ${p.resolvedIn}` : ''})`
      );
      if (p.setupDetails) lines.push(`  - ${p.setupDetails}`);
    });
    lines.push('');
  }

  const slug = story.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slug || 'story'}-story-bible.md`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export interface ParsedBackupPayload {
  stories: Story[];
  customTemplates: StyleTemplate[];
}

export function createBackupBundle(
  stories: Story[],
  customTemplates: StyleTemplate[]
) {
  return {
    app: 'LoreSpindle',
    version: 2,
    exportedAt: new Date().toISOString(),
    stories,
    customTemplates,
  };
}

export function parseImportedBackup(jsonText: string): ParsedBackupPayload | null {
  try {
    const parsed = JSON.parse(jsonText);

    // v2 structured backup bundle: { stories: Story[], customTemplates?: StyleTemplate[] }
    if (
      parsed &&
      typeof parsed === 'object' &&
      !Array.isArray(parsed) &&
      Array.isArray(parsed.stories)
    ) {
      const stories = parseImportedStories(JSON.stringify(parsed.stories));
      if (!stories) return null;
      const customTemplates: StyleTemplate[] = Array.isArray(parsed.customTemplates)
        ? parsed.customTemplates.filter(
            (t: unknown): t is StyleTemplate =>
              Boolean(
                t &&
                  typeof t === 'object' &&
                  typeof (t as StyleTemplate).id === 'string' &&
                  typeof (t as StyleTemplate).name === 'string' &&
                  (t as StyleTemplate).palette
              )
          )
        : [];
      return { stories, customTemplates };
    }

    // Legacy v1 format: Story[] or single Story object
    const stories = parseImportedStories(jsonText);
    if (!stories) return null;
    return { stories, customTemplates: [] };
  } catch {
    return null;
  }
}

export function parseImportedStories(jsonText: string): Story[] | null {
  try {
    const parsed = JSON.parse(jsonText);
    const list = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === 'object' && 'id' in parsed
        ? [parsed]
        : null;
    if (!list || list.length === 0) return null;

    const valid = list.every(
      (item) =>
        item &&
        typeof item === 'object' &&
        typeof item.title === 'string' &&
        typeof item.styleId === 'string' &&
        Array.isArray(item.characters) &&
        Array.isArray(item.timeline)
    );
    if (!valid) return null;

    return list.map((story) =>
      normalizeStory({
        ...story,
        id: typeof story.id === 'string' ? story.id : generateId('story'),
        updatedAt: new Date().toISOString(),
      })
    );
  } catch {
    return null;
  }
}

export interface StorageUsageStats {
  usedBytes: number;
  quotaBytes: number;
  usedPercent: number;
  formattedUsed: string;
  formattedQuota: string;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function getStorageUsageStats(): StorageUsageStats {
  let usedBytes = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith('storyloom_')) continue;
      const val = localStorage.getItem(key) ?? '';
      // UTF-16 strings take ~2 bytes per char in localStorage
      usedBytes += (key.length + val.length) * 2;
    }
  } catch {
    // ignore storage access errors
  }
  const quotaBytes = ESTIMATED_LOCAL_QUOTA_BYTES;
  const usedPercent = Math.min(100, Math.round((usedBytes / quotaBytes) * 100));
  return {
    usedBytes,
    quotaBytes,
    usedPercent,
    formattedUsed: formatBytes(usedBytes),
    formattedQuota: formatBytes(quotaBytes),
  };
}

export function getLastBackupAt(): string | null {
  try {
    return localStorage.getItem(LAST_BACKUP_KEY);
  } catch {
    return null;
  }
}

export function recordBackupNow(): string {
  const iso = new Date().toISOString();
  try {
    localStorage.setItem(LAST_BACKUP_KEY, iso);
  } catch {
    // ignore storage errors
  }
  return iso;
}

export function loadEditorPrefs(): EditorPrefs {
  try {
    const raw = localStorage.getItem(EDITOR_PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        font: parsed.font === 'serif' || parsed.font === 'mono' ? parsed.font : 'sans',
        spacing:
          parsed.spacing === 'compact' || parsed.spacing === 'spacious'
            ? parsed.spacing
            : 'comfortable',
        paper: parsed.paper === 'sepia' ? 'sepia' : 'default',
      };
    }
  } catch {
    // ignore
  }
  return { font: 'serif', spacing: 'comfortable', paper: 'default' };
}

export function saveEditorPrefs(prefs: EditorPrefs): void {
  try {
    localStorage.setItem(EDITOR_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore
  }
}

/**
 * Validates size limit (max 2 MB) and compresses an uploaded character portrait image
 * into a lightweight 320x320 JPEG data URL so localStorage remains fast.
 */
export function compressPortraitFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please choose a JPG, PNG, or WebP image file.'));
      return;
    }
    if (file.size > MAX_PORTRAIT_BYTES) {
      reject(
        new Error(
          `Image is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Max size is ${MAX_PORTRAIT_LABEL}.`
        )
      );
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const size = 320;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable.'));
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Compresses a custom style card cover upload (max 2 MB) to a 4:3 640x480 JPEG.
 */
export function compressCoverImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please choose a JPG, PNG, or WebP image file.'));
      return;
    }
    if (file.size > MAX_PORTRAIT_BYTES) {
      reject(
        new Error(
          `Cover image is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Max size is ${MAX_PORTRAIT_LABEL}.`
        )
      );
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const targetW = 640;
        const targetH = 480;
        const targetAspect = targetW / targetH;
        const imgAspect = img.width / img.height;
        let sx = 0;
        let sy = 0;
        let sw = img.width;
        let sh = img.height;
        if (imgAspect > targetAspect) {
          sw = img.height * targetAspect;
          sx = (img.width - sw) / 2;
        } else {
          sh = img.width / targetAspect;
          sy = (img.height - sh) / 2;
        }
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable.'));
          return;
        }
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
