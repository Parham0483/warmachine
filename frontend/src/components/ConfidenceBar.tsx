import { motion } from 'framer-motion'

interface ConfidenceBarProps {
  score: number
  animate?: boolean
}

function getColor(score: number): string {
  if (score >= 80) return '#FF2D20'
  if (score >= 60) return '#FFB800'
  if (score >= 40) return '#00F5FF'
  return '#64748B'
}

export function ConfidenceBar({ score, animate = true }: ConfidenceBarProps) {
  const color = getColor(score)

  return (
    <div className="w-full">
      <div className="flex justify-between mb-1">
        <span className="text-[10px] text-text-secondary uppercase tracking-widest font-rajdhani">Confidence</span>
        <span className="font-mono text-sm font-bold" style={{ color }}>{score}%</span>
      </div>
      <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ background: color, boxShadow: `0 0 8px ${color}` }}
          initial={animate ? { width: 0 } : { width: `${score}%` }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
    </div>
  )
}
