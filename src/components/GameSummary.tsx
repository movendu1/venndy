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
import { formatShareCard } from '../utils/shareCard'

interface GameSummaryProps {
  mode: GameMode
  puzzleNumber: number
  puzzleLabel: string
  score: number
  streak: number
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
      className="w-full max-w-2xl mx-auto px-4 sm:px-6 py-6 flex flex-col gap-5"
    >
      {/* Headline Card */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-6 text-center shadow-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-400">
          {mode === 'practice' ? `${puzzleLabel} · Practice Complete` : `Daily #${puzzleNumber} Complete`}
        </p>
        <p className="mt-2 text-4xl sm:text-5xl font-bold tracking-tight text-slate-50 tabular-nums">
          {score.toLocaleString()}
          <span className="ml-2 text-base font-medium text-slate-400">pts</span>
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 text-xs sm:text-sm text-slate-300">
          <span className="rounded-full border border-slate-700/80 bg-slate-950/60 px-3 py-1 tabular-nums">
            {validCount} / {history.length} rounds solved
          </span>
          {bestDive && bestDive.rarity !== undefined && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-950/40 px-3 py-1 text-emerald-300 tabular-nums">
              <Sparkles className="h-3.5 w-3.5" />
              Rarest: {bestDive.matchedCanonical} ({bestDive.rarity}%)
            </span>
          )}
        </div>

        {/* Live Next Venn Dive Countdown */}
        <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/70 px-3.5 py-1.5 text-xs text-slate-300">
          <Clock className="h-3.5 w-3.5 text-cyan-400" />
          <span className="text-slate-400">Next Venn Dive in</span>
          <span className="font-mono font-semibold text-cyan-300 tabular-nums">{countdown}</span>
        </div>
      </div>

      {/* Round-by-Round Breakdown */}
      <div className="flex flex-col gap-2.5">
        {history.map((item) => (
          <div
            key={item.roundNumber}
            className="rounded-xl border border-slate-800/90 bg-slate-900/55 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              {!item.isValid ? (
                <XCircle className="h-4 w-4 mt-0.5 shrink-0 text-rose-400" />
              ) : item.isHivemind ? (
                <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-amber-400" />
              ) : (
                <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-emerald-400" />
              )}

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {item.roundTitle}
                  </span>
                  <span className="text-sm font-semibold text-slate-100 truncate">
                    {item.matchedCanonical ?? item.rawInput}
                  </span>
                  {item.isHivemind && (
                    <span className="rounded bg-amber-400/15 border border-amber-400/35 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                      Hivemind
                    </span>
                  )}
                </div>

                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {item.circleResults.map((circle) => (
                    <span
                      key={circle.circleId}
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] border ${
                        circle.passed
                          ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                          : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                      }`}
                    >
                      <span>{circle.passed ? '✓' : '✕'}</span>
                      <span>{circle.label}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-1 shrink-0 pl-6 sm:pl-0 tabular-nums">
              <span
                className={`text-sm font-bold ${
                  item.pointsEarned > 0
                    ? item.isHivemind
                      ? 'text-amber-300'
                      : 'text-emerald-300'
                    : 'text-rose-400'
                }`}
              >
                +{item.pointsEarned} pts
              </span>
              {item.isValid && item.rarity !== undefined && (
                <span className="text-[11px] text-slate-400">{item.rarity}% rarity</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Share & Mode Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        <button
          type="button"
          onClick={() => void handleShare()}
          className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.25)] hover:bg-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-300 transition cursor-pointer"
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
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-slate-100 hover:border-violet-400/60 hover:text-violet-200 focus:outline-none focus:ring-2 focus:ring-violet-400/40 transition cursor-pointer"
        >
          <Shuffle className="h-4 w-4" />
          <span>{mode === 'practice' ? 'Next Practice' : 'Practice Mode'}</span>
        </button>

        {mode === 'practice' && (
          <button
            type="button"
            onClick={onReturnToDaily}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-2.5 text-sm font-medium text-slate-300 hover:border-slate-700 hover:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-400/30 transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Daily</span>
          </button>
        )}
      </div>
    </section>
  )
}
