export interface ScoreInput {
  isValid: boolean
  isHivemind: boolean
  rarity?: number
  isVaultRound: boolean
  roundDurationMs?: number
}

export interface ScoreBreakdown {
  totalPoints: number
  basePoints: number
  vaultBonus: number
  quickDrawBonus: number
}

export const QUICK_DRAW_THRESHOLD_MS = 15_000
export const QUICK_DRAW_BONUS = 50

const HIVEMIND_FLAT_POINTS = 100
const MIN_VALID_BASE_POINTS = 150
const MAX_VALID_BASE_POINTS = 995
const VAULT_CRACK_BONUS = 200

/**
 * Unified Phase 4.5 scoring formula:
 * - Invalid guess: 0 pts
 * - Hivemind trap: flat 100 pts (no Quick-Draw or Vault bonus)
 * - Valid non-hivemind: Math.round(1000 * (1 - rarity / 100)) clamped [150, 995]
 *   plus +200 Vault Bonus on Round 5 and +50 Quick-Draw Bonus when answered under 15s
 */
export function calculateRoundScore({
  isValid,
  isHivemind,
  rarity,
  isVaultRound,
  roundDurationMs,
}: ScoreInput): ScoreBreakdown {
  if (!isValid) {
    return { totalPoints: 0, basePoints: 0, vaultBonus: 0, quickDrawBonus: 0 }
  }

  if (isHivemind) {
    return {
      totalPoints: HIVEMIND_FLAT_POINTS,
      basePoints: HIVEMIND_FLAT_POINTS,
      vaultBonus: 0,
      quickDrawBonus: 0,
    }
  }

  const safeRarity = rarity ?? 50
  const rawPoints = Math.round(1000 * (1 - safeRarity / 100))
  const basePoints = Math.min(MAX_VALID_BASE_POINTS, Math.max(MIN_VALID_BASE_POINTS, rawPoints))
  const vaultBonus = isVaultRound ? VAULT_CRACK_BONUS : 0
  const quickDrawBonus =
    roundDurationMs !== undefined && roundDurationMs < QUICK_DRAW_THRESHOLD_MS
      ? QUICK_DRAW_BONUS
      : 0

  return {
    totalPoints: basePoints + vaultBonus + quickDrawBonus,
    basePoints,
    vaultBonus,
    quickDrawBonus,
  }
}
