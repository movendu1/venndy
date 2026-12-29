import { motion } from 'framer-motion'
import { BarChart3, HelpCircle, Volume2, VolumeX, Zap } from 'lucide-react'
import {
  ACTIVE_ROUND_DURATION_MS,
  READ_IN_DURATION_MS,
  URGENT_THRESHOLD_MS,
} from '../hooks/useGameState'
import type { GameMode, GamePhase, RoundResult } from '../types/game'
import { QUICK_DRAW_THRESHOLD_MS } from '../utils/scoring'
import { formatClockMMSS, formatCountdownMMSS } from '../utils/shareCard'

interface TopBarProps {
  mode: GameMode
  puzzleNumber: number
  phase: GamePhase
  currentRoundIndex: number
  totalRounds: number
  score: number
  readInRemainingMs: number
  roundRemainingMs: number
  roundElapsedMs: number
  totalElapsedMs: number
  history: RoundResult[]
  isGameOver: boolean
  isMuted: boolean
  onToggleMute: () => void
  onOpenStats: () => void
  onOpenHowTo: () => void
}

export function TopBar({
  mode,
  puzzleNumber,
  phase,
  currentRoundIndex,
  totalRounds,
  score,
  readInRemainingMs,
  roundRemainingMs,
  roundElapsedMs,
  totalElapsedMs,
  history,
  isGameOver,
  isMuted,
  onToggleMute,
  onOpenStats,
  onOpenHowTo,
}: TopBarProps) {
  const isReadIn = phase === 'read_in'
  const isUrgent =
    phase === 'playing' && roundRemainingMs > 0 && roundRemainingMs <= URGENT_THRESHOLD_MS
  const isQuickDrawWindow = phase === 'playing' && roundElapsedMs < QUICK_DRAW_THRESHOLD_MS
  const primaryClock = isGameOver
    ? formatClockMMSS(totalElapsedMs)
    : formatCountdownMMSS(roundRemainingMs)

  const barPercent = isGameOver
    ? 0
    : isReadIn
      ? Math.min(100, Math.max(0, (1 - readInRemainingMs / READ_IN_DURATION_MS) * 100))
      : Math.min(100, Math.max(0, (roundRemainingMs / ACTIVE_ROUND_DURATION_MS) * 100))

  const barColor = isReadIn
    ? 'bg-[#2563EB]'
    : isUrgent || (!isGameOver && roundRemainingMs <= 0)
      ? 'bg-[#E11D48]'
      : 'bg-[#141413]'

  return (
    <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 pt-4">
      <header className="pb-3 border-b-2 border-[#141413] flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Editorial Masthead & Stamped Issue Tag */}
        <div className="flex items-center gap-2 select-none min-w-0">
          <span
            className="relative flex h-6 w-8 shrink-0 items-center justify-center"
            aria-hidden="true"
          >
            <span className="absolute left-0.5 h-4 w-4 rounded-full border-[1.5px] border-[#141413] bg-[#2563EB]/35 mix-blend-multiply" />
            <span className="absolute right-0.5 h-4 w-4 rounded-full border-[1.5px] border-[#141413] bg-[#E11D48]/35 mix-blend-multiply" />
          </span>

          <h1 className="font-display text-base sm:text-[22px] font-extrabold tracking-[-0.03em] text-[#141413] leading-none truncate">
            VENN DIVE
          </h1>

          <span
            className={`hidden sm:inline-flex items-center font-mono-tabular px-1.5 py-0.5 text-[11px] font-semibold border-[1.5px] border-[#141413] shadow-[2px_2px_0_#141413] ${
              mode === 'practice'
                ? 'bg-[#2563EB] text-[#FFFDF8]'
                : 'bg-[#FFFDF8] text-[#141413]'
            }`}
          >
            {mode === 'practice' ? 'Practice' : `#${puzzleNumber}`}
          </span>
        </div>

        {/* Center: Solid / Hollow Ink Progress Dots */}
        <nav aria-label="Round progress" className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {Array.from({ length: totalRounds }, (_, index) => {
            const pastResult = history[index]
            const isCurrent = !isGameOver && index === currentRoundIndex
            const isVault = index === totalRounds - 1

            let dotClasses = 'bg-[#FFFDF8] border-[1.5px] border-[#141413]'
            let label = `Round ${index + 1}`

            if (pastResult) {
              if (!pastResult.isValid) {
                dotClasses = 'bg-[#FFFDF8] border-2 border-[#B91C1C]'
                label += ' (Missed)'
              } else if (pastResult.isHivemind) {
                dotClasses = 'bg-[#D97706] border-[1.5px] border-[#141413]'
                label += ' (Hivemind)'
              } else {
                dotClasses = 'bg-[#15803D] border-[1.5px] border-[#141413]'
                label += ' (Solved)'
              }
            } else if (isCurrent) {
              dotClasses = isVault
                ? 'bg-[#B91C1C] border-[1.5px] border-[#141413] scale-115 ring-2 ring-[#B91C1C]/30 ring-offset-2 ring-offset-[#F5F0E6]'
                : 'bg-[#141413] border-[1.5px] border-[#141413] scale-115 ring-2 ring-[#141413]/25 ring-offset-2 ring-offset-[#F5F0E6]'
              label += ' (Current)'
            } else if (isVault) {
              dotClasses = 'bg-[#FFFDF8] border-[1.5px] border-dashed border-[#B91C1C]'
              label += ' (The Vault)'
            }

            return (
              <span
                key={index}
                title={label}
                aria-label={label}
                aria-current={isCurrent ? 'step' : undefined}
                className={`relative inline-flex items-center justify-center h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full transition-transform duration-200 ${dotClasses}`}
              >
                {pastResult && !pastResult.isValid && (
                  <span className="h-1 w-1 rounded-full bg-[#B91C1C]" aria-hidden="true" />
                )}
              </span>
            )
          })}
        </nav>

        {/* Right: Countdown Clock + Tabular Score + Flat Ink Controls */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div
            aria-label={
              isGameOver
                ? `Total elapsed time ${primaryClock}`
                : `Time remaining ${primaryClock}`
            }
            title={
              isGameOver
                ? `Total elapsed: ${primaryClock}`
                : `Round remaining: ${primaryClock}`
            }
            className="inline-flex items-center gap-1 font-mono-tabular text-xs sm:text-sm"
          >
            {isQuickDrawWindow && (
              <Zap className="h-3 w-3 text-[#D97706] fill-[#D97706]" aria-hidden="true" />
            )}
            <motion.span
              animate={isUrgent ? { scale: [1, 1.09, 1] } : { scale: 1 }}
              transition={
                isUrgent
                  ? { duration: 0.55, repeat: Infinity, ease: 'easeInOut' }
                  : { duration: 0.15 }
              }
              className={`font-bold ${
                isUrgent || (!isGameOver && roundRemainingMs <= 0)
                  ? 'text-[#E11D48]'
                  : isReadIn
                    ? 'text-[#57534E]'
                    : 'text-[#141413]'
              }`}
            >
              {primaryClock}
            </motion.span>
          </div>

          <div className="flex items-baseline gap-1 font-mono-tabular">
            <span className="hidden sm:inline text-xs font-medium text-[#57534E]">Score</span>
            <span className="text-sm sm:text-base font-bold text-[#141413]">
              {score.toLocaleString()}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenHowTo}
            aria-label="How to play"
            title="How to play"
            className="inline-flex items-center justify-center p-1 text-[#141413] hover:text-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] transition-colors cursor-pointer"
          >
            <HelpCircle className="h-[18px] w-[18px]" strokeWidth={2} />
          </button>

          <button
            type="button"
            onClick={onOpenStats}
            aria-label="Open stats"
            title="Dive stats"
            className="inline-flex items-center justify-center p-1 text-[#141413] hover:text-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] transition-colors cursor-pointer"
          >
            <BarChart3 className="h-[18px] w-[18px]" strokeWidth={2} />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute sound' : 'Mute sound'}
            aria-pressed={isMuted}
            title={isMuted ? 'Unmute sound' : 'Mute sound'}
            className="inline-flex items-center justify-center p-1 text-[#141413] hover:text-[#E11D48] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] transition-colors cursor-pointer"
          >
            {isMuted ? (
              <VolumeX className="h-[18px] w-[18px]" strokeWidth={2} />
            ) : (
              <Volume2 className="h-[18px] w-[18px]" strokeWidth={2} />
            )}
          </button>
        </div>
      </header>

      {/* Krillion-Inspired Ink Countdown Bar (anchored cleanly under masthead rule) */}
      {!isGameOver && (
        <div
          aria-hidden="true"
          className="w-full h-1.5 bg-[#E7E0D3] border-x-2 border-b-2 border-[#141413] overflow-hidden"
        >
          <motion.div
            animate={isUrgent ? { opacity: [1, 0.55, 1] } : { opacity: 1 }}
            transition={
              isUrgent
                ? { duration: 0.45, repeat: Infinity, ease: 'easeInOut' }
                : { duration: 0.15 }
            }
            style={{ width: `${barPercent}%` }}
            className={`h-full transition-[background-color] duration-150 ${barColor}`}
          />
        </div>
      )}
    </div>
  )
}
