import type { Incident, Source } from '../types'

export function calculateConfidence(incident: Incident): number {
  let score = 0

  // 1. SOURCE DIVERSITY — max 40 pts
  const uniqueOutlets = new Set(incident.sources.map((s: Source) => s.outlet)).size
  score += Math.min(uniqueOutlets * 8, 40)

  // 2. SOURCE TIER WEIGHT — max 30 pts
  const tierPoints = incident.sources.reduce((acc: number, s: Source) => acc + s.tierWeight, 0)
  score += Math.min(tierPoints, 30)

  // 3. TEMPORAL CLUSTERING — max 20 pts
  const thirtyMinAgo = Date.now() - 30 * 60 * 1000
  const recentCount = incident.sources.filter(
    (s: Source) => new Date(s.publishedAt).getTime() > thirtyMinAgo
  ).length
  score += Math.min(recentCount * 5, 20)

  // 4. GDELT CORROBORATION BONUS — 10 pts
  if (incident.gdeltCorroborated) score += 10

  return Math.min(Math.round(score), 100)
}

export function isBreaking(incident: Incident): boolean {
  const tier1Sources = incident.sources.filter((s: Source) => s.tier === 1)
  return incident.confidenceScore > 85 && tier1Sources.length >= 3
}
