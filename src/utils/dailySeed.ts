import type { DailyPuzzle } from '../types/game'

// Puzzle #1 epoch: 2026-12-27 (local calendar date)
export const EPOCH_DATE_KEY = '2026-12-27'
const MS_PER_DAY = 86_400_000

export interface DailySeedMeta {
  dateKey: string
  puzzleNumber: number
  puzzleIndex: number
  puzzle: DailyPuzzle
}

export interface MidnightCountdown {
  hours: string
  minutes: string
  seconds: string
  formatted: string
  msUntilMidnight: number
}

/**
 * Formats a Date into local YYYY-MM-DD.
 */
export function toLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function dateKeyToUtcMs(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

function utcMsToDateKey(utcMs: number): string {
  const dt = new Date(utcMs)
  const year = dt.getUTCFullYear()
  const month = String(dt.getUTCMonth() + 1).padStart(2, '0')
  const day = String(dt.getUTCDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Returns the calendar day immediately preceding `dateKey` without DST drift.
 */
export function getPreviousDateKey(dateKey: string): string {
  return utcMsToDateKey(dateKeyToUtcMs(dateKey) - MS_PER_DAY)
}

/**
 * Computes deterministic puzzleNumber (>= 1) and puzzle index from today's local date.
 */
export function getDailyPuzzleSelection(
  puzzles: DailyPuzzle[],
  now: Date = new Date(),
): DailySeedMeta {
  const dateKey = toLocalDateKey(now)
  const diffDays = Math.floor((dateKeyToUtcMs(dateKey) - dateKeyToUtcMs(EPOCH_DATE_KEY)) / MS_PER_DAY)
  const puzzleNumber = Math.max(1, diffDays + 1)
  const puzzleIndex = (puzzleNumber - 1) % puzzles.length

  return {
    dateKey,
    puzzleNumber,
    puzzleIndex,
    puzzle: puzzles[puzzleIndex],
  }
}

/**
 * Returns a practice puzzle index different from the current/daily puzzle.
 */
export function pickNextPracticeIndex(
  totalPuzzles: number,
  dailyPuzzleIndex: number,
  currentPracticeIndex?: number,
): number {
  if (totalPuzzles <= 1) return 0
  const start = currentPracticeIndex ?? dailyPuzzleIndex
  let next = (start + 1) % totalPuzzles
  if (next === dailyPuzzleIndex) {
    next = (next + 1) % totalPuzzles
  }
  return next
}

/**
 * Formats time remaining until local midnight as HH:MM:SS.
 */
export function getNextMidnightCountdown(now: Date = new Date()): MidnightCountdown {
  const nextMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    0,
    0,
  )
  const msUntilMidnight = Math.max(0, nextMidnight.getTime() - now.getTime())
  const totalSeconds = Math.floor(msUntilMidnight / 1000)
  const hoursNum = Math.floor(totalSeconds / 3600)
  const minutesNum = Math.floor((totalSeconds % 3600) / 60)
  const secondsNum = totalSeconds % 60

  const hours = String(hoursNum).padStart(2, '0')
  const minutes = String(minutesNum).padStart(2, '0')
  const seconds = String(secondsNum).padStart(2, '0')

  return {
    hours,
    minutes,
    seconds,
    formatted: `${hours}:${minutes}:${seconds}`,
    msUntilMidnight,
  }
}
