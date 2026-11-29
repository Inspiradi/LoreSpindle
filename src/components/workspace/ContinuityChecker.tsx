import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import type { Character, Story, StyleTemplate } from '../../types/story';

interface ContinuityCheckerProps {
  story: Story;
  template: StyleTemplate;
  onSelectCharacter: (character: Character) => void;
  onNavigateTab: (tab: 'characters' | 'timeline' | 'relationships' | 'plot' | 'lore') => void;
}

interface ContinuityFlag {
  id: string;
  severity: 'warning' | 'notice';
  title: string;
  detail: string;
  actionLabel: string;
  onAction: () => void;
}

const ABSENT_STATUS_KEYWORDS = [
  'deceased',
  'dead',
  'killed',
  'fallen',
  'missing',
  'vanished',
  'sealed',
  'imprisoned',
  'comatose',
  'unconscious',
];

function extractChapterNum(label?: string): number | null {
  if (!label) return null;
  const match = label.match(/\d+/);
  return match ? Number(match[0]) : null;
}

export function ContinuityChecker({
  story,
  template,
  onSelectCharacter,
  onNavigateTab,
}: ContinuityCheckerProps) {
  const [expanded, setExpanded] = useState(false);

  const flags = useMemo<ContinuityFlag[]>(() => {
    const issues: ContinuityFlag[] = [];
    const sortedTimeline = [...story.timeline].sort((a, b) => a.order - b.order);

    // 1. Check characters with deceased/missing/sealed status appearing in later timeline beats
    story.characters.forEach((ch) => {
      const statusLower = ch.presentStatus.toLowerCase();
      const isAbsent =
        ch.statusTone === 'critical' ||
        ABSENT_STATUS_KEYWORDS.some((kw) => statusLower.includes(kw));
      if (!isAbsent) return;

      const statusChap = extractChapterNum(ch.statusUpdatedAt);
      const laterEvents = sortedTimeline.filter((ev) => {
        if (!ev.characterIds.includes(ch.id)) return false;
        if (ev.eventType === 'Backstory') return false;
        const evChap = extractChapterNum(ev.timeStamp);
        if (statusChap !== null && evChap !== null) {
          return evChap > statusChap;
        }
        return false;
      });

      if (laterEvents.length > 0) {
        issues.push({
          id: `char-later-${ch.id}`,
          severity: 'warning',
          title: `${ch.name} (${ch.presentStatus}) appears in a later beat`,
          detail: `Status was set as of ${ch.statusUpdatedAt}, yet ${ch.name} is linked to "${laterEvents[0].title}" (${laterEvents[0].timeStamp}). Confirm if this is a flashback or needs a status update.`,
          actionLabel: 'Inspect Card',
          onAction: () => onSelectCharacter(ch),
        });
      }
    });

    // 2. Open plot lines with no linked characters or long overdue
    const currentChapNum = extractChapterNum(story.currentChapter);
    (story.plotLines ?? [])
      .filter((p) => p.status === 'open')
      .forEach((pl) => {
        const openedNum = extractChapterNum(pl.openedIn);
        if (
          currentChapNum !== null &&
          openedNum !== null &&
          currentChapNum - openedNum >= 25
        ) {
          issues.push({
            id: `plot-stale-${pl.id}`,
            severity: 'notice',
            title: `Open thread "${pl.title}" has been open for ${currentChapNum - openedNum} chapters`,
            detail: `Opened in ${pl.openedIn} (present progress: ${story.currentChapter}). Consider weaving in a reminder beat or marking it solved once resolved.`,
            actionLabel: 'Open Plot Board',
            onAction: () => onNavigateTab('plot'),
          });
        } else if (pl.relatedCharacterIds.length === 0) {
          issues.push({
            id: `plot-unlinked-${pl.id}`,
            severity: 'notice',
            title: `Open plot line "${pl.title}" has no linked characters`,
            detail: 'Link involved characters so this thread shows up cleanly in your story audit.',
            actionLabel: 'Review Plot',
            onAction: () => onNavigateTab('plot'),
          });
        }
      });

    // 3. Hidden mysteries with no surface clue or planned reveal target
    (story.mysteries ?? [])
      .filter((m) => m.visibility !== 'revealed')
      .forEach((m) => {
        if (!m.surfaceClue.trim() && !m.revealTarget.trim()) {
          issues.push({
            id: `mystery-unplanned-${m.id}`,
            severity: 'notice',
            title: `Hidden mystery "${m.title}" lacks a clue or reveal target`,
            detail: 'Adding a reader-facing clue or target chapter helps prevent forgotten foreshadowing.',
            actionLabel: 'Edit Mysteries',
            onAction: () => onNavigateTab('plot'),
          });
        }
      });

    // 4. Timeline beats belonging to arcs not listed in story.arcs
    const arcSet = new Set(story.arcs);
    const orphanArcEvents = sortedTimeline.filter((ev) => ev.arc && !arcSet.has(ev.arc));
    if (orphanArcEvents.length > 0) {
      issues.push({
        id: 'orphan-arc-events',
        severity: 'warning',
        title: `${orphanArcEvents.length} timeline ${orphanArcEvents.length === 1 ? 'beat uses' : 'beats use'} an unlisted arc`,
        detail: `Arc "${orphanArcEvents[0].arc}" isn't in your active ${template.terminology.arcLabel.toLowerCase()} list. Add it or reassign the beat on the Timeline tab.`,
        actionLabel: 'Open Timeline',
        onAction: () => onNavigateTab('timeline'),
      });
    }

    // 5. Characters with no status update chapter or no relationships yet (only when cast >= 2)
    if (story.characters.length >= 2) {
      const connectedIds = new Set<string>();
      story.relationships.forEach((r) => {
        connectedIds.add(r.sourceId);
        connectedIds.add(r.targetId);
      });
      const isolated = story.characters.filter(
        (c) => !connectedIds.has(c.id) && (c.role === 'Protagonist' || c.role === 'Deuteragonist' || c.role === 'Antagonist')
      );
      if (isolated.length > 0) {
        issues.push({
          id: `isolated-leads-${isolated[0].id}`,
          severity: 'notice',
          title: `Lead character ${isolated[0].name} has no mapped relationships yet`,
          detail: 'Mapping ties on the Relationship Web helps catch conflicting allegiances during drafting.',
          actionLabel: 'Open Web',
          onAction: () => onNavigateTab('relationships'),
        });
      }
    }

    return issues;
  }, [story, template.terminology.arcLabel, onSelectCharacter, onNavigateTab]);

  const warningCount = flags.filter((f) => f.severity === 'warning').length;

  return (
    <section className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-stone-50/70 dark:hover:bg-zinc-900/40 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          {flags.length === 0 ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          ) : warningCount > 0 ? (
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
          ) : (
            <ShieldAlert className="w-5 h-5 text-stone-500 dark:text-zinc-400 shrink-0" />
          )}
          <div className="min-w-0">
            <h2 className="font-display text-base sm:text-lg font-semibold text-stone-900 dark:text-zinc-100">
              Local Continuity Checker
            </h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400 truncate">
              {flags.length === 0
                ? 'All local checks clear — cast status, arcs, and open plot threads look aligned.'
                : `${flags.length} continuity ${flags.length === 1 ? 'note' : 'notes'} detected across your timeline, cast, and plot lines.`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`font-mono tabular-nums text-xs font-semibold ${
              flags.length === 0
                ? 'text-emerald-700 dark:text-emerald-400'
                : warningCount > 0
                  ? 'text-amber-700 dark:text-amber-400'
                  : 'text-stone-600 dark:text-zinc-300'
            }`}
          >
            {flags.length === 0 ? 'Clear' : `${flags.length} ${flags.length === 1 ? 'item' : 'items'}`}
          </span>
          {expanded ? (
            <ChevronUp className="w-4 h-4 text-stone-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-stone-400" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="border-t border-stone-200 dark:border-zinc-800 divide-y divide-stone-100 dark:divide-zinc-800/80">
          {flags.length === 0 ? (
            <div className="px-6 py-5 text-xs text-stone-600 dark:text-zinc-400">
              No deceased/missing character conflicts, unlisted arcs, or forgotten plot lines detected.
            </div>
          ) : (
            flags.map((flag) => (
              <div
                key={flag.id}
                className="px-5 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        flag.severity === 'warning'
                          ? 'bg-amber-500'
                          : 'bg-stone-400 dark:bg-zinc-500'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="text-xs sm:text-sm font-semibold text-stone-900 dark:text-zinc-100">
                      {flag.title}
                    </span>
                  </div>
                  <p className="text-xs text-stone-600 dark:text-zinc-400 pl-4 leading-relaxed">
                    {flag.detail}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={flag.onAction}
                  className={`inline-flex items-center gap-1 text-xs font-semibold hover:underline shrink-0 self-start sm:self-center pl-4 sm:pl-0 cursor-pointer whitespace-nowrap ${template.palette.accentTextClass}`}
                >
                  {flag.actionLabel}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </section>
  );
}
