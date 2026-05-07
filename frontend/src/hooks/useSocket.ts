import { useEffect, useRef } from 'react'
import { io, Socket } from 'socket.io-client'
import { useIncidentStore } from '../store/incidentStore'
import type { Incident, Stats } from '../types'

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || ''

export function useSocket() {
  const socketRef = useRef<Socket | null>(null)
  const addIncident    = useIncidentStore((s) => s.addIncident)
  const updateIncident = useIncidentStore((s) => s.updateIncident)
  const setConnected   = useIncidentStore((s) => s.setConnected)
  const setStats       = useIncidentStore((s) => s.setStats)
  const setAlertIncident = useIncidentStore((s) => s.setAlertIncident)

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay: 2000,
    })
    socketRef.current = socket

    socket.on('connect', () => {
      setConnected(true)
      socket.emit('subscribe:all')
      console.log('[Socket] Connected to WARMACHINE stream')
    })

    socket.on('disconnect', () => {
      setConnected(false)
      console.warn('[Socket] Disconnected')
    })

    socket.on('incident:new', (incident: Incident) => {
      addIncident(incident)
    })

    socket.on('incident:updated', (incident: Incident) => {
      updateIncident(incident)
    })

    socket.on('incident:breaking', (incident: Incident) => {
      updateIncident(incident)
      setAlertIncident(incident)
      // Auto-clear alert after 15s
      setTimeout(() => setAlertIncident(null), 15000)
    })

    socket.on('stats:update', (stats: Stats) => {
      setStats(stats)
    })

    return () => {
      socket.disconnect()
    }
  }, [addIncident, updateIncident, setConnected, setStats, setAlertIncident])

  return socketRef
}
