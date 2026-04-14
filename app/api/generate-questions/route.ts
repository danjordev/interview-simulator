import { NextRequest, NextResponse } from 'next/server';
import { anthropic, MODEL } from '@/lib/anthropic';
import { buildQuestionGenerationPrompt } from '@/lib/prompts';
import type { GenerateQuestionsRequest } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const body: GenerateQuestionsRequest = await req.json();
    const { category, difficulty, jobDescription = '', count = 5 } = body;

    if (!category || !difficulty) {
      return NextResponse.json(
        { error: 'category and difficulty are required' },
        { status: 400 }
      );
    }

    const { system, user } = buildQuestionGenerationPrompt(
      category,
      difficulty,
      jobDescription,
      Math.min(Math.max(count, 1), 10)
    );

    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 4096,
      system,
      messages: [{ role: 'user', content: user }],
    });

    const textBlock = response.content.find((b) => b.type === 'text');
    if (!textBlock || textBlock.type !== 'text') {
      throw new Error('No text content in API response');
    }

    let parsed: { questions: unknown[] };
    try {
      parsed = JSON.parse(textBlock.text);
    } catch {
      // Strip markdown fences if the model wrapped the output
      const cleaned = textBlock.text
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/, '')
        .trim();
      parsed = JSON.parse(cleaned);
    }

    if (!Array.isArray(parsed.questions)) {
      throw new Error('Unexpected API response shape');
    }

    return NextResponse.json({ questions: parsed.questions });
  } catch (error) {
    console.error('[generate-questions]', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
