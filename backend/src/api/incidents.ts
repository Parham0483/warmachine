import { Router } from 'express'
import { PrismaClient, Prisma } from '@prisma/client'

const router = Router()
const prisma = new PrismaClient()

// GET /api/incidents — all active incidents (last 24h)
router.get('/', async (_req, res) => {
  try {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000)
    const incidents = await prisma.incident.findMany({
      where: { firstReportedAt: { gte: since } },
      include: { sources: true },
      orderBy: { confidenceScore: 'desc' },
      take: 200,
    })
    res.json(incidents)
  } catch {
    res.status(500).json({ error: 'Failed to fetch incidents' })
  }
})

// GET /api/incidents/history — paginated historical data
router.get('/history', async (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1
    const limit = parseInt(req.query.limit as string) || 50
    const incidents = await prisma.incident.findMany({
      include: { sources: true },
      orderBy: { firstReportedAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    })
    const total = await prisma.incident.count()
    res.json({ incidents, page, limit, total, pages: Math.ceil(total / limit) })
  } catch {
    res.status(500).json({ error: 'Failed to fetch history' })
  }
})

// GET /api/incidents/:id
router.get('/:id', async (req, res) => {
  try {
    const incident = await prisma.incident.findUnique({
      where: { id: req.params.id },
      include: { sources: true },
    })
    if (!incident) {
      res.status(404).json({ error: 'Not found' })
      return
    }
    res.json(incident)
  } catch {
    res.status(500).json({ error: 'Failed to fetch incident' })
  }
})

// POST /api/incidents/search
router.post('/search', async (req, res) => {
  try {
    const { query, eventTypes, minConfidence, from, to } = req.body

    const where: Prisma.IncidentWhereInput = {}
    if (query) where.title = { contains: query as string, mode: 'insensitive' }
    if (Array.isArray(eventTypes) && eventTypes.length) where.eventType = { in: eventTypes as string[] }
    if (minConfidence) where.confidenceScore = { gte: minConfidence as number }
    if (from || to) {
      where.firstReportedAt = {
        ...(from ? { gte: new Date(from as string) } : {}),
        ...(to   ? { lte: new Date(to as string) }   : {}),
      }
    }

    const incidents = await prisma.incident.findMany({
      where,
      include: { sources: true },
      orderBy: { confidenceScore: 'desc' },
      take: 100,
    })
    res.json(incidents)
  } catch {
    res.status(500).json({ error: 'Search failed' })
  }
})

export default router
