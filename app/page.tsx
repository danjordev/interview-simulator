import Link from 'next/link';
import { ArrowRight, Zap } from 'lucide-react';

const TRACKS = [
  {
    label: 'Behavioral',
    title: 'STAR Method\nMastery',
    description: 'Structure past experiences into compelling stories hiring managers remember.',
    bg: 'bg-forest',
    text: 'text-white',
    chip: 'bg-white/15 text-white',
    circleColor: 'text-white',
    href: '/setup?category=behavioral',
  },
  {
    label: 'Case Study',
    title: 'Problem-\nSolving Edge',
    description: 'Demonstrate structured thinking and business judgment under pressure.',
    bg: 'bg-mint',
    text: 'text-white',
    chip: 'bg-white/20 text-white',
    circleColor: 'text-white',
    href: '/setup?category=case',
  },
  {
    label: 'Situational',
    title: 'Judgment\nScenarios',
    description: 'Navigate ambiguous workplace dilemmas that reveal how you lead and decide.',
    bg: 'bg-gold',
    text: 'text-ink',
    chip: 'bg-black/10 text-ink',
    circleColor: 'text-ink',
    href: '/setup?category=situational',
  },
  {
    label: 'Full Session',
    title: 'Complete\nPrep Path',
    description: 'Mix all question types across difficulty levels for a complete interview simulation.',
    bg: 'bg-charcoal-900',
    text: 'text-cream',
    chip: 'bg-white/10 text-cream',
    circleColor: 'text-cream',
    href: '/setup',
  },
];

const FEATURES = [
  { num: '3', label: 'Question types', sub: 'Behavioral · Case · Situational' },
  { num: '3', label: 'Difficulty tiers', sub: 'Easy · Medium · Hard' },
  { num: 'AI', label: 'Streaming feedback', sub: 'Live analysis as you submit' },
  { num: 'STAR', label: 'Framework scoring', sub: 'Situaton · Task · Action · Result' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-cream flex flex-col">

      {/* ── Nav ─────────────────────────────────────────────── */}
      <header className="border-b border-charcoal/10 bg-cream/80 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Logo circle */}
            <div className="h-7 w-7 rounded-full border-2 border-charcoal flex items-center justify-center">
              <span className="text-xs font-semibold font-display">I</span>
            </div>
            <span className="text-sm font-medium tracking-tight">Interview Simulator</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/setup" className="btn-outline text-xs px-4 py-1.5 hidden sm:inline-flex">
              Practice
            </Link>
            <Link
              href="/setup"
              className="btn-dark text-xs px-4 py-2"
            >
              Start Free
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">

        {/* ── Hero ─────────────────────────────────────────── */}
        <section className="max-w-6xl mx-auto px-6 pt-20 pb-10">
          <div className="max-w-4xl">
            {/* Tag */}
            <div className="inline-flex items-center gap-2 rounded-full border border-charcoal/15 bg-white/60 px-4 py-1.5 text-xs font-medium text-charcoal/70 mb-8">
              <Zap className="h-3 w-3" />
              Powered by Claude AI
            </div>

            {/* Display headline */}
            <h1 className="font-display text-display-xl font-semibold text-ink leading-none mb-6">
              Unlock your potential,<br />
              <em className="not-italic text-charcoal/40">master the interview.</em>
            </h1>

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-8 mt-8">
              <p className="text-base text-charcoal/60 max-w-sm leading-relaxed">
                AI-powered practice for mid-level professionals. Specific, actionable feedback — scored and calibrated to what hiring managers actually look for.
              </p>
              <Link
                href="/setup"
                className="btn-dark gap-2 self-start sm:self-auto shrink-0"
              >
                Start Prep Path
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* ── Divider label ────────────────────────────────── */}
        <section className="max-w-6xl mx-auto px-6 pt-12 pb-4 flex items-center justify-between">
          <p className="text-xs font-medium uppercase tracking-widest text-charcoal/40">
            Preparation Tracks
          </p>
          <p className="text-xs text-charcoal/40">4 paths available</p>
        </section>

        {/* ── Track cards ──────────────────────────────────── */}
        <section className="max-w-6xl mx-auto px-6 pb-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {TRACKS.map(({ label, title, description, bg, text, chip, circleColor, href }) => (
              <Link
                key={label}
                href={href}
                className={`group relative overflow-hidden rounded-3xl p-7 flex flex-col justify-between min-h-[280px] transition-transform hover:-translate-y-1 hover:shadow-xl ${bg} ${text}`}
              >
                {/* Decorative circles */}
                <div className={`card-circle ${circleColor}`} />
                <div className={`card-circle-sm ${circleColor}`} />

                {/* Top label */}
                <span className={`chip w-fit ${chip} mb-auto`}>{label}</span>

                {/* Title + arrow */}
                <div className="mt-8">
                  <h2 className="font-display text-3xl font-semibold leading-tight whitespace-pre-line mb-3">
                    {title}
                  </h2>
                  <p className="text-sm opacity-70 leading-relaxed mb-4">{description}</p>
                  <span className="inline-flex items-center gap-1 text-xs font-medium opacity-60 group-hover:opacity-100 transition-opacity">
                    Practice now <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ── Stats strip ──────────────────────────────────── */}
        <section className="border-y border-charcoal/10 bg-white/40">
          <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-2 lg:grid-cols-4 gap-8">
            {FEATURES.map(({ num, label, sub }) => (
              <div key={label}>
                <p className="font-display text-4xl font-semibold text-ink mb-1">{num}</p>
                <p className="text-sm font-medium text-charcoal mb-0.5">{label}</p>
                <p className="text-xs text-charcoal/50">{sub}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── How feedback works ───────────────────────────── */}
        <section className="max-w-6xl mx-auto px-6 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <p className="chip border border-charcoal/15 bg-transparent text-charcoal/60 mb-6">
                The feedback difference
              </p>
              <h2 className="font-display text-display-md font-semibold text-ink leading-tight mb-6">
                Feedback that&apos;s<br />
                <em className="not-italic text-charcoal/40">actually specific.</em>
              </h2>
              <p className="text-charcoal/60 leading-relaxed mb-8 max-w-sm">
                Generic coaching like &ldquo;good communication&rdquo; won&apos;t move the needle. Every piece of feedback is tied to what you actually said — with a clear path to fix it.
              </p>
              <Link href="/setup" className="btn-dark">
                Try a session
              </Link>
            </div>

            {/* Feedback preview card */}
            <div className="bg-white rounded-3xl border border-charcoal/10 p-8 shadow-sm space-y-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium uppercase tracking-widest text-charcoal/40">Sample feedback</p>
                <span className="rounded-full bg-forest text-white text-xs font-semibold px-3 py-1">8 / 10 Strong</span>
              </div>
              <p className="text-sm text-charcoal/50 italic border-l-2 border-charcoal/15 pl-4">
                &ldquo;Tell me about a time you led a project under tight constraints.&rdquo;
              </p>
              <div className="space-y-3">
                <div className="rounded-xl border-l-4 border-mint bg-mint/8 px-4 py-3">
                  <p className="text-xs font-semibold text-mint mb-1">✓ Strength</p>
                  <p className="text-xs text-charcoal/70 leading-relaxed">You quantified the timeline reduction clearly — cutting delivery by 3 weeks is a concrete, memorable result that grounds your story.</p>
                </div>
                <div className="rounded-xl border-l-4 border-gold bg-gold/10 px-4 py-3">
                  <p className="text-xs font-semibold text-gold-dark mb-1">↑ Improve</p>
                  <p className="text-xs text-charcoal/70 leading-relaxed">The &ldquo;Task&rdquo; element is thin — add one sentence on why this project was specifically your responsibility to lead.</p>
                </div>
              </div>
              {/* STAR mini */}
              <div className="grid grid-cols-4 gap-2 pt-2 border-t border-charcoal/8">
                {['S', 'T', 'A', 'R'].map((l, i) => (
                  <div key={l} className={`rounded-lg py-2 text-center ${i === 1 ? 'bg-gold/20' : 'bg-charcoal/5'}`}>
                    <p className="text-xs font-bold text-charcoal/60">{l}</p>
                    <p className="text-[10px] text-charcoal/40 mt-0.5">{i === 1 ? 'Thin' : 'Good'}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── CTA banner ───────────────────────────────────── */}
        <section className="max-w-6xl mx-auto px-6 pb-20">
          <div className="bg-charcoal-900 rounded-3xl px-10 py-14 flex flex-col sm:flex-row items-center justify-between gap-8">
            <div>
              <h2 className="font-display text-display-sm font-semibold text-cream mb-3">
                Ready to practice?
              </h2>
              <p className="text-cream/50 text-sm max-w-xs">
                No account needed. Set up a session in 30 seconds.
              </p>
            </div>
            <Link href="/setup" className="btn-outline border-cream/30 text-cream hover:bg-cream hover:text-charcoal shrink-0">
              Start a session <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-charcoal/10 py-6 text-center text-xs text-charcoal/40">
        Interview Simulator — AI-powered practice for mid-level professionals
      </footer>
    </div>
  );
}
