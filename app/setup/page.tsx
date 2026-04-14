'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { saveSession } from '@/lib/session';
import type { Difficulty, Question, QuestionCategory, SessionConfig } from '@/lib/types';
import { cn } from '@/lib/utils';

const CATEGORIES: {
  value: QuestionCategory;
  label: string;
  description: string;
  bg: string;
  text: string;
  chip: string;
  circleColor: string;
}[] = [
  {
    value: 'behavioral',
    label: 'Behavioral',
    description: 'STAR method — structure past experiences into compelling stories.',
    bg: 'bg-forest',
    text: 'text-white',
    chip: 'bg-white/15 text-white',
    circleColor: 'text-white',
  },
  {
    value: 'case',
    label: 'Case / Open-ended',
    description: 'Structured thinking, problem-solving and business judgment.',
    bg: 'bg-mint',
    text: 'text-white',
    chip: 'bg-white/20 text-white',
    circleColor: 'text-white',
  },
  {
    value: 'situational',
    label: 'Situational',
    description: 'Hypothetical scenarios — what would you do and why?',
    bg: 'bg-gold',
    text: 'text-ink',
    chip: 'bg-black/10 text-ink',
    circleColor: 'text-ink',
  },
];

const DIFFICULTIES: { value: Difficulty; label: string; sub: string }[] = [
  { value: 'easy', label: 'Easy', sub: 'Foundational skills' },
  { value: 'medium', label: 'Medium', sub: 'Mid-level scope' },
  { value: 'hard', label: 'Hard', sub: 'Senior-adjacent' },
];

const QUESTION_COUNTS = [3, 5, 7];

function SetupPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [config, setConfig] = useState<SessionConfig>({
    category: 'behavioral',
    difficulty: 'medium',
    jobDescription: '',
    questionCount: 5,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pre-select category from URL ?category=
  useEffect(() => {
    const cat = searchParams.get('category') as QuestionCategory | null;
    if (cat && ['behavioral', 'case', 'situational'].includes(cat)) {
      setConfig((c) => ({ ...c, category: cat }));
    }
  }, [searchParams]);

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
      if (!res.ok) throw new Error(data.error ?? 'Failed to generate questions');

      const questions = data.questions as Question[];
      if (!questions?.length) throw new Error('No questions returned. Please try again.');

      saveSession({ config, questions, currentIndex: 0, answers: [] });
      router.push('/interview');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setIsLoading(false);
    }
  }

  const selectedCat = CATEGORIES.find((c) => c.value === config.category)!;

  return (
    <div className="min-h-screen bg-cream">
      {/* Nav */}
      <header className="border-b border-charcoal/10 bg-cream/80 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-6 h-14 flex items-center gap-3">
          <Link href="/" className="flex items-center gap-1.5 text-sm text-charcoal/50 hover:text-charcoal transition-colors">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </Link>
          <span className="text-charcoal/20">/</span>
          <span className="text-sm font-medium">Session Setup</span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="mb-12">
          <p className="chip border border-charcoal/15 bg-transparent text-charcoal/50 mb-5">
            Configure your session
          </p>
          <h1 className="font-display text-display-sm font-semibold text-ink leading-tight">
            Set up your<br />
            <em className="not-italic text-charcoal/40">practice session.</em>
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-10">
          {/* ── Question Type ── */}
          <fieldset>
            <legend className="text-xs font-medium uppercase tracking-widest text-charcoal/40 mb-4">
              Question Type
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {CATEGORIES.map(({ value, label, description, bg, text, chip, circleColor }) => (
                <label
                  key={value}
                  className={cn(
                    'relative overflow-hidden rounded-2xl p-6 cursor-pointer transition-all min-h-[160px] flex flex-col justify-between',
                    config.category === value
                      ? `${bg} ${text} ring-2 ring-offset-2 ring-offset-cream ring-charcoal/30`
                      : 'bg-white border border-charcoal/10 hover:border-charcoal/20 text-charcoal'
                  )}
                >
                  {/* decorative circles when selected */}
                  {config.category === value && (
                    <>
                      <div className={`card-circle ${circleColor}`} />
                      <div className={`card-circle-sm ${circleColor}`} />
                    </>
                  )}
                  <input
                    type="radio"
                    name="category"
                    value={value}
                    checked={config.category === value}
                    onChange={() => setConfig((c) => ({ ...c, category: value }))}
                    className="sr-only"
                  />
                  <span className={cn('chip w-fit text-[10px]', config.category === value ? chip : 'bg-charcoal/8 text-charcoal/60')}>
                    {label}
                  </span>
                  <p className={cn('text-sm leading-snug mt-auto pt-6 relative z-10', config.category === value ? 'opacity-80' : 'text-charcoal/50')}>
                    {description}
                  </p>
                </label>
              ))}
            </div>
          </fieldset>

          {/* ── Difficulty ── */}
          <fieldset>
            <legend className="text-xs font-medium uppercase tracking-widest text-charcoal/40 mb-4">
              Difficulty
            </legend>
            <div className="flex gap-3">
              {DIFFICULTIES.map(({ value, label, sub }) => (
                <label
                  key={value}
                  className={cn(
                    'flex-1 rounded-2xl border p-4 cursor-pointer transition-all text-center',
                    config.difficulty === value
                      ? 'border-charcoal bg-charcoal text-cream'
                      : 'border-charcoal/10 bg-white text-charcoal hover:border-charcoal/25'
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
                  <p className="text-sm font-medium">{label}</p>
                  <p className={cn('text-xs mt-0.5', config.difficulty === value ? 'text-cream/60' : 'text-charcoal/40')}>
                    {sub}
                  </p>
                </label>
              ))}
            </div>
          </fieldset>

          {/* ── Question count ── */}
          <fieldset>
            <legend className="text-xs font-medium uppercase tracking-widest text-charcoal/40 mb-4">
              Number of Questions
            </legend>
            <div className="flex gap-3">
              {QUESTION_COUNTS.map((count) => (
                <label
                  key={count}
                  className={cn(
                    'flex-1 rounded-2xl border p-4 cursor-pointer transition-all text-center',
                    config.questionCount === count
                      ? 'border-charcoal bg-charcoal text-cream'
                      : 'border-charcoal/10 bg-white text-charcoal hover:border-charcoal/25'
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
                  <p className="font-display text-2xl font-semibold">{count}</p>
                  <p className={cn('text-xs mt-0.5', config.questionCount === count ? 'text-cream/60' : 'text-charcoal/40')}>
                    question{count !== 1 ? 's' : ''}
                  </p>
                </label>
              ))}
            </div>
          </fieldset>

          {/* ── Job Description ── */}
          <fieldset>
            <div className="flex items-baseline justify-between mb-2">
              <legend className="text-xs font-medium uppercase tracking-widest text-charcoal/40">
                Job Description
              </legend>
              <span className="text-xs text-charcoal/30">Optional · tailors questions to the role</span>
            </div>
            <textarea
              className="w-full min-h-[120px] rounded-2xl border border-charcoal/10 bg-white px-5 py-4 text-sm text-charcoal placeholder:text-charcoal/30 focus:outline-none focus:ring-2 focus:ring-charcoal/30 resize-y transition"
              placeholder="Paste a job description to get questions tailored to this specific role…"
              value={config.jobDescription}
              onChange={(e) => setConfig((c) => ({ ...c, jobDescription: e.target.value.slice(0, 3000) }))}
              maxLength={3000}
            />
            <div className="text-right text-xs text-charcoal/30 mt-1.5">
              {config.jobDescription.length} / 3000
            </div>
          </fieldset>

          {/* Error */}
          {error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 rounded-full bg-charcoal hover:bg-charcoal-800 disabled:opacity-50 text-cream font-medium px-8 py-4 transition-colors text-sm"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating questions…
              </>
            ) : (
              <>
                Generate {config.questionCount} Questions
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      </main>
    </div>
  );
}

// Wrap in Suspense for useSearchParams
import { Suspense } from 'react';
export default function SetupPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-cream" />}>
      <SetupPageInner />
    </Suspense>
  );
}
