import { cn } from '@/lib/utils';

interface ScoreBadgeProps {
  score: number;
  size?: 'sm' | 'lg';
}

export function ScoreBadge({ score, size = 'sm' }: ScoreBadgeProps) {
  // Map score to our new palette
  const style =
    score >= 9
      ? { bg: 'bg-forest text-white', label: 'Exceptional' }
      : score >= 7
        ? { bg: 'bg-mint text-white', label: 'Strong' }
        : score >= 4
          ? { bg: 'bg-gold text-ink', label: 'Adequate' }
          : { bg: 'bg-charcoal/15 text-charcoal', label: 'Needs Work' };

  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 rounded-full font-semibold shrink-0',
        style.bg,
        size === 'lg' ? 'px-6 py-3 text-base' : 'px-3 py-1 text-xs'
      )}
    >
      <span className={cn('font-bold tabular-nums', size === 'lg' ? 'text-3xl font-display' : 'text-sm')}>
        {score}
      </span>
      <span className={cn('opacity-60', size === 'lg' ? 'text-sm' : 'text-[10px]')}>/10</span>
      <span className={cn('opacity-80', size === 'lg' ? '' : '')}>{style.label}</span>
    </div>
  );
}
