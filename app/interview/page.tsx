'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { loadSession, saveSession, getCurrentQuestion } from '@/lib/session';
import type { AnswerMode, SessionState } from '@/lib/types';
import { ProgressBar } from '@/components/ProgressBar';
import { QuestionCard } from '@/components/QuestionCard';
import { FreeformAnswer } from '@/components/FreeformAnswer';
import { MultipleChoiceAnswer } from '@/components/MultipleChoiceAnswer';
import { cn } from '@/lib/utils';

export default function InterviewPage() {
  const router = useRouter();
  const [session, setSession] = useState<SessionState | null>(null);
  const [answerMode, setAnswerMode] = useState<AnswerMode>('freeform');
  const [freeformText, setFreeformText] = useState('');
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const s = loadSession();
    if (!s || !s.questions.length) {
      router.replace('/setup');
      return;
    }
    setSession(s);
  }, [router]);

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
      </div>
    );
  }

  const question = getCurrentQuestion(session);
  if (!question) {
    router.replace('/setup');
    return null;
  }

  const canSubmit =
    answerMode === 'freeform'
      ? freeformText.trim().length > 0
      : selectedOptionIndex !== null;

  function handleSubmit() {
    if (!session || !question || !canSubmit) return;
    setIsSubmitting(true);

    const answerText =
      answerMode === 'freeform'
        ? freeformText.trim()
        : question.multipleChoiceOptions[selectedOptionIndex!];

    const updated: SessionState = {
      ...session,
      answers: [
        ...session.answers,
        {
          questionId: question.id,
          answerMode,
          answerText,
          selectedOptionIndex: answerMode === 'multiple-choice' ? selectedOptionIndex! : undefined,
        },
      ],
    };

    saveSession(updated);
    router.push('/feedback');
  }

  const current = session.currentIndex + 1;
  const total = session.questions.length;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-6 h-14 flex items-center gap-3">
          <Link
            href="/setup"
            className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Setup
          </Link>
          <span className="text-slate-300">/</span>
          <span className="text-sm font-medium text-slate-700">
            Question {current} of {total}
          </span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-10 space-y-6">
        <ProgressBar current={current} total={total} />

        <QuestionCard question={question} />

        {/* Answer mode toggle */}
        <div className="flex rounded-xl border border-slate-200 bg-white p-1 gap-1">
          {(['freeform', 'multiple-choice'] as AnswerMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setAnswerMode(mode)}
              className={cn(
                'flex-1 rounded-lg py-2 text-sm font-medium transition-all',
                answerMode === mode
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              )}
            >
              {mode === 'freeform' ? 'Write Answer' : 'Choose from Options'}
            </button>
          ))}
        </div>

        {/* Answer input */}
        <div className="animate-fade-in">
          {answerMode === 'freeform' ? (
            <FreeformAnswer value={freeformText} onChange={setFreeformText} />
          ) : (
            <MultipleChoiceAnswer
              options={question.multipleChoiceOptions as unknown as string[]}
              selectedIndex={selectedOptionIndex}
              onSelect={setSelectedOptionIndex}
            />
          )}
        </div>

        {/* Submit */}
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!canSubmit || isSubmitting}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold px-8 py-3.5 transition-colors shadow-sm"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Submitting…
            </>
          ) : (
            'Submit Answer'
          )}
        </button>
      </main>
    </div>
  );
}
