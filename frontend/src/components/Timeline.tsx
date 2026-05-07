import { useState, useCallback } from 'react'
import { useIncidentStore } from '../store/incidentStore'

const RANGE_DAYS = 30

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function Timeline() {
  const now = Date.now()
  const rangeStart = now - RANGE_DAYS * 24 * 60 * 60 * 1000
  const [value, setValue] = useState(now)
  const [isLive, setIsLive] = useState(true)
  const setFilter = useIncidentStore((s) => s.setFilter)

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const ts = parseInt(e.target.value)
    setValue(ts)
    const live = ts >= now - 5 * 60 * 1000 // within 5 min = live
    setIsLive(live)
    if (!live) {
      setFilter({
        dateRange: {
          from: new Date(ts - 2 * 60 * 60 * 1000), // ±2h window
          to: new Date(ts + 2 * 60 * 60 * 1000),
        },
      })
    } else {
      setFilter({ dateRange: null })
    }
  }, [now, setFilter])

  const pct = ((value - rangeStart) / (now - rangeStart)) * 100

  return (
    <div
      className="scanlines absolute bottom-10 left-4 right-4 z-10 px-4 py-3 rounded"
      style={{
        background: 'rgba(8, 15, 35, 0.85)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(0, 245, 255, 0.15)',
        marginRight: 8,
      }}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="font-rajdhani text-[10px] text-text-secondary uppercase tracking-widest">
          Timeline — {RANGE_DAYS}d
        </span>
        <span
          className="font-mono text-[10px] tracking-wider"
          style={{ color: isLive ? '#FF2D20' : '#00F5FF' }}
        >
          {isLive ? '● LIVE' : `▶ ${formatDate(value)}`}
        </span>
      </div>

      <div className="relative">
        <input
          type="range"
          min={rangeStart}
          max={now}
          value={value}
          onChange={handleChange}
          className="w-full h-1 appearance-none rounded cursor-pointer"
          style={{
            background: `linear-gradient(to right, #00F5FF ${pct}%, rgba(100,116,139,0.3) ${pct}%)`,
            accentColor: '#00F5FF',
          }}
        />
      </div>

      <div className="flex justify-between mt-1">
        <span className="font-mono text-[9px] text-text-secondary">{formatDate(rangeStart)}</span>
        <span className="font-mono text-[9px] text-text-secondary">NOW</span>
      </div>
    </div>
  )
}
