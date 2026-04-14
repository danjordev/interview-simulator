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
        className="w-full min-h-[180px] rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-y transition"
        placeholder={
          placeholder ??
          'Write your answer here. For behavioral questions, try to cover the Situation, Task, Action, and Result...'
        }
        value={value}
        onChange={(e) => onChange(e.target.value.slice(0, MAX_LENGTH))}
        maxLength={MAX_LENGTH}
      />
      <div className="text-right text-xs text-slate-400">
        {value.length} / {MAX_LENGTH}
      </div>
    </div>
  );
}
