import { streamText, convertToModelMessages, type UIMessage } from 'ai';
import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import { getCorpus } from '@/lib/corpus';
import { buildSystemPrompt } from '@/lib/prompt';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(req: Request) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: 'OPENROUTER_API_KEY is not set on the server. Add it to .env.local.' },
      { status: 500 },
    );
  }
  const modelId = process.env.OPENROUTER_MODEL ?? 'deepseek/deepseek-chat-v3.1:free';

  let body: { messages: UIMessage[] };
  try {
    body = (await req.json()) as { messages: UIMessage[] };
  } catch {
    return Response.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }
  if (!body?.messages?.length) {
    return Response.json({ error: 'messages[] required' }, { status: 400 });
  }

  let system: string;
  try {
    const corpus = await getCorpus();
    system = buildSystemPrompt(corpus);
  } catch (err) {
    console.error('[chat] corpus build failed', err);
    return Response.json({ error: 'Corpus assembly failed.' }, { status: 500 });
  }

  const openrouter = createOpenRouter({ apiKey });

  try {
    const modelMessages = await convertToModelMessages(body.messages);
    const result = streamText({
      model: openrouter(modelId),
      system,
      messages: modelMessages,
      temperature: 0.2,
    });
    return result.toUIMessageStreamResponse();
  } catch (err) {
    console.error('[chat] streamText failed', err);
    return Response.json({ error: 'LLM stream failed.' }, { status: 500 });
  }
}
