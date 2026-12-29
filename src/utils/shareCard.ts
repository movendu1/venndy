import type { RoundResult } from '../types/game'

const PRIMARY_EMOJIS = ['🟣', '🔵', '🟡'] as const

export interface ShareCardInput {
  puzzleNumber: number
  history: RoundResult[]
  score: number
  streak: number
  totalElapsedMs?: number
  isPractice?: boolean
}

export function formatClockMMSS(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function formatCountdownMMSS(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function formatDurationHuman(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}m ${seconds}s`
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
  totalElapsedMs,
  isPractice = false,
}: ShareCardInput): string {
  const header = isPractice
    ? 'Venn Dive (Practice) 🟣🔵🟡'
    : `Venn Dive #${puzzleNumber} 🟣🔵🟡`

  const rows = history.map(
    (result) => `R${result.roundNumber}: ${getRoundEmojiRow(result)}${getRoundSuffix(result)}`,
  )

  const timePart = totalElapsedMs !== undefined ? ` | ⏱️ ${formatDurationHuman(totalElapsedMs)}` : ''
  const footer = isPractice
    ? `Score: ${score.toLocaleString()}${timePart}`
    : `Score: ${score.toLocaleString()} | Streak: ${streak}🔥${timePart}`

  const shareUrl =
    typeof window !== 'undefined' &&
    typeof window.location?.origin === 'string' &&
    window.location.origin &&
    window.location.origin !== 'null'
      ? window.location.origin
      : 'https://venndive.vercel.app'

  return [header, ...rows, footer, shareUrl].join('\n')
}
