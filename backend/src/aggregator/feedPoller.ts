import Parser from 'rss-parser'
import { v4 as uuidv4 } from 'uuid'
import { containsWarKeyword, extractEventType, extractLocation } from '../validation/keywordExtractor'
import { geocode } from './geocoder'
import { OUTLET_TIERS } from '../types'
import type { Source } from '../types'

const parser = new Parser()

const RSS_FEEDS: { url: string; outlet: string }[] = [
  { url: 'https://feeds.reuters.com/reuters/worldNews', outlet: 'Reuters' },
  { url: 'http://feeds.bbci.co.uk/news/world/rss.xml', outlet: 'BBC World' },
  { url: 'https://www.aljazeera.com/xml/rss/all.xml', outlet: 'Al Jazeera' },
  { url: 'https://www.theguardian.com/world/rss', outlet: 'The Guardian' },
  { url: 'https://rsshub.app/apnews/topics/world-news', outlet: 'AP News' },
]

export interface RawArticle {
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

export async function pollFeed(feed: { url: string; outlet: string }): Promise<RawArticle[]> {
  const articles: RawArticle[] = []

  try {
    const parsed = await parser.parseURL(feed.url)
    const tierInfo = OUTLET_TIERS[feed.outlet] ?? OUTLET_TIERS['default']

    for (const item of parsed.items.slice(0, 20)) {
      const title = item.title ?? ''
      if (!containsWarKeyword(title)) continue

      const rawCat = item.categories?.[0]
      const catStr = typeof rawCat === 'string' ? rawCat : null
      const location = extractLocation(title) ?? catStr ?? 'Unknown'
      const coords = location !== 'Unknown' ? await geocode(location) : null
      const eventType = extractEventType(title, item.contentSnippet ?? '')

      articles.push({
        outlet: feed.outlet,
        title,
        url: item.link ?? '',
        publishedAt: item.pubDate ? new Date(item.pubDate) : new Date(),
        location,
        lat: coords?.lat ?? null,
        lng: coords?.lng ?? null,
        eventType,
        source: {
          id: uuidv4(),
          outlet: feed.outlet,
          tier: tierInfo.tier,
          tierWeight: tierInfo.weight,
          url: item.link ?? '',
          title,
          publishedAt: item.pubDate ? new Date(item.pubDate) : new Date(),
        },
      })
    }
  } catch (err) {
    console.warn(`[FeedPoller] Failed to poll ${feed.outlet}: ${(err as Error).message}`)
  }

  return articles
}

export async function pollAllFeeds(): Promise<RawArticle[]> {
  const results = await Promise.allSettled(RSS_FEEDS.map(f => pollFeed(f)))
  return results
    .filter((r): r is PromiseFulfilledResult<RawArticle[]> => r.status === 'fulfilled')
    .flatMap(r => r.value)
}

export { RSS_FEEDS }
