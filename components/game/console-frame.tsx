'use client'

import { House, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { setMuted, wakeMusic } from '@/lib/client/music'
import { cn } from '@/lib/utils'

export function ConsoleFrame({ children, shake, onHome }: { children: ReactNode; shake?: number; onHome?: () => void }) {
  const [quiet, setQuiet] = useState(false)

  useEffect(() => {
    window.addEventListener('pointerdown', wakeMusic)
    return () => window.removeEventListener('pointerdown', wakeMusic)
  }, [])

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-ink sm:p-6">
      <div className="flex h-dvh w-full max-w-md flex-col bg-teal p-3 sm:h-[min(880px,calc(100dvh-3rem))] sm:p-4 sm:pixel-box">
        <div className="flex items-center justify-between px-1 pb-2">
          {onHome ? (
            <button
              type="button"
              onClick={onHome}
              className="pixel-box flex items-center gap-1.5 bg-cream px-2 py-1 font-display text-xs font-bold uppercase text-ink"
            >
              <House className="size-4" aria-hidden="true" /> Home
            </button>
          ) : (
            <span className="font-display text-xs font-bold uppercase tracking-widest text-marigold">Nice Try</span>
          )}
          <span className="flex items-center gap-1.5 font-display text-[10px] uppercase text-cream">
            <span className="size-2 bg-chilli" aria-hidden="true" />
            Court in session
            <button
              type="button"
              onClick={() => {
                setMuted(!quiet)
                setQuiet(!quiet)
              }}
              aria-label={quiet ? 'Turn music on' : 'Turn music off'}
              aria-pressed={quiet}
              className="ml-1 p-1"
            >
              {quiet ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
            </button>
          </span>
        </div>
        <main
          key={shake}
          className={cn(
            'pixel-box relative flex min-h-0 flex-1 flex-col overflow-hidden bg-cream text-ink',
            shake ? 'animate-shake' : '',
          )}
        >
          <div className="scanlines pointer-events-none absolute inset-0 z-10" aria-hidden="true" />
          <div className="relative flex min-h-0 flex-1 flex-col overflow-y-auto no-scrollbar">{children}</div>
        </main>
        <footer className="px-1 pt-3 text-center text-xs text-cream">Voices are AI-generated. Built with Sarvam.</footer>
      </div>
    </div>
  )
}
