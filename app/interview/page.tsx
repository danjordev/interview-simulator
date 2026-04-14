'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Loader2, Mic } from 'lucide-react';
import { loadSession, saveSession, getCurrentQuestion } from '@/lib/session';
import type { AnswerMode, SessionState } from '@/lib/types';
import { ProgressBar } from '@/components/ProgressBar';
import { QuestionCard } from '@/components/QuestionCard';
import { FreeformAnswer } from '@/components/FreeformAnswer';
import { MultipleChoiceAnswer } from '@/components/MultipleChoiceAnswer';
import { VoiceRecorder } from '@/components/VoiceRecorder';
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
    if (!s || !s.questions.length) { router.replace('/setup'); return; }
    setSession(s);
  }, [router]);

  if (!session) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-charcoal/40" />
      </div>
    );
  }

  const question = getCurrentQuestion(session);
  if (!question) { router.replace('/setup'); return null; }

  const canSubmit =
    answerMode === 'freeform'
      ? freeformText.trim().length > 0
      : selectedOptionIndex !== null;

  /** When a voice transcript arrives, switch to freeform mode and populate it. */
  function handleTranscript(text: string) {
    if (text) {
      setFreeformText(text);
      setAnswerMode('freeform');
    }
  }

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
          selectedOptionIndex:
            answerMode === 'multiple-choice' ? selectedOptionIndex! : undefined,
        },
      ],
    };

    saveSession(updated);
    router.push('/feedback');
  }

  const current = session.currentIndex + 1;
  const total = session.questions.length;

  return (
    <div className="min-h-screen bg-cream">
      {/* Nav */}
      <header className="border-b border-charcoal/10 bg-cream/80 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-3xl mx-auto px-6 h-14 flex items-center gap-3">
          <Link
            href="/setup"
            className="flex items-center gap-1.5 text-sm text-charcoal/50 hover:text-charcoal transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Setup
          </Link>
          <span className="text-charcoal/20">/</span>
          <span className="text-sm font-medium text-charcoal/70">
            Question {current} of {total}
          </span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-10 space-y-8">
        <ProgressBar current={current} total={total} />

        <QuestionCard question={question} />

        {/* ── Answer mode toggle ── */}
        <div className="flex rounded-full border border-charcoal/15 bg-white p-1 gap-1">
          {(['freeform', 'multiple-choice'] as AnswerMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setAnswerMode(mode)}
              className={cn(
                'flex-1 rounded-full py-2 text-sm font-medium transition-all',
                answerMode === mode
                  ? 'bg-charcoal text-cream shadow-sm'
                  : 'text-charcoal/50 hover:text-charcoal'
              )}
            >
              {mode === 'freeform' ? 'Write Answer' : 'Choose from Options'}
            </button>
          ))}
        </div>

        {/* ── Answer inputs ── */}
        <div className="animate-fade-in space-y-4">
          {answerMode === 'freeform' ? (
            /*
             * FreeformAnswer has VoiceRecorder built-in below the textarea.
             * onTranscript is forwarded up so we can also switch mode if needed.
             */
            <FreeformAnswer
              value={freeformText}
              onChange={setFreeformText}
              onTranscript={handleTranscript}
            />
          ) : (
            <>
              <MultipleChoiceAnswer
                options={question.multipleChoiceOptions as unknown as string[]}
                selectedIndex={selectedOptionIndex}
                onSelect={setSelectedOptionIndex}
              />

              {/*
               * In MC mode: show a compact voice shortcut.
               * When a transcript arrives, handleTranscript() auto-switches
               * the mode to freeform and populates the text.
               */}
              <div className="rounded-2xl border border-charcoal/10 bg-white px-5 py-4">
                <p className="text-xs text-charcoal/40 mb-3 flex items-center gap-1.5">
                  <Mic className="h-3 w-3" />
                  Prefer to speak your answer instead?
                </p>
                <VoiceRecorder onTranscript={handleTranscript} />
              </div>
            </>
          )}
        </div>

        {/* ── Submit ── */}
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!canSubmit || isSubmitting}
          className="w-full flex items-center justify-center gap-2 rounded-full bg-charcoal hover:bg-charcoal-800 disabled:opacity-40 text-cream font-medium px-8 py-4 transition-colors text-sm"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Submitting…
            </>
          ) : (
            <>
              Submit Answer
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </main>
    </div>
  );
}
