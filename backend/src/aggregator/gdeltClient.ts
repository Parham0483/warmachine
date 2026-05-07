import axios from 'axios'

interface GdeltArticle {
  url: string
  title: string
  seendate: string
  sourcecountry: string
  sourcelang: string
}

interface GdeltResponse {
  articles?: GdeltArticle[]
}

const GDELT_BASE = process.env.GDELT_BASE_URL ?? 'https://api.gdeltproject.org/api/v2'

export async function fetchGdeltArticles(query = 'war airstrike missile conflict'): Promise<GdeltArticle[]> {
  try {
    const res = await axios.get<GdeltResponse>(`${GDELT_BASE}/doc/doc`, {
      params: {
        query,
        mode: 'artlist',
        maxrecords: 25,
        format: 'json',
        timespan: '2h',
      },
      timeout: 10000,
    })
    return res.data.articles ?? []
  } catch (err) {
    console.warn('[GDELT] Fetch failed:', (err as Error).message)
    return []
  }
}

export async function checkGdeltCorroboration(location: string): Promise<boolean> {
  try {
    const articles = await fetchGdeltArticles(`"${location}" conflict OR airstrike OR attack`)
    return articles.length >= 2
  } catch {
    return false
  }
}
