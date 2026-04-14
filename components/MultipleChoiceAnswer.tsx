import { cn } from '@/lib/utils';

interface MultipleChoiceAnswerProps {
  options: string[];
  selectedIndex: number | null;
  onSelect: (index: number) => void;
}

export function MultipleChoiceAnswer({ options, selectedIndex, onSelect }: MultipleChoiceAnswerProps) {
  return (
    <div className="space-y-3">
      {options.map((option, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onSelect(i)}
          className={cn(
            'w-full text-left rounded-2xl border px-6 py-4 text-sm leading-relaxed transition-all',
            selectedIndex === i
              ? 'border-charcoal bg-charcoal text-cream'
              : 'border-charcoal/10 bg-white text-charcoal hover:border-charcoal/25 hover:bg-cream/60'
          )}
        >
          <span className="flex gap-4 items-start">
            {/* Custom radio dot */}
            <span className={cn(
              'mt-0.5 flex-shrink-0 h-4 w-4 rounded-full border-2 transition-all',
              selectedIndex === i ? 'border-cream bg-cream/30' : 'border-charcoal/25'
            )} />
            {option}
          </span>
        </button>
      ))}
    </div>
  );
}
