import { animate, motion } from 'framer-motion'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CornerDownLeft,
  Loader2,
  Sparkles,
  WifiOff,
  XCircle,
} from 'lucide-react'
import type { GamePhase, PuzzleRound, RoundResult } from '../types/game'

interface BottomBarProps {
  round: PuzzleRound
  totalRounds: number
  phase: GamePhase
  inputValue: string
  onInputChange: (value: string) => void
  onSubmit: () => void
  onNextRound: () => void
  lastResult: RoundResult | null
}

function RarityMeter({
  targetRarity,
  isHivemind,
}: {
  targetRarity: number
  isHivemind: boolean
}) {
  const [displayRarity, setDisplayRarity] = useState(100)

  useEffect(() => {
    setDisplayRarity(100)
    const controls = animate(100, targetRarity, {
      duration: 0.6,
      ease: 'easeOut',
      onUpdate: (latest) => {
        setDisplayRarity(
          targetRarity < 10 && targetRarity % 1 !== 0
            ? Number(latest.toFixed(1))
            : Math.round(latest),
        )
      },
    })
    return () => controls.stop()
  }, [targetRarity])

  const isUltraRare = !isHivemind && targetRarity < 5
  const barColor = isHivemind
    ? 'bg-amber-400'
    : isUltraRare
      ? 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.65)]'
      : 'bg-emerald-400'

  return (
    <div
      aria-label={`Rarity meter: ${targetRarity} percent`}
      className="flex items-center gap-2 rounded-md bg-slate-900/85 border border-slate-700/75 px-2.5 py-1"
    >
      {isUltraRare && <Sparkles className="h-3 w-3 text-cyan-300 shrink-0" />}
      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
        Rarity
      </span>
      <div className="w-16 sm:w-20 h-1.5 rounded-full bg-slate-800 overflow-hidden">
        <motion.div
          initial={{ width: '100%' }}
          animate={{ width: `${Math.max(4, targetRarity)}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className={`h-full rounded-full ${barColor}`}
        />
      </div>
      <span
        className={`text-xs font-bold tabular-nums min-w-[3ch] text-right ${
          isHivemind ? 'text-amber-300' : isUltraRare ? 'text-cyan-300' : 'text-emerald-300'
        }`}
      >
        {displayRarity}%
      </span>
    </div>
  )
}

export function BottomBar({
  round,
  totalRounds,
  phase,
  inputValue,
  onInputChange,
  onSubmit,
  onNextRound,
  lastResult,
}: BottomBarProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const nextButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (phase === 'playing') {
      inputRef.current?.focus()
    } else if (phase === 'round_result') {
      nextButtonRef.current?.focus()
    }
  }, [phase, round.roundNumber])

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (phase !== 'playing' || !inputValue.trim()) return
    onSubmit()
  }

  const isEvaluating = phase === 'evaluating'
  const isResult = phase === 'round_result' && lastResult !== null
  const isLastRound = round.roundNumber === totalRounds

  return (
    <section
      aria-label="Answer input and feedback"
      className="w-full max-w-xl mx-auto px-4 sm:px-6 pb-6 pt-2 flex flex-col gap-3"
    >
      {/* Clean Single Input + Submit Button */}
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <div className="relative flex-1">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => onInputChange(e.target.value)}
            disabled={phase !== 'playing'}
            placeholder={
              round.layout === 'vault'
                ? 'Name something inside all 3 — NOT the exclusion...'
                : 'Type something that fits every circle...'
            }
            aria-label="Your answer"
            autoComplete="off"
            spellCheck={false}
            className="w-full rounded-xl bg-slate-900/90 border border-slate-700/80 px-4 py-3 text-sm sm:text-base text-slate-100 placeholder:text-slate-500 shadow-inner focus:outline-none focus:border-cyan-400/80 focus:ring-2 focus:ring-cyan-400/20 disabled:opacity-60 disabled:cursor-not-allowed transition"
          />
        </div>

        <button
          type="submit"
          disabled={phase !== 'playing' || !inputValue.trim()}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-cyan-500 px-4 sm:px-5 py-3 text-sm font-semibold text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.25)] hover:bg-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-300 disabled:bg-slate-800 disabled:text-slate-500 disabled:shadow-none disabled:cursor-not-allowed transition cursor-pointer"
        >
          {isEvaluating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Checking</span>
            </>
          ) : (
            <>
              <span>Submit</span>
              <CornerDownLeft className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      {/* Feedback Banner */}
      {isResult && lastResult ? (
        <motion.div
          key={`result-${round.roundNumber}-${lastResult.normalizedInput}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          role="status"
          aria-live="polite"
          className={`rounded-xl border px-4 py-3 flex flex-col gap-2.5 ${
            !lastResult.isValid
              ? 'bg-rose-950/35 border-rose-500/40 text-rose-100'
              : lastResult.isHivemind
                ? 'bg-amber-950/35 border-amber-400/45 text-amber-100'
                : 'bg-emerald-950/35 border-emerald-400/45 text-emerald-100'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {!lastResult.isValid ? (
                <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
              ) : lastResult.isHivemind ? (
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              )}
              <p className="text-xs sm:text-sm font-medium leading-snug">
                {lastResult.feedbackMessage}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0 ml-auto">
              {lastResult.isHivemind && (
                <motion.span
                  initial={{ scale: 0.6, rotate: -10, opacity: 0 }}
                  animate={{
                    scale: [0.6, 1.14, 0.94, 1.05, 1],
                    rotate: [-10, 7, -6, 3, 0],
                    opacity: 1,
                  }}
                  transition={{ duration: 0.55, ease: 'easeOut' }}
                  className="inline-flex items-center gap-1 rounded-md bg-amber-400/20 border border-amber-400/45 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-200"
                >
                  Hivemind Trap
                </motion.span>
              )}

              {lastResult.isOfflineFallback && (
                <span className="inline-flex items-center gap-1 rounded-md bg-slate-800/90 border border-slate-700/80 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                  <WifiOff className="h-3 w-3 text-slate-400" />
                  <span>Offline Judge</span>
                </span>
              )}

              {lastResult.isValid && lastResult.rarity !== undefined && (
                <RarityMeter
                  targetRarity={lastResult.rarity}
                  isHivemind={lastResult.isHivemind}
                />
              )}

              {lastResult.vaultBonus && lastResult.vaultBonus > 0 && (
                <span className="rounded-md bg-cyan-500/15 border border-cyan-400/35 px-2 py-0.5 text-[11px] font-semibold text-cyan-300 tabular-nums">
                  Vault +{lastResult.vaultBonus}
                </span>
              )}

              <span
                className={`rounded-md px-2 py-0.5 text-xs font-bold tabular-nums ${
                  lastResult.pointsEarned > 0
                    ? lastResult.isHivemind
                      ? 'bg-amber-400/20 text-amber-300'
                      : 'bg-emerald-400/20 text-emerald-300'
                    : 'bg-rose-500/20 text-rose-300'
                }`}
              >
                +{lastResult.pointsEarned} pts
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {lastResult.circleResults.map((circle) => (
                <span
                  key={circle.circleId}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium border ${
                    circle.passed
                      ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-300'
                      : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                  }`}
                >
                  <span>{circle.passed ? '✓' : '✕'}</span>
                  <span>{circle.label}</span>
                </span>
              ))}
            </div>

            <button
              ref={nextButtonRef}
              type="button"
              onClick={onNextRound}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-slate-950 hover:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-400 transition cursor-pointer ml-auto"
            >
              <span>{isLastRound ? 'View Summary' : 'Next Round'}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      ) : (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-slate-800/80 bg-slate-900/45 px-4 py-2.5 text-xs sm:text-sm text-slate-400 flex items-center justify-between"
        >
          <span>
            {isEvaluating
              ? 'Evaluating circle by circle...'
              : round.layout === 'vault'
                ? 'Round 5 · The Vault — match all 3 circles and avoid the exclusion.'
                : `Round ${round.roundNumber} of ${totalRounds} · Enter one answer for the intersection.`}
          </span>
          <span className="hidden sm:inline text-[11px] text-slate-500">Press Enter</span>
        </div>
      )}
    </section>
  )
}
