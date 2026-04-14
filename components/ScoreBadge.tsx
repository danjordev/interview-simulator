import { cn } from '@/lib/utils';

interface ScoreBadgeProps {
  score: number;
  size?: 'sm' | 'lg';
}

export function ScoreBadge({ score, size = 'sm' }: ScoreBadgeProps) {
  const color =
    score >= 9
      ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
      : score >= 7
        ? 'bg-green-100 text-green-800 border-green-200'
        : score >= 4
          ? 'bg-amber-100 text-amber-800 border-amber-200'
          : 'bg-red-100 text-red-800 border-red-200';

  const label =
    score >= 9
      ? 'Exceptional'
      : score >= 7
        ? 'Strong'
        : score >= 4
          ? 'Adequate'
          : 'Needs Work';

  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 rounded-full border font-semibold',
        color,
        size === 'lg' ? 'px-5 py-2 text-lg' : 'px-3 py-1 text-sm'
      )}
    >
      <span
        className={cn(
          'font-bold tabular-nums',
          size === 'lg' ? 'text-3xl' : 'text-base'
        )}
      >
        {score}
      </span>
      <span className="opacity-70">/10</span>
      <span className="ml-1">{label}</span>
    </div>
  );
}
