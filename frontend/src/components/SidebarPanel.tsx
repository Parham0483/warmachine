import { useSelectedIncident } from '../hooks/useIncidents'
import { useIncidentStore } from '../store/incidentStore'
import { motion, AnimatePresence } from 'framer-motion'
import { ConfidenceBar } from './ConfidenceBar'
import { SourceList } from './SourceList'
import { EVENT_COLORS } from '../types'

const EVENT_LABELS: Record<string, string> = {
  airstrike: '✈ AIRSTRIKE',
  missile:   '🚀 MISSILE',
  ground:    '⚔ GROUND OP',
  naval:     '⚓ NAVAL',
  explosion: '💥 EXPLOSION',
  ceasefire: '🕊 CEASEFIRE',
  unknown:   '? UNKNOWN',
}

function formatCoords(lat: number, lng: number): string {
  const latDir = lat >= 0 ? 'N' : 'S'
  const lngDir = lng >= 0 ? 'E' : 'W'
  return `${Math.abs(lat).toFixed(4)}° ${latDir}  ${Math.abs(lng).toFixed(4)}° ${lngDir}`
}

export function SidebarPanel() {
  const incident = useSelectedIncident()
  const setSelected = useIncidentStore((s) => s.setSelectedIncident)

  return (
    <AnimatePresence>
      {incident && (
        <motion.div
          key={incident.id}
          initial={{ x: '100%', opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="scanlines absolute top-0 right-0 h-full z-20 overflow-y-auto"
          style={{
            width: 360,
            background: 'rgba(8, 15, 35, 0.95)',
            backdropFilter: 'blur(12px)',
            borderLeft: '1px solid rgba(0, 245, 255, 0.2)',
            boxShadow: '-10px 0 40px rgba(0, 0, 0, 0.5)',
          }}
        >
          {/* Header */}
          <div className="sticky top-0 z-10 p-4 border-b border-accent-cyan/20"
            style={{ background: 'rgba(8, 15, 35, 0.98)' }}>
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <span
                  className="inline-block font-mono text-[10px] px-2 py-0.5 rounded mb-2 font-bold tracking-wider"
                  style={{
                    color: EVENT_COLORS[incident.eventType],
                    border: `1px solid ${EVENT_COLORS[incident.eventType]}60`,
                    background: `${EVENT_COLORS[incident.eventType]}15`,
                  }}
                >
                  {EVENT_LABELS[incident.eventType] ?? incident.eventType.toUpperCase()}
                </span>
                <h2 className="font-rajdhani font-bold text-base text-text-primary leading-snug">
                  {incident.title}
                </h2>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="text-text-secondary hover:text-text-primary transition-colors mt-1 text-lg leading-none"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="p-4 space-y-5">
            {/* Location */}
            <div>
              <p className="text-[10px] text-text-secondary uppercase tracking-widest font-rajdhani mb-1">Location</p>
              <p className="font-rajdhani text-text-primary font-semibold">{incident.location}</p>
              <p className="font-mono text-xs text-text-data">{formatCoords(incident.lat, incident.lng)}</p>
            </div>

            {/* Confidence */}
            <ConfidenceBar score={incident.confidenceScore} />

            {/* Summary */}
            {incident.summary && (
              <div>
                <p className="text-[10px] text-text-secondary uppercase tracking-widest font-rajdhani mb-1">Intel Summary</p>
                <p className="text-sm text-text-primary/90 leading-relaxed">{incident.summary}</p>
              </div>
            )}

            {/* Meta */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[10px] text-text-secondary uppercase tracking-widest font-rajdhani">Reports</p>
                <p className="font-mono text-accent-cyan font-bold">{incident.reportCount}</p>
              </div>
              <div>
                <p className="text-[10px] text-text-secondary uppercase tracking-widest font-rajdhani">GDELT</p>
                <p className={`font-mono text-sm font-bold ${incident.gdeltCorroborated ? 'text-green-400' : 'text-text-secondary'}`}>
                  {incident.gdeltCorroborated ? '✓ CONFIRMED' : '—'}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-text-secondary uppercase tracking-widest font-rajdhani">First Reported</p>
                <p className="font-mono text-xs text-text-primary">
                  {new Date(incident.firstReportedAt).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-text-secondary uppercase tracking-widest font-rajdhani">Updated</p>
                <p className="font-mono text-xs text-text-primary">
                  {new Date(incident.lastUpdatedAt).toLocaleString()}
                </p>
              </div>
            </div>

            {/* Sources */}
            <div className="border-t border-accent-cyan/10 pt-4">
              <SourceList sources={incident.sources} />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
