import { useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import { useIncidentStore } from '../store/incidentStore'
import { TIER_COLORS } from '../types'

interface TickerItem {
  id: string
  title: string
  location: string
  confidence: number
  eventType: string
  tier: number
  outlet: string
  ts: number
}

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || ''

export function LiveTicker() {
  const [headlines, setHeadlines] = useState<TickerItem[]>([])
  const setSelected = useIncidentStore((s) => s.setSelectedIncident)
  const incidents = useIncidentStore((s) => s.incidents)
  const tickerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const socket = io(SOCKET_URL)
    socket.on('ticker:headline', (item: TickerItem) => {
      setHeadlines((prev) => [{ ...item, ts: Date.now() }, ...prev].slice(0, 50))
    })
    return () => { socket.disconnect() }
  }, [])

  // Seed with existing incidents on mount
  useEffect(() => {
    if (incidents.length > 0 && headlines.length === 0) {
      const seed = incidents.slice(0, 20).map((inc) => ({
        id: inc.id,
        title: inc.title,
        location: inc.location,
        confidence: inc.confidenceScore,
        eventType: inc.eventType,
        tier: inc.sources[0]?.tier ?? 3,
        outlet: inc.sources[0]?.outlet ?? 'Unknown',
        ts: new Date(inc.firstReportedAt).getTime(),
      }))
      setHeadlines(seed)
    }
  }, [incidents, headlines.length])

  const handleClick = (item: TickerItem) => {
    const incident = incidents.find((i) => i.id === item.id)
    if (incident) setSelected(incident)
  }

  const displayItems = [...headlines, ...headlines] // duplicate for seamless scroll

  return (
    <div
      className="scanlines absolute bottom-0 left-0 right-0 z-10 overflow-hidden"
      style={{
        background: 'rgba(8, 15, 35, 0.92)',
        backdropFilter: 'blur(8px)',
        borderTop: '1px solid rgba(0, 245, 255, 0.15)',
        height: 40,
      }}
    >
      <div
        ref={tickerRef}
        className="flex items-center h-full"
        style={{
          animation: headlines.length > 0 ? `ticker-scroll ${Math.max(headlines.length * 6, 60)}s linear infinite` : 'none',
          whiteSpace: 'nowrap',
          width: 'max-content',
        }}
      >
        {displayItems.map((item, idx) => (
          <button
            key={`${item.id}-${idx}`}
            onClick={() => handleClick(item)}
            className="inline-flex items-center gap-2 px-4 h-full hover:bg-white/5 transition-colors"
            style={{ borderLeft: `3px solid ${TIER_COLORS[item.tier as 1 | 2 | 3] ?? '#808080'}` }}
          >
            <span className="text-text-secondary font-mono text-[10px]">{item.outlet}</span>
            <span className="text-text-primary font-rajdhani text-sm">{item.title}</span>
            <span
              className="font-mono text-[10px] px-1.5 py-0.5 rounded ml-1"
              style={{ color: '#00F5FF', border: '1px solid rgba(0,245,255,0.3)' }}
            >
              {item.confidence}
            </span>
            <span className="text-text-secondary/40 mx-2">◆</span>
          </button>
        ))}
      </div>
    </div>
  )
}
