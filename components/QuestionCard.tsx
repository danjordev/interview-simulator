import { CATEGORY_LABELS, DIFFICULTY_LABELS } from '@/lib/types';
import type { Question } from '@/lib/types';
import { cn } from '@/lib/utils';

interface QuestionCardProps {
  question: Question;
}

const DIFFICULTY_COLORS = {
  easy: 'bg-green-100 text-green-700',
  medium: 'bg-amber-100 text-amber-700',
  hard: 'bg-red-100 text-red-700',
};

export function QuestionCard({ question }: QuestionCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
      <div className="flex flex-wrap gap-2">
        <span className="inline-flex items-center rounded-full bg-indigo-100 text-indigo-700 px-3 py-1 text-xs font-medium">
          {CATEGORY_LABELS[question.category]}
        </span>
        <span
          className={cn(
            'inline-flex items-center rounded-full px-3 py-1 text-xs font-medium',
            DIFFICULTY_COLORS[question.difficulty]
          )}
        >
          {DIFFICULTY_LABELS[question.difficulty]}
        </span>
      </div>
      <p className="text-lg font-medium text-slate-800 leading-relaxed">
        {question.text}
      </p>
    </div>
  );
}
