import { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { BarChart3, Hash, TrendingUp } from 'lucide-react';
import type { Story, StyleTemplate } from '../../types/story';
import { normalizeWritingGoal } from '../../utils/storage';

interface StoryAnalyticsProps {
  story: Story;
  template: StyleTemplate;
}

interface ArcDatum {
  arc: string;
  shortArc: string;
  uniqueCharacters: number;
  appearances: number;
  eventCount: number;
  characterNames: string[];
}

interface TagDatum {
  tag: string;
  loreCount: number;
  charCount: number;
  total: number;
}

interface ProjectionPoint {
  index: number;
  label: string;
  actualBeats: number | null;
  projectedBeats: number;
  isProjected: boolean;
}

export function StoryAnalytics({ story, template }: StoryAnalyticsProps) {
  const arcSvgRef = useRef<SVGSVGElement | null>(null);
  const tagSvgRef = useRef<SVGSVGElement | null>(null);
  const projSvgRef = useRef<SVGSVGElement | null>(null);

  const [hoveredArc, setHoveredArc] = useState<ArcDatum | null>(null);
  const [hoveredTag, setHoveredTag] = useState<TagDatum | null>(null);
  const [hoveredProj, setHoveredProj] = useState<ProjectionPoint | null>(null);

  // 1. Character distribution across arcs
  const arcData = useMemo<ArcDatum[]>(() => {
    const charNameById = new Map(story.characters.map((c) => [c.id, c.name]));
    const orderedArcs = [...story.arcs];
    story.timeline.forEach((ev) => {
      if (ev.arc && !orderedArcs.includes(ev.arc)) orderedArcs.push(ev.arc);
    });
    if (orderedArcs.length === 0) return [];

    return orderedArcs.map((arc, idx) => {
      const eventsInArc = story.timeline.filter((e) => e.arc === arc);
      const uniqueIds = new Set<string>();
      let appearances = 0;
      eventsInArc.forEach((ev) => {
        ev.characterIds.forEach((cid) => {
          if (charNameById.has(cid)) {
            uniqueIds.add(cid);
            appearances += 1;
          }
        });
      });

      const shortArc =
        arc.length > 14 ? `Arc ${idx + 1}` : arc;

      return {
        arc,
        shortArc,
        uniqueCharacters: uniqueIds.size,
        appearances,
        eventCount: eventsInArc.length,
        characterNames: Array.from(uniqueIds)
          .map((id) => charNameById.get(id) ?? '')
          .filter(Boolean),
      };
    });
  }, [story.arcs, story.timeline, story.characters]);

  // 2. Lore & Character tag usage frequency
  const tagData = useMemo<TagDatum[]>(() => {
    const counts = new Map<string, TagDatum>();
    const bump = (raw: string, source: 'lore' | 'char') => {
      const key = raw.toLowerCase();
      const existing = counts.get(key);
      if (existing) {
        if (source === 'lore') existing.loreCount += 1;
        else existing.charCount += 1;
        existing.total += 1;
      } else {
        counts.set(key, {
          tag: raw,
          loreCount: source === 'lore' ? 1 : 0,
          charCount: source === 'char' ? 1 : 0,
          total: 1,
        });
      }
    };

    story.lore.forEach((entry) => (entry.tags ?? []).forEach((t) => bump(t, 'lore')));
    story.characters.forEach((ch) => (ch.tags ?? []).forEach((t) => bump(t, 'char')));

    return Array.from(counts.values())
      .sort((a, b) => b.total - a.total || b.loreCount - a.loreCount || a.tag.localeCompare(b.tag))
      .slice(0, 8);
  }, [story.lore, story.characters]);

  // 3. Projected timeline completion across arcs & plot lines
  const projectionStats = useMemo(() => {
    const totalArcs = Math.max(story.arcs.length, 1);
    const totalEvents = story.timeline.length;
    const populatedArcs = story.arcs.filter((arc) =>
      story.timeline.some((ev) => ev.arc === arc)
    ).length;

    const plotLines = story.plotLines ?? [];
    const solvedPlots = plotLines.filter((p) => p.status === 'solved').length;
    const plotRatio = plotLines.length > 0 ? solvedPlots / plotLines.length : populatedArcs / totalArcs;

    const avgBeatsPerActiveArc = Math.max(
      2,
      Math.round(totalEvents / Math.max(populatedArcs, 1))
    );
    const targetTotalBeats = Math.max(totalEvents + 2, totalArcs * avgBeatsPerActiveArc);

    const points: ProjectionPoint[] = [];
    let cumulative = 0;
    const arcsToPlot = story.arcs.length > 0 ? story.arcs : ['Arc 1', 'Arc 2', 'Arc 3'];

    // Determine last populated arc index
    let lastPopulatedIdx = -1;
    arcsToPlot.forEach((arc, i) => {
      if (story.timeline.some((e) => e.arc === arc)) lastPopulatedIdx = i;
    });

    arcsToPlot.forEach((arc, idx) => {
      const count = story.timeline.filter((e) => e.arc === arc).length;
      const isFuture = idx > lastPopulatedIdx;
      if (!isFuture) {
        cumulative += count;
      }
      const projectedCum = isFuture
        ? cumulative + (idx - lastPopulatedIdx) * avgBeatsPerActiveArc
        : cumulative;

      points.push({
        index: idx + 1,
        label: `A${idx + 1}`,
        actualBeats: isFuture ? null : cumulative,
        projectedBeats: Math.max(projectedCum, idx === arcsToPlot.length - 1 ? targetTotalBeats : projectedCum),
        isProjected: isFuture,
      });
    });

    const stageWeight: Record<Story['status'], number> = {
      Outlining: 0.25,
      Drafting: 0.55,
      Revising: 0.85,
      Completed: 1,
    };
    const beatRatio = Math.min(1, totalEvents / Math.max(targetTotalBeats, 1));
    const completionPct =
      story.status === 'Completed'
        ? 100
        : Math.round((beatRatio * 0.5 + plotRatio * 0.3 + stageWeight[story.status] * 0.2) * 100);

    const goal = normalizeWritingGoal(story.writingGoal);
    const recentLogs = [...goal.history, { date: goal.lastLogDate, words: goal.todayWords, target: goal.dailyTarget }].filter(
      (d) => d.words > 0
    );
    const avgDailyWords =
      recentLogs.length > 0
        ? Math.round(recentLogs.reduce((acc, d) => acc + d.words, 0) / recentLogs.length)
        : goal.dailyTarget;

    return {
      points,
      completionPct: Math.min(100, Math.max(5, completionPct)),
      populatedArcs,
      totalArcs,
      solvedPlots,
      totalPlots: plotLines.length,
      targetTotalBeats,
      avgDailyWords,
    };
  }, [story]);

  // D3 Render #1: Character Distribution Across Arcs
  useEffect(() => {
    const svgEl = arcSvgRef.current;
    if (!svgEl) return;
    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    if (arcData.length === 0) return;

    const width = 420;
    const height = 220;
    const margin = { top: 18, right: 16, bottom: 34, left: 32 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3
      .scaleBand<string>()
      .domain(arcData.map((d) => d.shortArc))
      .range([0, innerW])
      .padding(0.28);

    const maxVal = Math.max(
      3,
      d3.max(arcData, (d) => Math.max(d.uniqueCharacters, d.appearances)) ?? 3
    );

    const y = d3.scaleLinear().domain([0, maxVal]).nice().range([innerH, 0]);

    // Subtle horizontal gridlines
    g.append('g')
      .attr('class', 'stroke-stone-200/80 dark:stroke-zinc-800')
      .selectAll('line')
      .data(y.ticks(4))
      .join('line')
      .attr('x1', 0)
      .attr('x2', innerW)
      .attr('y1', (d) => y(d))
      .attr('y2', (d) => y(d))
      .attr('stroke-dasharray', '2 3');

    // Y axis
    const yAxis = g.append('g').call(d3.axisLeft(y).ticks(4).tickSize(0).tickFormat(d3.format('d')));
    yAxis.select('.domain').remove();
    yAxis
      .selectAll('text')
      .attr('class', 'fill-stone-400 dark:fill-zinc-500 text-[10px] font-mono');

    // X axis
    const xAxis = g
      .append('g')
      .attr('transform', `translate(0,${innerH})`)
      .call(d3.axisBottom(x).tickSize(0));
    xAxis.select('.domain').attr('class', 'stroke-stone-200 dark:stroke-zinc-800');
    xAxis
      .selectAll('text')
      .attr('dy', '1.15em')
      .attr('class', 'fill-stone-600 dark:fill-zinc-400 text-[10px] font-medium');

    const subW = Math.max(10, x.bandwidth() / 2 - 2);

    // Bars: Unique Characters (primary accent)
    g.selectAll('rect.bar-unique')
      .data(arcData)
      .join('rect')
      .attr('class', 'bar-unique cursor-pointer transition-opacity')
      .attr('x', (d) => (x(d.shortArc) ?? 0))
      .attr('y', (d) => y(d.uniqueCharacters))
      .attr('width', subW)
      .attr('height', (d) => Math.max(2, innerH - y(d.uniqueCharacters)))
      .attr('rx', 3)
      .attr('fill', template.palette.swatchHex)
      .on('mouseenter', (_, d) => setHoveredArc(d))
      .on('mouseleave', () => setHoveredArc(null));

    // Bars: Total Appearances (lighter accent tint)
    g.selectAll('rect.bar-app')
      .data(arcData)
      .join('rect')
      .attr('class', 'bar-app cursor-pointer transition-opacity')
      .attr('x', (d) => (x(d.shortArc) ?? 0) + subW + 4)
      .attr('y', (d) => y(d.appearances))
      .attr('width', subW)
      .attr('height', (d) => Math.max(2, innerH - y(d.appearances)))
      .attr('rx', 3)
      .attr('fill', template.palette.darkSwatchHex)
      .attr('opacity', 0.65)
      .on('mouseenter', (_, d) => setHoveredArc(d))
      .on('mouseleave', () => setHoveredArc(null));

    // Value labels above unique bars
    g.selectAll('text.val-label')
      .data(arcData)
      .join('text')
      .attr('class', 'fill-stone-500 dark:fill-zinc-400 text-[9px] font-mono')
      .attr('text-anchor', 'middle')
      .attr('x', (d) => (x(d.shortArc) ?? 0) + subW / 2)
      .attr('y', (d) => y(d.uniqueCharacters) - 4)
      .text((d) => (d.uniqueCharacters > 0 ? String(d.uniqueCharacters) : ''));
  }, [arcData, template.palette.swatchHex, template.palette.darkSwatchHex]);

  // D3 Render #2: Lore & Cast Tag Usage Frequency (Horizontal Stacked Bars)
  useEffect(() => {
    const svgEl = tagSvgRef.current;
    if (!svgEl) return;
    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    if (tagData.length === 0) return;

    const width = 420;
    const height = Math.max(180, tagData.length * 26 + 24);
    const margin = { top: 8, right: 34, bottom: 16, left: 108 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    svg.attr('viewBox', `0 0 ${width} ${height}`);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const y = d3
      .scaleBand<string>()
      .domain(tagData.map((d) => d.tag))
      .range([0, innerH])
      .padding(0.32);

    const maxTotal = Math.max(2, d3.max(tagData, (d) => d.total) ?? 2);
    const x = d3.scaleLinear().domain([0, maxTotal]).range([0, innerW]);

    // Tag labels on left
    g.selectAll('text.tag-name')
      .data(tagData)
      .join('text')
      .attr('class', 'fill-stone-700 dark:fill-zinc-300 text-[10px] font-mono')
      .attr('x', -8)
      .attr('y', (d) => (y(d.tag) ?? 0) + y.bandwidth() / 2 + 3.5)
      .attr('text-anchor', 'end')
      .text((d) => `#${d.tag.length > 13 ? `${d.tag.slice(0, 12)}…` : d.tag}`);

    // Track background
    g.selectAll('rect.tag-track')
      .data(tagData)
      .join('rect')
      .attr('class', 'fill-stone-100 dark:fill-zinc-800/70')
      .attr('x', 0)
      .attr('y', (d) => y(d.tag) ?? 0)
      .attr('width', innerW)
      .attr('height', y.bandwidth())
      .attr('rx', 3);

    // Lore count segment (solid primary swatch)
    g.selectAll('rect.tag-lore')
      .data(tagData)
      .join('rect')
      .attr('class', 'cursor-pointer')
      .attr('x', 0)
      .attr('y', (d) => y(d.tag) ?? 0)
      .attr('width', (d) => x(d.loreCount))
      .attr('height', y.bandwidth())
      .attr('rx', 3)
      .attr('fill', template.palette.swatchHex)
      .on('mouseenter', (_, d) => setHoveredTag(d))
      .on('mouseleave', () => setHoveredTag(null));

    // Character count segment (secondary accent swatch)
    g.selectAll('rect.tag-char')
      .data(tagData)
      .join('rect')
      .attr('class', 'cursor-pointer')
      .attr('x', (d) => x(d.loreCount))
      .attr('y', (d) => y(d.tag) ?? 0)
      .attr('width', (d) => x(d.charCount))
      .attr('height', y.bandwidth())
      .attr('rx', 3)
      .attr('fill', template.palette.darkSwatchHex)
      .attr('opacity', 0.65)
      .on('mouseenter', (_, d) => setHoveredTag(d))
      .on('mouseleave', () => setHoveredTag(null));

    // Total counts on right
    g.selectAll('text.tag-count')
      .data(tagData)
      .join('text')
      .attr('class', 'fill-stone-500 dark:fill-zinc-400 text-[10px] font-mono')
      .attr('x', (d) => x(d.total) + 6)
      .attr('y', (d) => (y(d.tag) ?? 0) + y.bandwidth() / 2 + 3.5)
      .text((d) => String(d.total));
  }, [tagData, template.palette.swatchHex, template.palette.darkSwatchHex]);

  // D3 Render #3: Projected Timeline Completion Curve
  useEffect(() => {
    const svgEl = projSvgRef.current;
    if (!svgEl) return;
    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    const pts = projectionStats.points;
    if (pts.length === 0) return;

    const width = 420;
    const height = 220;
    const margin = { top: 18, right: 20, bottom: 34, left: 34 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const defs = svg.append('defs');
    const gradId = `proj-grad-${story.id}`;
    const grad = defs
      .append('linearGradient')
      .attr('id', gradId)
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');
    grad.append('stop').attr('offset', '0%').attr('stop-color', template.palette.swatchHex).attr('stop-opacity', 0.3);
    grad.append('stop').attr('offset', '100%').attr('stop-color', template.palette.swatchHex).attr('stop-opacity', 0.02);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3
      .scalePoint<string>()
      .domain(pts.map((p) => p.label))
      .range([0, innerW])
      .padding(0.2);

    const maxY = Math.max(
      4,
      d3.max(pts, (p) => Math.max(p.actualBeats ?? 0, p.projectedBeats)) ?? 4
    );
    const y = d3.scaleLinear().domain([0, maxY]).nice().range([innerH, 0]);

    // Gridlines
    g.append('g')
      .attr('class', 'stroke-stone-200/80 dark:stroke-zinc-800')
      .selectAll('line')
      .data(y.ticks(4))
      .join('line')
      .attr('x1', 0)
      .attr('x2', innerW)
      .attr('y1', (d) => y(d))
      .attr('y2', (d) => y(d))
      .attr('stroke-dasharray', '2 3');

    const yAxis = g.append('g').call(d3.axisLeft(y).ticks(4).tickSize(0).tickFormat(d3.format('d')));
    yAxis.select('.domain').remove();
    yAxis.selectAll('text').attr('class', 'fill-stone-400 dark:fill-zinc-500 text-[10px] font-mono');

    const xAxis = g
      .append('g')
      .attr('transform', `translate(0,${innerH})`)
      .call(d3.axisBottom(x).tickSize(0));
    xAxis.select('.domain').attr('class', 'stroke-stone-200 dark:stroke-zinc-800');
    xAxis
      .selectAll('text')
      .attr('dy', '1.15em')
      .attr('class', 'fill-stone-600 dark:fill-zinc-400 text-[10px] font-mono');

    // Projected trajectory dashed line across all arcs
    const projLine = d3
      .line<ProjectionPoint>()
      .x((d) => x(d.label) ?? 0)
      .y((d) => y(d.projectedBeats))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(pts)
      .attr('fill', 'none')
      .attr('stroke', template.palette.darkSwatchHex)
      .attr('stroke-width', 1.8)
      .attr('stroke-dasharray', '5 4')
      .attr('opacity', 0.8)
      .attr('d', projLine);

    // Recorded actual progress area & solid line
    const actualPts = pts.filter((p) => p.actualBeats !== null);
    if (actualPts.length > 0) {
      const areaGen = d3
        .area<ProjectionPoint>()
        .x((d) => x(d.label) ?? 0)
        .y0(innerH)
        .y1((d) => y(d.actualBeats ?? 0))
        .curve(d3.curveMonotoneX);

      const lineGen = d3
        .line<ProjectionPoint>()
        .x((d) => x(d.label) ?? 0)
        .y((d) => y(d.actualBeats ?? 0))
        .curve(d3.curveMonotoneX);

      g.append('path').datum(actualPts).attr('fill', `url(#${gradId})`).attr('d', areaGen);

      g.append('path')
        .datum(actualPts)
        .attr('fill', 'none')
        .attr('stroke', template.palette.swatchHex)
        .attr('stroke-width', 2.4)
        .attr('d', lineGen);
    }

    // Interactive nodes
    g.selectAll('circle.proj-node')
      .data(pts)
      .join('circle')
      .attr('class', 'proj-node cursor-pointer')
      .attr('cx', (d) => x(d.label) ?? 0)
      .attr('cy', (d) => y(d.actualBeats !== null ? d.actualBeats : d.projectedBeats))
      .attr('r', 4.5)
      .attr('fill', (d) =>
        d.isProjected ? '#FFFFFF' : template.palette.swatchHex
      )
      .attr('stroke', (d) =>
        d.isProjected ? template.palette.darkSwatchHex : '#FFFFFF'
      )
      .attr('stroke-width', 2)
      .on('mouseenter', (_, d) => setHoveredProj(d))
      .on('mouseleave', () => setHoveredProj(null));
  }, [projectionStats, story.id, template.palette.swatchHex, template.palette.darkSwatchHex]);

  return (
    <section
      aria-label="Story Analytics Dashboard"
      className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white/95 dark:bg-[#13161D]/95 backdrop-blur-xs overflow-hidden"
    >
      <div className="px-6 py-4 border-b border-stone-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-stone-900 dark:text-zinc-100">
            Story Analytics
          </h2>
          <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
            Live D3.js telemetry of cast presence across arcs, lore & character tag frequency, and projected timeline completion.
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono tabular-nums text-stone-600 dark:text-zinc-300 shrink-0">
          <span>
            Est. Completion:{' '}
            <strong className={template.palette.accentTextClass}>
              {projectionStats.completionPct}%
            </strong>
          </span>
          <span className="text-stone-300 dark:text-zinc-700">·</span>
          <span>
            Arcs Active: {projectionStats.populatedArcs}/{projectionStats.totalArcs}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-stone-200 dark:divide-zinc-800">
        {/* Card 1: Character Distribution Across Arcs */}
        <div className="p-5 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-stone-800 dark:text-zinc-200 inline-flex items-center gap-1.5">
                <BarChart3 className="w-3.5 h-3.5 text-stone-400" />
                Character Distribution by Arc
              </h3>
              <div className="flex items-center gap-2 text-[10px] text-stone-500 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1">
                  <span
                    className="w-2 h-2 rounded-xs"
                    style={{ backgroundColor: template.palette.swatchHex }}
                  />
                  Cast
                </span>
                <span className="inline-flex items-center gap-1">
                  <span
                    className="w-2 h-2 rounded-xs opacity-65"
                    style={{ backgroundColor: template.palette.darkSwatchHex }}
                  />
                  Scenes
                </span>
              </div>
            </div>

            {arcData.length === 0 ? (
              <p className="text-xs text-stone-400 dark:text-zinc-500 py-14 text-center">
                Add arcs and timeline beats to visualize cast distribution.
              </p>
            ) : (
              <svg
                ref={arcSvgRef}
                viewBox="0 0 420 220"
                className="w-full h-48 mt-2"
                role="img"
                aria-label="D3 bar chart of character distribution across story arcs"
              />
            )}
          </div>

          <div className="min-h-[28px] pt-2 border-t border-stone-100 dark:border-zinc-800/80 text-[11px] text-stone-500 dark:text-zinc-400">
            {hoveredArc ? (
              <span>
                <strong className="text-stone-800 dark:text-zinc-200">{hoveredArc.arc}:</strong>{' '}
                {hoveredArc.uniqueCharacters} unique cast · {hoveredArc.eventCount} beats
                {hoveredArc.characterNames.length > 0
                  ? ` (${hoveredArc.characterNames.join(', ')})`
                  : ''}
              </span>
            ) : (
              <span>Hover any arc bar to inspect cast appearances.</span>
            )}
          </div>
        </div>

        {/* Card 2: Lore & Cast Tag Frequency */}
        <div className="p-5 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-stone-800 dark:text-zinc-200 inline-flex items-center gap-1.5">
                <Hash className="w-3.5 h-3.5 text-stone-400" />
                Lore & Cast Tag Frequency
              </h3>
              <div className="flex items-center gap-2 text-[10px] text-stone-500 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1">
                  <span
                    className="w-2 h-2 rounded-xs"
                    style={{ backgroundColor: template.palette.swatchHex }}
                  />
                  Lore
                </span>
                <span className="inline-flex items-center gap-1">
                  <span
                    className="w-2 h-2 rounded-xs opacity-65"
                    style={{ backgroundColor: template.palette.darkSwatchHex }}
                  />
                  Cast
                </span>
              </div>
            </div>

            {tagData.length === 0 ? (
              <p className="text-xs text-stone-400 dark:text-zinc-500 py-14 text-center">
                Add custom #tags to Lore Codex entries or Character Cards to chart keyword frequency.
              </p>
            ) : (
              <svg
                ref={tagSvgRef}
                viewBox="0 0 420 200"
                className="w-full h-48 mt-2"
                role="img"
                aria-label="D3 horizontal bar chart of lore and character tag frequency"
              />
            )}
          </div>

          <div className="min-h-[28px] pt-2 border-t border-stone-100 dark:border-zinc-800/80 text-[11px] text-stone-500 dark:text-zinc-400">
            {hoveredTag ? (
              <span>
                <strong className="font-mono text-stone-800 dark:text-zinc-200">
                  #{hoveredTag.tag}
                </strong>
                : {hoveredTag.loreCount} lore · {hoveredTag.charCount} characters ({hoveredTag.total} total)
              </span>
            ) : (
              <span>Hover any keyword bar to split lore vs. character usage.</span>
            )}
          </div>
        </div>

        {/* Card 3: Projected Timeline Completion */}
        <div className="p-5 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-stone-800 dark:text-zinc-200 inline-flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-stone-400" />
                Projected Timeline Completion
              </h3>
              <div className="flex items-center gap-2 text-[10px] text-stone-500 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1">
                  <span
                    className="w-3 h-0.5 inline-block"
                    style={{ backgroundColor: template.palette.swatchHex }}
                  />
                  Actual
                </span>
                <span className="inline-flex items-center gap-1">
                  <span
                    className="w-3 h-0.5 inline-block border-t border-dashed"
                    style={{ borderColor: template.palette.darkSwatchHex }}
                  />
                  Projected
                </span>
              </div>
            </div>

            <svg
              ref={projSvgRef}
              viewBox="0 0 420 220"
              className="w-full h-48 mt-2"
              role="img"
              aria-label="D3 area and projection line chart for timeline completion"
            />
          </div>

          <div className="min-h-[28px] pt-2 border-t border-stone-100 dark:border-zinc-800/80 text-[11px] text-stone-500 dark:text-zinc-400">
            {hoveredProj ? (
              <span>
                <strong className="font-mono text-stone-800 dark:text-zinc-200">
                  Arc {hoveredProj.index}
                </strong>
                :{' '}
                {hoveredProj.isProjected
                  ? `Projected ${hoveredProj.projectedBeats} cumulative beats`
                  : `${hoveredProj.actualBeats} recorded cumulative beats`}
              </span>
            ) : (
              <span>
                {projectionStats.totalPlots > 0
                  ? `${projectionStats.solvedPlots}/${projectionStats.totalPlots} plot lines solved · Pace ~${projectionStats.avgDailyWords.toLocaleString()} words/day`
                  : `Target ~${projectionStats.targetTotalBeats} timeline beats across ${projectionStats.totalArcs} arcs.`}
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
