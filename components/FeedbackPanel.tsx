import { CheckCircle, TrendingUp, Loader2 } from 'lucide-react';
import type { FeedbackResult, QuestionCategory } from '@/lib/types';
import { ScoreBadge } from './ScoreBadge';
import { StarEvaluation } from './StarEvaluation';

interface FeedbackPanelProps {
  result: FeedbackResult;
  questionCategory: QuestionCategory;
  isStreaming?: boolean;
}

export function FeedbackPanel({ result, questionCategory, isStreaming = false }: FeedbackPanelProps) {
  return (
    <div className="space-y-5 animate-fade-in">

      {/* Score + Summary */}
      <div className="bg-white rounded-2xl border border-charcoal/10 p-7">
        <div className="flex flex-col sm:flex-row sm:items-start gap-5">
          <ScoreBadge score={result.score} size="lg" />
          <div className="flex-1">
            <p className="text-sm text-charcoal/70 leading-relaxed">{result.summary}</p>
            {isStreaming && (
              <span className="inline-flex items-center gap-1.5 text-xs text-charcoal/30 mt-2">
                <Loader2 className="h-3 w-3 animate-spin" />
                Finalising analysis…
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Strengths */}
      <div className="bg-white rounded-2xl border border-charcoal/10 overflow-hidden">
        <div className="flex items-center gap-2.5 px-6 py-4 border-b border-charcoal/6 bg-mint/8">
          <CheckCircle className="h-4 w-4 text-mint" />
          <h3 className="text-xs font-medium uppercase tracking-widest text-mint">Strengths</h3>
        </div>
        <ul className="divide-y divide-charcoal/6">
          {result.strengths.map((s, i) => (
            <li key={i} className="px-6 py-4">
              <p className="text-sm text-charcoal/70 leading-relaxed">{s}</p>
            </li>
          ))}
        </ul>
      </div>

      {/* Areas for Improvement */}
      <div className="bg-white rounded-2xl border border-charcoal/10 overflow-hidden">
        <div className="flex items-center gap-2.5 px-6 py-4 border-b border-charcoal/6 bg-gold/10">
          <TrendingUp className="h-4 w-4 text-gold-dark" />
          <h3 className="text-xs font-medium uppercase tracking-widest text-gold-dark">Areas for Improvement</h3>
        </div>
        <ul className="divide-y divide-charcoal/6">
          {result.improvements.map((imp, i) => (
            <li key={i} className="px-6 py-4">
              <p className="text-sm text-charcoal/70 leading-relaxed">{imp}</p>
            </li>
          ))}
        </ul>
      </div>

      {/* STAR breakdown — behavioral only */}
      {questionCategory === 'behavioral' && result.starEvaluation && (
        <StarEvaluation evaluation={result.starEvaluation} />
      )}
    </div>
  );
}
