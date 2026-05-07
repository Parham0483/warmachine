export type EventType =
  | 'airstrike'
  | 'missile'
  | 'ground'
  | 'naval'
  | 'explosion'
  | 'ceasefire'
  | 'unknown'

export interface Source {
  id: string
  outlet: string
  tier: 1 | 2 | 3
  tierWeight: number
  url: string
  title: string
  publishedAt: Date
}

export interface Incident {
  id: string
  title: string
  summary: string
  location: string
  lat: number
  lng: number
  eventType: EventType
  sources: Source[]
  confidenceScore: number
  reportCount: number
  gdeltCorroborated: boolean
  firstReportedAt: Date
  lastUpdatedAt: Date
  isBreaking: boolean
}

export interface Stats {
  activeConflicts: number
  incidents24h: number
  hottestZone: string
  verificationRate: number
  sourcesOnline: number
}

export const WAR_KEYWORDS = [
  'airstrike', 'air strike', 'missile strike', 'bombing', 'shelling',
  'ground offensive', 'ceasefire', 'casualty', 'casualties', 'explosion',
  'military operation', 'drone strike', 'naval blockade', 'rocket attack',
  'artillery', 'conflict', 'combat', 'troops', 'frontline', 'bombardment',
  'offensive', 'attack', 'strike', 'assault', 'killed', 'wounded',
]

export const OUTLET_TIERS: Record<string, { tier: 1 | 2 | 3; weight: number }> = {
  'Reuters':      { tier: 1, weight: 10 },
  'AP News':      { tier: 1, weight: 10 },
  'Associated Press': { tier: 1, weight: 10 },
  'BBC':          { tier: 2, weight: 7 },
  'BBC World':    { tier: 2, weight: 7 },
  'The Guardian': { tier: 2, weight: 7 },
  'Al Jazeera':   { tier: 2, weight: 7 },
  'default':      { tier: 3, weight: 4 },
}
