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
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#141413]/45 px-4"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 8 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0, y: 6 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[3px] border-2 border-[#141413] bg-[#FFFDF8] p-6 text-[#141413] shadow-[5px_5px_0_#141413]"
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b-2 border-[#141413]">
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-[#D97706]" />
                <h2
                  id="stats-modal-title"
                  className="font-display text-lg font-extrabold tracking-[-0.02em] text-[#141413]"
                >
                  Dive Stats
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close stats"
                className="inline-flex items-center justify-center p-1 text-[#141413] hover:text-[#E11D48] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Primary Stat Grid */}
            <div className="mt-4 grid grid-cols-3 gap-2.5">
              <div className="rounded-[2px] border-[1.5px] border-[#141413] bg-[#F5F0E6] p-3 text-center">
                <p className="font-mono-tabular text-2xl font-bold text-[#141413]">
                  {stats.gamesPlayed}
                </p>
                <p className="mt-1 text-xs font-medium text-[#57534E]">Played</p>
              </div>

              <div className="rounded-[2px] border-[1.5px] border-[#141413] bg-[#F5F0E6] p-3 text-center">
                <p className="inline-flex items-center justify-center gap-1 font-mono-tabular text-2xl font-bold text-[#141413]">
                  <span>{stats.currentStreak}</span>
                  <Flame className="h-4 w-4 text-[#D97706]" />
                </p>
                <p className="mt-1 text-xs font-medium text-[#57534E]">Streak</p>
              </div>

              <div className="rounded-[2px] border-[1.5px] border-[#141413] bg-[#F5F0E6] p-3 text-center">
                <p className="font-mono-tabular text-2xl font-bold text-[#141413]">
                  {stats.maxStreak}
                </p>
                <p className="mt-1 text-xs font-medium text-[#57534E]">Max Streak</p>
              </div>
            </div>

            {/* Secondary Stat Row */}
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <div className="rounded-[2px] border-[1.5px] border-[#141413] bg-[#F5F0E6] p-3 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-medium text-[#141413]">
                  <ShieldCheck className="h-4 w-4 text-[#15803D] shrink-0" />
                  <span>Vaults Cracked</span>
                </div>
                <span className="font-mono-tabular text-lg font-bold text-[#15803D]">
                  {stats.vaultsCracked}
                </span>
              </div>

              <div className="rounded-[2px] border-[1.5px] border-[#141413] bg-[#F5F0E6] p-3 flex items-center justify-between">
                <span className="text-xs font-medium text-[#141413]">Best Score</span>
                <span className="font-mono-tabular text-lg font-bold text-[#2563EB]">
                  {stats.bestScore.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Next Puzzle Countdown */}
            <div className="mt-4 pt-3 border-t-2 border-[#141413] flex items-center justify-between">
              <span className="text-xs font-medium text-[#57534E]">Next Venn Dive</span>
              <span className="font-mono-tabular text-sm font-bold text-[#141413]">
                {countdown}
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
