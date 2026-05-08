export type SourceType = 'official' | 'owner-reported' | 'community' | 'conflicting';

export type Source = {
  type: SourceType;
  publisher: string;
  title: string;
  url?: string;
  retrievedAt?: string;
};

export type AppliesTo = {
  make: string;
  model: string;
  years: readonly number[];
  // Broader-than-model qualifiers — e.g. engine: 'EJ255', platform: 'GD'.
  // A chunk that omits these matches any vehicle with the right make/model/year.
  engine?: string;
  platform?: string;
  // Negative filters: a chunk applies UNLESS the vehicle's trim/body matches one of these.
  excludeTrims?: readonly string[];
  excludeBody?: readonly string[];
};

export type KnowledgeChunk = {
  id: string;
  category: string;
  subcategory?: string;
  title: string;
  content: string;
  source: Source;
  appliesTo: AppliesTo;
};

export type Vehicle = {
  id: string;
  ownerId: string;
  year: number;
  make: string;
  model: string;
  trim: string | null;
  bodyStyle: string | null;
  engine: string | null;
  platform: string | null;
  vin: string | null;
  nickname: string | null;
  currentMileage: number | null;
  modNotes: string[];
  createdAt: string;
  updatedAt: string;
};

export type ChatRequestBody = {
  messages: Array<{
    id?: string;
    role: 'user' | 'assistant' | 'system';
    parts: Array<{ type: string; text?: string }>;
  }>;
};
