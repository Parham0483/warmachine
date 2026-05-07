import axios from 'axios'

interface NominatimResult {
  lat: string
  lon: string
  display_name: string
}

const GEOCODE_CACHE = new Map<string, { lat: number; lng: number } | null>()

// Known conflict zone coordinates to reduce API calls
const KNOWN_LOCATIONS: Record<string, { lat: number; lng: number }> = {
  'ukraine': { lat: 48.3794, lng: 31.1656 },
  'kyiv': { lat: 50.4501, lng: 30.5234 },
  'kharkiv': { lat: 49.9935, lng: 36.2304 },
  'kherson': { lat: 46.6354, lng: 32.6169 },
  'zaporizhzhia': { lat: 47.8388, lng: 35.1396 },
  'odesa': { lat: 46.4825, lng: 30.7233 },
  'mariupol': { lat: 47.0978, lng: 37.5486 },
  'bakhmut': { lat: 48.5954, lng: 37.9990 },
  'gaza': { lat: 31.5017, lng: 34.4668 },
  'israel': { lat: 31.0461, lng: 34.8516 },
  'west bank': { lat: 31.9522, lng: 35.2332 },
  'jenin': { lat: 32.4614, lng: 35.3021 },
  'rafah': { lat: 31.2951, lng: 34.2506 },
  'sudan': { lat: 15.5007, lng: 32.5599 },
  'khartoum': { lat: 15.5007, lng: 32.5599 },
  'myanmar': { lat: 17.1751, lng: 95.9560 },
  'yemen': { lat: 15.5527, lng: 48.5164 },
  'somalia': { lat: 2.0469, lng: 45.3182 },
  'mogadishu': { lat: 2.0469, lng: 45.3182 },
  'mali': { lat: 17.5707, lng: -3.9962 },
  'sahel': { lat: 15.0, lng: 2.0 },
  'red sea': { lat: 20.0, lng: 38.0 },
}

export async function geocode(location: string): Promise<{ lat: number; lng: number } | null> {
  const key = location.toLowerCase().trim()

  if (GEOCODE_CACHE.has(key)) return GEOCODE_CACHE.get(key)!

  // Check known locations first
  for (const [known, coords] of Object.entries(KNOWN_LOCATIONS)) {
    if (key.includes(known)) {
      GEOCODE_CACHE.set(key, coords)
      return coords
    }
  }

  try {
    const res = await axios.get<NominatimResult[]>('https://nominatim.openstreetmap.org/search', {
      params: { q: location, format: 'json', limit: 1 },
      headers: { 'User-Agent': 'WARMACHINE-WarIntelLive/1.0' },
      timeout: 5000,
    })

    if (res.data.length > 0) {
      const result = { lat: parseFloat(res.data[0].lat), lng: parseFloat(res.data[0].lon) }
      GEOCODE_CACHE.set(key, result)
      return result
    }
  } catch {
    // Geocoding failure is non-fatal
  }

  GEOCODE_CACHE.set(key, null)
  return null
}
