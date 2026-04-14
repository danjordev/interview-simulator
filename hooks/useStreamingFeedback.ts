'use client';

import { useState, useCallback, useRef } from 'react';
import type { AnalyzeAnswerRequest, FeedbackResult } from '@/lib/types';

interface StreamingState {
  rawText: string;
  parsed: FeedbackResult | null;
  isStreaming: boolean;
  error: string | null;
}

export function useStreamingFeedback() {
  const [state, setState] = useState<StreamingState>({
    rawText: '',
    parsed: null,
    isStreaming: false,
    error: null,
  });

  const abortRef = useRef<AbortController | null>(null);

  const analyze = useCallback(async (payload: AnalyzeAnswerRequest) => {
    // Cancel any in-flight request
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setState({ rawText: '', parsed: null, isStreaming: true, error: null });

    try {
      const res = await fetch('/api/analyze-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        throw new Error(`Request failed: ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';

      outer: while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        for (const line of chunk.split('\n')) {
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6).trim();
          if (data === '[DONE]') break outer;

          try {
            const parsed = JSON.parse(data) as { text?: string; error?: string };
            if (parsed.error) throw new Error(parsed.error);
            if (parsed.text) {
              accumulated += parsed.text;
              setState((prev) => ({ ...prev, rawText: accumulated }));
            }
          } catch (parseErr) {
            if (parseErr instanceof Error && parseErr.message !== 'Unexpected end of JSON input') {
              throw parseErr;
            }
          }
        }
      }

      // Parse the complete JSON once the stream ends
      let feedbackResult: FeedbackResult | null = null;
      try {
        const cleaned = accumulated
          .replace(/^```(?:json)?\s*/i, '')
          .replace(/\s*```$/, '')
          .trim();
        feedbackResult = JSON.parse(cleaned) as FeedbackResult;
      } catch {
        throw new Error('Failed to parse feedback response. Please try again.');
      }

      setState((prev) => ({
        ...prev,
        parsed: feedbackResult,
        isStreaming: false,
      }));
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setState((prev) => ({
        ...prev,
        isStreaming: false,
        error: err instanceof Error ? err.message : 'Unknown error',
      }));
    }
  }, []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setState({ rawText: '', parsed: null, isStreaming: false, error: null });
  }, []);

  return { ...state, analyze, reset };
}
