export type EventType =
  | 'airstrike'
  | 'missile'
  | 'ground'
  | 'naval'
  | 'explosion'
  | 'ceasefire'
  | 'unknown';

export interface Source {
  id: string;
  outlet: string;
  tier: 1 | 2 | 3;
  tierWeight: number;
  url: string;
  title: string;
  publishedAt: Date;
}

export interface Incident {
  id: string;
  title: string;
  summary: string;
  location: string;
  lat: number;
  lng: number;
  eventType: EventType;
  sources: Source[];
  confidenceScore: number;
  reportCount: number;
  gdeltCorroborated: boolean;
  firstReportedAt: Date;
  lastUpdatedAt: Date;
  isBreaking: boolean;
}

export interface AppState {
  incidents: Incident[];
  selectedIncident: Incident | null;
  filter: FilterState;
  isConnected: boolean;
  lastUpdated: Date | null;
}

export interface FilterState {
  regions: string[];
  eventTypes: EventType[];
  minConfidence: number;
  dateRange: { from: Date; to: Date } | null;
  searchQuery: string;
}

export interface Stats {
  activeConflicts: number;
  incidents24h: number;
  hottestZone: string;
  verificationRate: number;
  sourcesOnline: number;
}

export const EVENT_COLORS: Record<EventType, string> = {
  airstrike: '#FF2D20',
  missile:   '#FF6B00',
  explosion: '#FFB800',
  ground:    '#A855F7',
  naval:     '#00B4D8',
  ceasefire: '#22C55E',
  unknown:   '#94A3B8',
};

export const TIER_COLORS: Record<1 | 2 | 3, string> = {
  1: '#FFD700',
  2: '#C0C0C0',
  3: '#808080',
};
