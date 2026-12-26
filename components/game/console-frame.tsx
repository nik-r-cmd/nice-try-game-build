import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function ConsoleFrame({ children, shake }: { children: ReactNode; shake?: number }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-ink sm:p-6">
      <div className="flex h-dvh w-full max-w-md flex-col bg-marigold p-3 sm:h-[min(880px,calc(100dvh-3rem))] sm:p-4 sm:pixel-box">
        <div className="flex items-center justify-between px-1 pb-2">
          <span className="font-display text-xs font-bold uppercase tracking-widest text-ink">Nice Try</span>
          <span className="flex items-center gap-1.5 font-display text-[10px] uppercase text-ink">
            <span className="size-2 bg-chilli" aria-hidden="true" />
            Court in session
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
          <div className="relative flex min-h-0 flex-1 flex-col overflow-y-auto">{children}</div>
        </main>
        <footer className="px-1 pt-3 text-center text-xs text-ink">Voices are AI-generated. Built with Sarvam.</footer>
      </div>
    </div>
  )
}
