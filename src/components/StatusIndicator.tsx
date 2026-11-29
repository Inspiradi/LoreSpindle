import { Activity, AlertTriangle, ShieldAlert, CircleMinus } from 'lucide-react';
import type { StatusTone } from '../types/story';

interface StatusIndicatorProps {
  label: string;
  tone: StatusTone;
}

const TONE_STYLES: Record<StatusTone, { text: string; Icon: typeof Activity }> = {
  active: {
    text: 'text-emerald-700 dark:text-emerald-400',
    Icon: Activity,
  },
  caution: {
    text: 'text-amber-700 dark:text-amber-400',
    Icon: AlertTriangle,
  },
  critical: {
    text: 'text-rose-700 dark:text-rose-400',
    Icon: ShieldAlert,
  },
  neutral: {
    text: 'text-stone-600 dark:text-zinc-400',
    Icon: CircleMinus,
  },
};

export function StatusIndicator({ label, tone }: StatusIndicatorProps) {
  const { text, Icon } = TONE_STYLES[tone] ?? TONE_STYLES.neutral;

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${text}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{label || 'Unspecified'}</span>
    </span>
  );
}
