'use client'

import { useEffect, useState } from 'react'
import { saveDaily, shareText, type DailyResult } from '@/lib/client/daily'
import type { PublicMatch } from '@/lib/game/types'
import { Bhonpu } from './bhonpu'
import { PixelButton } from './pixel'

export function DailyVerdict({ match, onHome }: { match: PublicMatch; onHome: () => void }) {
  const [result, setResult] = useState<DailyResult | null>(null)
  const [copied, setCopied] = useState(false)
  const player = match.players[0]

  useEffect(() => {
    if (match.daily !== null) setResult(saveDaily(match.daily, player.odds || null, player.score > 0))
  }, [match.daily, player.odds, player.score])

  if (!result) return null
  const text = shareText(result)

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ text })
      else {
        await navigator.clipboard.writeText(text)
        setCopied(true)
      }
    } catch {}
  }

  return (
    <div className="flex flex-1 flex-col items-center gap-4 px-4 py-5">
      <Bhonpu anger={result.forgiven ? 15 : 90} mood={result.forgiven ? 'happy' : 'angry'} size="md" />
      <h1 className="text-center font-display text-2xl font-bold uppercase text-chilli">Today&apos;s case is closed</h1>
      <p className="pixel-box w-full whitespace-pre-line bg-muted px-4 py-3 text-center text-base leading-relaxed">{text}</p>
      <p className="text-center text-sm">Send it to the group. See who lies better. New case at midnight.</p>
      <PixelButton size="lg" onClick={share} className="mt-auto w-full">
        {copied ? 'Copied. Paste it!' : 'Share my result'}
      </PixelButton>
      <PixelButton variant="cream" onClick={onHome} className="mb-2 w-full">
        Play with friends
      </PixelButton>
    </div>
  )
}
