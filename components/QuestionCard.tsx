import { CATEGORY_LABELS, DIFFICULTY_LABELS } from '@/lib/types';
import type { Question } from '@/lib/types';
import { cn } from '@/lib/utils';

interface QuestionCardProps {
  question: Question;
}

// Map category → accent color for the left border
const CATEGORY_ACCENT: Record<string, string> = {
  behavioral: 'border-l-forest',
  case: 'border-l-mint',
  situational: 'border-l-gold',
};

const DIFFICULTY_CHIP: Record<string, string> = {
  easy: 'bg-mint/15 text-mint',
  medium: 'bg-gold/25 text-gold-dark',
  hard: 'bg-charcoal/10 text-charcoal/70',
};

export function QuestionCard({ question }: QuestionCardProps) {
  return (
    <div className={cn(
      'bg-white rounded-2xl border border-charcoal/10 border-l-4 p-7 space-y-5',
      CATEGORY_ACCENT[question.category] ?? 'border-l-charcoal/20'
    )}>
      <div className="flex flex-wrap gap-2">
        <span className="chip bg-charcoal/8 text-charcoal/60">
          {CATEGORY_LABELS[question.category]}
        </span>
        <span className={cn('chip', DIFFICULTY_CHIP[question.difficulty])}>
          {DIFFICULTY_LABELS[question.difficulty]}
        </span>
      </div>
      <p className="font-display text-2xl font-medium text-ink leading-snug">
        {question.text}
      </p>
    </div>
  );
}
