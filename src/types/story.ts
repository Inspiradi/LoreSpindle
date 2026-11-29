export type BuiltInGenreStyleId =
  | 'cultivation'
  | 'system_leveling'
  | 'isekai'
  | 'romance'
  | 'drama'
  | 'dark_fantasy'
  | 'scifi_opera'
  | 'urban_thriller';

export type GenreStyleId = BuiltInGenreStyleId | (string & {});

export type StatusTone = 'active' | 'caution' | 'critical' | 'neutral';

export type CharacterRole =
  | 'Protagonist'
  | 'Deuteragonist'
  | 'Antagonist'
  | 'Mentor'
  | 'Supporting'
  | 'Faction Leader'
  | 'Minor';

export type EventType =
  | 'Turning Point'
  | 'Battle'
  | 'Revelation'
  | 'Character Arc'
  | 'World Event'
  | 'Backstory';

export type RelationshipType =
  | 'Ally'
  | 'Rival'
  | 'Master & Disciple'
  | 'Romantic'
  | 'Family'
  | 'Nemesis'
  | 'Faction Tie'
  | 'Secret Bond';

export type RelationshipStanding =
  | 'Trusted'
  | 'Complicated'
  | 'Hostile'
  | 'Hidden'
  | 'Broken';

export interface TemplateFieldDef {
  key: string;
  label: string;
  placeholder: string;
  isNumeric?: boolean;
  fullWidth?: boolean;
}

export interface StyleTilePalette {
  /** Primary color tile swatch hex for light & dark identity markers */
  swatchHex: string;
  darkSwatchHex: string;
  /** Subtle tint surfaces for style header strips and active selections */
  softBgClass: string;
  borderClass: string;
  accentTextClass: string;
  buttonBgClass: string;
  ringClass: string;
}

export interface StyleTemplate {
  id: GenreStyleId;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  coverImage: string;
  imageClassName?: string;
  palette: StyleTilePalette;
  terminology: {
    powerLabel: string;
    factionLabel: string;
    arcLabel: string;
    chapterPlaceholder: string;
    loreCategories: string[];
  };
  defaultFields: TemplateFieldDef[];
  suggestedStatuses: Array<{ label: string; tone: StatusTone }>;
  starterArcs: string[];
  isCustom?: boolean;
}

export interface CustomAttribute {
  id: string;
  label: string;
  value: string;
}

export interface StatusHistoryEntry {
  id: string;
  status: string;
  tone: StatusTone;
  chapter: string;
  note?: string;
  recordedAt: string;
}

export interface Character {
  id: string;
  name: string;
  alias: string;
  role: CharacterRole;
  avatarUrl?: string;
  presentStatus: string;
  statusTone: StatusTone;
  currentLocation: string;
  currentGoal: string;
  statusUpdatedAt: string;
  templateFields: Record<string, string>;
  customAttributes: CustomAttribute[];
  tags?: string[];
  statusHistory?: StatusHistoryEntry[];
  meterLabel?: string;
  meterValue?: number;
  summary: string;
  appearance: string;
  personality: string;
  backstory: string;
  secrets: string;
  inventory: string;
  notes: string;
}

export interface TimelineEvent {
  id: string;
  order: number;
  arc: string;
  timeStamp: string;
  title: string;
  location: string;
  eventType: EventType;
  summary: string;
  statusImpact: string;
  characterIds: string[];
  loreIds: string[];
}

export interface Relationship {
  id: string;
  sourceId: string;
  targetId: string;
  type: RelationshipType;
  directional: boolean;
  standing: RelationshipStanding;
  description: string;
  sinceChapter: string;
}

export interface LoreEntry {
  id: string;
  category: string;
  title: string;
  subtitle: string;
  summary: string;
  details: string;
  tags?: string[];
  relatedCharacterIds: string[];
}

export interface QuickNote {
  id: string;
  text: string;
  createdAt: string;
}

export type MysteryVisibility = 'hidden' | 'foreshadowed' | 'revealed';

export interface MysteryEntry {
  id: string;
  title: string;
  visibility: MysteryVisibility;
  surfaceClue: string;
  hiddenTruth: string;
  revealTarget: string;
  relatedCharacterIds: string[];
}

export type PlotLineStatus = 'open' | 'solved';
export type PlotLinePriority = 'Main Plot' | 'Subplot' | 'Character Thread';

export interface PlotLine {
  id: string;
  title: string;
  status: PlotLineStatus;
  priority: PlotLinePriority;
  openedIn: string;
  resolvedIn: string;
  setupDetails: string;
  resolutionDetails: string;
  relatedCharacterIds: string[];
}

export interface NodePosition {
  x: number;
  y: number;
}

export interface DailyLogEntry {
  date: string;
  words: number;
  target: number;
}

export interface WritingGoalConfig {
  dailyTarget: number;
  todayWords: number;
  lastLogDate: string;
  history: DailyLogEntry[];
}

export interface DraftSnapshot {
  id: string;
  label: string;
  content: string;
  wordCount: number;
  createdAt: string;
}

export interface ChapterDraft {
  id: string;
  title: string;
  chapterLabel: string;
  arc: string;
  content: string;
  linkedEventIds?: string[];
  linkedPlotLineIds?: string[];
  snapshots?: DraftSnapshot[];
  updatedAt: string;
}

export interface EditorPrefs {
  font: 'serif' | 'sans' | 'mono';
  spacing: 'compact' | 'comfortable' | 'spacious';
  paper: 'default' | 'sepia';
}

export type StoryProgressMode = 'auto' | 'words' | 'chapters' | 'manual';

export interface StoryProgressConfig {
  mode: StoryProgressMode;
  targetWords: number;
  targetChapters: number;
  targetBeats: number;
  writtenWordsOffset?: number;
  currentChapterOverride?: number;
  manualPercent: number;
  goalLabel?: string;
}

export interface TypographyConfig {
  serifId: string;
  sansId: string;
  monoId: string;
}

export type StoryStatus = 'Outlining' | 'Drafting' | 'Revising' | 'Completed';

export interface Story {
  id: string;
  title: string;
  subtitle: string;
  styleId: GenreStyleId;
  synopsis: string;
  writingStyleNotes: string;
  currentChapter: string;
  status: StoryStatus;
  arcs: string[];
  characters: Character[];
  timeline: TimelineEvent[];
  relationships: Relationship[];
  lore: LoreEntry[];
  quickNotes?: QuickNote[];
  mysteries?: MysteryEntry[];
  plotLines?: PlotLine[];
  drafts?: ChapterDraft[];
  relationshipPositions?: Record<string, NodePosition>;
  writingGoal?: WritingGoalConfig;
  progressConfig?: StoryProgressConfig;
  createdAt: string;
  updatedAt: string;
}
