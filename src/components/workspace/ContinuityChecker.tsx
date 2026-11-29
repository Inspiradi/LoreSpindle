import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  AlertOctagon,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Radar,
  Info,
} from 'lucide-react';
import type { Character, Story, StyleTemplate } from '../../types/story';

interface ContinuityCheckerProps {
  story: Story;
  template: StyleTemplate;
  onSelectCharacter: (character: Character) => void;
  onNavigateTab: (tab: 'characters' | 'timeline' | 'relationships' | 'plot' | 'lore') => void;
}

type FlagSeverity = 'critical' | 'warning' | 'notice';
type FlagCategory = 'conflicts' | 'plot' | 'cast_world';

interface ContinuityFlag {
  id: string;
  severity: FlagSeverity;
  category: FlagCategory;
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

const SEVERITY_LABEL: Record<FlagSeverity, string> = {
  critical: 'Conflict',
  warning: 'Warning',
  notice: 'Suggestion',
};

export function ContinuityChecker({
  story,
  template,
  onSelectCharacter,
  onNavigateTab,
}: ContinuityCheckerProps) {
  const [expanded, setExpanded] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'all' | FlagCategory>('all');

  const flags = useMemo<ContinuityFlag[]>(() => {
    const issues: ContinuityFlag[] = [];
    const sortedTimeline = [...story.timeline].sort((a, b) => a.order - b.order);
    const currentChapNum = extractChapterNum(story.currentChapter);

    // 1. Deceased / missing / critical characters appearing in later non-Backstory beats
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
          severity: 'critical',
          category: 'conflicts',
          title: `${ch.name} (${ch.presentStatus}) appears in a later beat`,
          detail: `Status was recorded at ${ch.statusUpdatedAt}, yet ${ch.name} is cast in "${laterEvents[0].title}" (${laterEvents[0].timeStamp}). Confirm if this is a flashback or update their status.`,
          actionLabel: 'Inspect Card',
          onAction: () => onSelectCharacter(ch),
        });
      }
    });

    // 2. Open plot lines: overdue, unlinked to cast, or not tied to any draft when drafts exist
    const linkedPlotLineIdsInDrafts = new Set<string>();
    (story.drafts ?? []).forEach((d) => {
      (d.linkedPlotLineIds ?? []).forEach((id) => linkedPlotLineIdsInDrafts.add(id));
    });

    (story.plotLines ?? [])
      .filter((p) => p.status === 'open')
      .forEach((pl) => {
        const openedNum = extractChapterNum(pl.openedIn);
        if (
          currentChapNum !== null &&
          openedNum !== null &&
          currentChapNum - openedNum >= 20
        ) {
          issues.push({
            id: `plot-stale-${pl.id}`,
            severity: 'warning',
            category: 'plot',
            title: `Open thread "${pl.title}" has lingered for ${currentChapNum - openedNum} chapters`,
            detail: `Opened in ${pl.openedIn} while current progress is ${story.currentChapter}. Add a reminder beat or mark it solved once resolved.`,
            actionLabel: 'Open Plot Board',
            onAction: () => onNavigateTab('plot'),
          });
        } else if (pl.relatedCharacterIds.length === 0) {
          issues.push({
            id: `plot-unlinked-${pl.id}`,
            severity: 'notice',
            category: 'plot',
            title: `Open plot line "${pl.title}" has no linked characters`,
            detail: 'Linking involved characters keeps this thread visible during continuity checks and drafting.',
            actionLabel: 'Review Plot',
            onAction: () => onNavigateTab('plot'),
          });
        } else if (
          (story.drafts ?? []).length >= 2 &&
          pl.priority === 'Main Plot' &&
          !linkedPlotLineIdsInDrafts.has(pl.id)
        ) {
          issues.push({
            id: `plot-undrafted-${pl.id}`,
            severity: 'notice',
            category: 'plot',
            title: `Main plot "${pl.title}" isn't linked to any chapter draft yet`,
            detail: 'Link active main plot lines inside your Chapter Draft Pad to track payoff coverage.',
            actionLabel: 'Open Plot Board',
            onAction: () => onNavigateTab('plot'),
          });
        }
      });

    // 3. Mysteries: past planned reveal chapter or missing clue/reveal target
    (story.mysteries ?? [])
      .filter((m) => m.visibility !== 'revealed')
      .forEach((m) => {
        const targetChap = extractChapterNum(m.revealTarget);
        if (
          currentChapNum !== null &&
          targetChap !== null &&
          currentChapNum > targetChap
        ) {
          issues.push({
            id: `mystery-overdue-${m.id}`,
            severity: 'warning',
            category: 'plot',
            title: `Mystery "${m.title}" passed its reveal target (${m.revealTarget})`,
            detail: `Story is now at ${story.currentChapter}, but this secret is still marked "${m.visibility}". Mark it revealed or push back the reveal chapter.`,
            actionLabel: 'Update Mystery',
            onAction: () => onNavigateTab('plot'),
          });
        } else if (!m.surfaceClue.trim() && !m.revealTarget.trim()) {
          issues.push({
            id: `mystery-unplanned-${m.id}`,
            severity: 'notice',
            category: 'plot',
            title: `Hidden mystery "${m.title}" lacks both a clue and reveal target`,
            detail: 'Adding a reader-facing surface clue or target reveal chapter helps prevent forgotten foreshadowing.',
            actionLabel: 'Edit Mysteries',
            onAction: () => onNavigateTab('plot'),
          });
        }
      });

    // 4. Timeline beats using unlisted arcs + empty declared arcs
    const arcSet = new Set(story.arcs);
    const orphanArcEvents = sortedTimeline.filter((ev) => ev.arc && !arcSet.has(ev.arc));
    if (orphanArcEvents.length > 0) {
      issues.push({
        id: 'orphan-arc-events',
        severity: 'warning',
        category: 'conflicts',
        title: `${orphanArcEvents.length} timeline ${orphanArcEvents.length === 1 ? 'beat uses' : 'beats use'} an unlisted ${template.terminology.arcLabel.toLowerCase()}`,
        detail: `"${orphanArcEvents[0].arc}" isn't listed in your story's active ${template.terminology.arcLabel.toLowerCase()} list. Add it or reassign the beat.`,
        actionLabel: 'Open Timeline',
        onAction: () => onNavigateTab('timeline'),
      });
    }

    if (story.arcs.length > 1 && sortedTimeline.length > 0) {
      const usedArcs = new Set(sortedTimeline.map((ev) => ev.arc));
      const emptyArcs = story.arcs.filter((a) => !usedArcs.has(a));
      if (emptyArcs.length > 0) {
        issues.push({
          id: 'empty-arcs',
          severity: 'notice',
          category: 'cast_world',
          title: `${emptyArcs.length} ${template.terminology.arcLabel.toLowerCase()} ${emptyArcs.length === 1 ? 'has' : 'have'} no timeline beats yet`,
          detail: `${emptyArcs.slice(0, 2).join(', ')}${emptyArcs.length > 2 ? ` +${emptyArcs.length - 2} more` : ''} currently have zero plotted scenes.`,
          actionLabel: 'Open Timeline',
          onAction: () => onNavigateTab('timeline'),
        });
      }
    }

    // 5. Orphan cast (0 timeline beats AND 0 relationships) + unmapped leads
    const connectedIds = new Set<string>();
    story.relationships.forEach((r) => {
      connectedIds.add(r.sourceId);
      connectedIds.add(r.targetId);
    });
    const appearedIds = new Set<string>();
    sortedTimeline.forEach((ev) => ev.characterIds.forEach((id) => appearedIds.add(id)));

    const orphanChars = story.characters.filter(
      (c) => !connectedIds.has(c.id) && !appearedIds.has(c.id)
    );
    if (orphanChars.length > 0 && sortedTimeline.length > 0) {
      issues.push({
        id: `orphan-cast-${orphanChars[0].id}`,
        severity: 'notice',
        category: 'cast_world',
        title:
          orphanChars.length === 1
            ? `${orphanChars[0].name} isn't linked to any beat or relationship`
            : `${orphanChars.length} cast members have no timeline beats or relationships`,
        detail: `${orphanChars.slice(0, 3).map((c) => c.name).join(', ')} currently sit outside your timeline and relationship web.`,
        actionLabel: 'Inspect Card',
        onAction: () => onSelectCharacter(orphanChars[0]),
      });
    } else if (story.characters.length >= 2) {
      const isolatedLead = story.characters.find(
        (c) =>
          !connectedIds.has(c.id) &&
          (c.role === 'Protagonist' || c.role === 'Deuteragonist' || c.role === 'Antagonist')
      );
      if (isolatedLead) {
        issues.push({
          id: `isolated-lead-${isolatedLead.id}`,
          severity: 'notice',
          category: 'cast_world',
          title: `Lead character ${isolatedLead.name} has no mapped relationships yet`,
          detail: 'Mapping ties on the Relationship Web helps catch conflicting allegiances during drafting.',
          actionLabel: 'Open Web',
          onAction: () => onNavigateTab('relationships'),
        });
      }
    }

    // 6. Protagonist pacing absence check (absent from last 3 beats when >= 4 beats exist)
    if (sortedTimeline.length >= 4) {
      const lead = story.characters.find((c) => c.role === 'Protagonist');
      if (lead && appearedIds.has(lead.id)) {
        const lastThree = sortedTimeline.slice(-3);
        const presentRecently = lastThree.some((ev) => ev.characterIds.includes(lead.id));
        if (!presentRecently) {
          issues.push({
            id: `protag-gap-${lead.id}`,
            severity: 'notice',
            category: 'conflicts',
            title: `${lead.name} hasn't appeared in the last 3 timeline beats`,
            detail: 'Check the Thread Loom on the Timeline tab to verify this pacing gap is intentional.',
            actionLabel: 'View Thread Loom',
            onAction: () => onNavigateTab('timeline'),
          });
        }
      }
    }

    // 7. Unreferenced lore entries (when story has >= 3 timeline beats)
    if (story.lore.length > 0 && sortedTimeline.length >= 3) {
      const referencedLore = new Set<string>();
      sortedTimeline.forEach((ev) => ev.loreIds.forEach((id) => referencedLore.add(id)));
      const unlinkedLore = story.lore.filter(
        (l) => !referencedLore.has(l.id) && l.relatedCharacterIds.length === 0
      );
      if (unlinkedLore.length > 0) {
        issues.push({
          id: 'unreferenced-lore',
          severity: 'notice',
          category: 'cast_world',
          title: `${unlinkedLore.length} lore ${unlinkedLore.length === 1 ? 'entry isn’t' : 'entries aren’t'} tied to any scene or character`,
          detail: `"${unlinkedLore[0].title}"${unlinkedLore.length > 1 ? ` and ${unlinkedLore.length - 1} more` : ''} exist in your Codex without scene or character links.`,
          actionLabel: 'Open Codex',
          onAction: () => onNavigateTab('lore'),
        });
      }
    }

    // Order by severity: critical -> warning -> notice
    const rank: Record<FlagSeverity, number> = { critical: 0, warning: 1, notice: 2 };
    return issues.sort((a, b) => rank[a.severity] - rank[b.severity]);
  }, [story, template.terminology.arcLabel, onSelectCharacter, onNavigateTab]);

  const criticalCount = flags.filter((f) => f.severity === 'critical').length;
  const warningCount = flags.filter((f) => f.severity === 'warning').length;
  const noticeCount = flags.filter((f) => f.severity === 'notice').length;

  const visibleFlags = useMemo(() => {
    if (activeFilter === 'all') return flags;
    return flags.filter((f) => f.category === activeFilter);
  }, [flags, activeFilter]);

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
          ) : criticalCount > 0 ? (
            <AlertOctagon className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
          ) : warningCount > 0 ? (
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
          ) : (
            <Radar className="w-5 h-5 text-stone-500 dark:text-zinc-400 shrink-0" />
          )}

          <div className="min-w-0">
            <h2 className="font-display text-base sm:text-lg font-semibold text-stone-900 dark:text-zinc-100">
              Continuity &amp; Plot-Hole Radar
            </h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400 truncate">
              {flags.length === 0
                ? 'All 7 local checks clear — cast status, mysteries, arcs, and plot threads are aligned.'
                : [
                    criticalCount > 0 ? `${criticalCount} ${criticalCount === 1 ? 'conflict' : 'conflicts'}` : null,
                    warningCount > 0 ? `${warningCount} ${warningCount === 1 ? 'warning' : 'warnings'}` : null,
                    noticeCount > 0 ? `${noticeCount} ${noticeCount === 1 ? 'suggestion' : 'suggestions'}` : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span
            className={`font-mono tabular-nums text-xs font-semibold ${
              flags.length === 0
                ? 'text-emerald-700 dark:text-emerald-400'
                : criticalCount > 0
                  ? 'text-rose-700 dark:text-rose-400'
                  : warningCount > 0
                    ? 'text-amber-700 dark:text-amber-400'
                    : 'text-stone-600 dark:text-zinc-300'
            }`}
          >
            {flags.length === 0 ? 'All Clear' : `${flags.length} ${flags.length === 1 ? 'note' : 'notes'}`}
          </span>
          {expanded ? (
            <ChevronUp className="w-4 h-4 text-stone-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-stone-400" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="border-t border-stone-200 dark:border-zinc-800">
          {/* Category Filter Controls */}
          {flags.length > 0 && (
            <div className="px-5 sm:px-6 py-2.5 bg-stone-50/70 dark:bg-zinc-900/40 border-b border-stone-100 dark:border-zinc-800/80 flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: `All (${flags.length})` },
                  {
                    id: 'conflicts',
                    label: `Timeline & Status (${flags.filter((f) => f.category === 'conflicts').length})`,
                  },
                  {
                    id: 'plot',
                    label: `Plot & Mysteries (${flags.filter((f) => f.category === 'plot').length})`,
                  },
                  {
                    id: 'cast_world',
                    label: `Cast & World (${flags.filter((f) => f.category === 'cast_world').length})`,
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFilter(tab.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    activeFilter === tab.id
                      ? 'bg-stone-900 text-white dark:bg-zinc-100 dark:text-zinc-950 font-semibold'
                      : 'text-stone-600 dark:text-zinc-400 hover:bg-stone-200/70 dark:hover:bg-zinc-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          <div className="divide-y divide-stone-100 dark:divide-zinc-800/80">
            {visibleFlags.length === 0 ? (
              <div className="px-6 py-5 text-xs text-stone-600 dark:text-zinc-400">
                {flags.length === 0
                  ? 'No deceased/missing character conflicts, overdue mystery reveals, orphan cast, or broken arcs detected.'
                  : 'No radar notes in this category.'}
              </div>
            ) : (
              visibleFlags.map((flag) => (
                <div
                  key={flag.id}
                  className="px-5 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      {flag.severity === 'critical' ? (
                        <AlertOctagon className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
                      ) : flag.severity === 'warning' ? (
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                      ) : (
                        <Info className="w-3.5 h-3.5 text-stone-400 dark:text-zinc-500 shrink-0" />
                      )}
                      <span
                        className={`text-[11px] font-mono font-semibold ${
                          flag.severity === 'critical'
                            ? 'text-rose-700 dark:text-rose-400'
                            : flag.severity === 'warning'
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-stone-500 dark:text-zinc-400'
                        }`}
                      >
                        {SEVERITY_LABEL[flag.severity]}
                      </span>
                      <span aria-hidden="true" className="text-stone-300 dark:text-zinc-700">
                        ·
                      </span>
                      <span className="text-xs sm:text-sm font-semibold text-stone-900 dark:text-zinc-100">
                        {flag.title}
                      </span>
                    </div>
                    <p className="text-xs text-stone-600 dark:text-zinc-400 pl-5 leading-relaxed">
                      {flag.detail}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={flag.onAction}
                    className={`inline-flex items-center gap-1 text-xs font-semibold hover:underline shrink-0 self-start sm:self-center pl-5 sm:pl-0 cursor-pointer whitespace-nowrap ${template.palette.accentTextClass}`}
                  >
                    {flag.actionLabel}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </section>
  );
}
