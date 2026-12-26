export interface ScoreInput {
  isValid: boolean
  isHivemind: boolean
  rarity?: number
  isVaultRound: boolean
}

export interface ScoreBreakdown {
  totalPoints: number
  basePoints: number
  vaultBonus: number
}

const HIVEMIND_FLAT_POINTS = 100
const MIN_VALID_BASE_POINTS = 150
const MAX_VALID_BASE_POINTS = 995
const VAULT_CRACK_BONUS = 200

/**
 * Unified Phase 3 scoring formula:
 * - Invalid guess: 0 pts
 * - Hivemind trap: flat 100 pts
 * - Valid non-hivemind: Math.round(1000 * (1 - rarity / 100)) clamped [150, 995]
 *   plus +200 Vault Bonus for cracking Round 5
 */
export function calculateRoundScore({
  isValid,
  isHivemind,
  rarity,
  isVaultRound,
}: ScoreInput): ScoreBreakdown {
  if (!isValid) {
    return { totalPoints: 0, basePoints: 0, vaultBonus: 0 }
  }

  if (isHivemind) {
    return {
      totalPoints: HIVEMIND_FLAT_POINTS,
      basePoints: HIVEMIND_FLAT_POINTS,
      vaultBonus: 0,
    }
  }

  const safeRarity = rarity ?? 50
  const rawPoints = Math.round(1000 * (1 - safeRarity / 100))
  const basePoints = Math.min(MAX_VALID_BASE_POINTS, Math.max(MIN_VALID_BASE_POINTS, rawPoints))
  const vaultBonus = isVaultRound ? VAULT_CRACK_BONUS : 0

  return {
    totalPoints: basePoints + vaultBonus,
    basePoints,
    vaultBonus,
  }
}
