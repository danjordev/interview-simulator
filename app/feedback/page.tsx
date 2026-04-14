'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, RotateCcw, Loader2, Trophy, ChevronDown, ChevronUp } from 'lucide-react';
import { loadSession, saveSession, isLastQuestion, clearSession } from '@/lib/session';
import type { SessionState } from '@/lib/types';
import { ProgressBar } from '@/components/ProgressBar';
import { FeedbackPanel } from '@/components/FeedbackPanel';
import { useStreamingFeedback } from '@/hooks/useStreamingFeedback';

export default function FeedbackPage() {
  const router = useRouter();
  const [session, setSession] = useState<SessionState | null>(null);
  const [showQuestion, setShowQuestion] = useState(false);
  const analyzeCalledRef = useRef(false);
  const { rawText, parsed, isStreaming, error, analyze } = useStreamingFeedback();

  useEffect(() => {
    const s = loadSession();
    if (!s || !s.answers.length) { router.replace('/setup'); return; }
    setSession(s);

    if (!analyzeCalledRef.current) {
      analyzeCalledRef.current = true;
      const question = s.questions[s.currentIndex];
      const lastAnswer = s.answers[s.answers.length - 1];
      analyze({ question, answer: lastAnswer.answerText, answerMode: lastAnswer.answerMode, questionType: question.category });
    }
  }, [router, analyze]);

  useEffect(() => {
    if (!parsed || !session) return;
    const answerIndex = session.answers.length - 1;
    if (session.answers[answerIndex]?.feedbackResult) return;

    const updated: SessionState = {
      ...session,
      answers: session.answers.map((a, i) => i === answerIndex ? { ...a, feedbackResult: parsed } : a),
    };
    saveSession(updated);
    setSession(updated);
  }, [parsed, session]);

  if (!session) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-charcoal/40" />
      </div>
    );
  }

  const question = session.questions[session.currentIndex];
  const lastAnswer = session.answers[session.answers.length - 1];
  const isLast = isLastQuestion(session);
  const current = session.currentIndex + 1;
  const total = session.questions.length;

  function handleNext() {
    if (!session) return;
    const updated: SessionState = { ...session, currentIndex: session.currentIndex + 1 };
    saveSession(updated);
    router.push('/interview');
  }

  return (
    <div className="min-h-screen bg-cream">
      {/* Nav */}
      <header className="border-b border-charcoal/10 bg-cream/80 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-3xl mx-auto px-6 h-14 flex items-center gap-3">
          <Link href="/interview" className="flex items-center gap-1.5 text-sm text-charcoal/50 hover:text-charcoal transition-colors">
            <ArrowLeft className="h-3.5 w-3.5" />
            Question
          </Link>
          <span className="text-charcoal/20">/</span>
          <span className="text-sm font-medium text-charcoal/70">Feedback</span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-10 space-y-6">
        <ProgressBar current={current} total={total} />

        {/* Collapsible question recap */}
        <div className="bg-white rounded-2xl border border-charcoal/10 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowQuestion((v) => !v)}
            className="w-full flex items-center justify-between px-6 py-4 text-left"
          >
            <span className="text-xs font-medium uppercase tracking-widest text-charcoal/40">
              Question recap
            </span>
            {showQuestion
              ? <ChevronUp className="h-4 w-4 text-charcoal/30" />
              : <ChevronDown className="h-4 w-4 text-charcoal/30" />
            }
          </button>
          {showQuestion && (
            <div className="px-6 pb-5 border-t border-charcoal/6 pt-4 space-y-4">
              <p className="text-sm font-medium text-charcoal">{question.text}</p>
              <div className="rounded-xl bg-cream border border-charcoal/8 px-4 py-3">
                <p className="text-xs text-charcoal/40 mb-1.5 font-medium uppercase tracking-wide">Your answer</p>
                <p className="text-sm text-charcoal/70 leading-relaxed">{lastAnswer.answerText}</p>
              </div>
            </div>
          )}
        </div>

        {/* Feedback */}
        {error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-5 space-y-3">
            <p className="text-sm font-medium text-red-700">Failed to analyze your answer</p>
            <p className="text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={() => analyze({ question, answer: lastAnswer.answerText, answerMode: lastAnswer.answerMode, questionType: question.category })}
              className="text-sm text-red-700 underline"
            >
              Try again
            </button>
          </div>
        ) : isStreaming && !parsed ? (
          <div className="bg-white rounded-2xl border border-charcoal/10 p-7 space-y-5">
            <div className="flex items-center gap-3">
              <Loader2 className="h-4 w-4 animate-spin text-charcoal/40" />
              <span className="text-sm text-charcoal/50">Analysing your answer…</span>
            </div>
            {rawText && (
              <div className="rounded-xl bg-cream border border-charcoal/8 px-4 py-3">
                <p className="text-xs font-mono text-charcoal/30 leading-relaxed line-clamp-5 streaming-cursor">
                  {rawText}
                </p>
              </div>
            )}
            <div className="space-y-2.5 animate-pulse">
              <div className="h-2.5 bg-charcoal/8 rounded-full w-3/4" />
              <div className="h-2.5 bg-charcoal/8 rounded-full w-1/2" />
              <div className="h-2.5 bg-charcoal/8 rounded-full w-5/6" />
            </div>
          </div>
        ) : parsed ? (
          <FeedbackPanel result={parsed} questionCategory={question.category} isStreaming={isStreaming} />
        ) : null}

        {/* Navigation */}
        {parsed && (
          <div className="flex flex-col sm:flex-row gap-3 pt-2 animate-slide-up">
            <button
              type="button"
              onClick={() => { clearSession(); router.push('/setup'); }}
              className="btn-ghost gap-2"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Start Over
            </button>

            {isLast ? (
              <button
                type="button"
                onClick={() => router.push('/summary')}
                className="flex-1 flex items-center justify-center gap-2 rounded-full bg-charcoal hover:bg-charcoal-800 text-cream font-medium px-6 py-3 transition-colors text-sm"
              >
                <Trophy className="h-4 w-4" />
                View Session Summary
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="flex-1 flex items-center justify-center gap-2 rounded-full bg-charcoal hover:bg-charcoal-800 text-cream font-medium px-6 py-3 transition-colors text-sm"
              >
                Next Question
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
