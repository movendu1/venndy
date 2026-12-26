import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { DAILY_PUZZLES } from '../data/dailyPuzzles'
import type {
  CircleStatus,
  DailyPuzzle,
  GameMode,
  GamePhase,
  JudgeApiResponse,
  JudgeRequest,
  PlayerStats,
  PuzzleRound,
  RoundResult,
} from '../types/game'
import { getDailyPuzzleSelection, pickNextPracticeIndex } from '../utils/dailySeed'
import {
  buildOfflineFallbackResult,
  buildTier2RoundResult,
  cacheTier2Result,
  evaluateTier1,
} from '../utils/evaluateAnswer'
import {
  playCircleFail,
  playCircleLock,
  playHivemind,
  playVaultCrack,
  unlockAudio,
} from '../utils/soundEngine'
import {
  loadDailyState,
  loadPlayerStats,
  recordDailyCompletion,
  saveDailyState,
} from '../utils/storage'

const DEFAULT_STEP_INTERVAL_MS = 400
const FINAL_SETTLE_DELAY_MS = 220
const CLIENT_JUDGE_TIMEOUT_MS = 5500

function buildStatusMap(round: PuzzleRound, status: CircleStatus): Record<string, CircleStatus> {
  const map: Record<string, CircleStatus> = {}
  for (const circle of round.circles) {
    map[circle.id] = status
  }
  if (round.antiCircle) {
    map[round.antiCircle.id] = status
  }
  return map
}

export interface UseGameStateReturn {
  mode: GameMode
  dateKey: string
  puzzleNumber: number
  puzzle: DailyPuzzle
  phase: GamePhase
  currentRoundIndex: number
  currentRound: PuzzleRound
  totalRounds: number
  score: number
  inputValue: string
  setInputValue: (value: string) => void
  circleStatuses: Record<string, CircleStatus>
  lastResult: RoundResult | null
  history: RoundResult[]
  stats: PlayerStats
  submitGuess: (overrideInput?: string) => Promise<void>
  nextRound: () => void
  startPracticeMode: () => void
  returnToDaily: () => void
  resetGame: () => void
}

/**
 * Core state machine managing Daily Mode (localStorage persistence, refresh recovery,
 * daily lock & streak stats) + Practice Mode across DAILY_PUZZLES.
 */
export function useGameState(
  stepIntervalMs: number = DEFAULT_STEP_INTERVAL_MS,
): UseGameStateReturn {
  const dailyMeta = useMemo(() => getDailyPuzzleSelection(DAILY_PUZZLES), [])
  const initialDailySave = useMemo(
    () => loadDailyState(dailyMeta.dateKey, dailyMeta.puzzle.rounds.length),
    [dailyMeta.dateKey, dailyMeta.puzzle.rounds.length],
  )

  const [mode, setMode] = useState<GameMode>('daily')
  const [practiceIndex, setPracticeIndex] = useState<number>(() =>
    pickNextPracticeIndex(DAILY_PUZZLES.length, dailyMeta.puzzleIndex),
  )

  const [phase, setPhase] = useState<GamePhase>(() => initialDailySave?.phase ?? 'playing')
  const [currentRoundIndex, setCurrentRoundIndex] = useState<number>(
    () => initialDailySave?.currentRoundIndex ?? 0,
  )
  const [score, setScore] = useState<number>(() => initialDailySave?.score ?? 0)
  const [inputValue, setInputValue] = useState('')
  const [circleStatuses, setCircleStatuses] = useState<Record<string, CircleStatus>>(
    () =>
      initialDailySave?.circleStatuses ?? buildStatusMap(dailyMeta.puzzle.rounds[0], 'idle'),
  )
  const [lastResult, setLastResult] = useState<RoundResult | null>(
    () => initialDailySave?.lastResult ?? null,
  )
  const [history, setHistory] = useState<RoundResult[]>(() => initialDailySave?.history ?? [])
  const [stats, setStats] = useState<PlayerStats>(() => {
    const loaded = loadPlayerStats()
    if (
      initialDailySave?.phase === 'game_over' &&
      loaded.lastCompletedDateKey !== dailyMeta.dateKey
    ) {
      return recordDailyCompletion({
        dateKey: dailyMeta.dateKey,
        score: initialDailySave.score,
        history: initialDailySave.history,
      })
    }
    return loaded
  })

  const timersRef = useRef<number[]>([])
  const sequenceIdRef = useRef(0)
  const isEvaluatingRef = useRef(false)
  const abortControllerRef = useRef<AbortController | null>(null)

  const clearAllTimers = useCallback(() => {
    sequenceIdRef.current += 1
    isEvaluatingRef.current = false
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }
    for (const id of timersRef.current) {
      window.clearTimeout(id)
    }
    timersRef.current = []
  }, [])

  const scheduleTimeout = useCallback((callback: () => void, delayMs: number) => {
    const timerId = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((id) => id !== timerId)
      callback()
    }, delayMs)
    timersRef.current.push(timerId)
  }, [])

  useEffect(() => {
    return () => clearAllTimers()
  }, [clearAllTimers])

  const puzzle = mode === 'daily' ? dailyMeta.puzzle : DAILY_PUZZLES[practiceIndex]
  const currentRound = puzzle.rounds[currentRoundIndex]

  // Persist Daily Mode state on every stable transition so refresh restores exact progress or lock
  useEffect(() => {
    if (mode !== 'daily' || phase === 'evaluating') return

    saveDailyState({
      dateKey: dailyMeta.dateKey,
      puzzleId: dailyMeta.puzzle.id,
      puzzleNumber: dailyMeta.puzzleNumber,
      phase,
      currentRoundIndex,
      score,
      circleStatuses,
      lastResult,
      history,
    })
  }, [
    circleStatuses,
    currentRoundIndex,
    dailyMeta.dateKey,
    dailyMeta.puzzle.id,
    dailyMeta.puzzleNumber,
    history,
    lastResult,
    mode,
    phase,
    score,
  ])

  const submitGuess = useCallback(
    async (overrideInput?: string) => {
      if (phase !== 'playing' || isEvaluatingRef.current) return
      const raw = overrideInput ?? inputValue
      if (!raw.trim()) return

      unlockAudio()
      clearAllTimers()
      isEvaluatingRef.current = true
      const runId = sequenceIdRef.current

      setPhase('evaluating')
      setCircleStatuses(buildStatusMap(currentRound, 'idle'))

      const runStaggeredSequence = (result: RoundResult, circle0StartedAt?: number) => {
        if (sequenceIdRef.current !== runId) return

        const steps = result.circleResults
        let lockCount = 0

        const finishEvaluation = () => {
          scheduleTimeout(() => {
            if (sequenceIdRef.current !== runId) return

            isEvaluatingRef.current = false
            setLastResult(result)
            setHistory((prev) => [...prev, result])
            setScore((prev) => prev + result.pointsEarned)
            setPhase('round_result')

            if (result.isValid) {
              const isVaultWin = currentRound.layout === 'vault'
              const isUltraRare = result.rarity !== undefined && result.rarity < 5
              if (result.isHivemind) {
                playHivemind()
              } else if (isVaultWin || isUltraRare) {
                playVaultCrack()
              }
            }
          }, FINAL_SETTLE_DELAY_MS)
        }

        const resolveStep = (stepIndex: number, delayMs: number) => {
          const step = steps[stepIndex]
          if (!step) {
            finishEvaluation()
            return
          }

          scheduleTimeout(() => {
            if (sequenceIdRef.current !== runId) return

            const resolvedStatus: CircleStatus = step.passed ? 'valid' : 'invalid'
            setCircleStatuses((prev) => ({
              ...prev,
              [step.circleId]: resolvedStatus,
            }))

            if (step.passed) {
              playCircleLock(lockCount)
              lockCount += 1
            } else {
              playCircleFail()
            }

            if (stepIndex + 1 < steps.length) {
              startStep(stepIndex + 1)
            } else {
              finishEvaluation()
            }
          }, delayMs)
        }

        const startStep = (stepIndex: number) => {
          if (sequenceIdRef.current !== runId) return
          const step = steps[stepIndex]
          if (!step) {
            finishEvaluation()
            return
          }

          setCircleStatuses((prev) => ({
            ...prev,
            [step.circleId]: 'checking',
          }))
          resolveStep(stepIndex, stepIntervalMs)
        }

        if (circle0StartedAt !== undefined && steps.length > 0) {
          const elapsed = performance.now() - circle0StartedAt
          const remaining = Math.max(0, stepIntervalMs - elapsed)
          resolveStep(0, remaining)
        } else {
          startStep(0)
        }
      }

      // Tier 1: 0ms instant dictionary + Levenshtein fuzzy + sessionStorage cache lookup
      const tier1Result = evaluateTier1(currentRound, raw)
      if (tier1Result) {
        runStaggeredSequence(tier1Result)
        return
      }

      // Tier 2: Hide LLM latency behind Circle 0's pulse animation
      const firstCircleId = currentRound.circles[0]?.id
      const startedAt = performance.now()
      if (firstCircleId) {
        setCircleStatuses((prev) => ({
          ...prev,
          [firstCircleId]: 'checking',
        }))
      }

      const controller = new AbortController()
      abortControllerRef.current = controller
      const fetchTimeoutId = window.setTimeout(() => controller.abort(), CLIENT_JUDGE_TIMEOUT_MS)

      let tier2Result: RoundResult

      try {
        const requestBody: JudgeRequest = {
          roundId: currentRound.id,
          guess: raw.trim(),
          constraints: currentRound.circles.map((circle) => circle.label),
          antiConstraint: currentRound.antiCircle ? currentRound.antiCircle.label : null,
        }

        const response = await fetch('/api/judge', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody),
          signal: controller.signal,
        })

        if (!response.ok) {
          tier2Result = buildOfflineFallbackResult(currentRound, raw)
        } else {
          const data = (await response.json()) as JudgeApiResponse
          if (data.offline) {
            tier2Result = buildOfflineFallbackResult(currentRound, raw)
          } else {
            tier2Result = buildTier2RoundResult(currentRound, raw, data)
            cacheTier2Result(currentRound.id, tier2Result.normalizedInput, tier2Result)
          }
        }
      } catch {
        tier2Result = buildOfflineFallbackResult(currentRound, raw)
      } finally {
        window.clearTimeout(fetchTimeoutId)
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null
        }
      }

      if (sequenceIdRef.current !== runId) return
      runStaggeredSequence(tier2Result, startedAt)
    },
    [clearAllTimers, currentRound, inputValue, phase, scheduleTimeout, stepIntervalMs],
  )

  const nextRound = useCallback(() => {
    if (phase !== 'round_result' || isEvaluatingRef.current) return

    const nextIndex = currentRoundIndex + 1
    if (nextIndex < puzzle.rounds.length) {
      setCurrentRoundIndex(nextIndex)
      setInputValue('')
      setLastResult(null)
      setCircleStatuses(buildStatusMap(puzzle.rounds[nextIndex], 'idle'))
      setPhase('playing')
    } else {
      setPhase('game_over')
      if (mode === 'daily') {
        const updatedStats = recordDailyCompletion({
          dateKey: dailyMeta.dateKey,
          score,
          history,
        })
        setStats(updatedStats)
      }
    }
  }, [currentRoundIndex, dailyMeta.dateKey, history, mode, phase, puzzle.rounds, score])

  const startPracticeMode = useCallback(() => {
    clearAllTimers()
    const nextPracticeIdx = pickNextPracticeIndex(
      DAILY_PUZZLES.length,
      dailyMeta.puzzleIndex,
      mode === 'practice' ? practiceIndex : undefined,
    )
    const nextPuzzle = DAILY_PUZZLES[nextPracticeIdx]

    setPracticeIndex(nextPracticeIdx)
    setMode('practice')
    setPhase('playing')
    setCurrentRoundIndex(0)
    setScore(0)
    setInputValue('')
    setLastResult(null)
    setHistory([])
    setCircleStatuses(buildStatusMap(nextPuzzle.rounds[0], 'idle'))
  }, [clearAllTimers, dailyMeta.puzzleIndex, mode, practiceIndex])

  const returnToDaily = useCallback(() => {
    clearAllTimers()
    const saved = loadDailyState(dailyMeta.dateKey, dailyMeta.puzzle.rounds.length)

    setMode('daily')
    setInputValue('')

    if (saved) {
      setPhase(saved.phase)
      setCurrentRoundIndex(saved.currentRoundIndex)
      setScore(saved.score)
      setCircleStatuses(saved.circleStatuses)
      setLastResult(saved.lastResult)
      setHistory(saved.history)
    } else {
      setPhase('playing')
      setCurrentRoundIndex(0)
      setScore(0)
      setCircleStatuses(buildStatusMap(dailyMeta.puzzle.rounds[0], 'idle'))
      setLastResult(null)
      setHistory([])
    }
  }, [clearAllTimers, dailyMeta.dateKey, dailyMeta.puzzle.rounds])

  const resetGame = useCallback(() => {
    if (mode === 'daily') return
    clearAllTimers()
    setPhase('playing')
    setCurrentRoundIndex(0)
    setScore(0)
    setInputValue('')
    setLastResult(null)
    setHistory([])
    setCircleStatuses(buildStatusMap(puzzle.rounds[0], 'idle'))
  }, [clearAllTimers, mode, puzzle.rounds])

  return {
    mode,
    dateKey: dailyMeta.dateKey,
    puzzleNumber: dailyMeta.puzzleNumber,
    puzzle,
    phase,
    currentRoundIndex,
    currentRound,
    totalRounds: puzzle.rounds.length,
    score,
    inputValue,
    setInputValue,
    circleStatuses,
    lastResult,
    history,
    stats,
    submitGuess,
    nextRound,
    startPracticeMode,
    returnToDaily,
    resetGame,
  }
}
