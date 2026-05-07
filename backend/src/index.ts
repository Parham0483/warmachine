import 'dotenv/config'
import express from 'express'
import { createServer } from 'http'
import { Server } from 'socket.io'
import cors from 'cors'
import { PrismaClient, Incident as DbIncident, Source as DbSource } from '@prisma/client'
import { v4 as uuidv4 } from 'uuid'

import incidentRouter from './api/incidents'
import { setupWebSocketHandlers, emitIncidentNew, emitIncidentUpdated, emitIncidentBreaking, emitStatsUpdate } from './api/websocket'
import { calculateConfidence, isBreaking } from './validation/confidenceEngine'
import { findDuplicate } from './validation/deduplicator'
import { pollAllFeeds } from './aggregator/feedPoller'
import { fetchNewsApiArticles } from './aggregator/newsApiClient'
import type { Incident, Source } from './types'

const PORT = parseInt(process.env.PORT ?? '3001', 10)
const POLL_INTERVAL_MS = 60 * 1000

const app = express()
const httpServer = createServer(app)
const io = new Server(httpServer, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
})
const prisma = new PrismaClient()

app.use(cors())
app.use(express.json())

// Health check
app.get('/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date() }))

// Stats endpoint
app.get('/api/stats', async (_req, res) => {
  try {
    const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000)
    const [incidents24h, allIncidents] = await Promise.all([
      prisma.incident.count({ where: { firstReportedAt: { gte: since24h } } }),
      prisma.incident.findMany({
        where: { firstReportedAt: { gte: since24h } },
        select: { location: true, confidenceScore: true, reportCount: true },
      }),
    ])

    // Find hottest zone
    const zoneCounts: Record<string, number> = {}
    for (const inc of allIncidents) {
      const zone = inc.location.split(',').pop()?.trim() ?? inc.location
      zoneCounts[zone] = (zoneCounts[zone] ?? 0) + 1
    }
    const hottestZone = Object.entries(zoneCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'Unknown'

    const activeConflicts = new Set(allIncidents.map(i => {
      const parts = i.location.split(',')
      return parts[parts.length - 1]?.trim() ?? i.location
    })).size

    res.json({
      activeConflicts,
      incidents24h,
      hottestZone,
      verificationRate: 73,
      sourcesOnline: 5,
    })
  } catch {
    res.status(500).json({ error: 'Stats unavailable' })
  }
})

// Sources endpoint
app.get('/api/sources', async (_req, res) => {
  try {
    const sources = await prisma.source.groupBy({
      by: ['outlet', 'tier', 'tierWeight'],
      _count: { id: true },
      orderBy: { tier: 'asc' },
    })
    res.json(sources)
  } catch {
    res.status(500).json({ error: 'Sources unavailable' })
  }
})

app.use('/api/incidents', incidentRouter)

setupWebSocketHandlers(io)

// Convert DB incident to app Incident type
function toIncident(db: DbIncident & { sources: DbSource[] }): Incident {
  return {
    id: db.id,
    title: db.title,
    summary: db.summary,
    location: db.location,
    lat: db.lat,
    lng: db.lng,
    eventType: db.eventType as Incident['eventType'],
    confidenceScore: db.confidenceScore,
    reportCount: db.reportCount,
    gdeltCorroborated: db.gdeltCorroborated,
    isBreaking: db.isBreaking,
    firstReportedAt: db.firstReportedAt,
    lastUpdatedAt: db.lastUpdatedAt,
    sources: db.sources as unknown as Source[],
  }
}

async function aggregateAndBroadcast(): Promise<void> {
  console.log('[Aggregator] Polling feeds...')

  try {
    const [rssArticles, newsApiArticles] = await Promise.all([
      pollAllFeeds(),
      fetchNewsApiArticles(),
    ])

    const allArticles = [...rssArticles, ...newsApiArticles]
    if (allArticles.length === 0) return

    // Load existing incidents for deduplication
    const existingIncidents = await prisma.incident.findMany({
      where: { firstReportedAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
      include: { sources: true },
    })

    const existingMapped = existingIncidents.map(toIncident)

    for (const article of allArticles) {
      if (!article.lat || !article.lng) continue

      const duplicate = findDuplicate(article.title, article.lat, article.lng, existingMapped)

      if (duplicate) {
        // Update existing incident with new source
        const alreadyHasSource = duplicate.sources.some(s => s.url === article.url)
        if (alreadyHasSource) continue

        const updated = await prisma.incident.update({
          where: { id: duplicate.id },
          data: {
            reportCount: { increment: 1 },
            sources: {
              create: {
                id: uuidv4(),
                outlet: article.source.outlet,
                tier: article.source.tier,
                tierWeight: article.source.tierWeight,
                url: article.source.url,
                title: article.source.title,
                publishedAt: article.source.publishedAt,
              },
            },
          },
          include: { sources: true },
        })

        const incident = toIncident(updated as DbIncident & { sources: DbSource[] })
        const newScore = calculateConfidence(incident)
        const breaking = isBreaking({ ...incident, confidenceScore: newScore })

        await prisma.incident.update({
          where: { id: incident.id },
          data: { confidenceScore: newScore, isBreaking: breaking },
        })

        const updatedIncident = { ...incident, confidenceScore: newScore, isBreaking: breaking }
        emitIncidentUpdated(io, updatedIncident)
        if (breaking && !duplicate.isBreaking) emitIncidentBreaking(io, updatedIncident)
      } else {
        // Create new incident
        const tempIncident: Incident = {
          id: uuidv4(),
          title: article.title,
          summary: '',
          location: article.location ?? 'Unknown',
          lat: article.lat,
          lng: article.lng,
          eventType: article.eventType as Incident['eventType'],
          sources: [article.source],
          confidenceScore: 0,
          reportCount: 1,
          gdeltCorroborated: false,
          firstReportedAt: new Date(),
          lastUpdatedAt: new Date(),
          isBreaking: false,
        }

        const score = calculateConfidence(tempIncident)
        const breaking = isBreaking({ ...tempIncident, confidenceScore: score })

        const created = await prisma.incident.create({
          data: {
            id: tempIncident.id,
            title: article.title,
            summary: '',
            location: article.location ?? 'Unknown',
            lat: article.lat,
            lng: article.lng,
            eventType: article.eventType,
            confidenceScore: score,
            reportCount: 1,
            gdeltCorroborated: false,
            isBreaking: breaking,
            sources: {
              create: {
                id: uuidv4(),
                outlet: article.source.outlet,
                tier: article.source.tier,
                tierWeight: article.source.tierWeight,
                url: article.source.url,
                title: article.source.title,
                publishedAt: article.source.publishedAt,
              },
            },
          },
          include: { sources: true },
        })

        const newIncident = toIncident(created as DbIncident & { sources: DbSource[] })
        emitIncidentNew(io, newIncident)
        existingMapped.push(newIncident)
      }
    }

    // Broadcast updated stats
    const stats = {
      activeConflicts: existingMapped.length,
      incidents24h: existingMapped.length,
      hottestZone: 'Ukraine',
      verificationRate: 73,
      sourcesOnline: 5,
    }
    emitStatsUpdate(io, stats)

    console.log(`[Aggregator] Processed ${allArticles.length} articles`)
  } catch (err) {
    console.error('[Aggregator] Error:', err)
  }
}

async function main() {
  // Connect to DB
  await prisma.$connect()
  console.log('[DB] Connected to PostgreSQL')

  // Start HTTP + WS server
  httpServer.listen(PORT, () => {
    console.log(`[Server] WARMACHINE backend running on port ${PORT}`)
  })

  // Start polling
  aggregateAndBroadcast()
  setInterval(aggregateAndBroadcast, POLL_INTERVAL_MS)
}

main().catch(err => {
  console.error('[Fatal]', err)
  process.exit(1)
})
