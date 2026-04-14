import { cn } from '@/lib/utils';

interface MultipleChoiceAnswerProps {
  options: string[];
  selectedIndex: number | null;
  onSelect: (index: number) => void;
}

export function MultipleChoiceAnswer({
  options,
  selectedIndex,
  onSelect,
}: MultipleChoiceAnswerProps) {
  return (
    <div className="space-y-3">
      {options.map((option, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onSelect(i)}
          className={cn(
            'w-full text-left rounded-xl border px-4 py-3 text-sm leading-relaxed transition-all',
            selectedIndex === i
              ? 'border-indigo-500 bg-indigo-50 text-indigo-900 shadow-sm'
              : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-slate-50'
          )}
        >
          <span className="flex gap-3 items-start">
            <span
              className={cn(
                'mt-0.5 flex-shrink-0 h-4 w-4 rounded-full border-2 transition-colors',
                selectedIndex === i
                  ? 'border-indigo-600 bg-indigo-600'
                  : 'border-slate-300'
              )}
            />
            {option}
          </span>
        </button>
      ))}
    </div>
  );
}
