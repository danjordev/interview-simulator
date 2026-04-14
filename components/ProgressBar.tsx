interface ProgressBarProps {
  current: number;
  total: number;
}

export function ProgressBar({ current, total }: ProgressBarProps) {
  const pct = Math.round((current / total) * 100);

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-2.5">
        <span className="text-xs font-medium uppercase tracking-widest text-charcoal/40">
          Question {current} of {total}
        </span>
        <span className="text-xs text-charcoal/30">{pct}%</span>
      </div>
      <div className="w-full bg-charcoal/10 rounded-full h-1">
        <div
          className="bg-charcoal h-1 rounded-full transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
