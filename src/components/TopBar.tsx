import { BarChart3, Volume2, VolumeX } from 'lucide-react'
import type { GameMode, RoundResult } from '../types/game'

interface TopBarProps {
  mode: GameMode
  puzzleNumber: number
  currentRoundIndex: number
  totalRounds: number
  score: number
  history: RoundResult[]
  isGameOver: boolean
  isMuted: boolean
  onToggleMute: () => void
  onOpenStats: () => void
}

export function TopBar({
  mode,
  puzzleNumber,
  currentRoundIndex,
  totalRounds,
  score,
  history,
  isGameOver,
  isMuted,
  onToggleMute,
  onOpenStats,
}: TopBarProps) {
  return (
    <header className="w-full max-w-3xl mx-auto px-4 sm:px-6 pt-4 pb-3 border-b-2 border-[#141413] flex items-center justify-between gap-2 sm:gap-4">
      {/* Left: Editorial Masthead & Stamped Issue Tag */}
      <div className="flex items-center gap-2.5 select-none min-w-0">
        <span className="relative flex h-6 w-8 shrink-0 items-center justify-center" aria-hidden="true">
          <span className="absolute left-0.5 h-4 w-4 rounded-full border-[1.5px] border-[#141413] bg-[#2563EB]/35 mix-blend-multiply" />
          <span className="absolute right-0.5 h-4 w-4 rounded-full border-[1.5px] border-[#141413] bg-[#E11D48]/35 mix-blend-multiply" />
        </span>

        <h1 className="font-display text-lg sm:text-[22px] font-extrabold tracking-[-0.03em] text-[#141413] leading-none truncate">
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
      <nav aria-label="Round progress" className="flex items-center gap-2 sm:gap-2.5 shrink-0">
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

      {/* Right: Tabular Score + Flat Ink-Line Controls */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <div className="flex items-baseline gap-1.5 font-mono-tabular">
          <span className="hidden sm:inline text-xs font-medium text-[#57534E]">Score</span>
          <span className="text-sm sm:text-base font-bold text-[#141413]">
            {score.toLocaleString()}
          </span>
        </div>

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
  )
}
