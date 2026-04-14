'use client';

import { Mic, Square, RotateCcw, Check, Loader2, MicOff, AlertCircle } from 'lucide-react';
import { useVoiceRecorder } from '@/hooks/useVoiceRecorder';
import { cn } from '@/lib/utils';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface VoiceRecorderProps {
  /** Called with the final transcript once the user clicks "Use this recording" */
  onTranscript: (text: string) => void;
  className?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function VoiceRecorder({ onTranscript, className }: VoiceRecorderProps) {
  const {
    status,
    duration,
    audioUrl,
    error,
    permissionDenied,
    isSupported,
    startRecording,
    stopRecording,
    transcribeAndUse,
    reRecord,
    reset,
  } = useVoiceRecorder();

  // Don't render anything if the browser can't record
  if (!isSupported) return null;

  // ── Idle ────────────────────────────────────────────────────────────────────
  if (status === 'idle') {
    return (
      <div className={cn('flex items-center gap-3', className)}>
        <button
          type="button"
          onClick={startRecording}
          className="group flex items-center gap-2 rounded-full border border-charcoal/15 bg-white px-4 py-2 text-sm font-medium text-charcoal/50 transition-all hover:border-charcoal/30 hover:text-charcoal active:scale-95 min-h-[40px]"
          aria-label="Answer by voice"
        >
          <Mic className="h-4 w-4 transition-transform group-hover:scale-110" />
          <span>Answer by voice</span>
        </button>
      </div>
    );
  }

  // ── Requesting permission ───────────────────────────────────────────────────
  if (status === 'requesting') {
    return (
      <div className={cn('flex items-center gap-2.5 text-sm text-charcoal/50', className)}>
        <Loader2 className="h-4 w-4 animate-spin shrink-0" />
        Requesting microphone access…
      </div>
    );
  }

  // ── Recording ───────────────────────────────────────────────────────────────
  if (status === 'recording') {
    return (
      <div
        className={cn(
          'flex items-center gap-4 rounded-2xl border border-red-200 bg-red-50 px-5 py-3',
          className
        )}
        role="status"
        aria-live="polite"
      >
        {/* Pulsing red dot */}
        <span className="relative flex h-3 w-3 shrink-0" aria-hidden>
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-60" />
          <span className="relative inline-flex h-3 w-3 rounded-full bg-red-500" />
        </span>

        {/* Timer */}
        <span
          className="text-sm font-semibold text-red-700 tabular-nums min-w-[3ch]"
          aria-label={`Recording duration: ${formatDuration(duration)}`}
        >
          {formatDuration(duration)}
        </span>

        <span className="text-xs text-red-400 flex-1 hidden sm:block">Recording…</span>

        {/* Stop button — large tap target for mobile */}
        <button
          type="button"
          onClick={stopRecording}
          className="flex items-center gap-1.5 rounded-full bg-red-600 hover:bg-red-700 active:scale-95 text-white px-4 py-2 text-xs font-medium transition-all min-h-[36px] min-w-[80px] justify-center"
          aria-label="Stop recording"
        >
          <Square className="h-3 w-3 fill-current" />
          Stop
        </button>
      </div>
    );
  }

  // ── Preview ─────────────────────────────────────────────────────────────────
  if (status === 'preview') {
    return (
      <div
        className={cn(
          'rounded-2xl border border-charcoal/12 bg-white p-5 space-y-4',
          className
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium uppercase tracking-widest text-charcoal/40">
            Recording preview
          </p>
          <span className="chip bg-charcoal/8 text-charcoal/50">
            {formatDuration(duration)}
          </span>
        </div>

        {/* Native audio player */}
        {audioUrl && (
          // eslint-disable-next-line jsx-a11y/media-has-caption
          <audio
            controls
            src={audioUrl}
            className="w-full"
            style={{ accentColor: '#1A1A1A', height: '2.5rem' }}
          />
        )}

        {/* Actions */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={reRecord}
            className="flex items-center gap-1.5 rounded-full border border-charcoal/15 bg-cream px-4 py-2.5 text-xs font-medium text-charcoal/60 hover:border-charcoal/30 hover:text-charcoal transition-all min-h-[40px] active:scale-95"
            aria-label="Discard and re-record"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Re-record
          </button>

          <button
            type="button"
            onClick={() => transcribeAndUse(onTranscript)}
            className="flex-1 flex items-center justify-center gap-1.5 rounded-full bg-charcoal hover:bg-charcoal-800 active:scale-95 text-cream px-4 py-2.5 text-xs font-medium transition-all min-h-[40px]"
            aria-label="Use this recording and transcribe it"
          >
            <Check className="h-3.5 w-3.5" />
            Use this recording
          </button>
        </div>
      </div>
    );
  }

  // ── Transcribing ────────────────────────────────────────────────────────────
  if (status === 'transcribing') {
    return (
      <div
        className={cn(
          'flex items-center gap-3 rounded-2xl border border-charcoal/10 bg-white px-5 py-3',
          className
        )}
        role="status"
        aria-live="polite"
      >
        <Loader2 className="h-4 w-4 animate-spin text-charcoal/40 shrink-0" />
        <p className="text-sm text-charcoal/60">Transcribing your answer…</p>
      </div>
    );
  }

  // ── Done ────────────────────────────────────────────────────────────────────
  if (status === 'done') {
    return (
      <div className={cn('flex items-center justify-between', className)}>
        <p className="text-xs text-charcoal/50 flex items-center gap-1.5">
          <Check className="h-3.5 w-3.5 text-mint shrink-0" />
          Voice answer transcribed — review and edit above
        </p>
        <button
          type="button"
          onClick={reset}
          className="text-xs text-charcoal/40 hover:text-charcoal/70 transition-colors underline ml-4 shrink-0"
        >
          Record again
        </button>
      </div>
    );
  }

  // ── Error ───────────────────────────────────────────────────────────────────
  if (status === 'error') {
    return (
      <div
        className={cn(
          'rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 space-y-2.5',
          className
        )}
        role="alert"
      >
        {/* Message */}
        <div className="flex items-start gap-2.5">
          {permissionDenied ? (
            <MicOff className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
          )}
          <p className="text-xs text-amber-800 leading-relaxed">{error}</p>
        </div>

        {/* Extra guidance for permission denial */}
        {permissionDenied && (
          <p className="text-xs text-amber-700 leading-relaxed pl-6">
            To fix: click the 🔒 or camera/mic icon in your browser&apos;s address bar →
            set Microphone to &ldquo;Allow&rdquo; → reload the page.
          </p>
        )}

        {/* Retry (only if not a permission error — those need a page reload) */}
        {!permissionDenied && (
          <button
            type="button"
            onClick={reset}
            className="text-xs text-amber-700 underline pl-6 min-h-[28px]"
          >
            Try again
          </button>
        )}
      </div>
    );
  }

  return null;
}
