import Anthropic from '@anthropic-ai/sdk';

// Singleton — server-side only; ANTHROPIC_API_KEY is never sent to the browser
export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export const MODEL = 'claude-sonnet-4-6' as const;
