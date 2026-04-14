import type { StarEvaluation as StarEvaluationType } from '@/lib/types';
import { cn } from '@/lib/utils';

interface StarEvaluationProps {
  evaluation: StarEvaluationType;
}

const STAR_ROWS: { key: keyof Omit<StarEvaluationType, 'missing'>; label: string; full: string }[] = [
  { key: 'situation', label: 'S', full: 'Situation' },
  { key: 'task', label: 'T', full: 'Task' },
  { key: 'action', label: 'A', full: 'Action' },
  { key: 'result', label: 'R', full: 'Result' },
];

export function StarEvaluation({ evaluation }: StarEvaluationProps) {
  const missing = new Set(evaluation.missing.map((m) => m.toLowerCase()));

  return (
    <div className="rounded-2xl border border-charcoal/10 overflow-hidden bg-white">
      {/* Header */}
      <div className="bg-cream px-6 py-4 border-b border-charcoal/8 flex items-center justify-between">
        <h3 className="text-xs font-medium uppercase tracking-widest text-charcoal/50">
          STAR Framework Breakdown
        </h3>
        {evaluation.missing.length > 0 && (
          <span className="chip bg-gold/20 text-gold-dark text-[10px]">
            {evaluation.missing.length} element{evaluation.missing.length > 1 ? 's' : ''} missing
          </span>
        )}
      </div>

      <div className="divide-y divide-charcoal/6">
        {STAR_ROWS.map(({ key, label, full }) => {
          const isMissing = missing.has(full.toLowerCase());
          const text = evaluation[key] as string;
          return (
            <div key={key} className={cn('flex gap-5 px-6 py-4', isMissing ? 'bg-gold/5' : '')}>
              {/* Label */}
              <div className="flex-shrink-0 flex items-center gap-2.5 w-28">
                <span className={cn(
                  'inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold font-display',
                  isMissing ? 'bg-gold text-ink' : 'bg-charcoal/8 text-charcoal/70'
                )}>
                  {label}
                </span>
                <span className="text-xs font-medium text-charcoal/50">{full}</span>
              </div>
              {/* Content */}
              <p className={cn('text-sm flex-1 leading-relaxed', isMissing ? 'text-gold-dark italic' : 'text-charcoal/70')}>
                {text}
                {isMissing && (
                  <span className="ml-2 text-[10px] font-semibold text-gold-dark not-italic">⚠ Missing</span>
                )}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
