'use client'

import { X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import useSWR from 'swr'
import { api, ApiError, postJson } from '@/lib/client/api'
import type { PublicMatch } from '@/lib/game/types'
import { honk, setDuck, setTune } from '@/lib/client/music'
import { useVoice } from '@/hooks/use-voice'
import { Bhonpu } from './bhonpu'
import { ConsoleFrame } from './console-frame'
import { Courtroom } from './courtroom'
import { DailyVerdict } from './daily-result'
import { Handoff } from './handoff'
import { Lobby, type LobbySettings } from './lobby'
import { PixelButton } from './pixel'
import { HowToPlay } from './how-to-play'
import { Podium } from './podium'

const STORAGE_KEY = 'nice-try-match'

type MatchResponse = { match: PublicMatch }

const DEFAULT_SETTINGS: LobbySettings = { names: [''], language: 'en-IN', deckId: 'exes' }

export function Game() {
  const [matchId, setMatchId] = useState<string | null>(null)
  const [settings, setSettings] = useState<LobbySettings>(DEFAULT_SETTINGS)
  const [busy, setBusy] = useState(false)
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [shake, setShake] = useState(0)
  const voice = useVoice()
  const [leaving, setLeaving] = useState(false)
  const [guide, setGuide] = useState(false)

  useEffect(() => {
    try {
      if (!localStorage.getItem('nice-try:seen-guide')) setGuide(true)
    } catch {
      setGuide(true)
    }
  }, [])

  const closeGuide = () => {
    setGuide(false)
    try {
      localStorage.setItem('nice-try:seen-guide', '1')
    } catch {}
  }

  useEffect(() => {
    setMatchId(sessionStorage.getItem(STORAGE_KEY))
  }, [])

  const { data, mutate } = useSWR<MatchResponse>(matchId ? `/api/match/${matchId}` : null, (url: string) => api(url), {
    revalidateOnFocus: false,
    shouldRetryOnError: false,
    onError: (err) => {
      if (err instanceof ApiError && (err.status === 404 || err.code === 'not_found')) {
        sessionStorage.removeItem(STORAGE_KEY)
        setMatchId(null)
      }
    },
  })
  const match = data?.match

  const run = useCallback(
    async (action: () => Promise<MatchResponse>) => {
      setBusy(true)
      setError(null)
      try {
        const res = await action()
        await mutate(res, { revalidate: false })
        return true
      } catch (err) {
        setError(err instanceof Error ? err.message : 'My horn choked on that one. Give it another go.')
        return false
      } finally {
        setBusy(false)
      }
    },
    [mutate],
  )

  const startMatch = async (next: LobbySettings) => {
    voice.unlock()
    honk()
    setStarting(true)
    setSettings({ names: next.daily ? settings.names : next.names, language: next.language, deckId: next.deckId })
    setBusy(true)
    setError(null)
    try {
      let res = await postJson('/api/match', next)
      // playing alone there is nobody to pass the phone to, so go straight to the accusation
      if (res.match.players.length === 1) {
        res = await postJson(`/api/match/${res.match.id}/start`, { useAccusation: false }).catch(() => res)
      }
      sessionStorage.setItem(STORAGE_KEY, res.match.id)
      setMatchId(res.match.id)
      await mutate(res, { revalidate: false })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'My horn choked on that one.')
    } finally {
      setBusy(false)
      setStarting(false)
    }
  }

  const playAgain = () => {
    voice.stop()
    if (match && match.daily === null) setSettings((s) => ({ ...s, names: match.players.map((p) => p.name) }))
    sessionStorage.removeItem(STORAGE_KEY)
    setMatchId(null)
    setError(null)
    setLeaving(false)
  }

  const id = match?.id

  const tune = match?.status === 'finished' ? 'podium' : match && match.current.phase !== 'handoff' ? 'trial' : 'lobby'
  useEffect(() => setTune(tune), [tune])
  useEffect(() => setDuck(voice.speaking), [voice.speaking])

  return (
    <ConsoleFrame
      shake={shake}
      onHome={matchId ? () => (match?.status === 'finished' || !match ? playAgain() : setLeaving(true)) : undefined}
    >
      {error && (
        <div role="alert" className="sticky top-0 z-20 flex items-start gap-3 bg-ink px-4 py-3 text-cream">
          <p className="flex-1 text-base leading-relaxed">
            <span className="font-display text-xs font-bold uppercase text-marigold">Bhonpu says: </span>
            {error}
          </p>
          <button type="button" onClick={() => setError(null)} aria-label="Dismiss message" className="p-1">
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {leaving && (
        <div role="alertdialog" aria-labelledby="leave-heading" className="absolute inset-0 z-30 flex flex-col justify-center gap-4 bg-cream px-6">
          <h2 id="leave-heading" className="text-center font-display text-xl font-bold uppercase text-chilli">
            Leave the court?
          </h2>
          <p className="text-center text-base">This match ends and the scores are gone.</p>
          <PixelButton size="lg" onClick={() => setLeaving(false)}>
            Keep playing
          </PixelButton>
          <PixelButton variant="cream" onClick={playAgain}>
            Go home
          </PixelButton>
        </div>
      )}

      {guide ? (
        <HowToPlay onClose={closeGuide} />
      ) : starting ? (
        <Summoning />
      ) : matchId && !match ? (
        <p className="m-auto animate-blink font-display text-sm uppercase">Loading the courtroom...</p>
      ) : !match ? (
        <Lobby onHelp={() => setGuide(true)} initial={settings} busy={busy} onStart={startMatch} />
      ) : match.status === 'finished' && match.daily !== null ? (
        <DailyVerdict match={match} onHome={playAgain} />
      ) : match.status === 'finished' ? (
        <Podium match={match} onPlayAgain={playAgain} />
      ) : match.current.phase === 'handoff' ? (
        <Handoff
          key={`h-${match.turnNumber}`}
          match={match}
          busy={busy}
          onError={setError}
          onStart={(useAccusation) => {
            voice.unlock()
            honk()
            run(() => postJson(`/api/match/${id}/start`, { useAccusation }))
          }}
          onAccuse={(text) => run(() => postJson(`/api/match/${id}/accuse`, { text }))}
        />
      ) : (
        <Courtroom
          key={`c-${match.turnNumber}`}
          match={match}
          voice={voice}
          busy={busy}
          onError={setError}
          onReply={(text) => run(() => postJson(`/api/match/${id}/reply`, { text }))}
          onVote={(forgiven) => {
            setShake((s) => s + 1)
            run(() => postJson(`/api/match/${id}/vote`, { forgiven }))
          }}
          onFlag={(lineId) => run(() => postJson(`/api/match/${id}/flag`, { lineId }))}
        />
      )}
    </ConsoleFrame>
  )
}

function Summoning() {
  return (
    <div className="m-auto flex flex-col items-center gap-6 px-6 text-center" role="status">
      <Bhonpu anger={75} mood="shout" size="lg" />
      <p className="font-display text-sm font-bold uppercase">Bhonpu is reading your charges...</p>
    </div>
  )
}
