import type { PersistedDailyState, PlayerStats, RoundResult } from '../types/game'
import { getPreviousDateKey } from './dailySeed'

export const DAILY_STATE_STORAGE_KEY = 'venn-dive-daily-state-v1'
export const PLAYER_STATS_STORAGE_KEY = 'venn-dive-stats-v1'
export const HOW_TO_SEEN_STORAGE_KEY = 'venn-dive-seen-howto-v1'

export function hasSeenHowToPlay(): boolean {
  if (typeof window === 'undefined') return true
  try {
    return window.localStorage.getItem(HOW_TO_SEEN_STORAGE_KEY) === 'true'
  } catch {
    return true
  }
}

export function markHowToPlaySeen(): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(HOW_TO_SEEN_STORAGE_KEY, 'true')
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export const DEFAULT_PLAYER_STATS: PlayerStats = {
  gamesPlayed: 0,
  currentStreak: 0,
  maxStreak: 0,
  vaultsCracked: 0,
  bestScore: 0,
  lastCompletedDateKey: null,
}

const DEFAULT_ROUND_REMAINING_MS = 25_000

export function loadDailyState(
  todayDateKey: string,
  totalRounds: number,
): PersistedDailyState | null {
  if (typeof window === 'undefined') return null

  try {
    const raw = window.localStorage.getItem(DAILY_STATE_STORAGE_KEY)
    if (!raw) return null

    const parsed = JSON.parse(raw) as Partial<PersistedDailyState>
    if (!parsed || typeof parsed !== 'object') return null

    if (parsed.dateKey !== todayDateKey) {
      window.localStorage.removeItem(DAILY_STATE_STORAGE_KEY)
      return null
    }

    if (
      typeof parsed.puzzleId !== 'string' ||
      typeof parsed.puzzleNumber !== 'number' ||
      typeof parsed.currentRoundIndex !== 'number' ||
      parsed.currentRoundIndex < 0 ||
      parsed.currentRoundIndex >= totalRounds ||
      typeof parsed.score !== 'number' ||
      !Array.isArray(parsed.history) ||
      !parsed.circleStatuses ||
      typeof parsed.circleStatuses !== 'object'
    ) {
      return null
    }

    const safePhase: PersistedDailyState['phase'] =
      parsed.phase === 'round_result' ||
      parsed.phase === 'game_over' ||
      parsed.phase === 'playing' ||
      parsed.phase === 'read_in'
        ? parsed.phase
        : 'read_in'

    const roundRemainingMs =
      typeof parsed.roundRemainingMs === 'number' &&
      Number.isFinite(parsed.roundRemainingMs)
        ? Math.min(DEFAULT_ROUND_REMAINING_MS, Math.max(0, parsed.roundRemainingMs))
        : DEFAULT_ROUND_REMAINING_MS

    const roundElapsedMs =
      typeof parsed.roundElapsedMs === 'number' &&
      Number.isFinite(parsed.roundElapsedMs) &&
      parsed.roundElapsedMs >= 0
        ? Math.min(DEFAULT_ROUND_REMAINING_MS, parsed.roundElapsedMs)
        : Math.max(0, DEFAULT_ROUND_REMAINING_MS - roundRemainingMs)

    const totalElapsedMs =
      typeof parsed.totalElapsedMs === 'number' &&
      Number.isFinite(parsed.totalElapsedMs) &&
      parsed.totalElapsedMs >= 0
        ? parsed.totalElapsedMs
        : 0

    return {
      dateKey: parsed.dateKey,
      puzzleId: parsed.puzzleId,
      puzzleNumber: parsed.puzzleNumber,
      phase: safePhase,
      currentRoundIndex: parsed.currentRoundIndex,
      score: parsed.score,
      roundRemainingMs,
      roundElapsedMs,
      totalElapsedMs,
      circleStatuses: parsed.circleStatuses,
      lastResult: parsed.lastResult ?? null,
      history: parsed.history,
    }
  } catch {
    return null
  }
}

export function saveDailyState(state: PersistedDailyState): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(DAILY_STATE_STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function loadPlayerStats(): PlayerStats {
  if (typeof window === 'undefined') return { ...DEFAULT_PLAYER_STATS }

  try {
    const raw = window.localStorage.getItem(PLAYER_STATS_STORAGE_KEY)
    if (!raw) return { ...DEFAULT_PLAYER_STATS }

    const parsed = JSON.parse(raw) as Partial<PlayerStats>
    if (!parsed || typeof parsed !== 'object') {
      return { ...DEFAULT_PLAYER_STATS }
    }

    return {
      gamesPlayed: Number.isFinite(parsed.gamesPlayed) ? Number(parsed.gamesPlayed) : 0,
      currentStreak: Number.isFinite(parsed.currentStreak) ? Number(parsed.currentStreak) : 0,
      maxStreak: Number.isFinite(parsed.maxStreak) ? Number(parsed.maxStreak) : 0,
      vaultsCracked: Number.isFinite(parsed.vaultsCracked) ? Number(parsed.vaultsCracked) : 0,
      bestScore: Number.isFinite(parsed.bestScore) ? Number(parsed.bestScore) : 0,
      lastCompletedDateKey:
        typeof parsed.lastCompletedDateKey === 'string' ? parsed.lastCompletedDateKey : null,
    }
  } catch {
    return { ...DEFAULT_PLAYER_STATS }
  }
}

export function savePlayerStats(stats: PlayerStats): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(PLAYER_STATS_STORAGE_KEY, JSON.stringify(stats))
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

/**
 * Records completion of today's Daily puzzle once per calendar day,
 * incrementing streak if yesterday was completed or resetting streak to 1.
 */
export function recordDailyCompletion({
  dateKey,
  score,
  history,
}: {
  dateKey: string
  score: number
  history: RoundResult[]
}): PlayerStats {
  const current = loadPlayerStats()
  if (current.lastCompletedDateKey === dateKey) {
    return current
  }

  const yesterdayKey = getPreviousDateKey(dateKey)
  const nextStreak = current.lastCompletedDateKey === yesterdayKey ? current.currentStreak + 1 : 1
  const vaultCracked = Boolean(history.find((item) => item.roundNumber === 5)?.isValid)

  const updated: PlayerStats = {
    gamesPlayed: current.gamesPlayed + 1,
    currentStreak: nextStreak,
    maxStreak: Math.max(current.maxStreak, nextStreak),
    vaultsCracked: current.vaultsCracked + (vaultCracked ? 1 : 0),
    bestScore: Math.max(current.bestScore, score),
    lastCompletedDateKey: dateKey,
  }

  savePlayerStats(updated)
  return updated
}
