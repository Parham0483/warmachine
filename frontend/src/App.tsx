import { useEffect } from 'react'
import { Globe3D } from './components/Globe3D'
import { StatsHUD } from './components/StatsHUD'
import { SidebarPanel } from './components/SidebarPanel'
import { LiveTicker } from './components/LiveTicker'
import { AlertBanner } from './components/AlertBanner'
import { FilterPanel } from './components/FilterPanel'
import { Timeline } from './components/Timeline'
import { OfflineBanner } from './components/OfflineBanner'
import { useSocket } from './hooks/useSocket'
import { useIncidentStore } from './store/incidentStore'

const API_URL = import.meta.env.VITE_API_URL || '/api'
const CACHE_KEY = 'warmachine:incidents'

export default function App() {
  useSocket()
  const { setIncidents, setStats } = useIncidentStore()

  // Load cached incidents once on mount (offline fallback)
  useEffect(() => {
    const cached = localStorage.getItem(CACHE_KEY)
    if (cached) {
      try {
        setIncidents(JSON.parse(cached))
      } catch {
        // Invalid cache — ignore
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Fetch initial data from REST API
  useEffect(() => {
    async function fetchInitial() {
      try {
        const [incRes, statsRes] = await Promise.all([
          fetch(`${API_URL}/incidents`),
          fetch(`${API_URL}/stats`),
        ])

        if (incRes.ok) {
          const data = await incRes.json()
          setIncidents(data)
          // Cache for offline mode
          localStorage.setItem(CACHE_KEY, JSON.stringify(data))
        }

        if (statsRes.ok) {
          const stats = await statsRes.json()
          setStats(stats)
        }
      } catch {
        console.warn('[App] Could not reach backend, using cached data')
      }
    }

    fetchInitial()
  }, [setIncidents, setStats])

  return (
    <div className="relative w-full h-screen overflow-hidden" style={{ background: '#050810' }}>
      {/* 3D Globe — full screen */}
      <Globe3D />

      {/* Overlays */}
      <OfflineBanner />
      <AlertBanner />
      <FilterPanel />
      <StatsHUD />
      <SidebarPanel />
      <Timeline />
      <LiveTicker />

      {/* Branding watermark */}
      <div
        className="absolute bottom-12 left-4 z-10 pointer-events-none select-none"
        style={{ opacity: 0.3 }}
      >
        <span className="font-mono text-[9px] text-accent-cyan tracking-widest uppercase">
          WARMACHINE // WAR INTEL LIVE v1.0
        </span>
      </div>
    </div>
  )
}
