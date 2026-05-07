import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useIncidentStore } from '../store/incidentStore'

export function AlertBanner() {
  const alertIncident = useIncidentStore((s) => s.alertIncident)
  const setAlertIncident = useIncidentStore((s) => s.setAlertIncident)
  const audioRef = useRef<AudioContext | null>(null)

  useEffect(() => {
    if (alertIncident) {
      playAlertTone()
      sendPushNotification(alertIncident.title)
    }
  }, [alertIncident])

  function playAlertTone() {
    try {
      const ctx = new AudioContext()
      audioRef.current = ctx
      const oscillator = ctx.createOscillator()
      const gainNode = ctx.createGain()
      oscillator.connect(gainNode)
      gainNode.connect(ctx.destination)
      oscillator.frequency.setValueAtTime(880, ctx.currentTime)
      oscillator.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.3)
      gainNode.gain.setValueAtTime(0.1, ctx.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4)
      oscillator.start(ctx.currentTime)
      oscillator.stop(ctx.currentTime + 0.4)
    } catch {
      // Audio not available
    }
  }

  function sendPushNotification(title: string) {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('⚠ BREAKING — WARMACHINE', { body: title, icon: '/favicon.ico' })
    } else if ('Notification' in window && Notification.permission !== 'denied') {
      Notification.requestPermission()
    }
  }

  return (
    <AnimatePresence>
      {alertIncident && (
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -100, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 35 }}
          className="scanlines absolute top-0 left-0 right-0 z-50"
          style={{
            background: 'rgba(200, 0, 0, 0.95)',
            borderBottom: '2px solid #FF2D20',
            boxShadow: '0 4px 30px rgba(255, 45, 32, 0.5)',
          }}
        >
          <div className="flex items-center justify-between px-6 py-3">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span
                  className="inline-block w-2.5 h-2.5 rounded-full bg-white"
                  style={{ animation: 'pulse 0.6s ease-in-out infinite' }}
                />
                <span className="font-mono text-white font-bold text-xs tracking-widest">
                  ⚠ BREAKING INTEL
                </span>
              </div>
              <span className="font-rajdhani text-white font-semibold text-sm">
                {alertIncident.title}
              </span>
              <span className="font-mono text-white/70 text-xs">
                {alertIncident.location}
              </span>
            </div>
            <button
              onClick={() => setAlertIncident(null)}
              className="text-white/70 hover:text-white font-mono text-sm ml-4"
            >
              ✕
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
