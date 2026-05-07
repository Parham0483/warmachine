import type { Server } from 'socket.io'
import type { Incident } from '../types'

export function setupWebSocketHandlers(io: Server): void {
  io.on('connection', (socket) => {
    console.log(`[WS] Client connected: ${socket.id}`)

    socket.emit('connected', { message: 'WARMACHINE stream active', timestamp: new Date() })

    socket.on('subscribe:region', (regionCode: string) => {
      socket.join(`region:${regionCode}`)
      console.log(`[WS] ${socket.id} subscribed to region: ${regionCode}`)
    })

    socket.on('subscribe:all', () => {
      socket.join('all')
      console.log(`[WS] ${socket.id} subscribed to all events`)
    })

    socket.on('disconnect', () => {
      console.log(`[WS] Client disconnected: ${socket.id}`)
    })
  })
}

export function emitIncidentNew(io: Server, incident: Incident): void {
  io.emit('incident:new', incident)
  io.emit('ticker:headline', {
    id: incident.id,
    title: incident.title,
    location: incident.location,
    confidence: incident.confidenceScore,
    eventType: incident.eventType,
    tier: incident.sources[0]?.tier ?? 3,
    outlet: incident.sources[0]?.outlet ?? 'Unknown',
  })
}

export function emitIncidentUpdated(io: Server, incident: Incident): void {
  io.emit('incident:updated', incident)
}

export function emitIncidentBreaking(io: Server, incident: Incident): void {
  io.emit('incident:breaking', incident)
}

export function emitStatsUpdate(io: Server, stats: unknown): void {
  io.emit('stats:update', stats)
}
