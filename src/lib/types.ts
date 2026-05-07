export type SourceType = 'official' | 'owner-reported' | 'community' | 'conflicting';

export type Source = {
  type: SourceType;
  publisher: string;
  title: string;
  url?: string;
  retrievedAt?: string;
};

export type KnowledgeChunk = {
  id: string;
  category: string;
  subcategory?: string;
  title: string;
  content: string;
  source: Source;
  appliesTo: {
    make: 'Subaru';
    model: 'WRX';
    years: number[];
    excludeTrims?: string[];
    excludeBody?: string[];
  };
};

export type ChatRequestBody = {
  messages: Array<{
    id?: string;
    role: 'user' | 'assistant' | 'system';
    parts: Array<{ type: string; text?: string }>;
  }>;
};
