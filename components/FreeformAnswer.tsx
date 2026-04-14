const MAX_LENGTH = 2000;

interface FreeformAnswerProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}

export function FreeformAnswer({ value, onChange, placeholder }: FreeformAnswerProps) {
  return (
    <div className="space-y-2">
      <textarea
        className="w-full min-h-[200px] rounded-2xl border border-charcoal/15 bg-white px-6 py-5 text-sm text-charcoal placeholder:text-charcoal/30 focus:outline-none focus:ring-2 focus:ring-charcoal/20 resize-y transition"
        placeholder={
          placeholder ??
          'Write your answer here. For behavioral questions, try to cover the Situation, Task, Action, and Result…'
        }
        value={value}
        onChange={(e) => onChange(e.target.value.slice(0, MAX_LENGTH))}
        maxLength={MAX_LENGTH}
      />
      <div className="text-right text-xs text-charcoal/30">
        {value.length} / {MAX_LENGTH}
      </div>
    </div>
  );
}
