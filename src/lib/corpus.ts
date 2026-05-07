import 'server-only';
import type { KnowledgeChunk } from './types';
import { wrxKnowledge } from './wrx-knowledge';
import { getNhtsaChunks } from './nhtsa';

const TTL_MS = 24 * 60 * 60 * 1000;
let cached: { data: KnowledgeChunk[]; fetchedAt: number } | null = null;

export async function getCorpus(): Promise<KnowledgeChunk[]> {
  if (cached && Date.now() - cached.fetchedAt < TTL_MS) {
    return cached.data;
  }
  const nhtsa = await getNhtsaChunks();
  const data: KnowledgeChunk[] = [...wrxKnowledge, ...nhtsa];
  cached = { data, fetchedAt: Date.now() };
  return data;
}
