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
import { ScoreBadge } from '@/components/ScoreBadge';

export default function FeedbackPage() {
  const router = useRouter();
  const [session, setSession] = useState<SessionState | null>(null);
  const [showQuestion, setShowQuestion] = useState(false);
  const analyzeCalledRef = useRef(false);
  const { rawText, parsed, isStreaming, error, analyze } = useStreamingFeedback();

  useEffect(() => {
    const s = loadSession();
    if (!s || !s.answers.length) {
      router.replace('/setup');
      return;
    }
    setSession(s);

    if (!analyzeCalledRef.current) {
      analyzeCalledRef.current = true;
      const question = s.questions[s.currentIndex];
      const lastAnswer = s.answers[s.answers.length - 1];
      analyze({
        question,
        answer: lastAnswer.answerText,
        answerMode: lastAnswer.answerMode,
        questionType: question.category,
      });
    }
  }, [router, analyze]);

  // Save feedback result to session once parsed
  useEffect(() => {
    if (!parsed || !session) return;
    const answerIndex = session.answers.length - 1;
    if (session.answers[answerIndex]?.feedbackResult) return; // already saved

    const updated: SessionState = {
      ...session,
      answers: session.answers.map((a, i) =>
        i === answerIndex ? { ...a, feedbackResult: parsed } : a
      ),
    };
    saveSession(updated);
    setSession(updated);
  }, [parsed, session]);

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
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
    const updated: SessionState = {
      ...session,
      currentIndex: session.currentIndex + 1,
    };
    saveSession(updated);
    router.push('/interview');
  }

  function handleFinish() {
    router.push('/summary');
  }

  function handleStartOver() {
    clearSession();
    router.push('/setup');
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-6 h-14 flex items-center gap-3">
          <Link
            href="/interview"
            className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Question
          </Link>
          <span className="text-slate-300">/</span>
          <span className="text-sm font-medium text-slate-700">Feedback</span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-10 space-y-6">
        <ProgressBar current={current} total={total} />

        {/* Collapsible question recap */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => setShowQuestion((v) => !v)}
            className="w-full flex items-center justify-between px-5 py-4 text-left"
          >
            <span className="text-sm font-medium text-slate-600">Question recap</span>
            {showQuestion ? (
              <ChevronUp className="h-4 w-4 text-slate-400" />
            ) : (
              <ChevronDown className="h-4 w-4 text-slate-400" />
            )}
          </button>
          {showQuestion && (
            <div className="px-5 pb-4 border-t border-slate-100 pt-3 space-y-3">
              <p className="text-sm font-medium text-slate-800">{question.text}</p>
              <div className="rounded-lg bg-slate-50 border border-slate-200 px-4 py-3">
                <p className="text-xs text-slate-500 mb-1 font-medium">Your answer</p>
                <p className="text-sm text-slate-700 leading-relaxed">{lastAnswer.answerText}</p>
              </div>
            </div>
          )}
        </div>

        {/* Feedback content */}
        {error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 space-y-3">
            <p className="text-sm font-medium text-red-700">
              Failed to analyze your answer
            </p>
            <p className="text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={() =>
                analyze({
                  question,
                  answer: lastAnswer.answerText,
                  answerMode: lastAnswer.answerMode,
                  questionType: question.category,
                })
              }
              className="text-sm text-red-700 underline"
            >
              Try again
            </button>
          </div>
        ) : isStreaming && !parsed ? (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center gap-3">
              <Loader2 className="h-5 w-5 animate-spin text-indigo-500" />
              <span className="text-sm font-medium text-slate-600">
                Analyzing your answer…
              </span>
            </div>
            {rawText && (
              <div className="rounded-lg bg-slate-50 border border-slate-200 px-4 py-3">
                <p className="text-xs font-mono text-slate-400 leading-relaxed line-clamp-6 streaming-cursor">
                  {rawText}
                </p>
              </div>
            )}
            {/* Skeleton lines */}
            <div className="space-y-3 animate-pulse">
              <div className="h-3 bg-slate-200 rounded w-3/4" />
              <div className="h-3 bg-slate-200 rounded w-1/2" />
              <div className="h-3 bg-slate-200 rounded w-5/6" />
            </div>
          </div>
        ) : parsed ? (
          <FeedbackPanel
            result={parsed}
            questionCategory={question.category}
            isStreaming={isStreaming}
          />
        ) : null}

        {/* Navigation buttons */}
        {parsed && (
          <div className="flex flex-col sm:flex-row gap-3 pt-2 animate-slide-up">
            <button
              type="button"
              onClick={handleStartOver}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 font-medium px-5 py-3 transition-colors text-sm"
            >
              <RotateCcw className="h-4 w-4" />
              Start Over
            </button>

            {isLast ? (
              <button
                type="button"
                onClick={handleFinish}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-3 transition-colors shadow-sm"
              >
                <Trophy className="h-4 w-4" />
                View Session Summary
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-3 transition-colors shadow-sm"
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
