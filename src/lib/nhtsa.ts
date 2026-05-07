import 'server-only';
import type { KnowledgeChunk } from './types';

const TTL_MS = 24 * 60 * 60 * 1000;
const cache = new Map<string, { data: unknown; fetchedAt: number }>();

const YEARS = [2008, 2009, 2010] as const;

interface NhtsaRecallRecord {
  Manufacturer: string;
  NHTSACampaignNumber: string;
  Component: string;
  Summary: string;
  Consequence: string;
  Remedy: string;
  Notes: string;
  ReportReceivedDate: string;
  ModelYear: string;
  Make: string;
  Model: string;
  parkIt?: boolean;
  parkOutSide?: boolean;
  overTheAirUpdate?: boolean;
  NHTSAActionNumber?: string;
}

interface NhtsaRecallResponse {
  Count: number;
  Message: string;
  results: NhtsaRecallRecord[];
}

interface NhtsaComplaintRecord {
  odiNumber: number;
  manufacturer: string;
  crash: boolean;
  fire: boolean;
  numberOfInjuries: number;
  numberOfDeaths: number;
  dateOfIncident: string;
  dateComplaintFiled: string;
  vin: string;
  components: string;
  summary: string;
  products: Array<{
    type: string;
    productYear: string;
    productMake: string;
    productModel: string;
    manufacturer: string;
  }>;
}

interface NhtsaComplaintResponse {
  count: number;
  message: string;
  results: NhtsaComplaintRecord[];
}

async function fetchYear<T>(endpoint: string, year: number): Promise<T | null> {
  const url = `https://api.nhtsa.gov/${endpoint}?make=Subaru&model=WRX&modelYear=${year}`;
  const cached = cache.get(url);
  if (cached && Date.now() - cached.fetchedAt < TTL_MS) {
    return cached.data as T;
  }
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(15_000) });
    if (!res.ok) {
      console.error(`[nhtsa] ${url} -> ${res.status}`);
      return null;
    }
    const data = (await res.json()) as T;
    cache.set(url, { data, fetchedAt: Date.now() });
    return data;
  } catch (err) {
    console.error(`[nhtsa] fetch failed ${url}`, err);
    return null;
  }
}

const RETRIEVED = () => new Date().toISOString().slice(0, 10);

function recallToChunk(r: NhtsaRecallRecord): KnowledgeChunk {
  const summary = [
    r.Summary && `Summary: ${r.Summary}`,
    r.Consequence && `Consequence: ${r.Consequence}`,
    r.Remedy && `Remedy: ${r.Remedy}`,
    r.Notes && r.Notes.trim() && `Notes: ${r.Notes}`,
  ]
    .filter(Boolean)
    .join(' ');

  return {
    id: `recall-${r.NHTSACampaignNumber}-${r.ModelYear}`,
    category: 'recall',
    subcategory: r.Component.split(':')[0]?.toLowerCase().trim(),
    title: `Recall ${r.NHTSACampaignNumber}: ${r.Component}`,
    content: `${r.ModelYear} ${r.Make} ${r.Model}. ${summary}`.trim(),
    source: {
      type: 'official',
      publisher: 'NHTSA',
      title: `Recall ${r.NHTSACampaignNumber} — ${r.Manufacturer}`,
      url: `https://www.nhtsa.gov/recalls?nhtsaId=${r.NHTSACampaignNumber}`,
      retrievedAt: RETRIEVED(),
    },
    appliesTo: {
      make: 'Subaru',
      model: 'WRX',
      years: [parseInt(r.ModelYear, 10)],
      excludeTrims: ['STI'],
    },
  };
}

function complaintToChunk(c: NhtsaComplaintRecord, year: number): KnowledgeChunk {
  return {
    id: `complaint-${c.odiNumber}`,
    category: 'common-failure',
    subcategory: c.components.split(':')[0]?.toLowerCase().trim(),
    title: `Owner complaint #${c.odiNumber} — ${c.components}`,
    content: c.summary,
    source: {
      type: 'owner-reported',
      publisher: 'NHTSA Complaints',
      title: `ODI #${c.odiNumber} — filed ${c.dateComplaintFiled}`,
      retrievedAt: RETRIEVED(),
    },
    appliesTo: {
      make: 'Subaru',
      model: 'WRX',
      years: [year],
      excludeTrims: ['STI'],
    },
  };
}

function isStiOnly(text: string | undefined): boolean {
  if (!text) return false;
  return /\bSTI\b/.test(text) && !/\bWRX\b/.test(text.replace(/STI/gi, ''));
}

export async function getNhtsaChunks(): Promise<KnowledgeChunk[]> {
  const recallPromises = YEARS.map((y) =>
    fetchYear<NhtsaRecallResponse>('recalls/recallsByVehicle', y),
  );
  const complaintPromises = YEARS.map((y) =>
    fetchYear<NhtsaComplaintResponse>('complaints/complaintsByVehicle', y),
  );

  const [recalls, complaints] = await Promise.all([
    Promise.all(recallPromises),
    Promise.all(complaintPromises),
  ]);

  const chunks: KnowledgeChunk[] = [];

  for (const recallRes of recalls) {
    if (!recallRes?.results) continue;
    for (const r of recallRes.results) {
      if (isStiOnly(r.Notes) || isStiOnly(r.Summary)) continue;
      chunks.push(recallToChunk(r));
    }
  }

  for (let i = 0; i < complaints.length; i++) {
    const complaintRes = complaints[i];
    const year = YEARS[i];
    if (!complaintRes?.results) continue;
    for (const c of complaintRes.results) {
      chunks.push(complaintToChunk(c, year));
    }
  }

  return chunks;
}
