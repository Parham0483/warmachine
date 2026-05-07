import { useStats, useConnectionStatus } from '../hooks/useIncidents'
import { useIncidentStore } from '../store/incidentStore'
import { motion } from 'framer-motion'

function StatItem({ label, value, color = '#00F5FF' }: { label: string; value: string | number; color?: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] text-text-secondary uppercase tracking-widest font-rajdhani">{label}</span>
      <span className="text-lg font-mono font-bold" style={{ color }}>{value}</span>
    </div>
  )
}

export function StatsHUD() {
  const stats = useStats()
  const isConnected = useConnectionStatus()
  const lastUpdated = useIncidentStore((s) => s.lastUpdated)

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      className="scanlines absolute top-4 right-4 z-10 p-4 rounded"
      style={{
        background: 'rgba(8, 15, 35, 0.85)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(0, 245, 255, 0.2)',
        boxShadow: '0 0 20px rgba(0, 245, 255, 0.05), inset 0 0 20px rgba(0,0,0,0.3)',
        minWidth: 200,
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-accent-cyan/20">
        <span className="font-rajdhani font-bold text-sm tracking-widest text-text-primary uppercase">
          WARMACHINE
        </span>
        <div className="live-badge">
          <span
            className="inline-block w-2 h-2 rounded-full mr-1"
            style={{
              background: isConnected ? '#FF2D20' : '#64748B',
              boxShadow: isConnected ? '0 0 8px #FF2D20' : 'none',
              animation: isConnected ? 'pulse 1.2s ease-in-out infinite' : 'none',
            }}
          />
          <span
            className="font-mono text-[11px] tracking-wider"
            style={{ color: isConnected ? '#FF2D20' : '#64748B' }}
          >
            {isConnected ? 'LIVE' : 'OFFLINE'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <StatItem label="Active Conflicts" value={stats?.activeConflicts ?? '—'} color="#FF2D20" />
        <StatItem label="Incidents / 24h" value={stats?.incidents24h ?? '—'} />
        <StatItem label="Hottest Zone" value={stats?.hottestZone ?? '—'} color="#FFB800" />
        <StatItem label="Verified Rate" value={stats ? `${stats.verificationRate}%` : '—'} color="#22C55E" />
        <StatItem label="Sources Online" value={stats?.sourcesOnline ?? '—'} />
        {lastUpdated && (
          <StatItem
            label="Last Update"
            value={lastUpdated.toLocaleTimeString()}
            color="#64748B"
          />
        )}
      </div>
    </motion.div>
  )
}
