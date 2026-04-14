'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader2, Briefcase, BookOpen, Lightbulb } from 'lucide-react';
import { saveSession } from '@/lib/session';
import type { Difficulty, Question, QuestionCategory, SessionConfig } from '@/lib/types';
import { cn } from '@/lib/utils';

const CATEGORIES: {
  value: QuestionCategory;
  label: string;
  icon: React.ElementType;
  description: string;
}[] = [
  {
    value: 'behavioral',
    label: 'Behavioral',
    icon: Briefcase,
    description: 'STAR method — past experiences & how you handled them',
  },
  {
    value: 'case',
    label: 'Case / Open-ended',
    icon: BookOpen,
    description: 'Problem-solving, structured thinking & business judgment',
  },
  {
    value: 'situational',
    label: 'Situational Judgment',
    icon: Lightbulb,
    description: 'Hypothetical workplace scenarios — what would you do?',
  },
];

const DIFFICULTIES: { value: Difficulty; label: string; color: string }[] = [
  { value: 'easy', label: 'Easy', color: 'text-green-700 border-green-300 bg-green-50' },
  { value: 'medium', label: 'Medium', color: 'text-amber-700 border-amber-300 bg-amber-50' },
  { value: 'hard', label: 'Hard', color: 'text-red-700 border-red-300 bg-red-50' },
];

const QUESTION_COUNTS = [3, 5, 7];

export default function SetupPage() {
  const router = useRouter();

  const [config, setConfig] = useState<SessionConfig>({
    category: 'behavioral',
    difficulty: 'medium',
    jobDescription: '',
    questionCount: 5,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: config.category,
          difficulty: config.difficulty,
          jobDescription: config.jobDescription,
          count: config.questionCount,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? 'Failed to generate questions');
      }

      const questions = data.questions as Question[];
      if (!questions?.length) {
        throw new Error('No questions returned. Please try again.');
      }

      saveSession({
        config,
        questions,
        currentIndex: 0,
        answers: [],
      });

      router.push('/interview');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-6 h-14 flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
          <span className="text-slate-300">/</span>
          <span className="text-sm font-medium text-slate-700">Session Setup</span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-slate-900 mb-2">
            Set up your practice session
          </h1>
          <p className="text-slate-500 text-sm">
            Choose the type of questions you want to practice and we&apos;ll generate a custom session.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Question Category */}
          <fieldset>
            <legend className="text-sm font-semibold text-slate-700 mb-3">
              Question Type
            </legend>
            <div className="space-y-3">
              {CATEGORIES.map(({ value, label, icon: Icon, description }) => (
                <label
                  key={value}
                  className={cn(
                    'flex items-start gap-4 rounded-xl border p-4 cursor-pointer transition-all',
                    config.category === value
                      ? 'border-indigo-500 bg-indigo-50 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-indigo-300'
                  )}
                >
                  <input
                    type="radio"
                    name="category"
                    value={value}
                    checked={config.category === value}
                    onChange={() => setConfig((c) => ({ ...c, category: value }))}
                    className="sr-only"
                  />
                  <div
                    className={cn(
                      'flex-shrink-0 h-9 w-9 rounded-lg flex items-center justify-center',
                      config.category === value ? 'bg-indigo-600' : 'bg-slate-100'
                    )}
                  >
                    <Icon
                      className={cn(
                        'h-4 w-4',
                        config.category === value ? 'text-white' : 'text-slate-500'
                      )}
                    />
                  </div>
                  <div>
                    <p
                      className={cn(
                        'font-medium text-sm',
                        config.category === value ? 'text-indigo-900' : 'text-slate-800'
                      )}
                    >
                      {label}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">{description}</p>
                  </div>
                </label>
              ))}
            </div>
          </fieldset>

          {/* Difficulty */}
          <fieldset>
            <legend className="text-sm font-semibold text-slate-700 mb-3">Difficulty</legend>
            <div className="flex gap-3">
              {DIFFICULTIES.map(({ value, label, color }) => (
                <label
                  key={value}
                  className={cn(
                    'flex-1 text-center rounded-xl border px-4 py-2.5 text-sm font-medium cursor-pointer transition-all',
                    config.difficulty === value
                      ? color + ' shadow-sm'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  )}
                >
                  <input
                    type="radio"
                    name="difficulty"
                    value={value}
                    checked={config.difficulty === value}
                    onChange={() => setConfig((c) => ({ ...c, difficulty: value }))}
                    className="sr-only"
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>

          {/* Question Count */}
          <fieldset>
            <legend className="text-sm font-semibold text-slate-700 mb-3">
              Number of Questions
            </legend>
            <div className="flex gap-3">
              {QUESTION_COUNTS.map((count) => (
                <label
                  key={count}
                  className={cn(
                    'flex-1 text-center rounded-xl border px-4 py-2.5 text-sm font-medium cursor-pointer transition-all',
                    config.questionCount === count
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700 shadow-sm'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  )}
                >
                  <input
                    type="radio"
                    name="questionCount"
                    value={count}
                    checked={config.questionCount === count}
                    onChange={() => setConfig((c) => ({ ...c, questionCount: count }))}
                    className="sr-only"
                  />
                  {count} questions
                </label>
              ))}
            </div>
          </fieldset>

          {/* Job Description */}
          <fieldset>
            <legend className="text-sm font-semibold text-slate-700 mb-1">
              Job Description{' '}
              <span className="font-normal text-slate-400">(optional)</span>
            </legend>
            <p className="text-xs text-slate-500 mb-3">
              Paste a job description to get questions tailored to that specific role.
            </p>
            <textarea
              className="w-full min-h-[120px] rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-y transition"
              placeholder="Paste the job description here..."
              value={config.jobDescription}
              onChange={(e) =>
                setConfig((c) => ({
                  ...c,
                  jobDescription: e.target.value.slice(0, 3000),
                }))
              }
              maxLength={3000}
            />
            <div className="text-right text-xs text-slate-400 mt-1">
              {config.jobDescription.length} / 3000
            </div>
          </fieldset>

          {/* Error */}
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold px-8 py-3.5 transition-colors shadow-sm"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating questions…
              </>
            ) : (
              'Generate Questions'
            )}
          </button>
        </form>
      </main>
    </div>
  );
}
