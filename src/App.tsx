import { MotionConfig } from 'framer-motion'
import { useCallback, useState } from 'react'
import { BottomBar } from './components/BottomBar'
import { GameSummary } from './components/GameSummary'
import { StatsModal } from './components/StatsModal'
import { TopBar } from './components/TopBar'
import { VennDiagram } from './components/VennDiagram'
import { useGameState } from './hooks/useGameState'
import { useNextDiveCountdown } from './hooks/useNextDiveCountdown'
import { isSoundMuted, toggleSoundMuted } from './utils/soundEngine'

export function App() {
  const {
    mode,
    puzzleNumber,
    puzzle,
    phase,
    currentRoundIndex,
    currentRound,
    totalRounds,
    score,
    inputValue,
    setInputValue,
    circleStatuses,
    lastResult,
    history,
    stats,
    submitGuess,
    nextRound,
    startPracticeMode,
    returnToDaily,
  } = useGameState()

  const [isMuted, setIsMuted] = useState<boolean>(() => isSoundMuted())
  const [isStatsOpen, setIsStatsOpen] = useState(false)
  const countdown = useNextDiveCountdown()

  const handleToggleMute = useCallback(() => {
    setIsMuted(toggleSoundMuted())
  }, [])

  const isGameOver = phase === 'game_over'

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh w-full bg-[#070b14] text-slate-100 relative overflow-x-hidden flex flex-col justify-between">
        {/* Subtle ambient obsidian backdrop glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(14,165,233,0.08),transparent_58%)]"
        />

        {/* Element 1: Top Bar */}
        <div className="relative z-10">
          <TopBar
            mode={mode}
            puzzleNumber={puzzleNumber}
            currentRoundIndex={currentRoundIndex}
            totalRounds={totalRounds}
            score={score}
            history={history}
            isGameOver={isGameOver}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
            onOpenStats={() => setIsStatsOpen(true)}
          />
        </div>

        {/* Element 2: Centerpiece (SVG Venn Diagram or Summary on completion) */}
        <main className="relative z-10 flex-1 flex items-center justify-center w-full">
          {isGameOver ? (
            <GameSummary
              mode={mode}
              puzzleNumber={puzzleNumber}
              puzzleLabel={puzzle.dateLabel}
              score={score}
              streak={stats.currentStreak}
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
              circleStatuses={circleStatuses}
              lastResult={lastResult}
            />
          )}
        </main>

        {/* Element 3: Bottom Bar (Input + Feedback Banner) */}
        {!isGameOver && (
          <div className="relative z-10">
            <BottomBar
              round={currentRound}
              totalRounds={totalRounds}
              phase={phase}
              inputValue={inputValue}
              onInputChange={setInputValue}
              onSubmit={() => submitGuess()}
              onNextRound={nextRound}
              lastResult={lastResult}
            />
          </div>
        )}

        <StatsModal
          isOpen={isStatsOpen}
          onClose={() => setIsStatsOpen(false)}
          stats={stats}
          countdown={countdown}
        />
      </div>
    </MotionConfig>
  )
}

export default App
