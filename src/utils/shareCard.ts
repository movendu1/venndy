import type { RoundResult } from '../types/game'

const PRIMARY_EMOJIS = ['🟣', '🔵', '🟡'] as const

export interface ShareCardInput {
  puzzleNumber: number
  history: RoundResult[]
  score: number
  streak: number
  isPractice?: boolean
}

function getRoundEmojiRow(result: RoundResult): string {
  let primaryIndex = 0

  return result.circleResults
    .map((circle) => {
      if (circle.isAntiCircle) {
        return circle.passed ? '🚫' : '❌'
      }

      const index = primaryIndex
      primaryIndex += 1

      if (!circle.passed) {
        return '❌'
      }

      if (result.roundNumber === 1) {
        return '🟢'
      }

      return PRIMARY_EMOJIS[index % PRIMARY_EMOJIS.length]
    })
    .join('')
}

function getRoundSuffix(result: RoundResult): string {
  if (!result.isValid || result.rarity === undefined) {
    return ''
  }

  if (result.isHivemind) {
    return ` (${result.rarity}% 🧠 Hivemind)`
  }

  if (result.roundNumber === 5) {
    return ` (${result.rarity}% 🔥 VAULT)`
  }

  if (result.rarity < 5) {
    return ` (${result.rarity}% 💎)`
  }

  return ` (${result.rarity}%)`
}

/**
 * Generates a spoiler-free shareable summary string for Daily (or Practice) completions.
 */
export function formatShareCard({
  puzzleNumber,
  history,
  score,
  streak,
  isPractice = false,
}: ShareCardInput): string {
  const header = isPractice
    ? 'Venn Dive (Practice) 🟣🔵🟡'
    : `Venn Dive #${puzzleNumber} 🟣🔵🟡`

  const rows = history.map(
    (result) => `R${result.roundNumber}: ${getRoundEmojiRow(result)}${getRoundSuffix(result)}`,
  )

  const footer = isPractice
    ? `Score: ${score.toLocaleString()}`
    : `Score: ${score.toLocaleString()} | Streak: ${streak}🔥`

  return [header, ...rows, footer].join('\n')
}
