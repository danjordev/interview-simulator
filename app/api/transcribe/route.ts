import { NextRequest, NextResponse } from 'next/server';
import { anthropic, MODEL } from '@/lib/anthropic';

// Max audio size: 24 MB (Anthropic document limit is 32 MB; leave headroom)
const MAX_BYTES = 24 * 1024 * 1024;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const audioFile = formData.get('audio') as File | null;
    // Browser SpeechRecognition live transcript — used as fallback if Anthropic
    // returns an error (e.g. model doesn't support this audio codec)
    const browserFallback = ((formData.get('fallback') as string) ?? '').trim();

    if (!audioFile) {
      return NextResponse.json({ error: 'No audio file provided' }, { status: 400 });
    }

    if (audioFile.size > MAX_BYTES) {
      return NextResponse.json(
        { error: 'Audio file too large. Please keep recordings under ~3 minutes.' },
        { status: 400 }
      );
    }

    // Very small blobs are likely silent/empty recordings
    if (audioFile.size < 500) {
      return NextResponse.json({ transcription: browserFallback });
    }

    const buffer = await audioFile.arrayBuffer();
    const base64 = Buffer.from(buffer).toString('base64');
    // Prefer the explicit type from the browser; fall back to webm
    const mimeType = audioFile.type || 'audio/webm';

    try {
      /*
       * Send audio to Claude as a base64-encoded document source.
       * claude-sonnet-4-6 accepts audio/webm, audio/ogg, audio/mp4, and audio/wav.
       * The `as any` cast is needed because older SDK typedefs list only PDF media
       * types for `document` blocks; newer runtime versions accept audio too.
       */
      const response = await anthropic.messages.create({
        model: MODEL,
        max_tokens: 2048,
        messages: [
          {
            role: 'user',
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            content: [
              {
                type: 'text',
                text: 'Please provide a word-for-word transcription of this audio recording. Output only the transcribed speech — no labels, timestamps, quotation marks, or commentary. If the recording is silent or unintelligible, output an empty string.',
              },
              {
                type: 'document',
                source: {
                  type: 'base64',
                  media_type: mimeType,
                  data: base64,
                },
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
              } as any,
            ],
          },
        ],
      });

      const textBlock = response.content.find((b) => b.type === 'text');
      const transcription =
        textBlock?.type === 'text' ? textBlock.text.trim() : '';

      return NextResponse.json({ transcription, source: 'claude' });
    } catch (claudeErr) {
      // If Claude can't process this audio format, use the browser's live
      // SpeechRecognition transcript that was sent alongside the blob.
      console.warn('[transcribe] Claude error, using browser fallback:', claudeErr);

      if (browserFallback) {
        return NextResponse.json({
          transcription: browserFallback,
          source: 'browser-fallback',
        });
      }

      // No fallback available — surface the error
      const msg =
        claudeErr instanceof Error ? claudeErr.message : 'Transcription failed';
      return NextResponse.json({ error: msg }, { status: 500 });
    }
  } catch (error) {
    console.error('[transcribe]', error);
    const message = error instanceof Error ? error.message : 'Transcription failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
