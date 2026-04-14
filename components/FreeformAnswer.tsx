'use client';

import { VoiceRecorder } from './VoiceRecorder';

const MAX_LENGTH = 2000;

interface FreeformAnswerProps {
  value: string;
  onChange: (val: string) => void;
  /** Called when a voice transcript is ready — populates the textarea automatically */
  onTranscript?: (text: string) => void;
  placeholder?: string;
  /** Show the "Answer by voice" hint on first render (default true) */
  showVoiceHint?: boolean;
}

export function FreeformAnswer({
  value,
  onChange,
  onTranscript,
  placeholder,
  showVoiceHint = true,
}: FreeformAnswerProps) {
  function handleTranscript(text: string) {
    if (text) onChange(text.slice(0, MAX_LENGTH));
    onTranscript?.(text);
  }

  return (
    <div className="space-y-3">
      <textarea
        className="w-full min-h-[200px] rounded-2xl border border-charcoal/15 bg-white px-6 py-5 text-sm text-charcoal placeholder:text-charcoal/30 focus:outline-none focus:ring-2 focus:ring-charcoal/20 resize-y transition"
        placeholder={
          placeholder ??
          'Write your answer here. For behavioral questions, try to cover the Situation, Task, Action, and Result…'
        }
        value={value}
        onChange={(e) => onChange(e.target.value.slice(0, MAX_LENGTH))}
        maxLength={MAX_LENGTH}
      />

      {/* Bottom row: voice recorder (left) + char count (right) */}
      <div className="flex items-start justify-between gap-4">
        {showVoiceHint ? (
          <VoiceRecorder onTranscript={handleTranscript} />
        ) : (
          <span />
        )}
        <span className="text-xs text-charcoal/30 shrink-0 pt-1">
          {value.length} / {MAX_LENGTH}
        </span>
      </div>
    </div>
  );
}
