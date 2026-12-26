'use client'

import { useState } from 'react'
import { MAX_ACCUSATION_CHARS } from '@/lib/game/types'
import { MicButton } from './mic-button'
import { PixelButton } from './pixel'

export function AccusePanel({
  matchId,
  accusedName,
  busy,
  onSubmit,
  onCancel,
  onError,
}: {
  matchId: string
  accusedName: string
  busy: boolean
  onSubmit: (text: string) => void
  onCancel: () => void
  onError: (message: string) => void
}) {
  const [text, setText] = useState('')
  const trimmed = text.trim()

  return (
    <section className="flex animate-pop-in flex-col gap-3 px-4 py-5" aria-labelledby="accuse-heading">
      <h2 id="accuse-heading" className="font-display text-lg font-bold uppercase text-chilli">
        Snitch on {accusedName}
      </h2>
      <p className="text-base leading-relaxed">
        {`Don't let ${accusedName} see this. Tell Bhonpu what they really did. Keep it funny, not cruel. Bhonpu will turn it into a roast.`}
      </p>
      <label htmlFor="accusation" className="sr-only">
        Accusation
      </label>
      <textarea
        id="accusation"
        value={text}
        maxLength={MAX_ACCUSATION_CHARS}
        rows={3}
        placeholder="Ate the last samosa and blamed the dog."
        onChange={(e) => setText(e.target.value)}
        className="pixel-box resize-none bg-muted px-3 py-2 text-base leading-relaxed text-ink placeholder:text-muted-foreground focus:outline-4 focus:outline-teal"
      />
      <div className="flex items-center justify-between gap-3">
        <MicButton
          matchId={matchId}
          disabled={busy}
          onText={(t) => setText((prev) => `${prev} ${t}`.trim().slice(0, MAX_ACCUSATION_CHARS))}
          onError={onError}
        />
        <span className="text-sm tabular-nums text-muted-foreground">
          {text.length}/{MAX_ACCUSATION_CHARS}
        </span>
      </div>
      <div className="mt-3 flex gap-4">
        <PixelButton variant="cream" onClick={onCancel} disabled={busy} className="flex-1">
          Cancel
        </PixelButton>
        <PixelButton onClick={() => onSubmit(trimmed)} disabled={busy || !trimmed} className="flex-1">
          {busy ? 'Honking...' : 'Snitch'}
        </PixelButton>
      </div>
    </section>
  )
}
