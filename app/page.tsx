import Link from 'next/link';
import { Brain, Star, Target, Zap, ChevronRight, CheckCircle } from 'lucide-react';

const FEATURES = [
  {
    icon: Brain,
    title: 'Three Question Types',
    description:
      'Practice Behavioral (STAR), open-ended Case scenarios, and Situational Judgment questions across three difficulty levels.',
  },
  {
    icon: Target,
    title: 'Role-Tailored Questions',
    description:
      'Paste any job description and get questions crafted specifically for that role — your practice aligns with what hiring managers actually ask.',
  },
  {
    icon: Star,
    title: 'STAR Framework Feedback',
    description:
      'Behavioral answers get broken down against the Situation, Task, Action, and Result framework so you know exactly what to improve.',
  },
  {
    icon: Zap,
    title: 'Real-Time AI Analysis',
    description:
      'Streaming feedback from Claude highlights your strengths and specific improvements — scored on a 1-10 scale calibrated for mid-level roles.',
  },
];

const STEPS = [
  'Choose question type, difficulty, and optionally paste a job description',
  'Answer each question via free-form writing or multiple-choice options',
  'Get instant AI feedback: score, strengths, improvements, and STAR breakdown',
  'Work through the full session and review your performance',
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Nav */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <span className="font-semibold text-slate-900">Interview Simulator</span>
          <Link
            href="/setup"
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
          >
            Start Practicing →
          </Link>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="max-w-5xl mx-auto px-6 pt-20 pb-16 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-4 py-1.5 text-xs font-medium text-indigo-700 mb-6">
            <Zap className="h-3 w-3" />
            Powered by Claude AI
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 leading-tight mb-5">
            Ace Your Next
            <span className="text-indigo-600"> Interview</span>
          </h1>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto mb-10 leading-relaxed">
            Practice behavioral, case, and situational interview questions with real-time AI feedback.
            Calibrated for mid-level professionals — specific, actionable, and honest.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/setup"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-8 py-3.5 transition-colors shadow-sm"
            >
              Start Practice Session
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* How it works */}
        <section className="bg-white border-y border-slate-200 py-14">
          <div className="max-w-5xl mx-auto px-6">
            <h2 className="text-xl font-semibold text-slate-800 text-center mb-10">
              How it works
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {STEPS.map((step, i) => (
                <div key={i} className="flex gap-3">
                  <div className="flex-shrink-0 h-7 w-7 rounded-full bg-indigo-600 text-white text-sm font-bold flex items-center justify-center">
                    {i + 1}
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{step}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Feature cards */}
        <section className="max-w-5xl mx-auto px-6 py-16">
          <h2 className="text-xl font-semibold text-slate-800 text-center mb-10">
            Everything you need to prepare
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 hover:shadow-md transition-shadow"
              >
                <div className="h-10 w-10 rounded-xl bg-indigo-100 flex items-center justify-center mb-4">
                  <Icon className="h-5 w-5 text-indigo-600" />
                </div>
                <h3 className="font-semibold text-slate-800 mb-2">{title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* What makes feedback useful */}
        <section className="bg-indigo-600 py-14">
          <div className="max-w-3xl mx-auto px-6 text-center">
            <h2 className="text-2xl font-bold text-white mb-4">
              Feedback that&apos;s actually useful
            </h2>
            <p className="text-indigo-200 mb-8 leading-relaxed">
              Generic feedback like &ldquo;good communication&rdquo; doesn&apos;t help you improve.
              The AI references what you actually said and tells you exactly what to add, change, or cut.
            </p>
            <ul className="text-left inline-flex flex-col gap-3 text-sm text-indigo-100">
              {[
                'Scored on a calibrated 1–10 scale for mid-level roles',
                'Specific strengths tied to your exact words',
                'Concrete improvements with guidance on how to fix them',
                'STAR element-by-element breakdown for behavioral questions',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-indigo-300 flex-shrink-0 mt-0.5" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* CTA */}
        <section className="max-w-5xl mx-auto px-6 py-20 text-center">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">
            Ready to practice?
          </h2>
          <p className="text-slate-500 mb-8">
            Set up a session in 30 seconds. No account required.
          </p>
          <Link
            href="/setup"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-8 py-3.5 transition-colors shadow-sm"
          >
            Start Practice Session
            <ChevronRight className="h-4 w-4" />
          </Link>
        </section>
      </main>

      <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-400">
        Interview Simulator — AI-powered practice for mid-level professionals
      </footer>
    </div>
  );
}
