'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { RotateCcw, Home, Trophy } from 'lucide-react';
import { loadSession, clearSession } from '@/lib/session';
import type { SessionState } from '@/lib/types';
import { ScoreBadge } from '@/components/ScoreBadge';
import { CATEGORY_LABELS, DIFFICULTY_LABELS } from '@/lib/types';
import { cn } from '@/lib/utils';

export default function SummaryPage() {
  const router = useRouter();
  const [session, setSession] = useState<SessionState | null>(null);

  useEffect(() => {
    const s = loadSession();
    if (!s) {
      router.replace('/setup');
      return;
    }
    setSession(s);
  }, [router]);

  if (!session) return null;

  const answeredCount = session.answers.filter((a) => a.feedbackResult).length;
  const scores = session.answers
    .map((a) => a.feedbackResult?.score)
    .filter((s): s is number => s !== undefined);
  const avgScore = scores.length
    ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10
    : null;

  function handleStartOver() {
    clearSession();
    router.push('/setup');
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-6 h-14 flex items-center gap-3">
          <Link href="/" className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 transition-colors">
            <Home className="h-4 w-4" />
            Home
          </Link>
          <span className="text-slate-300">/</span>
          <span className="text-sm font-medium text-slate-700">Session Summary</span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-10 space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <div className="h-14 w-14 rounded-full bg-indigo-100 flex items-center justify-center">
              <Trophy className="h-7 w-7 text-indigo-600" />
            </div>
          </div>
          <h1 className="text-2xl font-semibold text-slate-900">Session Complete!</h1>
          <p className="text-slate-500 text-sm">
            You completed {answeredCount} question{answeredCount !== 1 ? 's' : ''} —{' '}
            {CATEGORY_LABELS[session.config.category]},{' '}
            {DIFFICULTY_LABELS[session.config.difficulty]}
          </p>
        </div>

        {/* Average score */}
        {avgScore !== null && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 text-center">
            <p className="text-sm text-slate-500 mb-3">Average Score</p>
            <ScoreBadge score={Math.round(avgScore)} size="lg" />
            <p className="text-xs text-slate-400 mt-2">across {scores.length} answered question{scores.length !== 1 ? 's' : ''}</p>
          </div>
        )}

        {/* Per-question breakdown */}
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-slate-700">Question Breakdown</h2>
          {session.questions.map((q, i) => {
            const answer = session.answers[i];
            const feedback = answer?.feedbackResult;
            return (
              <div
                key={q.id}
                className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden"
              >
                <div className="px-5 py-4 flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-slate-400 mb-1">Question {i + 1}</p>
                    <p className="text-sm text-slate-800 leading-relaxed line-clamp-2">{q.text}</p>
                  </div>
                  {feedback ? (
                    <ScoreBadge score={feedback.score} size="sm" />
                  ) : (
                    <span className="text-xs text-slate-400 italic flex-shrink-0">Not answered</span>
                  )}
                </div>
                {feedback && (
                  <div className="border-t border-slate-100 px-5 py-3 bg-slate-50">
                    <p className="text-xs text-slate-500 leading-relaxed">{feedback.summary}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link
            href="/"
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 font-medium px-5 py-3 transition-colors text-sm"
          >
            <Home className="h-4 w-4" />
            Home
          </Link>
          <button
            type="button"
            onClick={handleStartOver}
            className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-3 transition-colors shadow-sm"
          >
            <RotateCcw className="h-4 w-4" />
            Practice Again
          </button>
        </div>
      </main>
    </div>
  );
}
