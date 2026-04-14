import { NextRequest } from 'next/server';
import { anthropic, MODEL } from '@/lib/anthropic';
import {
  buildAnswerAnalysisSystemPrompt,
  buildAnswerAnalysisUserPrompt,
} from '@/lib/prompts';
import type { AnalyzeAnswerRequest } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const body: AnalyzeAnswerRequest = await req.json();
    const { question, answer, answerMode, questionType } = body;

    const stream = anthropic.messages.stream({
      model: MODEL,
      max_tokens: 2048,
      system: buildAnswerAnalysisSystemPrompt(),
      messages: [
        {
          role: 'user',
          content: buildAnswerAnalysisUserPrompt(
            question.text,
            questionType,
            answer,
            answerMode
          ),
        },
      ],
    });

    const encoder = new TextEncoder();

    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const event of stream) {
            if (
              event.type === 'content_block_delta' &&
              event.delta.type === 'text_delta'
            ) {
              controller.enqueue(
                encoder.encode(
                  `data: ${JSON.stringify({ text: event.delta.text })}\n\n`
                )
              );
            } else if (event.type === 'message_stop') {
              controller.enqueue(encoder.encode('data: [DONE]\n\n'));
            }
          }
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Stream error';
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ error: msg })}\n\n`)
          );
        } finally {
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
