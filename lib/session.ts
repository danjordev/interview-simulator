import type { SessionState } from './types';

const SESSION_KEY = 'interview_session';

export function saveSession(state: SessionState): void {
  if (typeof window === 'undefined') return;
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(state));
}

export function loadSession(): SessionState | null {
  if (typeof window === 'undefined') return null;
  const raw = sessionStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SessionState;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  if (typeof window === 'undefined') return;
  sessionStorage.removeItem(SESSION_KEY);
}

export function getCurrentQuestion(state: SessionState) {
  return state.questions[state.currentIndex] ?? null;
}

export function isLastQuestion(state: SessionState): boolean {
  return state.currentIndex === state.questions.length - 1;
}
