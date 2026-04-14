'use client';

import { useState, useRef, useCallback, useEffect } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

export type RecordingStatus =
  | 'idle'          // nothing happening
  | 'requesting'    // awaiting getUserMedia permission
  | 'recording'     // actively capturing audio
  | 'preview'       // recording stopped, awaiting user decision
  | 'transcribing'  // POSTing to /api/transcribe
  | 'done'          // transcript delivered to parent
  | 'error';        // unrecoverable error (permission denied, etc.)

export interface UseVoiceRecorderReturn {
  status: RecordingStatus;
  duration: number;           // seconds elapsed while recording
  audioUrl: string | null;    // object URL for the <audio> preview
  error: string | null;
  permissionDenied: boolean;
  isSupported: boolean;       // false → MediaRecorder unavailable in this browser
  startRecording: () => Promise<void>;
  stopRecording: () => void;
  transcribeAndUse: (onTranscript: (text: string) => void) => Promise<void>;
  reRecord: () => void;
  reset: () => void;
}

// Preferred codec order — first supported wins
const PREFERRED_MIME_TYPES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/ogg;codecs=opus',
  'audio/mp4',
];

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useVoiceRecorder(): UseVoiceRecorderReturn {
  const [status, setStatus] = useState<RecordingStatus>('idle');
  const [duration, setDuration] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);

  // Refs hold mutable resources that don't need to trigger re-renders
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioBlobRef = useRef<Blob | null>(null);
  const mimeTypeRef = useRef<string>('audio/webm');
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);

  // Browser SpeechRecognition — runs in parallel as a free fallback transcript
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const fallbackTextRef = useRef<string>('');

  // Keep a ref to the current object URL so we can revoke it on cleanup
  const objectUrlRef = useRef<string | null>(null);

  // ── Check support ──────────────────────────────────────────────────────────
  const isSupported =
    typeof window !== 'undefined' &&
    typeof MediaRecorder !== 'undefined' &&
    !!navigator.mediaDevices?.getUserMedia;

  // ── Cleanup on unmount ─────────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      _clearTimer();
      _stopStream();
      _stopRecognition();
      _revokeUrl();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Navigation guard while recording ──────────────────────────────────────
  useEffect(() => {
    if (status !== 'recording') return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [status]);

  // ── Private helpers ────────────────────────────────────────────────────────

  function _clearTimer() {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }

  function _stopStream() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }

  function _revokeUrl() {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  }

  function _stopRecognition() {
    try {
      recognitionRef.current?.stop();
    } catch {
      /* ignore */
    }
    recognitionRef.current = null;
  }

  /** Start the browser's SpeechRecognition alongside MediaRecorder. */
  function _startSpeechRecognition() {
    if (typeof window === 'undefined') return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SR: typeof SpeechRecognition | undefined =
      (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition;
    if (!SR) return;

    fallbackTextRef.current = '';
    const rec = new SR();
    rec.continuous = true;
    rec.interimResults = false;
    rec.lang = 'en-US';

    rec.onresult = (e: SpeechRecognitionEvent) => {
      const chunk = Array.from(e.results)
        .slice(e.resultIndex)
        .map((r) => r[0].transcript)
        .join(' ');
      fallbackTextRef.current = (fallbackTextRef.current + ' ' + chunk).trim();
    };
    rec.onerror = () => {/* silent */};

    recognitionRef.current = rec;
    try {
      rec.start();
    } catch {
      /* ignore if already started */
    }
  }

  // ── Public API ─────────────────────────────────────────────────────────────

  const startRecording = useCallback(async () => {
    if (!isSupported) {
      setError('Audio recording is not supported in this browser. Please type your answer.');
      setStatus('error');
      return;
    }

    setStatus('requesting');
    setError(null);
    setPermissionDenied(false);
    chunksRef.current = [];
    fallbackTextRef.current = '';

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 16000,
        },
      });
    } catch (err) {
      const isDenied =
        err instanceof DOMException &&
        (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError');

      setPermissionDenied(isDenied);
      setError(
        isDenied
          ? 'Microphone access was denied. Enable it in your browser address bar and try again.'
          : 'Could not access your microphone. Check your device settings and try again.'
      );
      setStatus('error');
      return;
    }

    streamRef.current = stream;

    // Choose best supported MIME type
    const mimeType =
      PREFERRED_MIME_TYPES.find((t) => MediaRecorder.isTypeSupported(t)) ?? '';
    mimeTypeRef.current = mimeType || 'audio/webm';

    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    mediaRecorderRef.current = recorder;

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: mimeTypeRef.current });
      audioBlobRef.current = blob;
      _revokeUrl();
      const url = URL.createObjectURL(blob);
      objectUrlRef.current = url;
      setAudioUrl(url);
      setStatus('preview');
    };

    recorder.start(100); // collect chunks every 100 ms
    startTimeRef.current = Date.now();
    setStatus('recording');
    setDuration(0);

    timerRef.current = setInterval(() => {
      setDuration(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 500);

    _startSpeechRecognition();
  }, [isSupported]);

  const stopRecording = useCallback(() => {
    _clearTimer();
    _stopRecognition();

    const recorder = mediaRecorderRef.current;
    const elapsed = (Date.now() - startTimeRef.current) / 1000;

    if (!recorder || recorder.state === 'inactive') {
      _stopStream();
      return;
    }

    if (elapsed < 1) {
      recorder.stop();
      _stopStream();
      setStatus('idle');
      setError('Recording too short — try holding for at least 1 second.');
      // Clear error after 3 s so user can try again
      setTimeout(() => setError(null), 3000);
      return;
    }

    recorder.stop();
    _stopStream();
    // onstop callback transitions to 'preview'
  }, []);

  const transcribeAndUse = useCallback(
    async (onTranscript: (text: string) => void) => {
      const blob = audioBlobRef.current;
      if (!blob) return;

      setStatus('transcribing');

      try {
        const body = new FormData();
        body.append('audio', blob, 'recording.webm');
        body.append('fallback', fallbackTextRef.current.trim());

        const res = await fetch('/api/transcribe', { method: 'POST', body });
        const data: { transcription?: string; error?: string; source?: string } =
          await res.json();

        if (!res.ok || !data.transcription === undefined) {
          throw new Error(data.error ?? 'Transcription failed');
        }

        const text = (data.transcription ?? '').trim();
        setStatus('done');
        // Deliver the transcript (or browser fallback if server returned empty)
        onTranscript(text || fallbackTextRef.current.trim());
      } catch (err) {
        // Final fallback: use whatever SpeechRecognition captured
        const fallback = fallbackTextRef.current.trim();
        if (fallback) {
          setStatus('done');
          onTranscript(fallback);
        } else {
          setError(
            err instanceof Error
              ? err.message
              : 'Transcription failed. Please type your answer instead.'
          );
          setStatus('error');
        }
      }
    },
    []
  );

  const reRecord = useCallback(() => {
    _revokeUrl();
    setAudioUrl(null);
    audioBlobRef.current = null;
    chunksRef.current = [];
    setDuration(0);
    setError(null);
    setStatus('idle');
  }, []);

  const reset = useCallback(() => {
    _clearTimer();
    _stopStream();
    _stopRecognition();
    _revokeUrl();
    setAudioUrl(null);
    audioBlobRef.current = null;
    chunksRef.current = [];
    setDuration(0);
    setError(null);
    setPermissionDenied(false);
    setStatus('idle');
  }, []);

  return {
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
  };
}
