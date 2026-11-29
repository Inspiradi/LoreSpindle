import type { Story, StoryProgressConfig, StoryProgressMode } from '../types/story';
import { countWords } from './storage';

export interface ProgressBreakdownItem {
  label: string;
  current: number;
  target: number;
  percent: number;
  weightLabel?: string;
}

export interface ComputedStoryProgress {
  percent: number;
  mode: StoryProgressMode;
  modeLabel: string;
  headline: string;
  detail: string;
  remainingEstimate: string | null;
  draftWords: number;
  totalWords: number;
  currentChapterNum: number;
  breakdown: ProgressBreakdownItem[];
  config: StoryProgressConfig;
}

/** Extracts a chapter/episode number from labels like "Ch. 48", "Chapter 12", "Act II · Ep. 9". */
export function parseChapterNumber(label: string | undefined): number {
  if (!label) return 0;
  const normalized = label.trim();
  if (!normalized || /^prologue$/i.test(normalized)) return 0;
  const match = normalized.match(/(\d+(?:\.\d+)?)/);
  if (!match) return 0;
  const num = Number(match[1]);
  return Number.isFinite(num) && num >= 0 ? Math.floor(num) : 0;
}

export function countStoryDraftWords(story: Story): number {
  return (story.drafts ?? []).reduce((sum, draft) => sum + countWords(draft.content), 0);
}

/** Generates sensible starter targets derived from the story's current scale when no config exists yet. */
export function getDefaultProgressConfig(story: Story): StoryProgressConfig {
  const parsedCh = parseChapterNumber(story.currentChapter);
  const defaultTargetChapters =
    parsedCh >= 80 ? Math.ceil((parsedCh + 20) / 20) * 20 : parsedCh >= 30 ? 80 : 40;
  const defaultTargetBeats = Math.max(20, story.arcs.length * 6, story.timeline.length + 8);
  const defaultManualPercent =
    story.status === 'Completed'
      ? 100
      : story.status === 'Revising'
        ? 85
        : story.status === 'Drafting'
          ? 45
          : 15;

  return {
    mode: 'auto',
    targetWords: 80000,
    targetChapters: defaultTargetChapters,
    targetBeats: defaultTargetBeats,
    writtenWordsOffset: 0,
    manualPercent: defaultManualPercent,
    goalLabel: '',
  };
}

export function normalizeProgressConfig(story: Story): StoryProgressConfig {
  const fallback = getDefaultProgressConfig(story);
  const raw = story.progressConfig;
  if (!raw) return fallback;

  const validModes: StoryProgressMode[] = ['auto', 'words', 'chapters', 'manual'];
  const mode: StoryProgressMode = validModes.includes(raw.mode) ? raw.mode : fallback.mode;

  return {
    mode,
    targetWords: Math.max(500, Math.round(Number(raw.targetWords) || fallback.targetWords)),
    targetChapters: Math.max(1, Math.round(Number(raw.targetChapters) || fallback.targetChapters)),
    targetBeats: Math.max(1, Math.round(Number(raw.targetBeats) || fallback.targetBeats)),
    writtenWordsOffset: Math.max(0, Math.round(Number(raw.writtenWordsOffset) || 0)),
    currentChapterOverride:
      typeof raw.currentChapterOverride === 'number' && Number.isFinite(raw.currentChapterOverride)
        ? Math.max(0, Math.round(raw.currentChapterOverride))
        : undefined,
    manualPercent: Math.max(0, Math.min(100, Math.round(Number(raw.manualPercent) ?? fallback.manualPercent))),
    goalLabel: typeof raw.goalLabel === 'string' ? raw.goalLabel : '',
  };
}

function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

/**
 * Pure deterministic estimation script: computes story completion percentage
 * according to the writer's selected tracking mode and personal targets.
 */
export function computeStoryProgress(story: Story): ComputedStoryProgress {
  const config = normalizeProgressConfig(story);
  const draftWords = countStoryDraftWords(story);
  const totalWords = draftWords + (config.writtenWordsOffset ?? 0);
  const parsedChapter = parseChapterNumber(story.currentChapter);
  const currentChapterNum =
    typeof config.currentChapterOverride === 'number'
      ? config.currentChapterOverride
      : parsedChapter;

  const chapterPct = clampPercent((currentChapterNum / config.targetChapters) * 100);
  const wordPct = clampPercent((totalWords / config.targetWords) * 100);
  const beatPct = clampPercent((story.timeline.length / config.targetBeats) * 100);

  const plotLines = story.plotLines ?? [];
  const solvedPlots = plotLines.filter((p) => p.status === 'solved').length;
  const plotPct = plotLines.length > 0 ? clampPercent((solvedPlots / plotLines.length) * 100) : null;

  const dailyTarget = story.writingGoal?.dailyTarget ?? 0;
  const remainingWords = Math.max(0, config.targetWords - totalWords);
  const remainingDays =
    dailyTarget > 0 && remainingWords > 0 ? Math.ceil(remainingWords / dailyTarget) : null;

  const paceNote =
    remainingDays !== null
      ? `~${remainingDays.toLocaleString()} writing ${remainingDays === 1 ? 'day' : 'days'} left at ${dailyTarget.toLocaleString()}w/day`
      : null;

  // Completed status shortcut when user hasn't explicitly configured custom progress yet
  if (!story.progressConfig && story.status === 'Completed') {
    return {
      percent: 100,
      mode: 'auto',
      modeLabel: 'Auto Estimate',
      headline: 'Marked Completed',
      detail: `${story.currentChapter} · ${story.timeline.length} timeline beats`,
      remainingEstimate: null,
      draftWords,
      totalWords,
      currentChapterNum,
      breakdown: [
        { label: 'Chapters', current: currentChapterNum, target: config.targetChapters, percent: 100 },
        { label: 'Timeline Beats', current: story.timeline.length, target: config.targetBeats, percent: 100 },
      ],
      config,
    };
  }

  if (config.mode === 'manual') {
    return {
      percent: config.manualPercent,
      mode: 'manual',
      modeLabel: 'Manual Goal',
      headline: config.goalLabel?.trim() || 'Custom Milestone',
      detail: `${config.manualPercent}% complete (set manually)`,
      remainingEstimate: paceNote,
      draftWords,
      totalWords,
      currentChapterNum,
      breakdown: [],
      config,
    };
  }

  if (config.mode === 'words') {
    return {
      percent: wordPct,
      mode: 'words',
      modeLabel: 'Word Count Goal',
      headline: `${totalWords.toLocaleString()} / ${config.targetWords.toLocaleString()} words`,
      detail:
        (config.writtenWordsOffset ?? 0) > 0
          ? `${draftWords.toLocaleString()} in Draft Pad + ${(config.writtenWordsOffset ?? 0).toLocaleString()} prior`
          : `${remainingWords.toLocaleString()} words remaining`,
      remainingEstimate: paceNote,
      draftWords,
      totalWords,
      currentChapterNum,
      breakdown: [
        { label: 'Total Words', current: totalWords, target: config.targetWords, percent: wordPct },
      ],
      config,
    };
  }

  if (config.mode === 'chapters') {
    const remainingChapters = Math.max(0, config.targetChapters - currentChapterNum);
    return {
      percent: chapterPct,
      mode: 'chapters',
      modeLabel: 'Chapter Goal',
      headline: `Ch. ${currentChapterNum} / ${config.targetChapters} chapters`,
      detail:
        remainingChapters === 0
          ? 'Chapter target reached'
          : `${remainingChapters} ${remainingChapters === 1 ? 'chapter' : 'chapters'} remaining`,
      remainingEstimate: null,
      draftWords,
      totalWords,
      currentChapterNum,
      breakdown: [
        {
          label: 'Chapters',
          current: currentChapterNum,
          target: config.targetChapters,
          percent: chapterPct,
        },
      ],
      config,
    };
  }

  // 'auto' weighted estimation script combining user's chapter, word, and outline targets
  const outlinePct = plotPct !== null ? Math.round(beatPct * 0.65 + plotPct * 0.35) : beatPct;
  const hasDraftedWords = totalWords > 0;

  let weightedPercent: number;
  const breakdown: ProgressBreakdownItem[] = [];

  if (hasDraftedWords) {
    // Active drafting blend: 45% Chapters + 35% Words + 20% Outline/Plots
    weightedPercent = clampPercent(chapterPct * 0.45 + wordPct * 0.35 + outlinePct * 0.2);
    breakdown.push(
      {
        label: 'Chapters',
        current: currentChapterNum,
        target: config.targetChapters,
        percent: chapterPct,
        weightLabel: '45%',
      },
      {
        label: 'Word Count',
        current: totalWords,
        target: config.targetWords,
        percent: wordPct,
        weightLabel: '35%',
      },
      {
        label: 'Beats & Plots',
        current: story.timeline.length,
        target: config.targetBeats,
        percent: outlinePct,
        weightLabel: '20%',
      }
    );
  } else {
    // Story-bible / chapter tracking blend (no words in Draft Pad yet): 65% Chapters + 35% Outline/Plots
    weightedPercent = clampPercent(chapterPct * 0.65 + outlinePct * 0.35);
    breakdown.push(
      {
        label: 'Chapters',
        current: currentChapterNum,
        target: config.targetChapters,
        percent: chapterPct,
        weightLabel: '65%',
      },
      {
        label: 'Beats & Plots',
        current: story.timeline.length,
        target: config.targetBeats,
        percent: outlinePct,
        weightLabel: '35%',
      }
    );
  }

  return {
    percent: weightedPercent,
    mode: 'auto',
    modeLabel: 'Auto Estimate',
    headline: config.goalLabel?.trim() || `Ch. ${currentChapterNum}/${config.targetChapters} · ${story.timeline.length}/${config.targetBeats} beats`,
    detail: hasDraftedWords
      ? `${totalWords.toLocaleString()}/${config.targetWords.toLocaleString()} words · weighted estimate`
      : 'Estimated from chapter count, timeline beats & resolved plots',
    remainingEstimate: hasDraftedWords ? paceNote : null,
    draftWords,
    totalWords,
    currentChapterNum,
    breakdown,
    config,
  };
}
