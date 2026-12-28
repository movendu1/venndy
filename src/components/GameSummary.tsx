import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Share2,
  Shuffle,
  Sparkles,
  XCircle,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { GameMode, RoundResult } from '../types/game'
import { formatDurationHuman, formatShareCard } from '../utils/shareCard'

interface GameSummaryProps {
  mode: GameMode
  puzzleNumber: number
  puzzleLabel: string
  score: number
  streak: number
  totalElapsedMs: number
  countdown: string
  history: RoundResult[]
  onStartPractice: () => void
  onReturnToDaily: () => void
}

async function copyTextSafely(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // Fall back to execCommand below
  }

  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(textarea)
    return ok
  } catch {
    return false
  }
}

export function GameSummary({
  mode,
  puzzleNumber,
  puzzleLabel,
  score,
  streak,
  totalElapsedMs,
  countdown,
  history,
  onStartPractice,
  onReturnToDaily,
}: GameSummaryProps) {
  const [copied, setCopied] = useState(false)
  const copyTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const validCount = history.filter((item) => item.isValid).length
  const rareDives = history
    .filter((item) => item.isValid && item.rarity !== undefined)
    .sort((a, b) => (a.rarity ?? 100) - (b.rarity ?? 100))
  const bestDive = rareDives[0]

  const handleShare = async () => {
    const shareText = formatShareCard({
      puzzleNumber,
      history,
      score,
      streak,
      totalElapsedMs,
      isPractice: mode === 'practice',
    })

    const isTouchMobile =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches

    if (isTouchMobile && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ text: shareText })
        return
      } catch {
        // User canceled or native share unavailable; fall back to clipboard
      }
    }

    const ok = await copyTextSafely(shareText)
    if (ok) {
      setCopied(true)
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false)
        copyTimerRef.current = null
      }, 2000)
    }
  }

  return (
    <section
      aria-label="Game summary"
      className="w-full max-w-2xl mx-auto px-4 sm:px-6 py-5"
    >
      {/* Unified Printed Newspaper Scorecard */}
      <div className="rounded-[3px] border-2 border-[#141413] bg-[#FFFDF8] shadow-[4px_4px_0_#141413] p-5 sm:p-6">
        {/* Scorecard Header */}
        <div className="text-center pb-5 border-b-2 border-[#141413]">
          <p className="font-mono-tabular text-xs font-semibold text-[#57534E]">
            {mode === 'practice'
              ? `${puzzleLabel} · Practice Scorecard`
              : `Daily #${puzzleNumber} Scorecard`}
          </p>

          <p className="mt-2 font-display text-5xl sm:text-6xl font-extrabold tracking-[-0.03em] text-[#141413] tabular-nums">
            {score.toLocaleString()}
            <span className="ml-2 font-mono-tabular text-sm sm:text-base font-semibold text-[#57534E]">
              pts
            </span>
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="rounded-[2px] border-[1.5px] border-[#141413] bg-[#F5F0E6] px-2.5 py-1 font-mono-tabular font-semibold text-[#141413]">
              {validCount} / {history.length} solved
            </span>

            <span className="rounded-[2px] border-[1.5px] border-[#141413] bg-[#F5F0E6] px-2.5 py-1 font-mono-tabular font-semibold text-[#141413]">
              ⏱️ {formatDurationHuman(totalElapsedMs)}
            </span>

            {bestDive && bestDive.rarity !== undefined && (
              <span className="inline-flex items-center gap-1.5 rounded-[2px] border-[1.5px] border-[#141413] bg-[#2563EB]/12 px-2.5 py-1 font-mono-tabular font-semibold text-[#1D4ED8]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>
                  Rarest: {bestDive.matchedCanonical} ({bestDive.rarity}%)
                </span>
              </span>
            )}
          </div>

          <div className="mt-3 inline-flex items-center gap-1.5 font-mono-tabular text-xs text-[#57534E]">
            <Clock className="h-3.5 w-3.5 text-[#141413]" />
            <span>Next Venn Dive in</span>
            <span className="font-bold text-[#141413]">{countdown}</span>
          </div>
        </div>

        {/* Hairline-Ruled Round Breakdown */}
        <div className="divide-y divide-[#141413]/20">
          {history.map((item) => (
            <div
              key={item.roundNumber}
              className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                {!item.isValid ? (
                  <XCircle className="h-4 w-4 mt-0.5 shrink-0 text-[#B91C1C]" />
                ) : item.isHivemind ? (
                  <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-[#D97706]" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-[#15803D]" />
                )}

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-tabular text-xs font-semibold text-[#57534E]">
                      {item.roundTitle}
                    </span>
                    <span className="font-display text-base font-bold tracking-[-0.01em] text-[#141413] truncate">
                      {item.matchedCanonical ?? item.rawInput}
                    </span>
                    {item.isHivemind && (
                      <span className="rounded-[2px] border border-[#141413] bg-[#D97706]/20 px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold text-[#92400E]">
                        Hivemind
                      </span>
                    )}
                  </div>

                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {item.circleResults.map((circle) => (
                      <span
                        key={circle.circleId}
                        className={`inline-flex items-center gap-1 rounded-[2px] px-2 py-0.5 text-[11px] font-medium border ${
                          circle.passed
                            ? 'bg-[#F5F0E6] border-[#141413]/45 text-[#141413]'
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
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-1 shrink-0 pl-6 sm:pl-0 font-mono-tabular">
                <span
                  className={`text-sm font-bold ${
                    item.pointsEarned > 0
                      ? item.isHivemind
                        ? 'text-[#B45309]'
                        : 'text-[#15803D]'
                      : 'text-[#B91C1C]'
                  }`}
                >
                  +{item.pointsEarned} pts
                </span>
                {item.isValid && item.rarity !== undefined && (
                  <span className="text-[11px] text-[#57534E]">{item.rarity}% rarity</span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Share & Mode Stamp Actions */}
        <div className="pt-4 border-t-2 border-[#141413] flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => void handleShare()}
            className="inline-flex items-center gap-2 rounded-[3px] bg-[#E11D48] px-5 py-2.5 text-sm font-bold text-[#FFFDF8] border-2 border-[#141413] shadow-[3px_3px_0_#141413] hover:bg-[#BE123C] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_#141413] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] transition-all cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4" />
                <span>Share Result</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onStartPractice}
            className="inline-flex items-center gap-2 rounded-[3px] bg-[#FFFDF8] px-5 py-2.5 text-sm font-bold text-[#141413] border-2 border-[#141413] shadow-[3px_3px_0_#141413] hover:bg-[#F5F0E6] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_#141413] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] transition-all cursor-pointer"
          >
            <Shuffle className="h-4 w-4" />
            <span>{mode === 'practice' ? 'Next Practice' : 'Practice Mode'}</span>
          </button>

          {mode === 'practice' && (
            <button
              type="button"
              onClick={onReturnToDaily}
              className="inline-flex items-center gap-1.5 rounded-[3px] px-4 py-2.5 text-sm font-semibold text-[#57534E] border-2 border-transparent hover:text-[#141413] hover:border-[#141413] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Daily</span>
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
