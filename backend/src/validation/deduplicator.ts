import type { Incident, Source } from '../types'

// Simple string similarity using Jaccard index on word sets
function similarity(a: string, b: string): number {
  const setA = new Set(a.toLowerCase().split(/\s+/))
  const setB = new Set(b.toLowerCase().split(/\s+/))
  const intersection = new Set([...setA].filter(w => setB.has(w)))
  const union = new Set([...setA, ...setB])
  return intersection.size / union.size
}

export function findDuplicate(
  newTitle: string,
  newLat: number,
  newLng: number,
  existingIncidents: Incident[]
): Incident | null {
  const GEO_THRESHOLD_KM = 50
  const TITLE_SIMILARITY_THRESHOLD = 0.4

  for (const incident of existingIncidents) {
    // Geographic proximity check (rough km calculation)
    const dLat = Math.abs(incident.lat - newLat) * 111
    const dLng = Math.abs(incident.lng - newLng) * 111 * Math.cos((incident.lat * Math.PI) / 180)
    const distanceKm = Math.sqrt(dLat * dLat + dLng * dLng)

    if (distanceKm < GEO_THRESHOLD_KM) {
      const titleSim = similarity(newTitle, incident.title)
      if (titleSim > TITLE_SIMILARITY_THRESHOLD) {
        return incident
      }
    }
  }
  return null
}

export function mergeSources(existing: Source[], incoming: Source[]): Source[] {
  const merged = [...existing]
  for (const src of incoming) {
    const alreadyExists = merged.some(s => s.outlet === src.outlet || s.url === src.url)
    if (!alreadyExists) {
      merged.push(src)
    }
  }
  return merged
}
