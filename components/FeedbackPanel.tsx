import { CheckCircle, TrendingUp, Loader2 } from 'lucide-react';
import type { FeedbackResult, QuestionCategory } from '@/lib/types';
import { ScoreBadge } from './ScoreBadge';
import { StarEvaluation } from './StarEvaluation';

interface FeedbackPanelProps {
  result: FeedbackResult;
  questionCategory: QuestionCategory;
  isStreaming?: boolean;
}

export function FeedbackPanel({
  result,
  questionCategory,
  isStreaming = false,
}: FeedbackPanelProps) {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Score + Summary */}
      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
        <ScoreBadge score={result.score} size="lg" />
        <div className="flex-1">
          <p className="text-slate-700 leading-relaxed">{result.summary}</p>
          {isStreaming && (
            <span className="inline-flex items-center gap-1 text-xs text-slate-400 mt-1">
              <Loader2 className="h-3 w-3 animate-spin" />
              Analyzing...
            </span>
          )}
        </div>
      </div>

      {/* Strengths */}
      <div className="rounded-xl border border-green-200 overflow-hidden">
        <div className="bg-green-50 px-4 py-3 border-b border-green-200 flex items-center gap-2">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <h3 className="text-sm font-semibold text-green-800">Strengths</h3>
        </div>
        <ul className="divide-y divide-green-100">
          {result.strengths.map((s, i) => (
            <li key={i} className="px-4 py-3 bg-white">
              <p className="text-sm text-slate-700 leading-relaxed">{s}</p>
            </li>
          ))}
        </ul>
      </div>

      {/* Areas for Improvement */}
      <div className="rounded-xl border border-amber-200 overflow-hidden">
        <div className="bg-amber-50 px-4 py-3 border-b border-amber-200 flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-amber-600" />
          <h3 className="text-sm font-semibold text-amber-800">
            Areas for Improvement
          </h3>
        </div>
        <ul className="divide-y divide-amber-100">
          {result.improvements.map((imp, i) => (
            <li key={i} className="px-4 py-3 bg-white">
              <p className="text-sm text-slate-700 leading-relaxed">{imp}</p>
            </li>
          ))}
        </ul>
      </div>

      {/* STAR breakdown (behavioral only) */}
      {questionCategory === 'behavioral' && result.starEvaluation && (
        <StarEvaluation evaluation={result.starEvaluation} />
      )}
    </div>
  );
}
