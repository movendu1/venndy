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
    <header className="w-full max-w-3xl mx-auto px-4 sm:px-6 pt-5 pb-2 flex items-center justify-between gap-2 sm:gap-3">
      {/* Left: Brand Title + Mode Badge */}
      <div className="flex items-center gap-2 select-none min-w-0">
        <span className="relative flex h-6 w-8 shrink-0 items-center justify-center" aria-hidden="true">
          <span className="absolute left-0.5 h-4 w-4 rounded-full border border-cyan-400/80 bg-cyan-400/15" />
          <span className="absolute right-0.5 h-4 w-4 rounded-full border border-indigo-400/80 bg-indigo-400/15" />
        </span>
        <h1 className="text-sm sm:text-lg font-bold tracking-[0.2em] text-slate-100 uppercase truncate">
          VENN DIVE
        </h1>
        <span
          className={`hidden sm:inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider border ${
            mode === 'practice'
              ? 'bg-violet-500/15 border-violet-400/40 text-violet-300'
              : 'bg-cyan-500/10 border-cyan-400/30 text-cyan-300'
          }`}
        >
          {mode === 'practice' ? 'Practice' : `#${puzzleNumber}`}
        </span>
      </div>

      {/* Center: Minimal 5-Dot Progress Indicator */}
      <nav aria-label="Round progress" className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {Array.from({ length: totalRounds }, (_, index) => {
          const pastResult = history[index]
          const isCurrent = !isGameOver && index === currentRoundIndex
          const isVault = index === totalRounds - 1

          let dotClasses = 'bg-slate-800 border border-slate-700/80'
          let label = `Round ${index + 1}`

          if (pastResult) {
            if (!pastResult.isValid) {
              dotClasses = 'bg-rose-500/85 border border-rose-400/70'
              label += ' (Missed)'
            } else if (pastResult.isHivemind) {
              dotClasses =
                'bg-amber-400 border border-amber-300 shadow-[0_0_10px_rgba(251,191,36,0.55)]'
              label += ' (Hivemind)'
            } else {
              dotClasses =
                'bg-emerald-400 border border-emerald-300 shadow-[0_0_10px_rgba(52,211,153,0.6)]'
              label += ' (Solved)'
            }
          } else if (isCurrent) {
            dotClasses = isVault
              ? 'bg-rose-400 border border-rose-200 ring-4 ring-rose-500/20 shadow-[0_0_12px_rgba(244,63,94,0.65)]'
              : 'bg-cyan-400 border border-cyan-200 ring-4 ring-cyan-400/20 shadow-[0_0_12px_rgba(34,211,238,0.65)]'
            label += ' (Current)'
          } else if (isVault) {
            dotClasses = 'bg-slate-900 border border-rose-500/50'
            label += ' (The Vault)'
          }

          return (
            <span
              key={index}
              title={label}
              aria-label={label}
              aria-current={isCurrent ? 'step' : undefined}
              className={`h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full transition-all duration-300 ${dotClasses}`}
            />
          )
        })}
      </nav>

      {/* Right: Score + Stats + Mute */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <div className="flex items-baseline gap-1 sm:gap-1.5 tabular-nums mr-0.5 sm:mr-1">
          <span className="hidden sm:inline text-[11px] font-medium uppercase tracking-widest text-slate-400">
            Score
          </span>
          <span className="text-sm sm:text-lg font-semibold text-cyan-300">
            {score.toLocaleString()}
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenStats}
          aria-label="Open stats"
          title="Dive stats"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-400/40 transition cursor-pointer"
        >
          <BarChart3 className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? 'Unmute sound' : 'Mute sound'}
          aria-pressed={isMuted}
          title={isMuted ? 'Unmute sound' : 'Mute sound'}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-400/40 transition cursor-pointer"
        >
          {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
      </div>
    </header>
  )
}
