import { AnimatePresence, motion } from 'framer-motion'
import { Flame, ShieldCheck, Trophy, X } from 'lucide-react'
import { useEffect } from 'react'
import type { PlayerStats } from '../types/game'

interface StatsModalProps {
  isOpen: boolean
  onClose: () => void
  stats: PlayerStats
  countdown: string
}

export function StatsModal({ isOpen, onClose, stats, countdown }: StatsModalProps) {
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="stats-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm px-4"
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 8 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 6 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#0b1220] p-6 text-slate-100 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-cyan-400" />
                <h2
                  id="stats-modal-title"
                  className="text-sm font-bold uppercase tracking-[0.2em] text-slate-100"
                >
                  Dive Stats
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close stats"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-400/40 transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Primary Stat Grid */}
            <div className="mt-5 grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-slate-800/90 bg-slate-900/70 p-3 text-center">
                <p className="text-2xl font-bold text-slate-50 tabular-nums">{stats.gamesPlayed}</p>
                <p className="mt-1 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  Played
                </p>
              </div>

              <div className="rounded-xl border border-slate-800/90 bg-slate-900/70 p-3 text-center">
                <p className="inline-flex items-center justify-center gap-1 text-2xl font-bold text-amber-300 tabular-nums">
                  <span>{stats.currentStreak}</span>
                  <Flame className="h-4 w-4 text-amber-400" />
                </p>
                <p className="mt-1 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  Streak
                </p>
              </div>

              <div className="rounded-xl border border-slate-800/90 bg-slate-900/70 p-3 text-center">
                <p className="text-2xl font-bold text-slate-50 tabular-nums">{stats.maxStreak}</p>
                <p className="mt-1 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  Max Streak
                </p>
              </div>
            </div>

            {/* Secondary Stat Row */}
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-slate-800/90 bg-slate-900/70 p-3 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                  <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>Vaults Cracked</span>
                </div>
                <span className="text-lg font-bold text-emerald-300 tabular-nums">
                  {stats.vaultsCracked}
                </span>
              </div>

              <div className="rounded-xl border border-slate-800/90 bg-slate-900/70 p-3 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-300">Best Score</span>
                <span className="text-lg font-bold text-cyan-300 tabular-nums">
                  {stats.bestScore.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Next Puzzle Countdown */}
            <div className="mt-5 rounded-xl border border-slate-800/80 bg-slate-950/60 px-4 py-3 flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Next Venn Dive
              </span>
              <span className="font-mono text-sm font-semibold text-cyan-300 tabular-nums">
                {countdown}
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
