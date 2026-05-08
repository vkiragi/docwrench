// Parses an assistant message in DocWrench's enforced format:
//
//   **Confidence:** Official
//
//   <body with [N] markers>
//
//   **Sources**
//   [1] (official) Title — URL
//   [2] (owner-reported) Title

export type Confidence =
  | 'Official'
  | 'Owner-reported'
  | 'Strong consensus'
  | 'Conflicting'
  | 'Unknown';

export type ParsedSource = {
  n: number;
  type: string;
  title: string;
  url?: string;
};

export type ParsedAssistant = {
  confidence: Confidence | null;
  body: string;
  sources: ParsedSource[];
  raw: string;
};

const CONFIDENCE_RE = /^\s*\*\*Confidence:\*\*\s*([A-Za-z\s\-]+?)\s*(?:\n|$)/m;
const SOURCES_BLOCK_RE = /\*\*Sources\*\*\s*\n([\s\S]*)$/;
const SOURCE_LINE_RE =
  /^\s*\[(\d+)\]\s*(?:\(([^)]+)\)\s*)?(.*?)(?:\s+[—-]\s+(https?:\/\/\S+))?\s*$/;

export function parseAssistantMessage(rawInput: string): ParsedAssistant {
  // Normalize: some models (gpt-oss in particular) emit full-width CJK
  // brackets 【N】 instead of ASCII [N]. Treat both as the same marker so
  // citation chips, source matching, and the body/sources split all work
  // regardless of which form the model chose.
  const raw = rawInput.replace(/【(\d+)】/g, '[$1]');

  const cm = raw.match(CONFIDENCE_RE);
  const confidence = cm ? (normalizeConfidence(cm[1]) as Confidence | null) : null;

  const sm = raw.match(SOURCES_BLOCK_RE);
  const sources: ParsedSource[] = [];
  if (sm) {
    for (const line of sm[1].split('\n')) {
      const m = line.match(SOURCE_LINE_RE);
      if (!m) continue;
      const [, nStr, type, rest, url] = m;
      // Title may contain a trailing " — URL" if the URL didn't match (no protocol). Trim.
      let title = (rest ?? '').trim();
      let trailingUrl = url;
      if (!trailingUrl) {
        const dashSplit = title.split(/\s+[—-]\s+/);
        if (dashSplit.length > 1 && /^https?:\/\//.test(dashSplit[dashSplit.length - 1])) {
          trailingUrl = dashSplit.pop();
          title = dashSplit.join(' — ');
        }
      }
      sources.push({
        n: parseInt(nStr, 10),
        type: (type ?? 'unknown').trim(),
        title: title || `Source ${nStr}`,
        url: trailingUrl,
      });
    }
  }

  // Body is everything after Confidence line and before Sources block.
  let body = raw;
  if (cm) {
    body = body.slice((cm.index ?? 0) + cm[0].length);
  }
  if (sm) {
    body = body.slice(0, body.indexOf(sm[0]));
  }
  body = body.trim();

  return { confidence, body, sources, raw };
}

function normalizeConfidence(s: string): Confidence | null {
  const v = s.trim().toLowerCase();
  if (v.startsWith('official')) return 'Official';
  if (v.startsWith('owner')) return 'Owner-reported';
  if (v.startsWith('strong')) return 'Strong consensus';
  if (v.startsWith('conflict')) return 'Conflicting';
  if (v.startsWith('unknown')) return 'Unknown';
  return null;
}

// Renders a body string into ordered nodes the UI can render, with [N] markers
// turned into structured citation tokens.
export type BodyNode =
  | { kind: 'text'; text: string }
  | { kind: 'citation'; n: number };

export function tokenizeBody(body: string): BodyNode[] {
  const out: BodyNode[] = [];
  const re = /\[(\d+)\]/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(body))) {
    if (m.index > last) out.push({ kind: 'text', text: body.slice(last, m.index) });
    out.push({ kind: 'citation', n: parseInt(m[1], 10) });
    last = m.index + m[0].length;
  }
  if (last < body.length) out.push({ kind: 'text', text: body.slice(last) });
  return out;
}
