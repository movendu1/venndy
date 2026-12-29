export type GamePhase = 'read_in' | 'playing' | 'evaluating' | 'round_result' | 'game_over'

export interface RetryNotice {
  id: number
  guess: string
  reason: string
  failedLabels: string[]
  isOfflineFallback?: boolean
}

export type GameMode = 'daily' | 'practice'

export type CircleStatus = 'idle' | 'checking' | 'valid' | 'invalid'

export type VennLayout = 'two-circle' | 'three-circle' | 'vault'

export type ValidationSource = 'tier1' | 'tier1-fuzzy' | 'tier2' | 'tier2-cache' | 'offline'

export interface CircleSpec {
  id: string
  label: string
  isAntiCircle?: boolean
}

export interface ValidAnswer {
  canonical: string
  aliases: string[]
  /** Percentage of players who picked this answer (lower = rarer, higher points) */
  rarity: number
  isHivemind?: boolean
}

export interface NearMissAnswer {
  canonical: string
  aliases: string[]
  /** Circle IDs (including anti-circle ID if passed) satisfied by this near miss */
  passedCircleIds: string[]
  reason: string
}

export interface PuzzleRound {
  id: string
  roundNumber: number
  title: string
  layout: VennLayout
  circles: CircleSpec[]
  antiCircle?: CircleSpec
  validAnswers: ValidAnswer[]
  nearMisses: NearMissAnswer[]
  fallbackReason: string
}

export interface DailyPuzzle {
  id: string
  dateLabel: string
  rounds: PuzzleRound[]
}

export interface CircleCheckResult {
  circleId: string
  label: string
  isAntiCircle: boolean
  passed: boolean
}

export interface CrowdStats {
  answerCount: number
  totalSubmissions: number
}

export interface RoundResult {
  roundNumber: number
  roundTitle: string
  rawInput: string
  normalizedInput: string
  matchedCanonical?: string
  isValid: boolean
  isHivemind: boolean
  rarity?: number
  crowdStats?: CrowdStats
  pointsEarned: number
  vaultBonus?: number
  quickDrawBonus?: number
  elapsedMs?: number
  timedOut?: boolean
  circleResults: CircleCheckResult[]
  feedbackMessage: string
  source?: ValidationSource
  isOfflineFallback?: boolean
}

export interface PersistedDailyState {
  dateKey: string
  puzzleId: string
  puzzleNumber: number
  phase: Exclude<GamePhase, 'evaluating'>
  currentRoundIndex: number
  score: number
  roundRemainingMs: number
  roundElapsedMs: number
  totalElapsedMs: number
  circleStatuses: Record<string, CircleStatus>
  lastResult: RoundResult | null
  history: RoundResult[]
}

export interface PlayerStats {
  gamesPlayed: number
  currentStreak: number
  maxStreak: number
  vaultsCracked: number
  bestScore: number
  lastCompletedDateKey: string | null
}

export interface JudgeRequest {
  roundId: string
  guess: string
  constraints: string[]
  antiConstraint: string | null
}

export interface JudgeVerdict {
  circleResults: boolean[]
  antiCirclePassed: boolean | null
  canonicalName: string
  estimatedRarity: number
  isHivemind: boolean
  snarkyReason: string
  crowdStats?: CrowdStats
}

export type JudgeApiResponse =
  | ({ offline: false } & JudgeVerdict)
  | {
      offline: true
      reason: 'missing_key' | 'timeout' | 'api_error' | 'bad_request' | 'rate_limit'
    }
