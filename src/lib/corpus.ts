import 'server-only';
import type { KnowledgeChunk, Vehicle } from './types';
import { wrxKnowledge } from './wrx-knowledge';
import { getNhtsaChunks } from './nhtsa';

const TTL_MS = 24 * 60 * 60 * 1000;
let cached: { data: KnowledgeChunk[]; fetchedAt: number } | null = null;

async function getAllChunks(): Promise<KnowledgeChunk[]> {
  if (cached && Date.now() - cached.fetchedAt < TTL_MS) {
    return cached.data;
  }
  const nhtsa = await getNhtsaChunks();
  const data: KnowledgeChunk[] = [...wrxKnowledge, ...nhtsa];
  cached = { data, fetchedAt: Date.now() };
  return data;
}

// Lenient: only exclude on positive mismatch. If a chunk says engine='EJ255'
// and the vehicle has no engine recorded, we include it — the LLM will pick
// what's relevant, and we'd rather over-include than under-include in MVP.
export function chunkAppliesToVehicle(
  chunk: KnowledgeChunk,
  vehicle: Vehicle,
): boolean {
  const a = chunk.appliesTo;
  if (a.make !== vehicle.make) return false;
  if (a.model !== vehicle.model) return false;
  if (!a.years.includes(vehicle.year)) return false;
  if (a.engine && vehicle.engine && a.engine !== vehicle.engine) return false;
  if (a.platform && vehicle.platform && a.platform !== vehicle.platform)
    return false;
  if (a.excludeTrims && vehicle.trim && a.excludeTrims.includes(vehicle.trim))
    return false;
  if (a.excludeBody && vehicle.bodyStyle && a.excludeBody.includes(vehicle.bodyStyle))
    return false;
  return true;
}

export async function getCorpus(vehicle?: Vehicle): Promise<KnowledgeChunk[]> {
  const all = await getAllChunks();
  if (!vehicle) return all;
  return all.filter((c) => chunkAppliesToVehicle(c, vehicle));
}
