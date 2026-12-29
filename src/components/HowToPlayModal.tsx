import { AnimatePresence, motion } from 'framer-motion'
import { HelpCircle, Sparkles, Timer, X } from 'lucide-react'
import { useEffect } from 'react'

interface HowToPlayModalProps {
  isOpen: boolean
  onClose: () => void
}

export function HowToPlayModal({ isOpen, onClose }: HowToPlayModalProps) {
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="howto-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#141413]/45 px-4"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 8 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0, y: 6 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[3px] border-2 border-[#141413] bg-[#FFFDF8] p-5 sm:p-6 text-[#141413] shadow-[5px_5px_0_#141413]"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-3 pb-3 border-b-2 border-[#141413]">
              <div className="flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-[#2563EB]" strokeWidth={2.25} />
                <h2
                  id="howto-modal-title"
                  className="font-display text-lg sm:text-xl font-extrabold tracking-[-0.02em] text-[#141413]"
                >
                  How to Play
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close how to play"
                className="inline-flex items-center justify-center p-1 text-[#141413] hover:text-[#E11D48] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* 3 Visual Risograph Rules */}
            <ol className="mt-4 space-y-3">
              <li className="flex items-start gap-3 rounded-[2px] border-[1.5px] border-[#141413] bg-[#F5F0E6] p-3">
                <span
                  aria-hidden="true"
                  className="relative mt-0.5 flex h-6 w-8 shrink-0 items-center justify-center"
                >
                  <span className="absolute left-0 h-4 w-4 rounded-full border-[1.5px] border-[#141413] bg-[#2563EB]/45 mix-blend-multiply" />
                  <span className="absolute right-0 h-4 w-4 rounded-full border-[1.5px] border-[#141413] bg-[#E11D48]/45 mix-blend-multiply" />
                </span>
                <p className="text-xs sm:text-sm leading-snug text-[#141413]">
                  <strong className="font-bold">Fit every circle.</strong> Name one real answer that satisfies every label—and dodges the crimson{' '}
                  <span className="font-mono-tabular font-bold text-[#B91C1C]">EXCEPT</span> ring in Round 5.
                </p>
              </li>

              <li className="flex items-start gap-3 rounded-[2px] border-[1.5px] border-[#141413] bg-[#F5F0E6] p-3">
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex h-6 w-8 shrink-0 items-center justify-center rounded-[2px] border-[1.5px] border-[#141413] bg-[#D97706]/25 text-[#92400E]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                </span>
                <p className="text-xs sm:text-sm leading-snug text-[#141413]">
                  <strong className="font-bold">Rarer picks pay more.</strong>{' '}
                  Obvious <strong className="text-[#92400E]">Hivemind</strong> answers cap at{' '}
                  <span className="font-mono-tabular font-semibold">100</span> pts;{' '}
                  <span className="font-mono-tabular font-semibold text-[#1D4ED8]">&lt;5%</span> deep cuts score big.
                </p>
              </li>

              <li className="flex items-start gap-3 rounded-[2px] border-[1.5px] border-[#141413] bg-[#F5F0E6] p-3">
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex h-6 w-8 shrink-0 items-center justify-center rounded-[2px] border-[1.5px] border-[#141413] bg-[#FFFDF8] text-[#141413]"
                >
                  <Timer className="h-3.5 w-3.5 text-[#E11D48]" />
                </span>
                <p className="text-xs sm:text-sm leading-snug text-[#141413]">
                  <strong className="font-bold">Keep trying until 0s.</strong> Wrong guesses don&apos;t end the round—adjust and lock an answer before the{' '}
                  <span className="font-mono-tabular font-semibold text-[#E11D48]">25s</span> clock runs out.
                </p>
              </li>
            </ol>

            <button
              type="button"
              onClick={onClose}
              className="mt-5 w-full rounded-[3px] bg-[#141413] px-4 py-2.5 text-sm font-bold text-[#FFFDF8] border-2 border-[#141413] shadow-[3px_3px_0_#E11D48] hover:bg-[#222220] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_#E11D48] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] transition-all cursor-pointer"
            >
              Start Diving
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
