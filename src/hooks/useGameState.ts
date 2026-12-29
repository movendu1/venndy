import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { DAILY_PUZZLES } from '../data/dailyPuzzles'
import type {
  CircleCheckResult,
  CircleStatus,
  DailyPuzzle,
  GameMode,
  GamePhase,
  JudgeApiResponse,
  JudgeRequest,
  PlayerStats,
  PuzzleRound,
  RetryNotice,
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
  playTimerTick,
  playVaultCrack,
  unlockAudio,
} from '../utils/soundEngine'
import {
  loadDailyState,
  loadPlayerStats,
  recordDailyCompletion,
  saveDailyState,
} from '../utils/storage'

export const READ_IN_DURATION_MS = 3_000
export const ACTIVE_ROUND_DURATION_MS = 25_000
export const URGENT_THRESHOLD_MS = 5_000

const DEFAULT_STEP_INTERVAL_MS = 400
const FINAL_SETTLE_DELAY_MS = 220
const CLIENT_JUDGE_TIMEOUT_MS = 7_500
const TIMER_TICK_MS = 100
const RETRY_FLASH_DURATION_MS = 1_400

function sumCompletedDurationMs(items: RoundResult[], fallbackTotal: number = 0): number {
  if (items.length === 0) return 0
  const hasPerRoundTimes = items.some((item) => typeof item.elapsedMs === 'number')
  if (!hasPerRoundTimes) return fallbackTotal
  return items.reduce((sum, item) => sum + (item.elapsedMs ?? 0), 0)
}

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

function buildStatusMapFromResult(
  round: PuzzleRound,
  circleResults: CircleCheckResult[],
): Record<string, CircleStatus> {
  const map = buildStatusMap(round, 'idle')
  for (const item of circleResults) {
    map[item.circleId] = item.passed ? 'valid' : 'invalid'
  }
  return map
}

function buildTimeoutResult(round: PuzzleRound, lastHint?: string): RoundResult {
  const circleResults: CircleCheckResult[] = round.circles.map((circle) => ({
    circleId: circle.id,
    label: circle.label,
    isAntiCircle: false,
    passed: false,
  }))

  if (round.antiCircle) {
    circleResults.push({
      circleId: round.antiCircle.id,
      label: `NOT: ${round.antiCircle.label}`,
      isAntiCircle: true,
      passed: false,
    })
  }

  return {
    roundNumber: round.roundNumber,
    roundTitle: round.title,
    rawInput: '',
    normalizedInput: '',
    matchedCanonical: "Time's Up",
    isValid: false,
    isHivemind: false,
    pointsEarned: 0,
    elapsedMs: ACTIVE_ROUND_DURATION_MS,
    timedOut: true,
    circleResults,
    feedbackMessage: lastHint
      ? `Time's up! ${lastHint}`
      : `Time's up! ${round.fallbackReason}`,
  }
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
  readInRemainingMs: number
  roundRemainingMs: number
  roundElapsedMs: number
  totalElapsedMs: number
  inputValue: string
  setInputValue: (value: string) => void
  circleStatuses: Record<string, CircleStatus>
  lastResult: RoundResult | null
  retryNotice: RetryNotice | null
  history: RoundResult[]
  stats: PlayerStats
  submitGuess: (overrideInput?: string) => Promise<void>
  nextRound: () => void
  startPracticeMode: () => void
  returnToDaily: () => void
  resetGame: () => void
}

export interface UseGameStateOptions {
  stepIntervalMs?: number
  isPaused?: boolean
}

/**
 * Core state machine managing Daily Mode (localStorage persistence, refresh recovery,
 * daily lock & streak stats), Practice Mode, 3-second read-in, 25-second active countdown
 * (pausing on tab switch, modal open, and evaluation), and interactive retry-on-invalid loop.
 */
export function useGameState(
  optionsOrStepMs: number | UseGameStateOptions = {},
): UseGameStateReturn {
  const stepIntervalMs =
    typeof optionsOrStepMs === 'number'
      ? optionsOrStepMs
      : (optionsOrStepMs.stepIntervalMs ?? DEFAULT_STEP_INTERVAL_MS)
  const isPaused =
    typeof optionsOrStepMs === 'number' ? false : Boolean(optionsOrStepMs.isPaused)
  const dailyMeta = useMemo(() => getDailyPuzzleSelection(DAILY_PUZZLES), [])
  const initialDailySave = useMemo(
    () => loadDailyState(dailyMeta.dateKey, dailyMeta.puzzle.rounds.length),
    [dailyMeta.dateKey, dailyMeta.puzzle.rounds.length],
  )

  const initialRoundIdx = initialDailySave?.currentRoundIndex ?? 0
  const initialPhase: GamePhase = initialDailySave?.phase ?? 'read_in'
  const initialRoundRemainingMs = initialDailySave?.roundRemainingMs ?? ACTIVE_ROUND_DURATION_MS
  const initialCompletedMs = sumCompletedDurationMs(
    initialDailySave?.history ?? [],
    initialDailySave?.totalElapsedMs ?? 0,
  )
  const initialRoundElapsed =
    initialPhase === 'round_result' || initialPhase === 'game_over'
      ? initialDailySave?.roundElapsedMs ?? 0
      : Math.max(0, ACTIVE_ROUND_DURATION_MS - initialRoundRemainingMs)
  const initialTotalElapsed =
    initialPhase === 'round_result' || initialPhase === 'game_over'
      ? initialCompletedMs
      : initialCompletedMs + initialRoundElapsed

  const [mode, setMode] = useState<GameMode>('daily')
  const [practiceIndex, setPracticeIndex] = useState<number>(() =>
    pickNextPracticeIndex(DAILY_PUZZLES.length, dailyMeta.puzzleIndex),
  )

  const [phase, setPhase] = useState<GamePhase>(initialPhase)
  const [currentRoundIndex, setCurrentRoundIndex] = useState<number>(initialRoundIdx)
  const [score, setScore] = useState<number>(() => initialDailySave?.score ?? 0)
  const [readInRemainingMs, setReadInRemainingMs] = useState<number>(() =>
    initialPhase === 'read_in' ? READ_IN_DURATION_MS : 0,
  )
  const [roundRemainingMs, setRoundRemainingMs] = useState<number>(initialRoundRemainingMs)
  const [roundElapsedMs, setRoundElapsedMs] = useState<number>(initialRoundElapsed)
  const [totalElapsedMs, setTotalElapsedMs] = useState<number>(initialTotalElapsed)
  const [inputValue, setInputValueState] = useState('')
  const [circleStatuses, setCircleStatuses] = useState<Record<string, CircleStatus>>(() => {
    const startRound = dailyMeta.puzzle.rounds[initialRoundIdx] ?? dailyMeta.puzzle.rounds[0]
    if (initialPhase === 'round_result' || initialPhase === 'game_over') {
      return initialDailySave?.circleStatuses ?? buildStatusMap(startRound, 'idle')
    }
    return buildStatusMap(startRound, 'idle')
  })
  const [lastResult, setLastResult] = useState<RoundResult | null>(
    () => initialDailySave?.lastResult ?? null,
  )
  const [retryNotice, setRetryNotice] = useState<RetryNotice | null>(null)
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

  const puzzle = mode === 'daily' ? dailyMeta.puzzle : DAILY_PUZZLES[practiceIndex]
  const currentRound = puzzle.rounds[currentRoundIndex]

  const timersRef = useRef<number[]>([])
  const retryFlashTimerRef = useRef<number | null>(null)
  const retryIdRef = useRef(0)
  const sequenceIdRef = useRef(0)
  const isEvaluatingRef = useRef(false)
  const abortControllerRef = useRef<AbortController | null>(null)

  const phaseRef = useRef<GamePhase>(phase)
  phaseRef.current = phase

  const currentRoundRef = useRef<PuzzleRound>(currentRound)
  currentRoundRef.current = currentRound

  const readInRemainingRef = useRef<number>(readInRemainingMs)
  const roundRemainingRef = useRef<number>(roundRemainingMs)
  const roundElapsedRef = useRef<number>(roundElapsedMs)
  const completedElapsedRef = useRef<number>(initialCompletedMs)
  const totalElapsedRef = useRef<number>(totalElapsedMs)
  const lastTickAtRef = useRef<number | null>(null)
  const lastUrgentSecondRef = useRef<number | null>(null)
  const retryNoticeRef = useRef<RetryNotice | null>(retryNotice)
  retryNoticeRef.current = retryNotice

  const isVisibleRef = useRef<boolean>(
    typeof document === 'undefined' ? true : document.visibilityState !== 'hidden',
  )

  const clearRetryFlashTimer = useCallback(() => {
    if (retryFlashTimerRef.current !== null) {
      window.clearTimeout(retryFlashTimerRef.current)
      retryFlashTimerRef.current = null
    }
  }, [])

  const clearAllTimers = useCallback(() => {
    sequenceIdRef.current += 1
    isEvaluatingRef.current = false
    clearRetryFlashTimer()
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }
    for (const id of timersRef.current) {
      window.clearTimeout(id)
    }
    timersRef.current = []
  }, [clearRetryFlashTimer])

  const scheduleTimeout = useCallback((callback: () => void, delayMs: number) => {
    const timerId = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((id) => id !== timerId)
      callback()
    }, delayMs)
    timersRef.current.push(timerId)
  }, [])

  const flushActiveElapsed = useCallback((): { roundMs: number; remainingMs: number } => {
    if (
      lastTickAtRef.current !== null &&
      phaseRef.current === 'playing' &&
      isVisibleRef.current
    ) {
      const now = Date.now()
      const delta = Math.max(0, now - lastTickAtRef.current)
      lastTickAtRef.current = now

      const prevRemaining = roundRemainingRef.current
      const nextRemaining = Math.max(0, prevRemaining - delta)
      const nextRoundElapsed = Math.max(0, ACTIVE_ROUND_DURATION_MS - nextRemaining)

      roundRemainingRef.current = nextRemaining
      roundElapsedRef.current = nextRoundElapsed
      totalElapsedRef.current = completedElapsedRef.current + nextRoundElapsed

      setRoundRemainingMs(nextRemaining)
      setRoundElapsedMs(nextRoundElapsed)
      setTotalElapsedMs(totalElapsedRef.current)

      if (nextRemaining > 0 && nextRemaining <= URGENT_THRESHOLD_MS) {
        const displaySeconds = Math.ceil(nextRemaining / 1000)
        if (lastUrgentSecondRef.current !== displaySeconds) {
          lastUrgentSecondRef.current = displaySeconds
          playTimerTick()
        }
      }
    }

    return {
      roundMs: roundElapsedRef.current,
      remainingMs: roundRemainingRef.current,
    }
  }, [])

  const expireCurrentRound = useCallback(
    (overrideHint?: string) => {
      if (phaseRef.current === 'round_result' || phaseRef.current === 'game_over') return

      clearAllTimers()
      lastTickAtRef.current = null
      roundRemainingRef.current = 0
      roundElapsedRef.current = ACTIVE_ROUND_DURATION_MS
      setRoundRemainingMs(0)
      setRoundElapsedMs(ACTIVE_ROUND_DURATION_MS)

      const round = currentRoundRef.current
      const timeoutResult = buildTimeoutResult(
        round,
        overrideHint ?? retryNoticeRef.current?.reason,
      )

      completedElapsedRef.current += timeoutResult.elapsedMs ?? ACTIVE_ROUND_DURATION_MS
      totalElapsedRef.current = completedElapsedRef.current
      setTotalElapsedMs(totalElapsedRef.current)

      playCircleFail()
      setRetryNotice(null)
      setInputValueState('')
      setCircleStatuses(buildStatusMap(round, 'invalid'))
      setLastResult(timeoutResult)
      setHistory((prev) => [...prev, timeoutResult])
      setPhase('round_result')
    },
    [clearAllTimers],
  )

  useEffect(() => {
    return () => clearAllTimers()
  }, [clearAllTimers])

  // 3-second read-in countdown before unlocking input (pauses on hidden tab or modal pause)
  useEffect(() => {
    if (phase !== 'read_in' || isPaused) {
      return
    }

    isVisibleRef.current =
      typeof document === 'undefined' ? true : document.visibilityState !== 'hidden'
    let lastReadTick = isVisibleRef.current ? Date.now() : null

    const intervalId = window.setInterval(() => {
      if (!isVisibleRef.current || lastReadTick === null) return
      const now = Date.now()
      const delta = Math.max(0, now - lastReadTick)
      lastReadTick = now

      const nextRead = Math.max(0, readInRemainingRef.current - delta)
      readInRemainingRef.current = nextRead
      setReadInRemainingMs(nextRead)

      if (nextRead <= 0) {
        window.clearInterval(intervalId)
        setPhase('playing')
      }
    }, TIMER_TICK_MS)

    const flushReadDelta = () => {
      if (lastReadTick !== null) {
        const delta = Math.max(0, Date.now() - lastReadTick)
        const nextRead = Math.max(0, readInRemainingRef.current - delta)
        readInRemainingRef.current = nextRead
        setReadInRemainingMs(nextRead)
      }
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushReadDelta()
        isVisibleRef.current = false
        lastReadTick = null
      } else {
        isVisibleRef.current = true
        lastReadTick = Date.now()
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => {
      flushReadDelta()
      window.clearInterval(intervalId)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [isPaused, phase])

  // 25-second active countdown (ticks only while phase === 'playing', unpaused, and tab visible)
  useEffect(() => {
    if (phase !== 'playing' || isPaused) {
      lastTickAtRef.current = null
      return
    }

    if (roundRemainingRef.current <= 0) {
      expireCurrentRound()
      return
    }

    isVisibleRef.current =
      typeof document === 'undefined' ? true : document.visibilityState !== 'hidden'
    lastTickAtRef.current = isVisibleRef.current ? Date.now() : null

    const intervalId = window.setInterval(() => {
      if (!isVisibleRef.current) return
      const { remainingMs } = flushActiveElapsed()
      if (remainingMs <= 0 && !isEvaluatingRef.current && phaseRef.current === 'playing') {
        window.clearInterval(intervalId)
        expireCurrentRound()
      }
    }, TIMER_TICK_MS)

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushActiveElapsed()
        isVisibleRef.current = false
        lastTickAtRef.current = null
      } else {
        isVisibleRef.current = true
        lastTickAtRef.current = Date.now()
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => {
      flushActiveElapsed()
      window.clearInterval(intervalId)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      lastTickAtRef.current = null
    }
  }, [expireCurrentRound, flushActiveElapsed, isPaused, phase])

  const persistedSecondsBucket = Math.floor(roundRemainingMs / 1000)

  // Persist Daily Mode state on phase transitions and whole-second countdown changes
  useEffect(() => {
    if (mode !== 'daily' || phase === 'evaluating') return

    const idleOrSettledCircles =
      phase === 'playing' || phase === 'read_in'
        ? buildStatusMap(currentRoundRef.current, 'idle')
        : circleStatuses

    saveDailyState({
      dateKey: dailyMeta.dateKey,
      puzzleId: dailyMeta.puzzle.id,
      puzzleNumber: dailyMeta.puzzleNumber,
      phase,
      currentRoundIndex,
      score,
      roundRemainingMs: roundRemainingRef.current,
      roundElapsedMs: roundElapsedRef.current,
      totalElapsedMs: totalElapsedRef.current,
      circleStatuses: idleOrSettledCircles,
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
    persistedSecondsBucket,
    phase,
    score,
  ])

  const setInputValue = useCallback(
    (value: string) => {
      setInputValueState(value)
      if (phaseRef.current === 'playing' && retryFlashTimerRef.current !== null) {
        clearRetryFlashTimer()
        setCircleStatuses(buildStatusMap(currentRoundRef.current, 'idle'))
      }
    },
    [clearRetryFlashTimer],
  )

  const submitGuess = useCallback(
    async (overrideInput?: string) => {
      if (phaseRef.current !== 'playing' || isEvaluatingRef.current) return
      const raw = overrideInput ?? inputValue
      if (!raw.trim()) return

      unlockAudio()
      // Capture active round elapsed time before pausing for evaluation
      const { roundMs } = flushActiveElapsed()
      lastTickAtRef.current = null

      clearAllTimers()
      isEvaluatingRef.current = true
      const runId = sequenceIdRef.current
      const roundSnapshot = currentRoundRef.current

      setPhase('evaluating')
      setCircleStatuses(buildStatusMap(roundSnapshot, 'idle'))

      const runValidStaggeredSequence = (result: RoundResult, circle0StartedAt?: number) => {
        if (sequenceIdRef.current !== runId) return

        const steps = result.circleResults
        let lockCount = 0

        const finishEvaluation = () => {
          scheduleTimeout(() => {
            if (sequenceIdRef.current !== runId) return

            isEvaluatingRef.current = false
            completedElapsedRef.current += result.elapsedMs ?? roundElapsedRef.current
            totalElapsedRef.current = completedElapsedRef.current
            setTotalElapsedMs(totalElapsedRef.current)
            setRetryNotice(null)
            setLastResult(result)
            setHistory((prev) => [...prev, result])
            setScore((prev) => prev + result.pointsEarned)
            setPhase('round_result')

            const isVaultWin = roundSnapshot.layout === 'vault'
            const isUltraRare = result.rarity !== undefined && result.rarity < 5
            if (result.isHivemind) {
              playHivemind()
            } else if (isVaultWin || isUltraRare) {
              playVaultCrack()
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

      const handleInvalidRetry = (result: RoundResult) => {
        if (sequenceIdRef.current !== runId) return

        isEvaluatingRef.current = false

        if (roundRemainingRef.current <= 0) {
          expireCurrentRound(result.feedbackMessage)
          return
        }

        setCircleStatuses(buildStatusMapFromResult(roundSnapshot, result.circleResults))
        playCircleFail()

        const failedLabels = result.circleResults
          .filter((c) => !c.passed)
          .map((c) => c.label)

        const nextNotice: RetryNotice = {
          id: ++retryIdRef.current,
          guess: result.matchedCanonical ?? raw.trim(),
          reason: result.feedbackMessage,
          failedLabels,
          isOfflineFallback: result.isOfflineFallback,
        }
        setRetryNotice(nextNotice)
        setInputValueState('')
        setPhase('playing')

        clearRetryFlashTimer()
        retryFlashTimerRef.current = window.setTimeout(() => {
          retryFlashTimerRef.current = null
          if (sequenceIdRef.current === runId && phaseRef.current === 'playing') {
            setCircleStatuses(buildStatusMap(roundSnapshot, 'idle'))
          }
        }, RETRY_FLASH_DURATION_MS)
      }

      // Tier 1: 0ms instant dictionary + Levenshtein fuzzy + sessionStorage cache lookup
      const tier1Result = evaluateTier1(roundSnapshot, raw, roundMs)
      if (tier1Result) {
        if (tier1Result.isValid) {
          runValidStaggeredSequence(tier1Result)
        } else {
          handleInvalidRetry(tier1Result)
        }
        return
      }

      // Tier 2: Hide LLM latency behind Circle 0's pulse animation while timer is paused
      const firstCircleId = roundSnapshot.circles[0]?.id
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
          roundId: roundSnapshot.id,
          guess: raw.trim(),
          constraints: roundSnapshot.circles.map((circle) => circle.label),
          antiConstraint: roundSnapshot.antiCircle ? roundSnapshot.antiCircle.label : null,
        }

        const response = await fetch('/api/judge', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody),
          signal: controller.signal,
        })

        if (!response.ok) {
          tier2Result = buildOfflineFallbackResult(roundSnapshot, raw, roundMs)
        } else {
          const data = (await response.json()) as JudgeApiResponse
          if (data.offline) {
            tier2Result = buildOfflineFallbackResult(roundSnapshot, raw, roundMs)
          } else {
            tier2Result = buildTier2RoundResult(roundSnapshot, raw, data, roundMs)
            cacheTier2Result(roundSnapshot.id, tier2Result.normalizedInput, tier2Result)
          }
        }
      } catch {
        tier2Result = buildOfflineFallbackResult(roundSnapshot, raw, roundMs)
      } finally {
        window.clearTimeout(fetchTimeoutId)
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null
        }
      }

      if (sequenceIdRef.current !== runId) return

      if (tier2Result.isValid) {
        runValidStaggeredSequence(tier2Result, startedAt)
      } else {
        handleInvalidRetry(tier2Result)
      }
    },
    [
      clearAllTimers,
      clearRetryFlashTimer,
      expireCurrentRound,
      flushActiveElapsed,
      inputValue,
      scheduleTimeout,
      stepIntervalMs,
    ],
  )

  const initializeRoundState = useCallback(
    (round: PuzzleRound, nextRoundIndex: number, resetTotal: boolean) => {
      readInRemainingRef.current = READ_IN_DURATION_MS
      roundRemainingRef.current = ACTIVE_ROUND_DURATION_MS
      roundElapsedRef.current = 0
      lastUrgentSecondRef.current = null

      if (resetTotal) {
        completedElapsedRef.current = 0
        totalElapsedRef.current = 0
        setTotalElapsedMs(0)
      }

      setReadInRemainingMs(READ_IN_DURATION_MS)
      setRoundRemainingMs(ACTIVE_ROUND_DURATION_MS)
      setRoundElapsedMs(0)
      setCurrentRoundIndex(nextRoundIndex)
      setInputValueState('')
      setLastResult(null)
      setRetryNotice(null)
      setCircleStatuses(buildStatusMap(round, 'idle'))
      setPhase('read_in')
    },
    [],
  )

  const nextRound = useCallback(() => {
    if (phase !== 'round_result' || isEvaluatingRef.current) return

    unlockAudio()
    const nextIndex = currentRoundIndex + 1
    if (nextIndex < puzzle.rounds.length) {
      initializeRoundState(puzzle.rounds[nextIndex], nextIndex, false)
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
  }, [
    currentRoundIndex,
    dailyMeta.dateKey,
    history,
    initializeRoundState,
    mode,
    phase,
    puzzle.rounds,
    score,
  ])

  const startPracticeMode = useCallback(() => {
    clearAllTimers()
    unlockAudio()
    const nextPracticeIdx = pickNextPracticeIndex(
      DAILY_PUZZLES.length,
      dailyMeta.puzzleIndex,
      mode === 'practice' ? practiceIndex : undefined,
    )
    const nextPuzzle = DAILY_PUZZLES[nextPracticeIdx]

    setPracticeIndex(nextPracticeIdx)
    setMode('practice')
    setHistory([])
    setScore(0)
    initializeRoundState(nextPuzzle.rounds[0], 0, true)
  }, [clearAllTimers, dailyMeta.puzzleIndex, initializeRoundState, mode, practiceIndex])

  const returnToDaily = useCallback(() => {
    clearAllTimers()
    const saved = loadDailyState(dailyMeta.dateKey, dailyMeta.puzzle.rounds.length)

    setMode('daily')
    setInputValueState('')
    setRetryNotice(null)

    if (saved) {
      const savedPhase: GamePhase = saved.phase
      const restoredCompleted = sumCompletedDurationMs(saved.history, saved.totalElapsedMs)
      const restoredRoundElapsed =
        savedPhase === 'round_result' || savedPhase === 'game_over'
          ? saved.roundElapsedMs
          : Math.max(0, ACTIVE_ROUND_DURATION_MS - saved.roundRemainingMs)
      const restoredTotal =
        savedPhase === 'round_result' || savedPhase === 'game_over'
          ? restoredCompleted
          : restoredCompleted + restoredRoundElapsed

      readInRemainingRef.current = savedPhase === 'read_in' ? READ_IN_DURATION_MS : 0
      roundRemainingRef.current = saved.roundRemainingMs
      roundElapsedRef.current = restoredRoundElapsed
      completedElapsedRef.current = restoredCompleted
      totalElapsedRef.current = restoredTotal
      lastUrgentSecondRef.current = null

      const roundObj =
        dailyMeta.puzzle.rounds[saved.currentRoundIndex] ?? dailyMeta.puzzle.rounds[0]
      setReadInRemainingMs(readInRemainingRef.current)
      setRoundRemainingMs(saved.roundRemainingMs)
      setRoundElapsedMs(restoredRoundElapsed)
      setTotalElapsedMs(restoredTotal)
      setPhase(savedPhase)
      setCurrentRoundIndex(saved.currentRoundIndex)
      setScore(saved.score)
      setCircleStatuses(
        savedPhase === 'round_result' || savedPhase === 'game_over'
          ? saved.circleStatuses
          : buildStatusMap(roundObj, 'idle'),
      )
      setLastResult(saved.lastResult)
      setHistory(saved.history)
    } else {
      setHistory([])
      setScore(0)
      initializeRoundState(dailyMeta.puzzle.rounds[0], 0, true)
    }
  }, [clearAllTimers, dailyMeta.dateKey, dailyMeta.puzzle.rounds, initializeRoundState])

  const resetGame = useCallback(() => {
    if (mode === 'daily') return
    clearAllTimers()
    setHistory([])
    setScore(0)
    initializeRoundState(puzzle.rounds[0], 0, true)
  }, [clearAllTimers, initializeRoundState, mode, puzzle.rounds])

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
    readInRemainingMs,
    roundRemainingMs,
    roundElapsedMs,
    totalElapsedMs,
    inputValue,
    setInputValue,
    circleStatuses,
    lastResult,
    retryNotice,
    history,
    stats,
    submitGuess,
    nextRound,
    startPracticeMode,
    returnToDaily,
    resetGame,
  }
}
