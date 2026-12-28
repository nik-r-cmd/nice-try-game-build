'use client'

import { useState } from 'react'
import type { PublicMatch } from '@/lib/game/types'
import { AccusePanel } from './accuse-panel'
import { Bhonpu } from './bhonpu'
import { PixelButton } from './pixel'
import { Scoreboard } from './scoreboard'

export function Handoff({
  match,
  busy,
  onStart,
  onAccuse,
  onError,
}: {
  match: PublicMatch
  busy: boolean
  onStart: (useAccusation: boolean) => void
  onAccuse: (text: string) => Promise<boolean>
  onError: (message: string) => void
}) {
  const [accusing, setAccusing] = useState(false)
  const name = match.current.playerName
  const solo = match.players.length === 1

  if (accusing) {
    return (
      <AccusePanel
        matchId={match.id}
        accusedName={name}
        busy={busy}
        onCancel={() => setAccusing(false)}
        onError={onError}
        onSubmit={async (text) => {
          if (await onAccuse(text)) setAccusing(false)
        }}
      />
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-5 px-4 py-5">
      <p className="text-center font-display text-xs uppercase">
        {match.daily !== null
          ? `Today's case #${match.daily} · one excuse only`
          : `Round ${match.round}/${match.totalRounds} · Turn ${match.turnNumber}/${match.totalTurns}`}
      </p>

      <div className="flex flex-col items-center gap-2 text-center">
        <p className="font-display text-sm uppercase">{solo ? 'On trial' : 'Pass the phone to'}</p>
        <h1 className="break-all font-display text-4xl font-bold uppercase leading-none text-chilli sm:text-5xl">
          {name}
        </h1>
      </div>

      <Bhonpu anger={match.current.hasAccusation ? 65 : 40} mood="angry" size="md" />

      {match.current.hasAccusation ? (
        <div className="flex flex-col gap-4">
          <p className="pixel-box bg-ink px-4 py-3 text-center text-base leading-relaxed text-cream">
            A friend snitched on you, {name}. Bhonpu has a tip. Face it, or play it safe with the deck.
          </p>
          <PixelButton size="lg" disabled={busy} onClick={() => onStart(true)}>
            {busy ? 'Bhonpu is warming up...' : 'Face the tip'}
          </PixelButton>
          <PixelButton variant="cream" disabled={busy} onClick={() => onStart(false)}>
            Skip it, use the deck
          </PixelButton>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <p className="text-center text-sm">Tap the button, listen to the accusation, then defend yourself.</p>
          <PixelButton size="lg" disabled={busy} onClick={() => onStart(false)}>
            {busy ? 'Bhonpu is warming up...' : solo ? 'Accuse me' : `I'm ${name}. Accuse me.`}
          </PixelButton>
          {!solo && match.daily === null && (
            <>
          <PixelButton variant="cream" disabled={busy} onClick={() => setAccusing(true)}>
            Accuse {name} first
          </PixelButton>
          <p className="text-center text-sm leading-relaxed text-muted-foreground">
            {`Not ${name}? Tap "Accuse" to feed Bhonpu a secret before you pass the phone.`}
          </p>
            </>
          )}
        </div>
      )}

      <Scoreboard players={match.players} current={name} className="mt-auto" />
    </div>
  )
}
