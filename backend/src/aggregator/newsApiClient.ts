import axios from 'axios'
import { v4 as uuidv4 } from 'uuid'
import { OUTLET_TIERS } from '../types'
import type { Source } from '../types'
import { extractEventType, extractLocation } from '../validation/keywordExtractor'
import { geocode } from './geocoder'

interface NewsApiArticle {
  source: { id: string | null; name: string }
  title: string
  url: string
  publishedAt: string
  description: string | null
}

interface NewsApiResponse {
  status: string
  articles: NewsApiArticle[]
}

export interface NewsApiResult {
  outlet: string
  title: string
  url: string
  publishedAt: Date
  location: string | null
  lat: number | null
  lng: number | null
  eventType: string
  source: Source
}

export async function fetchNewsApiArticles(): Promise<NewsApiResult[]> {
  const apiKey = process.env.NEWSAPI_KEY
  if (!apiKey) {
    console.warn('[NewsAPI] No API key configured, skipping')
    return []
  }

  try {
    const res = await axios.get<NewsApiResponse>('https://newsapi.org/v2/everything', {
      params: {
        q: 'airstrike OR missile OR "military operation" OR war OR conflict',
        sortBy: 'publishedAt',
        language: 'en',
        pageSize: 20,
        apiKey,
      },
      timeout: 10000,
    })

    const results: NewsApiResult[] = []
    for (const article of res.data.articles) {
      const outlet = article.source.name
      const tierInfo = OUTLET_TIERS[outlet] ?? OUTLET_TIERS['default']
      const location = extractLocation(article.title)
      const coords = location ? await geocode(location) : null
      const eventType = extractEventType(article.title, article.description ?? '')

      results.push({
        outlet,
        title: article.title,
        url: article.url,
        publishedAt: new Date(article.publishedAt),
        location,
        lat: coords?.lat ?? null,
        lng: coords?.lng ?? null,
        eventType,
        source: {
          id: uuidv4(),
          outlet,
          tier: tierInfo.tier,
          tierWeight: tierInfo.weight,
          url: article.url,
          title: article.title,
          publishedAt: new Date(article.publishedAt),
        },
      })
    }
    return results
  } catch (err) {
    console.warn('[NewsAPI] Fetch failed:', (err as Error).message)
    return []
  }
}
