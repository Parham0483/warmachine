import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useIncidentStore } from '../store/incidentStore'
import { EVENT_COLORS } from '../types'
import type { EventType } from '../types'

const EVENT_TYPES: EventType[] = ['airstrike', 'missile', 'ground', 'naval', 'explosion', 'ceasefire', 'unknown']

export function FilterPanel() {
  const [open, setOpen] = useState(false)
  const { filter, setFilter } = useIncidentStore()

  const toggleEventType = (type: EventType) => {
    const current = filter.eventTypes
    if (current.includes(type)) {
      setFilter({ eventTypes: current.filter((t) => t !== type) })
    } else {
      setFilter({ eventTypes: [...current, type] })
    }
  }

  return (
    <div className="absolute top-4 left-4 z-10">
      <button
        onClick={() => setOpen((p) => !p)}
        className="scanlines px-3 py-2 rounded font-rajdhani font-bold text-sm tracking-wider text-text-primary flex items-center gap-2"
        style={{
          background: 'rgba(8, 15, 35, 0.85)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(0, 245, 255, 0.2)',
        }}
      >
        <span>⚙</span>
        <span>FILTERS</span>
        {(filter.eventTypes.length > 0 || filter.minConfidence > 0 || filter.searchQuery) && (
          <span className="w-2 h-2 rounded-full bg-accent-cyan" />
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="scanlines mt-2 p-4 rounded space-y-4"
            style={{
              background: 'rgba(8, 15, 35, 0.95)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(0, 245, 255, 0.2)',
              minWidth: 260,
            }}
          >
            {/* Search */}
            <div>
              <p className="text-[10px] text-text-secondary uppercase tracking-widest font-rajdhani mb-2">Search</p>
              <input
                type="text"
                value={filter.searchQuery}
                onChange={(e) => setFilter({ searchQuery: e.target.value })}
                placeholder="Location or keyword..."
                className="w-full bg-black/40 border border-accent-cyan/20 rounded px-2 py-1.5 font-mono text-xs text-text-primary placeholder-text-secondary/50 focus:outline-none focus:border-accent-cyan/60"
              />
            </div>

            {/* Event types */}
            <div>
              <p className="text-[10px] text-text-secondary uppercase tracking-widest font-rajdhani mb-2">Event Type</p>
              <div className="flex flex-wrap gap-1.5">
                {EVENT_TYPES.map((type) => {
                  const active = filter.eventTypes.includes(type)
                  return (
                    <button
                      key={type}
                      onClick={() => toggleEventType(type)}
                      className="font-mono text-[10px] px-2 py-1 rounded transition-all"
                      style={{
                        border: `1px solid ${EVENT_COLORS[type]}`,
                        color: active ? '#050810' : EVENT_COLORS[type],
                        background: active ? EVENT_COLORS[type] : 'transparent',
                      }}
                    >
                      {type.toUpperCase()}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Min confidence */}
            <div>
              <p className="text-[10px] text-text-secondary uppercase tracking-widest font-rajdhani mb-2">
                Min Confidence: <span className="text-accent-cyan">{filter.minConfidence}</span>
              </p>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={filter.minConfidence}
                onChange={(e) => setFilter({ minConfidence: parseInt(e.target.value) })}
                className="w-full accent-accent-cyan"
              />
            </div>

            {/* Reset */}
            <button
              onClick={() => setFilter({ eventTypes: [], minConfidence: 0, searchQuery: '', regions: [] })}
              className="w-full font-rajdhani text-xs tracking-wider text-text-secondary hover:text-text-primary border border-white/10 hover:border-white/20 rounded py-1.5 transition-colors"
            >
              RESET FILTERS
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
