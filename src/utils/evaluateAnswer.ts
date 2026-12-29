import type {
  CircleCheckResult,
  JudgeVerdict,
  NearMissAnswer,
  PuzzleRound,
  RoundResult,
  ValidAnswer,
} from '../types/game'
import { calculateRoundScore } from './scoring'

const RUNTIME_CACHE_STORAGE_KEY = 'venn-dive-runtime-cache-v1'

const runtimeCache = new Map<string, RoundResult>()
let isRuntimeCacheHydrated = false

function hydrateRuntimeCache(): void {
  if (isRuntimeCacheHydrated) return
  isRuntimeCacheHydrated = true

  if (typeof window === 'undefined') return
  try {
    const raw = window.sessionStorage.getItem(RUNTIME_CACHE_STORAGE_KEY)
    if (!raw) return
    const parsed = JSON.parse(raw) as Record<string, RoundResult>
    if (parsed && typeof parsed === 'object') {
      for (const [key, value] of Object.entries(parsed)) {
        if (value && typeof value === 'object' && Array.isArray(value.circleResults)) {
          runtimeCache.set(key, value)
        }
      }
    }
  } catch {
    // Ignore storage read / JSON parse errors
  }
}

function persistRuntimeCache(): void {
  if (typeof window === 'undefined') return
  try {
    const serialized = JSON.stringify(Object.fromEntries(runtimeCache.entries()))
    window.sessionStorage.setItem(RUNTIME_CACHE_STORAGE_KEY, serialized)
  } catch {
    // Ignore quota or private-browsing storage errors
  }
}

function makeCacheKey(roundId: string, normalizedInput: string): string {
  return `${roundId}:${normalizedInput}`
}

export function clearRuntimeCache(): void {
  runtimeCache.clear()
  isRuntimeCacheHydrated = true
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.removeItem(RUNTIME_CACHE_STORAGE_KEY)
    } catch {
      // Ignore storage errors
    }
  }
}

/**
 * Normalizes user input by trimming whitespace, lowercasing, collapsing spaces,
 * and stripping leading articles ("a", "an", "the").
 */
export function normalizeInput(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/^(?:a|an|the)\s+/i, '')
    .trim()
}

/**
 * Produces a lenient lookup key for dictionary matching without altering
 * the displayed normalized input.
 */
function toLookupKey(text: string): string {
  return normalizeInput(text)
    .replace(/&/g, ' and ')
    .replace(/['’`]/g, '')
    .replace(/[-_]/g, ' ')
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Standard iterative Levenshtein edit distance.
 */
export function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0
  if (a.length === 0) return b.length
  if (b.length === 0) return a.length

  const prev = new Array<number>(b.length + 1)
  const curr = new Array<number>(b.length + 1)

  for (let j = 0; j <= b.length; j += 1) {
    prev[j] = j
  }

  for (let i = 1; i <= a.length; i += 1) {
    curr[0] = i
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost)
    }
    for (let j = 0; j <= b.length; j += 1) {
      prev[j] = curr[j]
    }
  }

  return prev[b.length]
}

function maxAllowedTypos(targetLength: number): number {
  if (targetLength >= 8) return 2
  if (targetLength >= 5) return 1
  return 0
}

function getAllCandidateKeys(canonical: string, aliases: string[]): string[] {
  return [toLookupKey(canonical), ...aliases.map((alias) => toLookupKey(alias))].filter(Boolean)
}

function matchesExactEntry(lookupKey: string, canonical: string, aliases: string[]): boolean {
  return getAllCandidateKeys(canonical, aliases).some((candidate) => candidate === lookupKey)
}

function bestFuzzyDistance(lookupKey: string, canonical: string, aliases: string[]): number | null {
  if (lookupKey.length < 4) return null

  let bestDistance: number | null = null

  for (const candidate of getAllCandidateKeys(canonical, aliases)) {
    const allowed = maxAllowedTypos(candidate.length)
    if (allowed === 0) continue
    if (Math.abs(candidate.length - lookupKey.length) > allowed) continue

    const distance = levenshteinDistance(lookupKey, candidate)
    if (distance <= allowed && (bestDistance === null || distance < bestDistance)) {
      bestDistance = distance
    }
  }

  return bestDistance
}

function findBestFuzzyMatch<T extends { canonical: string; aliases: string[] }>(
  lookupKey: string,
  entries: T[],
): { entry: T; distance: number } | null {
  let winner: { entry: T; distance: number } | null = null

  for (const entry of entries) {
    const distance = bestFuzzyDistance(lookupKey, entry.canonical, entry.aliases)
    if (distance !== null && (winner === null || distance < winner.distance)) {
      winner = { entry, distance }
    }
  }

  return winner
}

function buildCircleResults(round: PuzzleRound, passedIds: Set<string>): CircleCheckResult[] {
  const results: CircleCheckResult[] = round.circles.map((circle) => ({
    circleId: circle.id,
    label: circle.label,
    isAntiCircle: false,
    passed: passedIds.has(circle.id),
  }))

  if (round.antiCircle) {
    results.push({
      circleId: round.antiCircle.id,
      label: `NOT: ${round.antiCircle.label}`,
      isAntiCircle: true,
      passed: passedIds.has(round.antiCircle.id),
    })
  }

  return results
}

function buildValidResult(
  round: PuzzleRound,
  rawInput: string,
  normalizedInput: string,
  entry: ValidAnswer,
  source: 'tier1' | 'tier1-fuzzy',
  roundDurationMs?: number,
): RoundResult {
  const allCircleIds = new Set<string>(round.circles.map((c) => c.id))
  if (round.antiCircle) {
    allCircleIds.add(round.antiCircle.id)
  }

  const isHivemind = Boolean(entry.isHivemind)
  const score = calculateRoundScore({
    isValid: true,
    isHivemind,
    rarity: entry.rarity,
    isVaultRound: round.layout === 'vault',
    roundDurationMs,
  })

  const feedbackMessage = isHivemind
    ? `Hivemind trap! "${entry.canonical}" is valid, but ${entry.rarity}% of players picked it.`
    : `Clean dive! "${entry.canonical}" satisfies every constraint at ${entry.rarity}% rarity.`

  return {
    roundNumber: round.roundNumber,
    roundTitle: round.title,
    rawInput,
    normalizedInput,
    matchedCanonical: entry.canonical,
    isValid: true,
    isHivemind,
    rarity: entry.rarity,
    pointsEarned: score.totalPoints,
    vaultBonus: score.vaultBonus > 0 ? score.vaultBonus : undefined,
    quickDrawBonus: score.quickDrawBonus > 0 ? score.quickDrawBonus : undefined,
    elapsedMs: roundDurationMs,
    circleResults: buildCircleResults(round, allCircleIds),
    feedbackMessage,
    source,
  }
}

function buildNearMissResult(
  round: PuzzleRound,
  rawInput: string,
  normalizedInput: string,
  entry: NearMissAnswer,
  source: 'tier1' | 'tier1-fuzzy',
  roundDurationMs?: number,
): RoundResult {
  return {
    roundNumber: round.roundNumber,
    roundTitle: round.title,
    rawInput,
    normalizedInput,
    matchedCanonical: entry.canonical,
    isValid: false,
    isHivemind: false,
    pointsEarned: 0,
    elapsedMs: roundDurationMs,
    circleResults: buildCircleResults(round, new Set(entry.passedCircleIds)),
    feedbackMessage: entry.reason,
    source,
  }
}

/**
 * Tier 1 instant local evaluation:
 * 1. Runtime sessionStorage cache (re-applying current Quick-Draw timing)
 * 2. Exact canonical / alias match (validAnswers then nearMisses)
 * 3. Levenshtein fuzzy match (1 typo for 5–7 chars, 2 typos for 8+ chars)
 */
export function evaluateTier1(
  round: PuzzleRound,
  rawInput: string,
  roundDurationMs?: number,
): RoundResult | null {
  hydrateRuntimeCache()

  const normalizedInput = normalizeInput(rawInput)
  const lookupKey = toLookupKey(rawInput)
  const cacheKey = makeCacheKey(round.id, normalizedInput)

  const cached = runtimeCache.get(cacheKey)
  if (cached) {
    const score = calculateRoundScore({
      isValid: cached.isValid,
      isHivemind: cached.isHivemind,
      rarity: cached.rarity,
      isVaultRound: round.layout === 'vault',
      roundDurationMs,
    })

    return {
      ...cached,
      rawInput,
      normalizedInput,
      pointsEarned: score.totalPoints,
      vaultBonus: score.vaultBonus > 0 ? score.vaultBonus : undefined,
      quickDrawBonus: score.quickDrawBonus > 0 ? score.quickDrawBonus : undefined,
      elapsedMs: roundDurationMs,
      source: 'tier2-cache',
    }
  }

  const exactValid = round.validAnswers.find((entry) =>
    matchesExactEntry(lookupKey, entry.canonical, entry.aliases),
  )
  if (exactValid) {
    return buildValidResult(round, rawInput, normalizedInput, exactValid, 'tier1', roundDurationMs)
  }

  const exactNearMiss = round.nearMisses.find((entry) =>
    matchesExactEntry(lookupKey, entry.canonical, entry.aliases),
  )
  if (exactNearMiss) {
    return buildNearMissResult(
      round,
      rawInput,
      normalizedInput,
      exactNearMiss,
      'tier1',
      roundDurationMs,
    )
  }

  const fuzzyValid = findBestFuzzyMatch(lookupKey, round.validAnswers)
  const fuzzyNearMiss = findBestFuzzyMatch(lookupKey, round.nearMisses)

  if (fuzzyValid && (!fuzzyNearMiss || fuzzyValid.distance <= fuzzyNearMiss.distance)) {
    return buildValidResult(
      round,
      rawInput,
      normalizedInput,
      fuzzyValid.entry,
      'tier1-fuzzy',
      roundDurationMs,
    )
  }

  if (fuzzyNearMiss) {
    return buildNearMissResult(
      round,
      rawInput,
      normalizedInput,
      fuzzyNearMiss.entry,
      'tier1-fuzzy',
      roundDurationMs,
    )
  }

  return null
}

/**
 * Caches a live Tier 2 verdict in memory and sessionStorage for instant replay.
 */
export function cacheTier2Result(roundId: string, normalizedInput: string, result: RoundResult): void {
  hydrateRuntimeCache()
  const key = makeCacheKey(roundId, normalizedInput)
  runtimeCache.set(key, { ...result, source: 'tier2-cache' })
  persistRuntimeCache()
}

/**
 * Converts a Tier 2 LLM judge verdict into a unified RoundResult.
 */
export function buildTier2RoundResult(
  round: PuzzleRound,
  rawInput: string,
  verdict: JudgeVerdict,
  roundDurationMs?: number,
): RoundResult {
  const normalizedInput = normalizeInput(rawInput)
  const circleResults: CircleCheckResult[] = round.circles.map((circle, idx) => ({
    circleId: circle.id,
    label: circle.label,
    isAntiCircle: false,
    passed: Boolean(verdict.circleResults[idx]),
  }))

  if (round.antiCircle) {
    circleResults.push({
      circleId: round.antiCircle.id,
      label: `NOT: ${round.antiCircle.label}`,
      isAntiCircle: true,
      passed: Boolean(verdict.antiCirclePassed),
    })
  }

  const isValid = circleResults.every((c) => c.passed)
  const isHivemind = isValid && Boolean(verdict.isHivemind)
  const clampedRarity = Math.min(95, Math.max(0.5, Number(verdict.estimatedRarity) || 50))
  const displayRarity = Math.round(clampedRarity * 10) / 10

  const score = calculateRoundScore({
    isValid,
    isHivemind,
    rarity: displayRarity,
    isVaultRound: round.layout === 'vault',
    roundDurationMs,
  })

  return {
    roundNumber: round.roundNumber,
    roundTitle: round.title,
    rawInput,
    normalizedInput,
    matchedCanonical: verdict.canonicalName || rawInput.trim(),
    isValid,
    isHivemind,
    rarity: isValid ? displayRarity : undefined,
    crowdStats: isValid ? verdict.crowdStats : undefined,
    pointsEarned: score.totalPoints,
    vaultBonus: score.vaultBonus > 0 ? score.vaultBonus : undefined,
    quickDrawBonus: score.quickDrawBonus > 0 ? score.quickDrawBonus : undefined,
    elapsedMs: roundDurationMs,
    circleResults,
    feedbackMessage: verdict.snarkyReason,
    source: 'tier2',
    isOfflineFallback: false,
  }
}

/**
 * Graceful offline fallback when Tier 2 is unavailable, unconfigured, or timed out.
 */
export function buildOfflineFallbackResult(
  round: PuzzleRound,
  rawInput: string,
  roundDurationMs?: number,
): RoundResult {
  return {
    roundNumber: round.roundNumber,
    roundTitle: round.title,
    rawInput,
    normalizedInput: normalizeInput(rawInput),
    isValid: false,
    isHivemind: false,
    pointsEarned: 0,
    elapsedMs: roundDurationMs,
    circleResults: buildCircleResults(round, new Set()),
    feedbackMessage: round.fallbackReason,
    source: 'offline',
    isOfflineFallback: true,
  }
}

/**
 * Synchronous local evaluator combining Tier 1 cache/fuzzy checks with offline fallback.
 */
export function evaluateRoundAnswer(
  round: PuzzleRound,
  rawInput: string,
  roundDurationMs?: number,
): RoundResult {
  return (
    evaluateTier1(round, rawInput, roundDurationMs) ??
    buildOfflineFallbackResult(round, rawInput, roundDurationMs)
  )
}
