import { useEffect, useState } from 'react'
import { getNextMidnightCountdown } from '../utils/dailySeed'

/**
 * Returns a live HH:MM:SS string counting down to the next local midnight.
 */
export function useNextDiveCountdown(): string {
  const [formatted, setFormatted] = useState<string>(() => getNextMidnightCountdown().formatted)

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setFormatted(getNextMidnightCountdown().formatted)
    }, 1000)

    return () => window.clearInterval(intervalId)
  }, [])

  return formatted
}
