import { motion } from 'framer-motion'
import type { CircleSpec, CircleStatus, GamePhase, PuzzleRound, RoundResult } from '../types/game'

interface VennDiagramProps {
  round: PuzzleRound
  phase: GamePhase
  inputValue: string
  circleStatuses: Record<string, CircleStatus>
  lastResult: RoundResult | null
}

interface CircleGeometry {
  cx: number
  cy: number
  r: number
  labelX: number
  labelY: number
  baseStroke: string
  baseFill: string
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

const CELEBRATION_COLORS = ['#34d399', '#22d3ee', '#a78bfa', '#fbbf24'] as const

const CELEBRATION_PARTICLES = Array.from({ length: 14 }, (_, index) => {
  const angle = (index / 14) * Math.PI * 2
  const distance = index % 2 === 0 ? 112 : 76
  return {
    id: index,
    tx: Math.cos(angle) * distance,
    ty: Math.sin(angle) * distance,
    radius: index % 2 === 0 ? 3.5 : 2.5,
    color: CELEBRATION_COLORS[index % CELEBRATION_COLORS.length],
    delay: (index % 3) * 0.03,
  }
})

function getLayoutGeometry(layout: PuzzleRound['layout']): LayoutGeometry {
  if (layout === 'two-circle') {
    return {
      circles: [
        {
          cx: 230,
          cy: 240,
          r: 148,
          labelX: 164,
          labelY: 240,
          baseStroke: '#38bdf8',
          baseFill: '#0ea5e9',
        },
        {
          cx: 410,
          cy: 240,
          r: 148,
          labelX: 476,
          labelY: 240,
          baseStroke: '#818cf8',
          baseFill: '#6366f1',
        },
      ],
      intersectionX: 320,
      intersectionY: 240,
    }
  }

  if (layout === 'three-circle') {
    return {
      circles: [
        {
          cx: 320,
          cy: 166,
          r: 136,
          labelX: 320,
          labelY: 96,
          baseStroke: '#38bdf8',
          baseFill: '#0ea5e9',
        },
        {
          cx: 230,
          cy: 314,
          r: 136,
          labelX: 170,
          labelY: 356,
          baseStroke: '#818cf8',
          baseFill: '#6366f1',
        },
        {
          cx: 410,
          cy: 314,
          r: 136,
          labelX: 470,
          labelY: 356,
          baseStroke: '#2dd4bf',
          baseFill: '#14b8a6',
        },
      ],
      intersectionX: 320,
      intersectionY: 264,
    }
  }

  // Round 5: The Vault (3 overlapping circles + red/dashed Anti-Circle)
  return {
    circles: [
      {
        cx: 320,
        cy: 145,
        r: 120,
        labelX: 320,
        labelY: 82,
        baseStroke: '#38bdf8',
        baseFill: '#0ea5e9',
      },
      {
        cx: 240,
        cy: 274,
        r: 120,
        labelX: 178,
        labelY: 312,
        baseStroke: '#818cf8',
        baseFill: '#6366f1',
      },
      {
        cx: 400,
        cy: 274,
        r: 120,
        labelX: 462,
        labelY: 312,
        baseStroke: '#2dd4bf',
        baseFill: '#14b8a6',
      },
    ],
    intersectionX: 320,
    intersectionY: 230,
    antiCircle: {
      cx: 320,
      cy: 410,
      r: 58,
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
  baseStroke: string,
  baseFill: string,
  typingProgress: number,
) {
  switch (status) {
    case 'checking':
      return {
        stroke: '#67e8f9',
        fill: '#22d3ee',
        fillOpacity: 0.17,
        strokeOpacity: 0.98,
        strokeWidth: 2.75,
        textFill: '#f8fafc',
        filter: 'url(#venn-glow-checking)',
        dimOpacity: 1,
      }
    case 'valid':
      return {
        stroke: '#34d399',
        fill: '#10b981',
        fillOpacity: 0.18,
        strokeOpacity: 1,
        strokeWidth: 3.25,
        textFill: '#ecfdf5',
        filter: 'url(#venn-glow-valid)',
        dimOpacity: 1,
      }
    case 'invalid':
      return {
        stroke: '#f43f5e',
        fill: '#e11d48',
        fillOpacity: 0.04,
        strokeOpacity: 0.85,
        strokeWidth: 2.25,
        textFill: '#fda4af',
        filter: undefined,
        dimOpacity: 0.72,
      }
    case 'idle':
    default:
      return {
        stroke: baseStroke,
        fill: baseFill,
        fillOpacity: 0.09 + 0.045 * typingProgress,
        strokeOpacity: 0.7 + 0.22 * typingProgress,
        strokeWidth: 2 + 0.4 * typingProgress,
        textFill: '#e2e8f0',
        filter: 'url(#venn-glow-idle)',
        dimOpacity: 1,
      }
  }
}

function getAntiCirclePresentation(status: CircleStatus, typingProgress: number) {
  switch (status) {
    case 'checking':
      return {
        stroke: '#fbbf24',
        fill: '#f59e0b',
        fillOpacity: 0.15,
        strokeOpacity: 0.98,
        strokeWidth: 2.85,
        labelFill: '#fde68a',
        filter: 'url(#venn-glow-checking)',
        dimOpacity: 1,
      }
    case 'valid':
      return {
        stroke: '#34d399',
        fill: '#10b981',
        fillOpacity: 0.16,
        strokeOpacity: 1,
        strokeWidth: 3,
        labelFill: '#a7f3d0',
        filter: 'url(#venn-glow-valid)',
        dimOpacity: 1,
      }
    case 'invalid':
      return {
        stroke: '#ef4444',
        fill: '#ef4444',
        fillOpacity: 0.16,
        strokeOpacity: 0.95,
        strokeWidth: 3.25,
        labelFill: '#fecaca',
        filter: 'url(#venn-glow-invalid)',
        dimOpacity: 0.82,
      }
    case 'idle':
    default:
      return {
        stroke: '#f43f5e',
        fill: '#f43f5e',
        fillOpacity: 0.08 + 0.03 * typingProgress,
        strokeOpacity: 0.86 + 0.12 * typingProgress,
        strokeWidth: 2.5,
        labelFill: '#fda4af',
        filter: 'url(#venn-glow-invalid)',
        dimOpacity: 1,
      }
  }
}

function getStatusMotion(status: CircleStatus) {
  if (status === 'checking') {
    return {
      animate: { scale: [1, 1.032, 1], x: 0 },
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
      animate: { scale: [1, 1.035, 1], x: 0 },
      transition: { duration: 0.28, ease: 'easeOut' as const },
    }
  }
  return {
    animate: { x: 0, scale: 1 },
    transition: { duration: 0.22, ease: 'easeOut' as const },
  }
}

function StatusBadge({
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
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 420, damping: 20 }}
      >
        <circle
          r={9}
          fill={isValid ? '#064e3b' : '#4c0519'}
          stroke={isValid ? '#34d399' : '#f43f5e'}
          strokeWidth={1.75}
        />
        <text
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={10}
          fontWeight={700}
          fill={isValid ? '#6ee7b7' : '#fda4af'}
        >
          {isValid ? '✓' : '✕'}
        </text>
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
  const lineHeight = 20
  const startY = y - ((lines.length - 1) * lineHeight) / 2

  return (
    <g>
      <text
        x={x}
        y={startY}
        textAnchor="middle"
        dominantBaseline="central"
        fill={textFill}
        fontSize={15}
        fontWeight={600}
        letterSpacing="0.01em"
        className="select-none transition-colors duration-200"
      >
        {lines.map((line, idx) => (
          <tspan key={idx} x={x} dy={idx === 0 ? 0 : lineHeight}>
            {line}
          </tspan>
        ))}
      </text>
      <StatusBadge x={x} y={startY + lines.length * lineHeight + 4} status={status} />
    </g>
  )
}

function CelebrationBurst() {
  return (
    <g pointerEvents="none" aria-hidden="true">
      {/* Kaleidoscope dual geometric ring pulse */}
      <motion.circle
        r={24}
        fill="none"
        stroke="#34d399"
        strokeWidth={2.5}
        initial={{ scale: 0.35, opacity: 0.95 }}
        animate={{ scale: 2.5, opacity: 0 }}
        transition={{ duration: 0.85, ease: 'easeOut' }}
      />
      <motion.polygon
        points="0,-34 10,-10 34,0 10,10 0,34 -10,10 -34,0 -10,-10"
        fill="none"
        stroke="#22d3ee"
        strokeWidth={1.75}
        initial={{ scale: 0.35, rotate: 0, opacity: 0.9 }}
        animate={{ scale: 2.15, rotate: 45, opacity: 0 }}
        transition={{ duration: 0.88, ease: 'easeOut' }}
      />
      <motion.polygon
        points="0,-28 8,-8 28,0 8,8 0,28 -8,8 -28,0 -8,-8"
        fill="none"
        stroke="#a78bfa"
        strokeWidth={1.5}
        initial={{ scale: 0.45, rotate: 22.5, opacity: 0.85 }}
        animate={{ scale: 2.35, rotate: -35, opacity: 0 }}
        transition={{ duration: 0.92, delay: 0.05, ease: 'easeOut' }}
      />

      {/* Lightweight radial SVG particle burst */}
      {CELEBRATION_PARTICLES.map((particle) => (
        <motion.circle
          key={particle.id}
          r={particle.radius}
          fill={particle.color}
          initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
          animate={{
            x: particle.tx,
            y: particle.ty,
            scale: [0.4, 1.3, 0],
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

  const antiStyle = getAntiCirclePresentation(antiStatus, typingProgress)

  const intersectionGuessText =
    phase === 'round_result' && lastResult
      ? (lastResult.matchedCanonical ?? lastResult.normalizedInput)
      : null

  const clippedGuess =
    intersectionGuessText && intersectionGuessText.length > 18
      ? `${intersectionGuessText.slice(0, 17)}…`
      : intersectionGuessText

  const pillWidth = clippedGuess ? Math.max(90, Math.min(176, clippedGuess.length * 8 + 34)) : 120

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
      className="w-full max-w-2xl mx-auto flex flex-col items-center justify-center px-2"
    >
      <svg
        viewBox="0 0 640 480"
        className="w-full h-auto max-h-[56dvh] overflow-visible"
        role="img"
        aria-label={`Intersection constraints: ${round.circles.map((c) => c.label).join(', ')}${
          round.antiCircle ? `, NOT ${round.antiCircle.label}` : ''
        }`}
      >
        <defs>
          <filter id="venn-glow-idle" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#38bdf8" floodOpacity="0.18" />
          </filter>
          <filter id="venn-glow-checking" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor="#22d3ee" floodOpacity="0.45" />
          </filter>
          <filter id="venn-glow-valid" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="0" stdDeviation="11" floodColor="#10b981" floodOpacity="0.55" />
          </filter>
          <filter id="venn-glow-invalid" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor="#f43f5e" floodOpacity="0.35" />
          </filter>
        </defs>

        {/* Primary Venn Circles (drawn at origin inside centered transform wrappers) */}
        {round.circles.map((circle, idx) => {
          const geom = layout.circles[idx]
          if (!geom) return null

          const status = circleStatuses[circle.id] ?? 'idle'
          const style = getCirclePresentation(status, geom.baseStroke, geom.baseFill, typingProgress)
          const motionSpec = getStatusMotion(status)
          const pullX = (layout.intersectionX - geom.cx) * 0.08 * typingProgress
          const pullY = (layout.intersectionY - geom.cy) * 0.08 * typingProgress

          return (
            <g key={circle.id} transform={`translate(${geom.cx}, ${geom.cy})`}>
              <motion.g
                animate={{ x: pullX, y: pullY }}
                transition={{ type: 'spring', stiffness: 260, damping: 24 }}
              >
                <motion.g
                  animate={{ ...motionSpec.animate, opacity: style.dimOpacity }}
                  transition={motionSpec.transition}
                >
                  <circle
                    cx={0}
                    cy={0}
                    r={geom.r}
                    fill={style.fill}
                    fillOpacity={style.fillOpacity}
                    stroke={style.stroke}
                    strokeOpacity={style.strokeOpacity}
                    strokeWidth={style.strokeWidth}
                    filter={style.filter}
                    className="transition-[fill,stroke,fill-opacity,stroke-opacity] duration-200"
                  />
                </motion.g>
              </motion.g>
            </g>
          )
        })}

        {/* Circle Constraint Labels (drawn above fills so text stays readable) */}
        {round.circles.map((circle, idx) => {
          const geom = layout.circles[idx]
          if (!geom) return null

          const status = circleStatuses[circle.id] ?? 'idle'
          const style = getCirclePresentation(status, geom.baseStroke, geom.baseFill, typingProgress)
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
                  animate={{ ...motionSpec.animate, opacity: style.dimOpacity }}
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

        {/* Center Intersection Reticle, Celebration Burst & Locked Guess Pill */}
        <g transform={`translate(${layout.intersectionX}, ${layout.intersectionY})`}>
          {round.layout === 'vault' && (
            <circle
              r={36}
              fill="none"
              stroke={antiStyle.stroke}
              strokeOpacity={0.45}
              strokeWidth={1.5}
              strokeDasharray="4 4"
            />
          )}

          {showCelebration && lastResult && (
            <CelebrationBurst key={`burst-${round.roundNumber}-${lastResult.normalizedInput}`} />
          )}

          {phase === 'round_result' && lastResult && clippedGuess ? (
            <motion.g
              initial={{ scale: 0.78, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 360, damping: 22 }}
            >
              <rect
                x={-pillWidth / 2}
                y={-18}
                width={pillWidth}
                height={36}
                rx={18}
                fill={
                  !lastResult.isValid
                    ? '#4c0519'
                    : lastResult.isHivemind
                      ? '#451a03'
                      : '#064e3b'
                }
                fillOpacity={0.92}
                stroke={
                  !lastResult.isValid
                    ? '#f43f5e'
                    : lastResult.isHivemind
                      ? '#fbbf24'
                      : '#34d399'
                }
                strokeWidth={1.75}
              />
              <text
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={12.5}
                fontWeight={600}
                fill={
                  !lastResult.isValid
                    ? '#fecdd3'
                    : lastResult.isHivemind
                      ? '#fde68a'
                      : '#d1fae5'
                }
              >
                {clippedGuess}
              </text>
            </motion.g>
          ) : (
            <motion.g
              animate={
                phase === 'evaluating'
                  ? { scale: [1, 1.12, 1] }
                  : { scale: 1 + typingProgress * 0.08 }
              }
              transition={
                phase === 'evaluating'
                  ? { duration: 0.7, repeat: Infinity, ease: 'easeInOut' }
                  : { type: 'spring', stiffness: 280, damping: 22 }
              }
            >
              <circle
                r={18}
                fill="#0f172a"
                fillOpacity={0.85}
                stroke={phase === 'evaluating' ? '#22d3ee' : typingProgress > 0 ? '#38bdf8' : '#475569'}
                strokeWidth={1.5}
              />
              <text
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={13}
                fontWeight={700}
                fill={phase === 'evaluating' ? '#67e8f9' : '#94a3b8'}
                className="select-none"
              >
                {phase === 'evaluating' ? '…' : '?'}
              </text>
            </motion.g>
          )}
        </g>

        {/* Round 5: Red/Dashed Anti-Circle Exclusion Ring (evaluated last for suspense) */}
        {round.antiCircle && layout.antiCircle && (
          <g transform={`translate(${layout.antiCircle.cx}, ${layout.antiCircle.cy})`}>
            <motion.g
              animate={{
                ...getStatusMotion(antiStatus).animate,
                opacity: antiStyle.dimOpacity,
              }}
              transition={getStatusMotion(antiStatus).transition}
            >
              <circle
                cx={0}
                cy={0}
                r={layout.antiCircle.r}
                fill={antiStyle.fill}
                fillOpacity={antiStyle.fillOpacity}
                stroke={antiStyle.stroke}
                strokeOpacity={antiStyle.strokeOpacity}
                strokeWidth={antiStyle.strokeWidth}
                strokeDasharray="7 5"
                filter={antiStyle.filter}
                className="transition-[fill,stroke,fill-opacity,stroke-opacity] duration-200"
              />
              <text
                y={-12}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={11}
                fontWeight={700}
                letterSpacing="0.12em"
                fill={antiStyle.labelFill}
                className="select-none uppercase"
              >
                NOT:
              </text>
              {wrapLabel(round.antiCircle.label, 14).map((line, idx) => (
                <text
                  key={idx}
                  y={8 + idx * 16}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={14}
                  fontWeight={700}
                  fill="#f8fafc"
                  className="select-none"
                >
                  {line}
                </text>
              ))}
              <StatusBadge x={0} y={layout.antiCircle.r + 2} status={antiStatus} />
            </motion.g>
          </g>
        )}
      </svg>
    </section>
  )
}
