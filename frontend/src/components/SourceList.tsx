import type { Source } from '../types'
import { TIER_COLORS } from '../types'

interface SourceListProps {
  sources: Source[]
}

const TIER_LABELS: Record<number, string> = {
  1: 'TIER 1',
  2: 'TIER 2',
  3: 'TIER 3',
}

function timeAgo(date: Date | string): string {
  const ms = Date.now() - new Date(date).getTime()
  const min = Math.floor(ms / 60000)
  if (min < 60) return `${min}m ago`
  const hrs = Math.floor(min / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export function SourceList({ sources }: SourceListProps) {
  const sorted = [...sources].sort((a, b) => a.tier - b.tier)

  return (
    <div className="space-y-2">
      <p className="text-[10px] text-text-secondary uppercase tracking-widest font-rajdhani mb-2">
        Sources ({sources.length})
      </p>
      {sorted.map((source) => (
        <a
          key={source.id}
          href={source.url}
          target="_blank"
          rel="noopener noreferrer"
          className="block p-2 rounded hover:bg-white/5 transition-colors"
          style={{
            borderLeft: `3px solid ${TIER_COLORS[source.tier]}`,
            background: 'rgba(0,0,0,0.2)',
          }}
        >
          <div className="flex items-center justify-between mb-0.5">
            <span className="font-rajdhani font-bold text-sm text-text-primary">{source.outlet}</span>
            <span
              className="font-mono text-[9px] px-1 py-0.5 rounded"
              style={{ color: TIER_COLORS[source.tier], border: `1px solid ${TIER_COLORS[source.tier]}40` }}
            >
              {TIER_LABELS[source.tier]}
            </span>
          </div>
          <p className="text-[11px] text-text-secondary line-clamp-1">{source.title}</p>
          <span className="font-mono text-[10px] text-text-secondary/60">{timeAgo(source.publishedAt)}</span>
        </a>
      ))}
    </div>
  )
}
