import { motion } from 'framer-motion'
import type { CircleSpec, CircleStatus, GamePhase, PuzzleRound, RoundResult } from '../types/game'

interface VennDiagramProps {
  round: PuzzleRound
  phase: GamePhase
  inputValue: string
  readInRemainingMs?: number
  circleStatuses: Record<string, CircleStatus>
  lastResult: RoundResult | null
}

interface CircleGeometry {
  cx: number
  cy: number
  r: number
  labelX: number
  labelY: number
  baseFill: string
  baseOpacity: number
}

interface LayoutGeometry {
  circles: CircleGeometry[]
  intersectionX: number
  intersectionY: number
  antiCircle?: {
    cx: number
    cy: number
    r: number
  }
}

const RISO_SPARK_COLORS = ['#2563EB', '#E11D48', '#D97706', '#141413'] as const

const CELEBRATION_PARTICLES = Array.from({ length: 14 }, (_, index) => {
  const angle = (index / 14) * Math.PI * 2
  const distance = index % 2 === 0 ? 122 : 82
  return {
    id: index,
    tx: Math.cos(angle) * distance,
    ty: Math.sin(angle) * distance,
    size: index % 2 === 0 ? 4 : 2.75,
    color: RISO_SPARK_COLORS[index % RISO_SPARK_COLORS.length],
    delay: (index % 3) * 0.03,
  }
})

function getLayoutGeometry(layout: PuzzleRound['layout']): LayoutGeometry {
  if (layout === 'two-circle') {
    return {
      circles: [
        {
          cx: 238,
          cy: 250,
          r: 162,
          labelX: 162,
          labelY: 250,
          baseFill: '#2563EB',
          baseOpacity: 0.28,
        },
        {
          cx: 442,
          cy: 250,
          r: 162,
          labelX: 518,
          labelY: 250,
          baseFill: '#E11D48',
          baseOpacity: 0.28,
        },
      ],
      intersectionX: 340,
      intersectionY: 250,
    }
  }

  if (layout === 'three-circle') {
    return {
      circles: [
        {
          cx: 340,
          cy: 172,
          r: 148,
          labelX: 340,
          labelY: 96,
          baseFill: '#2563EB',
          baseOpacity: 0.28,
        },
        {
          cx: 242,
          cy: 330,
          r: 148,
          labelX: 176,
          labelY: 376,
          baseFill: '#E11D48',
          baseOpacity: 0.28,
        },
        {
          cx: 438,
          cy: 330,
          r: 148,
          labelX: 504,
          labelY: 376,
          baseFill: '#D97706',
          baseOpacity: 0.3,
        },
      ],
      intersectionX: 340,
      intersectionY: 276,
    }
  }

  // Round 5: The Vault (3 overlapping Risograph circles + Crimson EXCEPT exclusion stamp)
  return {
    circles: [
      {
        cx: 340,
        cy: 152,
        r: 132,
        labelX: 340,
        labelY: 82,
        baseFill: '#2563EB',
        baseOpacity: 0.28,
      },
      {
        cx: 250,
        cy: 290,
        r: 132,
        labelX: 190,
        labelY: 332,
        baseFill: '#E11D48',
        baseOpacity: 0.28,
      },
      {
        cx: 430,
        cy: 290,
        r: 132,
        labelX: 490,
        labelY: 332,
        baseFill: '#D97706',
        baseOpacity: 0.3,
      },
    ],
    intersectionX: 340,
    intersectionY: 244,
    antiCircle: {
      cx: 340,
      cy: 430,
      r: 64,
    },
  }
}

function wrapLabel(text: string, maxCharsPerLine: number = 14): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let current = ''

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word
    if (candidate.length <= maxCharsPerLine || !current) {
      current = candidate
    } else {
      lines.push(current)
      current = word
    }
  }

  if (current) {
    lines.push(current)
  }

  return lines
}

function getCirclePresentation(
  status: CircleStatus,
  baseFill: string,
  baseOpacity: number,
  typingProgress: number,
) {
  switch (status) {
    case 'checking':
      return {
        fill: baseFill,
        fillOpacity: Math.min(0.42, baseOpacity + 0.14),
        stroke: '#141413',
        strokeWidth: 3.25,
        strokeDasharray: undefined,
        textFill: '#141413',
      }
    case 'valid':
      return {
        fill: baseFill,
        fillOpacity: Math.min(0.36, baseOpacity + 0.08),
        stroke: '#141413',
        strokeWidth: 2.5,
        strokeDasharray: undefined,
        textFill: '#141413',
      }
    case 'invalid':
      return {
        fill: baseFill,
        fillOpacity: 0.08,
        stroke: '#B91C1C',
        strokeWidth: 2,
        strokeDasharray: '6 4',
        textFill: '#78716C',
      }
    case 'idle':
    default:
      return {
        fill: baseFill,
        fillOpacity: baseOpacity + 0.06 * typingProgress,
        stroke: '#141413',
        strokeWidth: 2 + 0.35 * typingProgress,
        strokeDasharray: undefined,
        textFill: '#141413',
      }
  }
}

function getAntiCirclePresentation(status: CircleStatus) {
  switch (status) {
    case 'checking':
      return {
        stroke: '#141413',
        strokeWidth: 3.25,
        hatchOpacity: 0.24,
        kickerFill: '#141413',
        labelFill: '#141413',
      }
    case 'valid':
      return {
        stroke: '#15803D',
        strokeWidth: 2.75,
        hatchOpacity: 0.08,
        kickerFill: '#15803D',
        labelFill: '#141413',
      }
    case 'invalid':
      return {
        stroke: '#B91C1C',
        strokeWidth: 3,
        hatchOpacity: 0.3,
        kickerFill: '#B91C1C',
        labelFill: '#B91C1C',
      }
    case 'idle':
    default:
      return {
        stroke: '#B91C1C',
        strokeWidth: 2.5,
        hatchOpacity: 0.16,
        kickerFill: '#B91C1C',
        labelFill: '#141413',
      }
  }
}

function getStatusMotion(status: CircleStatus) {
  if (status === 'checking') {
    return {
      animate: { scale: [1, 1.028, 1], x: 0 },
      transition: { duration: 0.72, repeat: Infinity, ease: 'easeInOut' as const },
    }
  }
  if (status === 'invalid') {
    return {
      animate: { x: [0, -8, 8, -5, 5, -2, 0], scale: 0.99 },
      transition: { duration: 0.42, ease: 'easeOut' as const },
    }
  }
  if (status === 'valid') {
    return {
      animate: { scale: [1, 1.03, 1], x: 0 },
      transition: { duration: 0.28, ease: 'easeOut' as const },
    }
  }
  return {
    animate: { x: 0, scale: 1 },
    transition: { duration: 0.22, ease: 'easeOut' as const },
  }
}

function InkStatusStamp({
  x,
  y,
  status,
}: {
  x: number
  y: number
  status: CircleStatus
}) {
  if (status !== 'valid' && status !== 'invalid') return null

  const isValid = status === 'valid'
  return (
    <g transform={`translate(${x}, ${y})`} aria-hidden="true">
      <motion.g
        initial={{ scale: 1.4, rotate: isValid ? -12 : 8, opacity: 0 }}
        animate={{ scale: 1, rotate: isValid ? -5 : 4, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 440, damping: 20 }}
      >
        {isValid ? (
          <>
            <rect
              x={-11}
              y={-11}
              width={22}
              height={22}
              rx={2}
              fill="#FFFDF8"
              stroke="#15803D"
              strokeWidth={2}
            />
            <text
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={13}
              fontWeight={700}
              fill="#15803D"
            >
              ✓
            </text>
          </>
        ) : (
          <>
            <circle
              r={11}
              fill="#FFFDF8"
              stroke="#B91C1C"
              strokeWidth={2}
            />
            <text
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={12}
              fontWeight={700}
              fill="#B91C1C"
            >
              ✕
            </text>
          </>
        )}
      </motion.g>
    </g>
  )
}

function renderCircleLabel(
  spec: CircleSpec,
  x: number,
  y: number,
  status: CircleStatus,
  textFill: string,
) {
  const lines = wrapLabel(spec.label, 14)
  const lineHeight = 22
  const startY = y - ((lines.length - 1) * lineHeight) / 2
  const strikeY = y

  return (
    <g>
      <text
        x={x}
        y={startY}
        textAnchor="middle"
        dominantBaseline="central"
        fill={textFill}
        fontSize={17}
        fontWeight={700}
        letterSpacing="-0.02em"
        style={{ fontFamily: "'Fraunces', Georgia, serif" }}
        className="select-none transition-colors duration-200"
      >
        {lines.map((line, idx) => (
          <tspan key={idx} x={x} dy={idx === 0 ? 0 : lineHeight}>
            {line}
          </tspan>
        ))}
      </text>

      {status === 'invalid' && (
        <motion.line
          x1={x - 54}
          y1={strikeY}
          x2={x + 54}
          y2={strikeY}
          stroke="#B91C1C"
          strokeWidth={2}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
        />
      )}

      <InkStatusStamp x={x} y={startY + lines.length * lineHeight + 7} status={status} />
    </g>
  )
}

function CelebrationBurst() {
  return (
    <g pointerEvents="none" aria-hidden="true">
      {/* Editorial Risograph ink rings & diamond burst */}
      <motion.circle
        r={26}
        fill="none"
        stroke="#2563EB"
        strokeWidth={2.5}
        initial={{ scale: 0.35, opacity: 0.9 }}
        animate={{ scale: 2.55, opacity: 0 }}
        transition={{ duration: 0.85, ease: 'easeOut' }}
      />
      <motion.polygon
        points="0,-34 9,-9 34,0 9,9 0,34 -9,9 -34,0 -9,-9"
        fill="none"
        stroke="#E11D48"
        strokeWidth={2}
        initial={{ scale: 0.35, rotate: 0, opacity: 0.9 }}
        animate={{ scale: 2.2, rotate: 45, opacity: 0 }}
        transition={{ duration: 0.88, ease: 'easeOut' }}
      />
      <motion.polygon
        points="0,-28 7,-7 28,0 7,7 0,28 -7,7 -28,0 -7,-7"
        fill="none"
        stroke="#D97706"
        strokeWidth={1.75}
        initial={{ scale: 0.45, rotate: 22.5, opacity: 0.85 }}
        animate={{ scale: 2.35, rotate: -35, opacity: 0 }}
        transition={{ duration: 0.92, delay: 0.05, ease: 'easeOut' }}
      />

      {CELEBRATION_PARTICLES.map((particle) => (
        <motion.circle
          key={particle.id}
          r={particle.size}
          fill={particle.color}
          initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
          animate={{
            x: particle.tx,
            y: particle.ty,
            scale: [0.4, 1.25, 0],
            opacity: [1, 1, 0],
          }}
          transition={{
            duration: 0.78,
            delay: particle.delay,
            ease: 'easeOut',
          }}
        />
      ))}
    </g>
  )
}

export function VennDiagram({
  round,
  phase,
  inputValue,
  readInRemainingMs = 0,
  circleStatuses,
  lastResult,
}: VennDiagramProps) {
  const layout = getLayoutGeometry(round.layout)
  const antiStatus: CircleStatus = round.antiCircle
    ? (circleStatuses[round.antiCircle.id] ?? 'idle')
    : 'idle'

  const typingProgress =
    phase === 'playing' || phase === 'evaluating'
      ? Math.min(inputValue.trim().length / 16, 1)
      : 0

  const readInSeconds = Math.max(1, Math.ceil(readInRemainingMs / 1000))

  const antiStyle = getAntiCirclePresentation(antiStatus)

  const intersectionGuessText =
    phase === 'round_result' && lastResult
      ? (lastResult.matchedCanonical ?? lastResult.normalizedInput)
      : null

  const clippedGuess =
    intersectionGuessText && intersectionGuessText.length > 18
      ? `${intersectionGuessText.slice(0, 17)}…`
      : intersectionGuessText

  const pillWidth = clippedGuess ? Math.max(96, Math.min(188, clippedGuess.length * 8.5 + 34)) : 120

  const isUltraRare = lastResult?.rarity !== undefined && lastResult.rarity < 5
  const isVaultWin = round.layout === 'vault' && Boolean(lastResult?.isValid)
  const showCelebration =
    phase === 'round_result' &&
    Boolean(lastResult?.isValid) &&
    !lastResult?.isHivemind &&
    (isUltraRare || isVaultWin)

  return (
    <section
      aria-label={`${round.title} Venn diagram`}
      className="w-full max-w-3xl mx-auto flex flex-col items-center justify-center px-2"
    >
      <svg
        viewBox="0 0 680 500"
        className="w-full h-auto max-h-[46dvh] sm:max-h-[56dvh] overflow-visible"
        role="img"
        aria-label={`Intersection constraints: ${round.circles.map((c) => c.label).join(', ')}${
          round.antiCircle ? `, EXCEPT ${round.antiCircle.label}` : ''
        }`}
      >
        <defs>
          <pattern
            id="vault-crimson-hatch"
            width="9"
            height="9"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <line x1="0" y1="0" x2="0" y2="9" stroke="#B91C1C" strokeWidth="1.25" />
            <line x1="0" y1="0" x2="9" y2="0" stroke="#B91C1C" strokeWidth="0.9" />
          </pattern>
        </defs>

        {/* Primary Risograph Ink Circles (multiply blend on top-level circle wrappers) */}
        {round.circles.map((circle, idx) => {
          const geom = layout.circles[idx]
          if (!geom) return null

          const status = circleStatuses[circle.id] ?? 'idle'
          const style = getCirclePresentation(status, geom.baseFill, geom.baseOpacity, typingProgress)
          const motionSpec = getStatusMotion(status)
          const pullX = (layout.intersectionX - geom.cx) * 0.08 * typingProgress
          const pullY = (layout.intersectionY - geom.cy) * 0.08 * typingProgress

          return (
            <g
              key={circle.id}
              transform={`translate(${geom.cx}, ${geom.cy})`}
              style={{ mixBlendMode: 'multiply' }}
            >
              <motion.g
                animate={{ x: pullX, y: pullY }}
                transition={{ type: 'spring', stiffness: 260, damping: 24 }}
              >
                <motion.g
                  animate={motionSpec.animate}
                  transition={motionSpec.transition}
                >
                  <circle
                    cx={0}
                    cy={0}
                    r={geom.r}
                    fill={style.fill}
                    fillOpacity={style.fillOpacity}
                    stroke={style.stroke}
                    strokeWidth={style.strokeWidth}
                    strokeDasharray={style.strokeDasharray}
                    className="transition-[fill-opacity,stroke,stroke-width] duration-200"
                  />
                </motion.g>
              </motion.g>
            </g>
          )
        })}

        {/* Circle Constraint Labels (drawn unblended above ink fills for crisp typography) */}
        {round.circles.map((circle, idx) => {
          const geom = layout.circles[idx]
          if (!geom) return null

          const status = circleStatuses[circle.id] ?? 'idle'
          const style = getCirclePresentation(status, geom.baseFill, geom.baseOpacity, typingProgress)
          const motionSpec = getStatusMotion(status)
          const pullX = (layout.intersectionX - geom.cx) * 0.08 * typingProgress
          const pullY = (layout.intersectionY - geom.cy) * 0.08 * typingProgress

          return (
            <g key={`${circle.id}-label`} transform={`translate(${geom.cx}, ${geom.cy})`}>
              <motion.g
                animate={{ x: pullX, y: pullY }}
                transition={{ type: 'spring', stiffness: 260, damping: 24 }}
              >
                <motion.g
                  animate={motionSpec.animate}
                  transition={motionSpec.transition}
                >
                  {renderCircleLabel(
                    circle,
                    geom.labelX - geom.cx,
                    geom.labelY - geom.cy,
                    status,
                    style.textFill,
                  )}
                </motion.g>
              </motion.g>
            </g>
          )
        })}

        {/* Center Editorial Ink Crosshair, Celebration Burst & Printed Answer Slip */}
        <g transform={`translate(${layout.intersectionX}, ${layout.intersectionY})`}>
          {round.layout === 'vault' && (
            <circle
              r={36}
              fill="none"
              stroke={antiStyle.stroke}
              strokeOpacity={0.55}
              strokeWidth={1.5}
              strokeDasharray="4 4"
            />
          )}

          {showCelebration && lastResult && (
            <CelebrationBurst key={`burst-${round.roundNumber}-${lastResult.normalizedInput}`} />
          )}

          {phase === 'read_in' ? (
            <motion.g
              key={`read-in-${round.id}-${readInSeconds}`}
              initial={{ scale: 0.92, opacity: 0.7 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
            >
              <rect x={-71} y={-15} width={148} height={34} rx={2} fill="#141413" />
              <rect
                x={-74}
                y={-18}
                width={148}
                height={34}
                rx={2}
                fill="#FFFDF8"
                stroke="#141413"
                strokeWidth={2}
              />
              <text
                y={-1}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={12}
                fontWeight={700}
                letterSpacing="0.06em"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                fill="#141413"
              >
                GET READY:{' '}
                <tspan fill="#2563EB" fontWeight={800}>
                  {readInSeconds}
                </tspan>
              </text>
            </motion.g>
          ) : phase === 'round_result' && lastResult && clippedGuess ? (
            <motion.g
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 380, damping: 22 }}
            >
              {/* Hard offset ink shadow */}
              <rect
                x={-pillWidth / 2 + 3}
                y={-15}
                width={pillWidth}
                height={34}
                rx={2}
                fill="#141413"
              />
              <rect
                x={-pillWidth / 2}
                y={-18}
                width={pillWidth}
                height={34}
                rx={2}
                fill="#FFFDF8"
                stroke={
                  !lastResult.isValid
                    ? '#B91C1C'
                    : lastResult.isHivemind
                      ? '#D97706'
                      : '#141413'
                }
                strokeWidth={2}
              />
              <text
                y={-1}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={13}
                fontWeight={700}
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                fill={
                  !lastResult.isValid
                    ? '#B91C1C'
                    : lastResult.isHivemind
                      ? '#B45309'
                      : '#141413'
                }
              >
                {clippedGuess}
              </text>
            </motion.g>
          ) : (
            <motion.g
              animate={
                phase === 'evaluating'
                  ? { scale: [1, 1.18, 1], rotate: [0, 45, 90] }
                  : { scale: 1 + typingProgress * 0.18, rotate: 0 }
              }
              transition={
                phase === 'evaluating'
                  ? { duration: 0.8, repeat: Infinity, ease: 'easeInOut' }
                  : { type: 'spring', stiffness: 280, damping: 22 }
              }
            >
              {/* Editorial ink crosshair */}
              <circle
                r={11}
                fill="none"
                stroke="#141413"
                strokeWidth={1.25}
                strokeOpacity={0.45 + typingProgress * 0.4}
                strokeDasharray="2 2"
              />
              <line x1={-15} y1={0} x2={-5} y2={0} stroke="#141413" strokeWidth={1.75} />
              <line x1={5} y1={0} x2={15} y2={0} stroke="#141413" strokeWidth={1.75} />
              <line x1={0} y1={-15} x2={0} y2={-5} stroke="#141413" strokeWidth={1.75} />
              <line x1={0} y1={5} x2={0} y2={15} stroke="#141413" strokeWidth={1.75} />
              <circle cx={0} cy={0} r={2} fill="#141413" />
            </motion.g>
          )}
        </g>

        {/* Round 5: Cross-Hatched Crimson EXCEPT Anti-Circle Stamp */}
        {round.antiCircle && layout.antiCircle && (
          <g transform={`translate(${layout.antiCircle.cx}, ${layout.antiCircle.cy})`}>
            <motion.g
              animate={getStatusMotion(antiStatus).animate}
              transition={getStatusMotion(antiStatus).transition}
            >
              <circle
                cx={0}
                cy={0}
                r={layout.antiCircle.r}
                fill="#FFFDF8"
              />
              <circle
                cx={0}
                cy={0}
                r={layout.antiCircle.r}
                fill="url(#vault-crimson-hatch)"
                fillOpacity={antiStyle.hatchOpacity}
                stroke={antiStyle.stroke}
                strokeWidth={antiStyle.strokeWidth}
                strokeDasharray="8 5"
                className="transition-[stroke,stroke-width] duration-200"
              />
              <text
                y={-15}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={10.5}
                fontWeight={700}
                letterSpacing="0.1em"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                fill={antiStyle.kickerFill}
                className="select-none"
              >
                EXCEPT:
              </text>
              {wrapLabel(round.antiCircle.label, 14).map((line, idx) => (
                <text
                  key={idx}
                  y={7 + idx * 18}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={15}
                  fontWeight={700}
                  style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                  fill={antiStyle.labelFill}
                  className="select-none"
                >
                  {line}
                </text>
              ))}
              <InkStatusStamp x={0} y={layout.antiCircle.r + 2} status={antiStatus} />
            </motion.g>
          </g>
        )}
      </svg>
    </section>
  )
}
