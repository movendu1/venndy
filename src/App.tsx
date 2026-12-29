import { Analytics } from '@vercel/analytics/react'
import { MotionConfig } from 'framer-motion'
import { useCallback, useState } from 'react'
import { BottomBar } from './components/BottomBar'
import { GameSummary } from './components/GameSummary'
import { HowToPlayModal } from './components/HowToPlayModal'
import { StatsModal } from './components/StatsModal'
import { TopBar } from './components/TopBar'
import { VennDiagram } from './components/VennDiagram'
import { useGameState } from './hooks/useGameState'
import { useNextDiveCountdown } from './hooks/useNextDiveCountdown'
import { isSoundMuted, toggleSoundMuted } from './utils/soundEngine'
import { hasSeenHowToPlay, markHowToPlaySeen } from './utils/storage'

export function App() {
  const [isHowToOpen, setIsHowToOpen] = useState<boolean>(() => !hasSeenHowToPlay())
  const [isStatsOpen, setIsStatsOpen] = useState(false)

  const {
    mode,
    puzzleNumber,
    puzzle,
    phase,
    currentRoundIndex,
    currentRound,
    totalRounds,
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
  } = useGameState({ isPaused: isHowToOpen })

  const [isMuted, setIsMuted] = useState<boolean>(() => isSoundMuted())
  const countdown = useNextDiveCountdown()

  const handleToggleMute = useCallback(() => {
    setIsMuted(toggleSoundMuted())
  }, [])

  const handleCloseHowTo = useCallback(() => {
    markHowToPlaySeen()
    setIsHowToOpen(false)
  }, [])

  const isGameOver = phase === 'game_over'

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-[100dvh] w-full bg-[#F5F0E6] text-[#141413] relative overflow-x-hidden flex flex-col justify-between">
        {/* Archival paper-grain texture overlay */}
        <div
          aria-hidden="true"
          className="paper-grain-overlay pointer-events-none fixed inset-0 z-0"
        />

        {/* Element 1: Editorial Masthead */}
        <div className="relative z-10">
          <TopBar
            mode={mode}
            puzzleNumber={puzzleNumber}
            phase={phase}
            currentRoundIndex={currentRoundIndex}
            totalRounds={totalRounds}
            score={score}
            readInRemainingMs={readInRemainingMs}
            roundRemainingMs={roundRemainingMs}
            roundElapsedMs={roundElapsedMs}
            totalElapsedMs={totalElapsedMs}
            history={history}
            isGameOver={isGameOver}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
            onOpenStats={() => setIsStatsOpen(true)}
            onOpenHowTo={() => setIsHowToOpen(true)}
          />
        </div>

        {/* Element 2: Centerpiece (Risograph Venn Diagram or Printed Scorecard) */}
        <main className="relative z-10 flex-1 flex items-center justify-center w-full">
          {isGameOver ? (
            <GameSummary
              mode={mode}
              puzzleNumber={puzzleNumber}
              puzzleLabel={puzzle.dateLabel}
              score={score}
              streak={stats.currentStreak}
              totalElapsedMs={totalElapsedMs}
              countdown={countdown}
              history={history}
              onStartPractice={startPracticeMode}
              onReturnToDaily={returnToDaily}
            />
          ) : (
            <VennDiagram
              round={currentRound}
              phase={phase}
              inputValue={inputValue}
              readInRemainingMs={readInRemainingMs}
              circleStatuses={circleStatuses}
              lastResult={lastResult}
            />
          )}
        </main>

        {/* Element 3: Bottom Tactile Ink Input & Clipping */}
        {!isGameOver && (
          <div className="relative z-10">
            <BottomBar
              round={currentRound}
              totalRounds={totalRounds}
              phase={phase}
              inputValue={inputValue}
              readInRemainingMs={readInRemainingMs}
              retryNotice={retryNotice}
              isModalOpen={isHowToOpen || isStatsOpen}
              onInputChange={setInputValue}
              onSubmit={() => submitGuess()}
              onNextRound={nextRound}
              lastResult={lastResult}
            />
          </div>
        )}

        <HowToPlayModal isOpen={isHowToOpen} onClose={handleCloseHowTo} />

        <StatsModal
          isOpen={isStatsOpen}
          onClose={() => setIsStatsOpen(false)}
          stats={stats}
          countdown={countdown}
        />

        <Analytics />
      </div>
    </MotionConfig>
  )
}

export default App
