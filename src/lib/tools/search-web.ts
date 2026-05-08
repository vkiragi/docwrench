import 'server-only';
import { tool } from 'ai';
import { z } from 'zod';

// A single web result the model gets back from search_web. Pre-numbered so
// the model can cite it directly with [N] markers in the same scheme as
// corpus chunks — no separate numbering scheme to keep straight.
export type WebResult = {
  number: number;
  type: 'web';
  title: string;
  url: string;
  snippet: string;
};

const TAVILY_ENDPOINT = 'https://api.tavily.com/search';

async function tavilySearch(
  query: string,
  apiKey: string,
  count = 5,
): Promise<Array<{ title: string; url: string; content: string }>> {
  const res = await fetch(TAVILY_ENDPOINT, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      query,
      max_results: count,
      search_depth: 'basic',
      include_answer: false,
      include_raw_content: false,
    }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) {
    throw new Error(`Tavily returned ${res.status}: ${await res.text()}`);
  }
  const json = (await res.json()) as {
    results?: Array<{ title: string; url: string; content: string }>;
  };
  return json.results ?? [];
}

// Tavily returns clean text in `content`. Trim whitespace so snippets render
// without leading/trailing newlines polluting the UI.
function clean(s: string): string {
  return s.replace(/\s+/g, ' ').trim();
}

// Factory: returns a configured search_web tool whose results continue the
// citation numbering past the static corpus. baseN is the index AFTER the
// last static-corpus number — so if corpus has 24 chunks, baseN=25.
// Calling tool() inside the request handler ensures each request gets its
// own numbering counter.
export function makeSearchWebTool(args: {
  baseN: number;
  vehicleDescriptor: string;
}) {
  let next = args.baseN;

  return tool({
    description:
      'Search the public web when the SOURCES block does not cover the question. ' +
      'Useful for service procedures, tool sizes, parts compatibility, owner-reported quirks, ' +
      'and anything else not pre-loaded in the static corpus. ' +
      'Results come back pre-numbered — cite them with [N] markers exactly the same way you cite corpus sources, ' +
      'and list them in the **Sources** section as `[N] (web) Title — URL`. ' +
      `Tip: include "${args.vehicleDescriptor}" (or just the year + model) in your query so results match the user's specific car.`,
    inputSchema: z.object({
      query: z
        .string()
        .min(3)
        .max(200)
        .describe(
          'A focused web search query, e.g. "2010 Subaru WRX manual transmission drain plug socket size".',
        ),
    }),
    execute: async ({ query }): Promise<{ results: WebResult[]; note?: string }> => {
      const apiKey = process.env.TAVILY_API_KEY;
      if (!apiKey) {
        return {
          results: [],
          note: 'TAVILY_API_KEY is not configured on the server. Web search is unavailable — answer with "Unknown" if the static SOURCES do not cover the question.',
        };
      }
      try {
        const raw = await tavilySearch(query, apiKey, 5);
        const results: WebResult[] = raw.map((r) => ({
          number: next++,
          type: 'web' as const,
          title: clean(r.title),
          url: r.url,
          snippet: clean(r.content),
        }));
        if (results.length === 0) {
          return {
            results: [],
            note: 'No web results for that query. Try refining (more specific tool/component names, year/model included).',
          };
        }
        return { results };
      } catch (err) {
        console.error('[search_web] failed', err);
        return {
          results: [],
          note: `Web search failed: ${err instanceof Error ? err.message : 'unknown error'}.`,
        };
      }
    },
  });
}
