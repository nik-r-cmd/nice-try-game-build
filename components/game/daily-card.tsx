'use client'

import { useEffect, useState } from 'react'
import { readDaily, shareText, type DailyResult } from '@/lib/client/daily'
import { dayNumber } from '@/lib/game/daily'
import { PixelButton } from './pixel'

export function DailyCard({ busy, onPlay }: { busy: boolean; onPlay: () => void }) {
  const [state, setState] = useState<{ day: number; done: DailyResult | null } | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const day = dayNumber()
    const last = readDaily()
    setState({ day, done: last?.day === day ? last : null })
  }, [])

  if (!state) return null
  const { day, done } = state

  return (
    <section className="pixel-box flex flex-col gap-2 bg-marigold px-3 py-3" aria-label="Today's case">
      <p className="flex justify-between font-display text-xs font-bold uppercase">
        <span>Today&apos;s case #{day}</span>
        {done && done.streak > 1 && <span>🔥 {done.streak}</span>}
      </p>
      {done ? (
        <>
          <p className="text-base leading-snug">
            {done.forgiven ? 'Forgiven' : 'Cooked'}
            {done.odds === null ? '' : ` at ${done.odds}%`}. New case at midnight.
          </p>
          <PixelButton
            variant="cream"
            size="sm"
            onClick={() =>
              navigator.clipboard?.writeText(shareText(done)).then(
                () => setCopied(true),
                () => {},
              )
            }
          >
            {copied ? 'Copied' : 'Copy my result'}
          </PixelButton>
        </>
      ) : (
        <>
          <p className="text-base leading-snug">Same accusation for everyone. One excuse. No second chances.</p>
          <PixelButton size="lg" disabled={busy} onClick={onPlay}>
            {busy ? 'Summoning Bhonpu...' : 'Play today’s case'}
          </PixelButton>
        </>
      )}
    </section>
  )
}
