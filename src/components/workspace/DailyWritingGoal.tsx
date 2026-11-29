import { useState, useEffect, useMemo } from 'react';
import {
  Target,
  ChevronDown,
  ChevronUp,
  Flame,
  Timer,
  Play,
  Pause,
  RotateCcw,
  Check,
  Pencil,
} from 'lucide-react';
import type { StyleTemplate, WritingGoalConfig } from '../../types/story';
import {
  computeWritingStreak,
  getLocalDateKey,
  normalizeWritingGoal,
} from '../../utils/storage';

interface DailyWritingGoalProps {
  writingGoal?: WritingGoalConfig;
  template: StyleTemplate;
  onUpdateGoal: (nextGoal: WritingGoalConfig) => void;
}

const SPRINT_PRESETS = [10, 15, 25];

export function DailyWritingGoal({
  writingGoal,
  template,
  onUpdateGoal,
}: DailyWritingGoalProps) {
  const goal = useMemo(() => normalizeWritingGoal(writingGoal), [writingGoal]);
  const [expanded, setExpanded] = useState(true);
  const [mode, setMode] = useState<'goal' | 'sprint'>('goal');

  // Target edit state
  const [editingTarget, setEditingTarget] = useState(false);
  const [targetInput, setTargetInput] = useState(String(goal.dailyTarget));

  // Custom word entry
  const [customWords, setCustomWords] = useState('');

  // Sprint timer state (in seconds)
  const [sprintMinutes, setSprintMinutes] = useState(15);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const [sprintRunning, setSprintRunning] = useState(false);
  const [sprintCompleted, setSprintCompleted] = useState(false);
  const [sprintWordDraft, setSprintWordDraft] = useState('');

  useEffect(() => {
    setTargetInput(String(goal.dailyTarget));
  }, [goal.dailyTarget]);

  useEffect(() => {
    if (!sprintRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setSprintRunning(false);
          setSprintCompleted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [sprintRunning]);

  const rawRatio = goal.dailyTarget > 0 ? goal.todayWords / goal.dailyTarget : 0;
  const clampedRatio = Math.min(1, Math.max(0, rawRatio));
  const percent = Math.round(rawRatio * 100);
  const isGoalMet = goal.todayWords >= goal.dailyTarget && goal.dailyTarget > 0;
  const streak = useMemo(() => computeWritingStreak(goal), [goal]);

  // Last 7 days mini activity strip
  const lastSevenDays = useMemo(() => {
    const byDate = new Map<string, { words: number; target: number }>();
    goal.history.forEach((h) => byDate.set(h.date, { words: h.words, target: h.target }));
    byDate.set(goal.lastLogDate, { words: goal.todayWords, target: goal.dailyTarget });

    const days: Array<{ key: string; label: string; words: number; ratio: number; isToday: boolean }> = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = getLocalDateKey(d);
      const rec = byDate.get(key);
      const words = rec?.words ?? 0;
      const target = rec?.target ?? goal.dailyTarget;
      days.push({
        key,
        label: d.toLocaleDateString(undefined, { weekday: 'narrow' }),
        words,
        ratio: target > 0 ? Math.min(1, words / target) : 0,
        isToday: i === 0,
      });
    }
    return days;
  }, [goal]);

  const commitWords = (nextWords: number) => {
    const safe = Math.max(0, Math.round(nextWords));
    onUpdateGoal({
      ...goal,
      todayWords: safe,
      lastLogDate: getLocalDateKey(),
    });
  };

  const handleAddWords = (delta: number) => {
    commitWords(goal.todayWords + delta);
  };

  const handleCustomSubmit = (e: React.FormEvent, action: 'add' | 'set') => {
    e.preventDefault();
    const parsed = parseInt(customWords.replace(/[^0-9]/g, ''), 10);
    if (Number.isNaN(parsed)) return;
    if (action === 'add') {
      handleAddWords(parsed);
    } else {
      commitWords(parsed);
    }
    setCustomWords('');
  };

  const handleSaveTarget = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(targetInput.replace(/[^0-9]/g, ''), 10);
    if (!Number.isNaN(parsed) && parsed >= 50) {
      onUpdateGoal({
        ...goal,
        dailyTarget: parsed,
        lastLogDate: getLocalDateKey(),
      });
    } else {
      setTargetInput(String(goal.dailyTarget));
    }
    setEditingTarget(false);
  };

  const selectSprintPreset = (mins: number) => {
    setSprintRunning(false);
    setSprintCompleted(false);
    setSprintMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const handleLogSprintWords = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(sprintWordDraft.replace(/[^0-9]/g, ''), 10);
    if (!Number.isNaN(parsed) && parsed > 0) {
      handleAddWords(parsed);
    }
    setSprintWordDraft('');
    setSprintCompleted(false);
    setSecondsLeft(sprintMinutes * 60);
    setMode('goal');
  };

  // Ring geometry
  const ringRadius = 32;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = ringCircumference * (1 - clampedRatio);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <section
      aria-label="Daily Writing Goal"
      className="pt-4 border-t border-stone-200 dark:border-zinc-800 px-1.5 space-y-2.5"
    >
      {/* Collapsible Header */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center justify-between gap-2 text-xs font-semibold text-stone-700 dark:text-zinc-300 hover:text-stone-900 dark:hover:text-zinc-100 cursor-pointer"
      >
        <span className="inline-flex items-center gap-1.5 min-w-0">
          <Target className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Daily Writing Goal</span>
          <span className="font-mono tabular-nums text-[11px] text-stone-400 dark:text-zinc-500">
            {percent}%
          </span>
        </span>
        {expanded ? (
          <ChevronUp className="w-3.5 h-3.5 text-stone-400 shrink-0" />
        ) : (
          <ChevronDown className="w-3.5 h-3.5 text-stone-400 shrink-0" />
        )}
      </button>

      {expanded && (
        <div className="rounded-xl border border-stone-200/80 dark:border-zinc-800 bg-stone-50/70 dark:bg-zinc-900/60 p-3 space-y-3">
          {/* Compact Mode Switcher: Goal Ring vs Sprint Timer */}
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex rounded-md border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-950/60 p-0.5 text-[10px] font-semibold">
              <button
                type="button"
                onClick={() => setMode('goal')}
                className={`px-2 py-0.5 rounded-xs transition-colors cursor-pointer ${
                  mode === 'goal'
                    ? `${template.palette.softBgClass} ${template.palette.accentTextClass}`
                    : 'text-stone-500 dark:text-zinc-400'
                }`}
              >
                Progress
              </button>
              <button
                type="button"
                onClick={() => setMode('sprint')}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-xs transition-colors cursor-pointer ${
                  mode === 'sprint'
                    ? `${template.palette.softBgClass} ${template.palette.accentTextClass}`
                    : 'text-stone-500 dark:text-zinc-400'
                }`}
              >
                <Timer className="w-2.5 h-2.5" />
                {sprintRunning ? `${mm}:${ss}` : 'Sprint'}
              </button>
            </div>

            {streak > 0 && (
              <span
                className="inline-flex items-center gap-1 text-[10px] font-mono tabular-nums font-semibold text-amber-700 dark:text-amber-400"
                title={`${streak}-day writing streak`}
              >
                <Flame className="w-3 h-3" />
                {streak}d
              </span>
            )}
          </div>

          {mode === 'goal' ? (
            <>
              {/* Visual Ring Chart + Target Readout */}
              <div className="flex items-center gap-3">
                <div className="relative w-20 h-20 shrink-0">
                  <svg viewBox="0 0 80 80" className="w-full h-full -rotate-90" aria-hidden="true">
                    <circle
                      cx="40"
                      cy="40"
                      r={ringRadius}
                      fill="none"
                      className="stroke-stone-200 dark:stroke-zinc-800"
                      strokeWidth="6.5"
                    />
                    <circle
                      cx="40"
                      cy="40"
                      r={ringRadius}
                      fill="none"
                      stroke={isGoalMet ? '#10B981' : template.palette.swatchHex}
                      strokeWidth="6.5"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={strokeDashoffset}
                      className="transition-[stroke-dashoffset,stroke] duration-500 ease-out"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span
                      className={`font-mono tabular-nums text-sm font-bold leading-none ${
                        isGoalMet
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-stone-900 dark:text-zinc-100'
                      }`}
                    >
                      {percent}%
                    </span>
                    <span className="text-[9px] text-stone-400 dark:text-zinc-500 mt-0.5">
                      {isGoalMet ? 'Met' : 'today'}
                    </span>
                  </div>
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="font-mono tabular-nums text-sm font-semibold text-stone-900 dark:text-zinc-100">
                    {goal.todayWords.toLocaleString()}
                    <span className="text-xs font-normal text-stone-400 dark:text-zinc-500">
                      {' '}
                      / {goal.dailyTarget.toLocaleString()}
                    </span>
                  </div>
                  <div className="text-[11px] text-stone-500 dark:text-zinc-400">
                    {isGoalMet
                      ? 'Daily target reached.'
                      : `${Math.max(0, goal.dailyTarget - goal.todayWords).toLocaleString()} words left`}
                  </div>

                  {editingTarget ? (
                    <form onSubmit={handleSaveTarget} className="flex items-center gap-1 pt-0.5">
                      <input
                        type="number"
                        min={50}
                        max={50000}
                        step={50}
                        value={targetInput}
                        onChange={(e) => setTargetInput(e.target.value)}
                        aria-label="Daily word count target"
                        autoFocus
                        className="w-20 rounded border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-1.5 py-0.5 text-[11px] font-mono tabular-nums text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-stone-400"
                      />
                      <button
                        type="submit"
                        aria-label="Save target"
                        className={`p-1 rounded ${template.palette.buttonBgClass} cursor-pointer`}
                      >
                        <Check className="w-3 h-3" />
                      </button>
                    </form>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setEditingTarget(true)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100 cursor-pointer"
                    >
                      <Pencil className="w-2.5 h-2.5" />
                      Edit target
                    </button>
                  )}
                </div>
              </div>

              {/* Quick Word Increment Buttons */}
              <div className="grid grid-cols-3 gap-1.5">
                {[100, 250, 500].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => handleAddWords(amt)}
                    className="py-1 px-1.5 text-[11px] font-mono tabular-nums font-medium rounded-md border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    +{amt}
                  </button>
                ))}
              </div>

              {/* Custom Add / Set Input */}
              <form
                onSubmit={(e) => handleCustomSubmit(e, 'add')}
                className="flex items-center gap-1"
              >
                <input
                  type="number"
                  min={0}
                  value={customWords}
                  onChange={(e) => setCustomWords(e.target.value)}
                  placeholder="Words..."
                  aria-label="Custom word count"
                  className="flex-1 min-w-0 rounded-md border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1 text-xs font-mono tabular-nums text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-stone-400"
                />
                <button
                  type="submit"
                  disabled={!customWords.trim()}
                  title="Add to today's count"
                  className={`px-2 py-1 text-[11px] font-semibold rounded-md cursor-pointer disabled:opacity-40 ${template.palette.buttonBgClass}`}
                >
                  +Add
                </button>
                <button
                  type="button"
                  disabled={!customWords.trim()}
                  onClick={(e) => handleCustomSubmit(e, 'set')}
                  title="Set exact count for today"
                  className="px-2 py-1 text-[11px] font-medium rounded-md border border-stone-200 dark:border-zinc-700 text-stone-600 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer disabled:opacity-40"
                >
                  Set
                </button>
              </form>

              {/* 7-Day Activity Mini Bars */}
              <div className="pt-2 border-t border-stone-200/70 dark:border-zinc-800/80 space-y-1.5">
                <div className="flex items-center justify-between text-[10px] text-stone-400 dark:text-zinc-500">
                  <span>Last 7 days</span>
                  {goal.todayWords > 0 && (
                    <button
                      type="button"
                      onClick={() => commitWords(0)}
                      className="hover:text-stone-700 dark:hover:text-zinc-300 cursor-pointer"
                    >
                      Reset today
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-7 gap-1 items-end h-8">
                  {lastSevenDays.map((day) => (
                    <div
                      key={day.key}
                      title={`${day.key}: ${day.words.toLocaleString()} words`}
                      className="flex flex-col items-center gap-0.5 h-full justify-end"
                    >
                      <div className="w-full flex-1 flex items-end rounded-xs bg-stone-200/70 dark:bg-zinc-800/80 overflow-hidden">
                        <div
                          className="w-full rounded-xs transition-all duration-300"
                          style={{
                            height: `${Math.max(day.words > 0 ? 18 : 0, Math.round(day.ratio * 100))}%`,
                            backgroundColor:
                              day.ratio >= 1
                                ? '#10B981'
                                : template.palette.swatchHex,
                          }}
                        />
                      </div>
                      <span
                        className={`text-[9px] font-mono ${
                          day.isToday
                            ? 'font-bold text-stone-800 dark:text-zinc-200'
                            : 'text-stone-400 dark:text-zinc-500'
                        }`}
                      >
                        {day.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            /* Writing Sprint Timer Mode */
            <div className="space-y-2.5 text-center">
              <div className="flex items-center justify-center gap-1">
                {SPRINT_PRESETS.map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => selectSprintPreset(mins)}
                    className={`px-2 py-0.5 text-[10px] font-mono tabular-nums rounded border cursor-pointer ${
                      sprintMinutes === mins
                        ? `${template.palette.softBgClass} ${template.palette.borderClass} ${template.palette.accentTextClass}`
                        : 'border-stone-200 dark:border-zinc-700 text-stone-500 dark:text-zinc-400'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>

              <div className="font-mono tabular-nums text-2xl font-semibold text-stone-900 dark:text-zinc-100 tracking-tight py-1">
                {mm}:{ss}
              </div>

              {sprintCompleted ? (
                <form onSubmit={handleLogSprintWords} className="space-y-1.5 text-left">
                  <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 text-center">
                    Sprint complete. Log words written:
                  </p>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min={0}
                      autoFocus
                      value={sprintWordDraft}
                      onChange={(e) => setSprintWordDraft(e.target.value)}
                      placeholder="e.g. 420"
                      className="flex-1 min-w-0 rounded-md border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1 text-xs font-mono tabular-nums text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-stone-400"
                    />
                    <button
                      type="submit"
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-md cursor-pointer ${template.palette.buttonBgClass}`}
                    >
                      Log
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex items-center justify-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSprintRunning((r) => !r)}
                    className={`flex-1 inline-flex items-center justify-center gap-1 py-1.5 px-2.5 text-[11px] font-semibold rounded-md cursor-pointer ${template.palette.buttonBgClass}`}
                  >
                    {sprintRunning ? (
                      <>
                        <Pause className="w-3 h-3" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3" />
                        Start Sprint
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => selectSprintPreset(sprintMinutes)}
                    aria-label="Reset sprint timer"
                    className="p-1.5 rounded-md border border-stone-200 dark:border-zinc-700 text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                  {secondsLeft < sprintMinutes * 60 && (
                    <button
                      type="button"
                      onClick={() => {
                        setSprintRunning(false);
                        setSprintCompleted(true);
                      }}
                      title="Finish early & log words"
                      className="px-2 py-1.5 text-[10px] font-medium rounded-md border border-stone-200 dark:border-zinc-700 text-stone-600 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer"
                    >
                      Log
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
