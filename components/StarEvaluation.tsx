import type { StarEvaluation as StarEvaluationType } from '@/lib/types';
import { cn } from '@/lib/utils';

interface StarEvaluationProps {
  evaluation: StarEvaluationType;
}

const STAR_ROWS: { key: keyof Omit<StarEvaluationType, 'missing'>; label: string; full: string }[] =
  [
    { key: 'situation', label: 'S', full: 'Situation' },
    { key: 'task', label: 'T', full: 'Task' },
    { key: 'action', label: 'A', full: 'Action' },
    { key: 'result', label: 'R', full: 'Result' },
  ];

export function StarEvaluation({ evaluation }: StarEvaluationProps) {
  const missing = new Set(evaluation.missing.map((m) => m.toLowerCase()));

  return (
    <div className="rounded-xl border border-slate-200 overflow-hidden">
      <div className="bg-slate-50 px-4 py-3 border-b border-slate-200">
        <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">
          STAR Framework Breakdown
        </h3>
      </div>
      <div className="divide-y divide-slate-100">
        {STAR_ROWS.map(({ key, label, full }) => {
          const isMissing = missing.has(full.toLowerCase());
          const text = evaluation[key] as string;
          return (
            <div
              key={key}
              className={cn(
                'flex gap-4 px-4 py-3',
                isMissing ? 'bg-amber-50' : 'bg-white'
              )}
            >
              <div className="flex-shrink-0 flex items-center gap-2 w-24">
                <span
                  className={cn(
                    'inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold',
                    isMissing
                      ? 'bg-amber-200 text-amber-800'
                      : 'bg-indigo-100 text-indigo-700'
                  )}
                >
                  {label}
                </span>
                <span className="text-sm font-medium text-slate-600">{full}</span>
              </div>
              <p
                className={cn(
                  'text-sm flex-1',
                  isMissing ? 'text-amber-800 italic' : 'text-slate-700'
                )}
              >
                {text}
                {isMissing && (
                  <span className="ml-2 text-xs font-semibold text-amber-600">
                    ⚠ Missing
                  </span>
                )}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
