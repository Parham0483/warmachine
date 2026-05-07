import { motion, AnimatePresence } from 'framer-motion'
import { useConnectionStatus } from '../hooks/useIncidents'

export function OfflineBanner() {
  const isConnected = useConnectionStatus()

  return (
    <AnimatePresence>
      {!isConnected && (
        <motion.div
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -40, opacity: 0 }}
          className="absolute top-0 left-0 right-0 z-40 text-center py-2"
          style={{
            background: 'rgba(100, 116, 139, 0.9)',
            borderBottom: '1px solid rgba(100,116,139,0.5)',
          }}
        >
          <span className="font-mono text-xs text-white tracking-wider">
            ⚠ STREAM DISCONNECTED — Showing cached data
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
