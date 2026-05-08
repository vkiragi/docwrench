import {
  streamText,
  convertToModelMessages,
  stepCountIs,
  type UIMessage,
} from 'ai';
import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import { getCorpus } from '@/lib/corpus';
import { buildContextualPrompt, vehicleDescriptor } from '@/lib/prompt';
import { getCurrentUserId } from '@/lib/single-user';
import { getVehicleForUser } from '@/lib/db/vehicles';
import { makeSearchWebTool } from '@/lib/tools/search-web';

// Single-user mode — auth disabled. Original guard:
//   import { auth } from '@/auth';
//   const session = await auth();
//   if (!session?.user?.id) return Response.json({ error: 'Not signed in.' }, { status: 401 });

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

  const userId = await getCurrentUserId();

  const vehicle = await getVehicleForUser(userId);
  if (!vehicle) {
    return Response.json(
      { error: 'No vehicle on profile. Add one at /garage/new before chatting.' },
      { status: 400 },
    );
  }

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
  let corpusSize: number;
  try {
    const corpus = await getCorpus(vehicle);
    corpusSize = corpus.length;
    system = buildContextualPrompt({ corpus, vehicle });
  } catch (err) {
    console.error('[chat] corpus build failed', err);
    return Response.json({ error: 'Corpus assembly failed.' }, { status: 500 });
  }

  const openrouter = createOpenRouter({ apiKey });

  // search_web's number counter starts after the static corpus, so the model
  // can cite web results with [N] markers in the same numbering scheme. The
  // factory is called per-request — each request gets its own counter.
  const searchWeb = makeSearchWebTool({
    baseN: corpusSize + 1,
    vehicleDescriptor: vehicleDescriptor(vehicle),
  });

  try {
    const modelMessages = await convertToModelMessages(body.messages);
    const result = streamText({
      model: openrouter(modelId),
      system,
      messages: modelMessages,
      tools: { search_web: searchWeb },
      // Cap the agent loop at 5 steps so a confused model can't infinite-loop
      // on tool calls. Plenty for: search → answer, or search → search → answer.
      stopWhen: stepCountIs(5),
      temperature: 0.2,
    });
    return result.toUIMessageStreamResponse();
  } catch (err) {
    console.error('[chat] streamText failed', err);
    return Response.json({ error: 'LLM stream failed.' }, { status: 500 });
  }
}
