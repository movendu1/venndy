import { animate, motion } from 'framer-motion'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  CornerDownLeft,
  Loader2,
  Sparkles,
  Users,
  WifiOff,
  XCircle,
} from 'lucide-react'
import type { GamePhase, PuzzleRound, RetryNotice, RoundResult } from '../types/game'

interface BottomBarProps {
  round: PuzzleRound
  totalRounds: number
  phase: GamePhase
  inputValue: string
  readInRemainingMs?: number
  retryNotice: RetryNotice | null
  isModalOpen?: boolean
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
    ? 'bg-[#D97706]'
    : isUltraRare
      ? 'bg-[#2563EB]'
      : 'bg-[#15803D]'

  return (
    <div
      aria-label={`Rarity meter: ${targetRarity} percent`}
      className="flex items-center gap-2 border-[1.5px] border-[#141413] bg-[#F5F0E6] px-2.5 py-1 rounded-[2px]"
    >
      {isUltraRare && <Sparkles className="h-3 w-3 text-[#2563EB] shrink-0" />}
      <span className="font-mono-tabular text-[11px] font-medium text-[#57534E]">Rarity</span>
      <div className="w-16 sm:w-20 h-2 border border-[#141413] bg-[#FFFDF8] overflow-hidden">
        <motion.div
          initial={{ width: '100%' }}
          animate={{ width: `${Math.max(4, targetRarity)}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className={`h-full ${barColor}`}
        />
      </div>
      <span className="font-mono-tabular text-xs font-bold text-[#141413] min-w-[3ch] text-right">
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
  readInRemainingMs = 0,
  retryNotice,
  isModalOpen = false,
  onInputChange,
  onSubmit,
  onNextRound,
  lastResult,
}: BottomBarProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const nextButtonRef = useRef<HTMLButtonElement>(null)
  const resultEnteredAtRef = useRef<number>(0)

  useEffect(() => {
    if (isModalOpen) return

    if (phase === 'playing') {
      inputRef.current?.focus()
    } else if (phase === 'round_result') {
      resultEnteredAtRef.current = Date.now()
      nextButtonRef.current?.focus()
    }
  }, [isModalOpen, phase, round.roundNumber, retryNotice?.id])

  // Enter shortcut during round_result (guarded against held/submit double-fires)
  useEffect(() => {
    if (phase !== 'round_result' || isModalOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' || event.repeat) return
      if (Date.now() - resultEnteredAtRef.current < 350) return
      event.preventDefault()
      onNextRound()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isModalOpen, onNextRound, phase])

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (phase !== 'playing' || !inputValue.trim()) return
    onSubmit()
  }

  const isReadIn = phase === 'read_in'
  const isEvaluating = phase === 'evaluating'
  const isResult = phase === 'round_result' && lastResult !== null
  const isRetryVisible = phase === 'playing' && retryNotice !== null
  const isLastRound = round.roundNumber === totalRounds
  const readInSeconds = Math.max(1, Math.ceil(readInRemainingMs / 1000))

  const sampleValidAnswer =
    round.validAnswers.find((a) => !a.isHivemind)?.canonical ?? round.validAnswers[0]?.canonical

  return (
    <section
      aria-label="Answer input and feedback"
      className="w-full max-w-xl mx-auto px-4 sm:px-6 pt-2 pb-[calc(1.25rem+env(safe-area-inset-bottom))] flex flex-col gap-3"
    >
      {/* Tactile Print Input + Solid-Ink Press Button (text-base prevents iOS Safari auto-zoom) */}
      <form onSubmit={handleSubmit} className="flex items-stretch gap-2.5">
        <div className="relative flex-1">
          <input
            ref={inputRef}
            type="text"
            maxLength={60}
            value={inputValue}
            onChange={(e) => onInputChange(e.target.value)}
            disabled={phase !== 'playing'}
            placeholder={
              isReadIn
                ? `Read the circles (${readInSeconds})...`
                : round.layout === 'vault'
                  ? 'Inside all 3, not the exclusion...'
                  : 'Name an answer...'
            }
            aria-label="Your answer"
            autoComplete="off"
            spellCheck={false}
            className="w-full rounded-[3px] bg-[#FFFDF8] border-2 border-[#141413] px-4 py-3 text-base font-medium text-[#141413] placeholder:text-[#78716C] shadow-[3px_3px_0_#141413] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/35 disabled:bg-[#EBE4D6] disabled:text-[#57534E] disabled:cursor-not-allowed transition-colors"
          />
        </div>

        <button
          type="submit"
          disabled={phase !== 'playing' || !inputValue.trim()}
          className="inline-flex items-center justify-center gap-1.5 rounded-[3px] bg-[#141413] text-[#FFFDF8] border-2 border-[#141413] px-4 sm:px-5 py-3 text-sm sm:text-base font-bold shadow-[3px_3px_0_#2563EB] hover:bg-[#222220] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_#2563EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] disabled:bg-[#E7E0D3] disabled:text-[#78716C] disabled:border-[#141413]/45 disabled:shadow-none disabled:translate-x-0 disabled:translate-y-0 disabled:cursor-not-allowed transition-all cursor-pointer"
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

      {/* Interactive Krillion Retry Feedback Clipping (while active countdown continues) */}
      {isRetryVisible && retryNotice && (
        <motion.div
          key={`retry-${retryNotice.id}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
          role="status"
          aria-live="polite"
          className="rounded-[3px] bg-[#FFFDF8] border-2 border-[#B91C1C] shadow-[3px_3px_0_#141413] px-3.5 py-2.5 flex flex-col gap-2"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2 min-w-0">
              <XCircle className="h-4 w-4 mt-0.5 shrink-0 text-[#B91C1C]" />
              <p className="text-xs sm:text-sm font-medium leading-snug text-[#141413]">
                <span className="font-bold text-[#B91C1C]">
                  Missed &ldquo;{retryNotice.guess}&rdquo;:
                </span>{' '}
                {retryNotice.reason}{' '}
                <span className="font-semibold text-[#141413]">Try again!</span>
              </p>
            </div>
            {retryNotice.isOfflineFallback && (
              <span className="inline-flex items-center gap-1 shrink-0 rounded-[2px] border border-[#141413] bg-[#F5F0E6] px-1.5 py-0.5 font-mono-tabular text-[10px] font-semibold text-[#57534E]">
                <WifiOff className="h-3 w-3" />
                <span>Offline Judge</span>
              </span>
            )}
          </div>

          {retryNotice.failedLabels.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pl-6">
              {retryNotice.failedLabels.map((label) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1 rounded-[2px] px-2 py-0.5 text-[11px] font-medium border bg-[#B91C1C]/10 border-[#B91C1C] text-[#B91C1C]"
                >
                  <span className="font-bold">✕</span>
                  <span>{label}</span>
                </span>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* Editorial Final Round Feedback Clipping (shown only on round_result) */}
      {isResult && lastResult && (
        <motion.div
          key={`result-${round.roundNumber}-${lastResult.normalizedInput || 'timeout'}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          role="status"
          aria-live="polite"
          className="rounded-[3px] bg-[#FFFDF8] border-2 border-[#141413] shadow-[3px_3px_0_#141413] px-4 py-3.5 flex flex-col gap-3"
        >
          <div className="flex flex-col gap-2">
            <div className="flex items-start gap-2 min-w-0">
              {!lastResult.isValid ? (
                <XCircle className="h-4 w-4 mt-0.5 shrink-0 text-[#B91C1C]" />
              ) : lastResult.isHivemind ? (
                <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-[#D97706]" />
              ) : (
                <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-[#15803D]" />
              )}
              <p className="text-xs sm:text-sm font-medium leading-snug text-[#141413]">
                {lastResult.feedbackMessage}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {lastResult.isOfflineFallback && (
                <span className="inline-flex items-center gap-1 rounded-[2px] border-[1.5px] border-[#141413] bg-[#F5F0E6] px-2 py-0.5 font-mono-tabular text-[11px] font-semibold text-[#57534E]">
                  <WifiOff className="h-3 w-3" />
                  <span>Offline Judge</span>
                </span>
              )}

              {lastResult.timedOut && sampleValidAnswer && (
                <span className="rounded-[2px] border-[1.5px] border-[#141413] bg-[#F5F0E6] px-2 py-0.5 font-mono-tabular text-[11px] font-semibold text-[#141413]">
                  Example: {sampleValidAnswer}
                </span>
              )}

              {lastResult.isHivemind && (
                <motion.span
                  initial={{ scale: 0.65, rotate: -10, opacity: 0 }}
                  animate={{
                    scale: [0.65, 1.14, 0.94, 1.05, 1],
                    rotate: [-10, 7, -6, 3, 0],
                    opacity: 1,
                  }}
                  transition={{ duration: 0.55, ease: 'easeOut' }}
                  className="inline-flex items-center rounded-[2px] border-[1.5px] border-[#141413] bg-[#D97706]/20 px-2 py-0.5 font-mono-tabular text-[11px] font-bold text-[#92400E]"
                >
                  Hivemind Trap
                </motion.span>
              )}

              {lastResult.isValid && lastResult.rarity !== undefined && (
                <RarityMeter
                  targetRarity={lastResult.rarity}
                  isHivemind={lastResult.isHivemind}
                />
              )}

              {lastResult.crowdStats && lastResult.crowdStats.totalSubmissions >= 5 && (
                <span className="inline-flex items-center gap-1 rounded-[2px] border-[1.5px] border-[#141413] bg-[#F5F0E6] px-2 py-0.5 font-mono-tabular text-[11px] font-medium text-[#57534E]">
                  <Users className="h-3 w-3 text-[#141413]" />
                  <span>
                    Picked by {lastResult.crowdStats.answerCount} of{' '}
                    {lastResult.crowdStats.totalSubmissions} players
                  </span>
                </span>
              )}

              {lastResult.vaultBonus && lastResult.vaultBonus > 0 && (
                <span className="rounded-[2px] border-[1.5px] border-[#141413] bg-[#2563EB]/15 px-2 py-0.5 font-mono-tabular text-[11px] font-bold text-[#1D4ED8]">
                  Vault +{lastResult.vaultBonus}
                </span>
              )}

              {lastResult.quickDrawBonus && lastResult.quickDrawBonus > 0 && (
                <motion.span
                  initial={{ scale: 0.75, rotate: -4, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                  className="rounded-[2px] border-[1.5px] border-[#141413] bg-[#D97706]/20 px-2 py-0.5 font-mono-tabular text-[11px] font-bold text-[#92400E]"
                >
                  ⚡ FAST +{lastResult.quickDrawBonus}
                </motion.span>
              )}

              <span
                className={`rounded-[2px] border-[1.5px] border-[#141413] px-2 py-0.5 font-mono-tabular text-xs font-bold ${
                  lastResult.pointsEarned > 0
                    ? lastResult.isHivemind
                      ? 'bg-[#D97706] text-[#FFFDF8]'
                      : 'bg-[#15803D] text-[#FFFDF8]'
                    : 'bg-[#B91C1C] text-[#FFFDF8]'
                }`}
              >
                +{lastResult.pointsEarned} pts
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#141413]/20">
            <div className="flex flex-wrap items-center gap-1.5">
              {lastResult.circleResults.map((circle) => (
                <span
                  key={circle.circleId}
                  className={`inline-flex items-center gap-1 rounded-[2px] px-2 py-0.5 text-[11px] font-medium border ${
                    circle.passed
                      ? 'bg-[#F5F0E6] border-[#141413] text-[#141413]'
                      : 'bg-[#B91C1C]/10 border-[#B91C1C] text-[#B91C1C]'
                  }`}
                >
                  <span className={circle.passed ? 'text-[#15803D] font-bold' : 'font-bold'}>
                    {circle.passed ? '✓' : '✕'}
                  </span>
                  <span>{circle.label}</span>
                </span>
              ))}
            </div>

            <button
              ref={nextButtonRef}
              type="button"
              onClick={onNextRound}
              className="inline-flex items-center gap-1.5 rounded-[3px] bg-[#141413] px-3.5 py-1.5 text-xs sm:text-sm font-bold text-[#FFFDF8] border-2 border-[#141413] shadow-[2px_2px_0_#E11D48] hover:bg-[#222220] active:translate-x-[1.5px] active:translate-y-[1.5px] active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] transition-all cursor-pointer ml-auto"
            >
              {isLastRound ? 'View Summary' : 'Next Round'}
            </button>
          </div>
        </motion.div>
      )}
    </section>
  )
}
