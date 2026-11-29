import { useState, useEffect, useMemo } from 'react';
import { X, Printer, Download, Eye, EyeOff, FileText } from 'lucide-react';
import type { Story, StyleTemplate } from '../../types/story';
import { countWords, exportStoryMarkdown } from '../../utils/storage';

interface StoryBiblePrintModalProps {
  open: boolean;
  story: Story;
  template: StyleTemplate;
  onClose: () => void;
}

export function StoryBiblePrintModal({
  open,
  story,
  template,
  onClose,
}: StoryBiblePrintModalProps) {
  const [includeSecrets, setIncludeSecrets] = useState(true);
  const [includeDrafts, setIncludeDrafts] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const charNameMap = useMemo(() => {
    const map = new Map<string, string>();
    story.characters.forEach((c) => map.set(c.id, c.name));
    return map;
  }, [story.characters]);

  const timelineByArc = useMemo(() => {
    const sorted = [...story.timeline].sort((a, b) => a.order - b.order);
    const groups: Array<{ arc: string; events: typeof sorted }> = [];
    const knownArcs = new Set<string>();

    story.arcs.forEach((arc) => {
      knownArcs.add(arc);
      const events = sorted.filter((ev) => ev.arc === arc);
      if (events.length > 0) {
        groups.push({ arc, events });
      }
    });

    const ungrouped = sorted.filter((ev) => !knownArcs.has(ev.arc));
    if (ungrouped.length > 0) {
      groups.push({ arc: 'Additional Events', events: ungrouped });
    }
    return groups;
  }, [story.timeline, story.arcs]);

  if (!open) return null;

  const mysteries = story.mysteries ?? [];
  const plotLines = story.plotLines ?? [];
  const drafts = story.drafts ?? [];
  const totalDraftWords = drafts.reduce((sum, d) => sum + countWords(d.content), 0);
  const generatedDate = new Date().toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-stone-950/70 dark:bg-black/80 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="print-bible-modal-title"
      onClick={onClose}
    >
      {/* Non-Printable Toolbar */}
      <div
        className="no-print shrink-0 border-b border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#13161D] px-4 sm:px-6 py-3.5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <h2
              id="print-bible-modal-title"
              className="font-display text-lg font-semibold text-stone-900 dark:text-zinc-100 truncate"
            >
              Story Bible — Print & Export Preview
            </h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400">
              Formatted manuscript edition ready for printing, Save as PDF, or Markdown download.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <label className="inline-flex items-center gap-1.5 text-xs text-stone-700 dark:text-zinc-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includeSecrets}
                onChange={(e) => setIncludeSecrets(e.target.checked)}
                className="rounded border-stone-300 dark:border-zinc-600 accent-stone-900 dark:accent-zinc-100 cursor-pointer"
              />
              {includeSecrets ? (
                <Eye className="w-3.5 h-3.5 text-stone-500" />
              ) : (
                <EyeOff className="w-3.5 h-3.5 text-stone-400" />
              )}
              <span>Secrets</span>
            </label>

            {drafts.length > 0 && (
              <label className="inline-flex items-center gap-1.5 text-xs text-stone-700 dark:text-zinc-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeDrafts}
                  onChange={(e) => setIncludeDrafts(e.target.checked)}
                  className="rounded border-stone-300 dark:border-zinc-600 accent-stone-900 dark:accent-zinc-100 cursor-pointer"
                />
                <FileText className="w-3.5 h-3.5 text-stone-500" />
                <span>Drafts ({drafts.length})</span>
              </label>
            )}

            <button
              type="button"
              onClick={() => exportStoryMarkdown(story, template)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-zinc-700 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Markdown (.md)
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${template.palette.buttonBgClass}`}
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close print preview"
              className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable Paper Preview Area */}
      <div
        className="flex-1 overflow-y-auto p-4 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <article className="print-bible-root max-w-[820px] mx-auto bg-white text-stone-900 rounded-xl shadow-2xl border border-stone-200 overflow-hidden">
          {/* Editorial Genre Accent Strip */}
          <div
            className="h-2.5 w-full"
            style={{ backgroundColor: template.palette.swatchHex }}
            aria-hidden="true"
          />

          <div className="p-6 sm:p-10 md:p-12 space-y-10">
            {/* 1. Title & Metadata Header */}
            <header className="border-b border-stone-200 pb-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
                <span className="inline-flex items-center gap-2 font-semibold uppercase tracking-wider text-stone-700">
                  <span
                    className="w-3 h-2 rounded-xs inline-block"
                    style={{ backgroundColor: template.palette.swatchHex }}
                    aria-hidden="true"
                  />
                  Story Bible · {template.name}
                </span>
                <span className="font-mono tabular-nums">
                  Compiled {generatedDate}
                </span>
              </div>

              <div>
                <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-stone-950">
                  {story.title}
                </h1>
                {story.subtitle && (
                  <p className="mt-2 text-base text-stone-600 leading-relaxed">
                    {story.subtitle}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
                <div className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-2">
                  <div className="text-stone-500">Stage</div>
                  <div className="font-semibold text-stone-900 mt-0.5">{story.status}</div>
                </div>
                <div className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-2">
                  <div className="text-stone-500">Present Progress</div>
                  <div className="font-mono font-semibold text-stone-900 mt-0.5">
                    {story.currentChapter}
                  </div>
                </div>
                <div className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-2">
                  <div className="text-stone-500">Bible Entries</div>
                  <div className="font-mono font-semibold text-stone-900 mt-0.5">
                    {story.characters.length} cast · {story.timeline.length} beats
                  </div>
                </div>
                <div className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-2">
                  <div className="text-stone-500">World & Plots</div>
                  <div className="font-mono font-semibold text-stone-900 mt-0.5">
                    {story.lore.length} lore · {plotLines.length} plots
                  </div>
                </div>
              </div>
            </header>

            {/* 2. Premise & Style Guide */}
            {(story.synopsis || story.writingStyleNotes) && (
              <section className="space-y-4 print-break-avoid">
                <h2 className="font-display text-xl font-semibold text-stone-950 border-b border-stone-200 pb-2">
                  Premise & Continuity Rules
                </h2>
                {story.synopsis && (
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1">
                      Synopsis
                    </h3>
                    <p className="text-sm text-stone-800 leading-relaxed whitespace-pre-wrap">
                      {story.synopsis}
                    </p>
                  </div>
                )}
                {story.writingStyleNotes && (
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1">
                      Writing Style & Tone Rules
                    </h3>
                    <p className="text-sm text-stone-800 leading-relaxed whitespace-pre-wrap">
                      {story.writingStyleNotes}
                    </p>
                  </div>
                )}
              </section>
            )}

            {/* 3. Cast & Present Status */}
            <section className="space-y-4">
              <h2 className="font-display text-xl font-semibold text-stone-950 border-b border-stone-200 pb-2">
                Characters & Present Status ({story.characters.length})
              </h2>
              {story.characters.length === 0 ? (
                <p className="text-sm text-stone-500 italic">No characters recorded yet.</p>
              ) : (
                <div className="space-y-4">
                  {story.characters.map((ch) => (
                    <div
                      key={ch.id}
                      className="print-break-avoid rounded-lg border border-stone-200 p-4 sm:p-5 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3.5 min-w-0">
                          {ch.avatarUrl && (
                            <img
                              src={ch.avatarUrl}
                              alt={ch.name}
                              className="w-12 h-12 rounded-full object-cover border border-stone-200 shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <h3 className="font-display text-lg font-semibold text-stone-950">
                              {ch.name}
                              {ch.alias && (
                                <span className="font-sans text-sm font-normal text-stone-500">
                                  {' '}
                                  — {ch.alias}
                                </span>
                              )}
                            </h3>
                            <p className="text-xs text-stone-600">
                              {ch.role}
                              {ch.currentLocation ? ` · Location: ${ch.currentLocation}` : ''}
                            </p>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="text-xs font-semibold text-stone-900">
                            {ch.presentStatus}
                          </div>
                          {ch.statusUpdatedAt && (
                            <div className="text-[11px] font-mono text-stone-500">
                              As of {ch.statusUpdatedAt}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Template & Custom Attributes */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs border-t border-stone-100 pt-2.5">
                        {template.defaultFields.map((field) => {
                          const val = ch.templateFields[field.key];
                          if (!val) return null;
                          return (
                            <div key={field.key}>
                              <span className="font-semibold text-stone-600">{field.label}:</span>{' '}
                              <span className="text-stone-900">{val}</span>
                            </div>
                          );
                        })}
                        {ch.customAttributes.map((attr) => (
                          <div key={attr.id}>
                            <span className="font-semibold text-stone-600">{attr.label}:</span>{' '}
                            <span className="text-stone-900">{attr.value}</span>
                          </div>
                        ))}
                        {ch.currentGoal && (
                          <div className="sm:col-span-2">
                            <span className="font-semibold text-stone-600">Current Goal:</span>{' '}
                            <span className="text-stone-900">{ch.currentGoal}</span>
                          </div>
                        )}
                      </div>

                      {ch.tags && ch.tags.length > 0 && (
                        <div className="text-[11px] font-mono text-stone-500">
                          {ch.tags.map((t) => `#${t}`).join('  ')}
                        </div>
                      )}

                      {ch.summary && (
                        <p className="text-xs text-stone-700 leading-relaxed whitespace-pre-wrap">
                          {ch.summary}
                        </p>
                      )}

                      {ch.statusHistory && ch.statusHistory.length > 0 && (
                        <div className="border-t border-stone-100 pt-2.5 space-y-1">
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                            Status & Power Progression Log
                          </div>
                          <ul className="space-y-1 text-xs text-stone-700">
                            {ch.statusHistory.map((h) => (
                              <li key={h.id}>
                                <span className="font-mono font-semibold text-stone-900">
                                  {h.chapter}
                                </span>{' '}
                                — <span className="font-medium">{h.status}</span>
                                {h.note ? `: ${h.note}` : ''}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {includeSecrets && ch.secrets && (
                        <div className="rounded-md bg-stone-50 border border-stone-200 px-3 py-2 text-xs">
                          <span className="font-semibold text-stone-800">Author Secrets:</span>{' '}
                          <span className="text-stone-700 whitespace-pre-wrap">{ch.secrets}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* 4. Chronological Timeline */}
            {timelineByArc.length > 0 && (
              <section className="space-y-5">
                <h2 className="font-display text-xl font-semibold text-stone-950 border-b border-stone-200 pb-2">
                  Chronological Timeline ({story.timeline.length})
                </h2>

                {timelineByArc.map((group) => (
                  <div key={group.arc} className="space-y-3">
                    <h3 className="text-sm font-semibold uppercase tracking-wider text-stone-600">
                      {group.arc}
                    </h3>
                    <div className="space-y-3 border-l-2 border-stone-200 pl-4">
                      {group.events.map((ev) => (
                        <div key={ev.id} className="print-break-avoid space-y-1">
                          <div className="flex flex-wrap items-baseline gap-2 text-xs">
                            <span className="font-mono font-semibold text-stone-900">
                              {ev.timeStamp}
                            </span>
                            <span className="text-stone-400">·</span>
                            <span className="text-stone-600">{ev.eventType}</span>
                            {ev.location && (
                              <>
                                <span className="text-stone-400">·</span>
                                <span className="text-stone-600">{ev.location}</span>
                              </>
                            )}
                          </div>
                          <div className="font-semibold text-sm text-stone-950">{ev.title}</div>
                          {ev.summary && (
                            <p className="text-xs text-stone-700 leading-relaxed whitespace-pre-wrap">
                              {ev.summary}
                            </p>
                          )}
                          {ev.statusImpact && (
                            <p className="text-xs font-medium text-stone-800">
                              Status Impact: {ev.statusImpact}
                            </p>
                          )}
                          {ev.characterIds.length > 0 && (
                            <p className="text-[11px] text-stone-500">
                              Involved:{' '}
                              {ev.characterIds
                                .map((id) => charNameMap.get(id))
                                .filter(Boolean)
                                .join(', ')}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </section>
            )}

            {/* 5. Relationships Ledger */}
            {story.relationships.length > 0 && (
              <section className="space-y-4 print-break-avoid">
                <h2 className="font-display text-xl font-semibold text-stone-950 border-b border-stone-200 pb-2">
                  Relationships & Dynamics ({story.relationships.length})
                </h2>
                <div className="divide-y divide-stone-200 border border-stone-200 rounded-lg overflow-hidden">
                  {story.relationships.map((rel) => {
                    const source = charNameMap.get(rel.sourceId) ?? 'Unknown';
                    const target = charNameMap.get(rel.targetId) ?? 'Unknown';
                    return (
                      <div key={rel.id} className="p-3.5 text-xs space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-stone-950">
                            {source} {rel.directional ? '→' : '↔'} {target}
                          </span>
                          <span className="font-mono text-stone-600">
                            {rel.type} · {rel.standing}
                            {rel.sinceChapter ? ` · Since ${rel.sinceChapter}` : ''}
                          </span>
                        </div>
                        {rel.description && (
                          <p className="text-stone-700 leading-relaxed">{rel.description}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* 6. Mysteries & Plot Lines */}
            {(plotLines.length > 0 || (includeSecrets && mysteries.length > 0)) && (
              <section className="space-y-5">
                <h2 className="font-display text-xl font-semibold text-stone-950 border-b border-stone-200 pb-2">
                  Plot Lines {includeSecrets && mysteries.length > 0 ? '& Hidden Mysteries' : ''}
                </h2>

                {plotLines.length > 0 && (
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Tracked Plot Threads ({plotLines.length})
                    </h3>
                    <div className="space-y-2.5">
                      {plotLines.map((pl) => (
                        <div
                          key={pl.id}
                          className="print-break-avoid rounded-lg border border-stone-200 p-3.5 text-xs space-y-1"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-stone-950">
                              [{pl.status === 'solved' ? 'SOLVED' : 'OPEN'}] {pl.title}
                            </span>
                            <span className="font-mono text-stone-500">
                              {pl.priority} · Opened {pl.openedIn || '—'}
                              {pl.resolvedIn ? ` · Resolved ${pl.resolvedIn}` : ''}
                            </span>
                          </div>
                          {pl.setupDetails && (
                            <p className="text-stone-700 leading-relaxed">{pl.setupDetails}</p>
                          )}
                          {pl.resolutionDetails && (
                            <p className="text-stone-800 font-medium">
                              Resolution: {pl.resolutionDetails}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {includeSecrets && mysteries.length > 0 && (
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Known & Hidden Mysteries ({mysteries.length})
                    </h3>
                    <div className="space-y-2.5">
                      {mysteries.map((m) => (
                        <div
                          key={m.id}
                          className="print-break-avoid rounded-lg border border-stone-200 bg-stone-50/70 p-3.5 text-xs space-y-1.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-stone-950">{m.title}</span>
                            <span className="font-mono uppercase text-[10px] text-stone-600">
                              {m.visibility}
                            </span>
                          </div>
                          {m.surfaceClue && (
                            <p className="text-stone-700">
                              <span className="font-semibold text-stone-800">Reader Sees:</span>{' '}
                              {m.surfaceClue}
                            </p>
                          )}
                          {m.hiddenTruth && (
                            <p className="text-stone-800">
                              <span className="font-semibold text-stone-950">Hidden Truth:</span>{' '}
                              {m.hiddenTruth}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* 7. Worldbuilding & Lore Codex */}
            {story.lore.length > 0 && (
              <section className="space-y-4">
                <h2 className="font-display text-xl font-semibold text-stone-950 border-b border-stone-200 pb-2">
                  Worldbuilding & Lore Codex ({story.lore.length})
                </h2>
                <div className="space-y-3.5">
                  {story.lore.map((entry) => (
                    <div
                      key={entry.id}
                      className="print-break-avoid rounded-lg border border-stone-200 p-4 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-semibold text-sm text-stone-950">{entry.title}</h3>
                        <span className="text-[11px] font-mono text-stone-500">
                          {entry.category}
                        </span>
                      </div>
                      {entry.subtitle && (
                        <p className="text-xs italic text-stone-600">{entry.subtitle}</p>
                      )}
                      {entry.tags && entry.tags.length > 0 && (
                        <div className="text-[11px] font-mono text-stone-500">
                          {entry.tags.map((t) => `#${t}`).join('  ')}
                        </div>
                      )}
                      {entry.summary && (
                        <p className="text-xs text-stone-800 leading-relaxed whitespace-pre-wrap">
                          {entry.summary}
                        </p>
                      )}
                      {entry.details && (
                        <p className="text-xs text-stone-700 leading-relaxed whitespace-pre-wrap pt-1 border-t border-stone-100">
                          {entry.details}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* 8. Optional Chapter Drafts */}
            {includeDrafts && drafts.length > 0 && (
              <section className="space-y-5">
                <div className="flex items-baseline justify-between gap-2 border-b border-stone-200 pb-2">
                  <h2 className="font-display text-xl font-semibold text-stone-950">
                    Chapter Drafts ({drafts.length})
                  </h2>
                  <span className="text-xs font-mono text-stone-500">
                    {totalDraftWords.toLocaleString()} words total
                  </span>
                </div>
                <div className="space-y-6">
                  {drafts.map((draft) => (
                    <div key={draft.id} className="space-y-2 border-b border-stone-100 pb-6 last:border-b-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-display text-lg font-semibold text-stone-950">
                          {draft.chapterLabel ? `${draft.chapterLabel} — ` : ''}
                          {draft.title || 'Untitled Draft'}
                        </h3>
                        <span className="text-xs font-mono text-stone-500">
                          {countWords(draft.content).toLocaleString()} words
                        </span>
                      </div>
                      <div className="text-sm text-stone-800 leading-7 whitespace-pre-wrap font-serif">
                        {draft.content || 'No draft text written yet.'}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <footer className="pt-6 border-t border-stone-200 flex items-center justify-between text-[11px] text-stone-400">
              <span>Compiled with LoreSpindle</span>
              <span>{story.title}</span>
            </footer>
          </div>
        </article>
      </div>
    </div>
  );
}
