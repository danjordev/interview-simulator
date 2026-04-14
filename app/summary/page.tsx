'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { RotateCcw, Home } from 'lucide-react';
import { loadSession, clearSession } from '@/lib/session';
import type { SessionState } from '@/lib/types';
import { ScoreBadge } from '@/components/ScoreBadge';
import { CATEGORY_LABELS, DIFFICULTY_LABELS } from '@/lib/types';

export default function SummaryPage() {
  const router = useRouter();
  const [session, setSession] = useState<SessionState | null>(null);

  useEffect(() => {
    const s = loadSession();
    if (!s) { router.replace('/setup'); return; }
    setSession(s);
  }, [router]);

  if (!session) return null;

  const scores = session.answers.map((a) => a.feedbackResult?.score).filter((s): s is number => s !== undefined);
  const avgScore = scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10 : null;
  const roundedAvg = avgScore !== null ? Math.round(avgScore) : null;

  function handleStartOver() { clearSession(); router.push('/setup'); }

  return (
    <div className="min-h-screen bg-cream">
      {/* Nav */}
      <header className="border-b border-charcoal/10 bg-cream/80 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-3xl mx-auto px-6 h-14 flex items-center gap-3">
          <Link href="/" className="flex items-center gap-1.5 text-sm text-charcoal/50 hover:text-charcoal transition-colors">
            <Home className="h-3.5 w-3.5" />
            Home
          </Link>
          <span className="text-charcoal/20">/</span>
          <span className="text-sm font-medium text-charcoal/70">Session Summary</span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-12 space-y-10">

        {/* Hero summary card */}
        <div className="relative overflow-hidden rounded-3xl bg-charcoal-900 px-10 py-12 text-cream">
          <div className="card-circle text-cream" />
          <div className="card-circle-sm text-cream" />
          <p className="chip bg-white/10 text-cream/70 mb-6">Session complete</p>
          <h1 className="font-display text-display-md font-semibold leading-tight mb-3">
            {scores.length} question{scores.length !== 1 ? 's' : ''} answered.
          </h1>
          <p className="text-cream/50 text-sm mb-8">
            {CATEGORY_LABELS[session.config.category]} · {DIFFICULTY_LABELS[session.config.difficulty]}
          </p>
          {roundedAvg !== null && (
            <div className="inline-block">
              <ScoreBadge score={roundedAvg} size="lg" />
              <p className="text-xs text-cream/40 mt-2">average across {scores.length} answered</p>
            </div>
          )}
        </div>

        {/* Per-question breakdown */}
        <div className="space-y-4">
          <p className="text-xs font-medium uppercase tracking-widest text-charcoal/40">
            Question Breakdown
          </p>
          {session.questions.map((q, i) => {
            const answer = session.answers[i];
            const feedback = answer?.feedbackResult;
            return (
              <div key={q.id} className="bg-white rounded-2xl border border-charcoal/10 overflow-hidden">
                <div className="px-6 py-5 flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-charcoal/35 mb-1.5">Question {i + 1}</p>
                    <p className="text-sm text-charcoal leading-relaxed line-clamp-2">{q.text}</p>
                  </div>
                  {feedback ? (
                    <ScoreBadge score={feedback.score} size="sm" />
                  ) : (
                    <span className="text-xs text-charcoal/30 italic shrink-0">Not answered</span>
                  )}
                </div>
                {feedback && (
                  <div className="border-t border-charcoal/6 px-6 py-4 bg-cream/50">
                    <p className="text-xs text-charcoal/50 leading-relaxed">{feedback.summary}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link href="/" className="btn-ghost gap-2">
            <Home className="h-3.5 w-3.5" />
            Home
          </Link>
          <button
            type="button"
            onClick={handleStartOver}
            className="flex-1 flex items-center justify-center gap-2 rounded-full bg-charcoal hover:bg-charcoal-800 text-cream font-medium px-6 py-3 transition-colors text-sm"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Practice Again
          </button>
        </div>
      </main>
    </div>
  );
}
