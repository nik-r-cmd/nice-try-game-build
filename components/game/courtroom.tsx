'use client'

import { Flag, Volume2 } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { honk } from '@/lib/client/music'
import { cn } from '@/lib/utils'
import { MAX_REPLY_CHARS, type PublicMatch } from '@/lib/game/types'
import type { Voice } from '@/hooks/use-voice'
import { Bhonpu } from './bhonpu'
import { FuseTimer } from './fuse-timer'
import { MicButton } from './mic-button'
import { PixelButton, PixelHeart, SpeechBubble } from './pixel'

const REPLY_SECONDS = 25

function repeats(a: string, b = '') {
  const plain = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
  const [x, y] = [plain(a), plain(b)]
  return !!x && !!y && (x.includes(y) || y.includes(x))
}

export function Courtroom({
  match,
  voice,
  busy,
  onReply,
  onVote,
  onFlag,
  onError,
}: {
  match: PublicMatch
  voice: Voice
  busy: boolean
  onReply: (text: string) => void
  onVote: (forgiven: boolean) => void
  onFlag: (lineId: string) => void
  onError: (message: string) => void
}) {
  const { current } = match
  const line = current.lines.at(-1)
  const [text, setText] = useState('')
  const [readyLineId, setReadyLineId] = useState<string | null>(null)
  const ready = !!line && readyLineId === line.id
  const [micActive, setMicActive] = useState(false)
  const playedRef = useRef<string | null>(null)
  const { play } = voice

  useEffect(() => {
    if (!line || playedRef.current === line.id) return
    playedRef.current = line.id
    const lineId = line.id
    if (!line.hasAudio) {
      setReadyLineId(lineId)
      return
    }
    play(`/api/audio/${lineId}`).then(() => setReadyLineId(lineId))
  }, [line, play])

  const submit = () => {
    if (busy || micActive) return
    voice.stop()
    honk()
    onReply(text.trim())
    setText('')
  }

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== 'Enter' || e.shiftKey) return
    if (e.nativeEvent.isComposing || e.keyCode === 229) return
    e.preventDefault()
    submit()
  }

  const lastReply = [...current.conversation].reverse().find((c) => c.speaker === 'player')
  const flagged = line ? match.flaggedLineIds.includes(line.id) : false
  const voting = current.phase === 'voting'

  return (
    <div className="flex flex-1 flex-col gap-4 px-4 py-4">
      <div className="flex items-center justify-between">
        <p className="max-w-[60%] truncate font-display text-xs uppercase">On trial: {current.playerName}</p>
        <div className="flex items-center gap-1" aria-label={`${current.maxReplies - current.replies} replies left`}>
          {Array.from({ length: current.maxReplies }, (_, i) => (
            <PixelHeart key={i} full={i < current.maxReplies - current.replies} />
          ))}
        </div>
      </div>

      <Bhonpu
        anger={line?.anger ?? 40}
        mood={line?.mood ?? 'angry'}
        mouth={voice.mouth}
        speaking={voice.speaking}
        size={voting ? 'md' : 'lg'}
        className="py-3"
      />

      {line && (
        <SpeechBubble className="mt-2">
          <p className="text-pretty text-lg leading-relaxed" aria-live="polite">
            {line.text}
          </p>
          {line.hasAudio && (
            <div className="mt-2 flex items-center justify-between">
              <button
                type="button"
                disabled={micActive}
                onClick={() => {
                  voice.unlock()
                  play(`/api/audio/${line.id}`).then(() => setReadyLineId(line.id))
                }}
                className="flex items-center gap-1 text-xs underline underline-offset-2"
              >
                <Volume2 className="size-3" aria-hidden="true" /> Say it again
              </button>
              <button
                type="button"
                disabled={flagged}
                onClick={() => onFlag(line.id)}
                className="flex items-center gap-1 text-xs text-muted-foreground underline underline-offset-2 hover:text-chilli disabled:no-underline"
              >
                <Flag className="size-3" aria-hidden="true" />
                {flagged ? 'Thanks, noted' : 'That sounded wrong'}
              </button>
            </div>
          )}
        </SpeechBubble>
      )}

      {lastReply && !voting && (
        <p className="self-end pixel-box max-w-[85%] bg-teal px-3 py-2 text-base leading-relaxed text-cream">
          {lastReply.text || '(stared in silence)'}
        </p>
      )}

      {voting ? (
        <VerdictPanel
          match={match}
          ready={ready || !voice.speaking}
          busy={busy}
          onVote={(forgiven) => {
            voice.stop()
            onVote(forgiven)
          }}
        />
      ) : (
        <div className="mt-auto flex flex-col gap-3">
          <p className="text-center text-sm font-bold" role="status">
            {!ready
              ? 'Listen to Bhonpu...'
              : micActive
                ? 'Say your excuse, then tap Stop'
                : text
                  ? 'Now hit the red button'
                  : 'Your turn: tap Speak or type your excuse'}
          </p>
          <FuseTimer key={current.replies} seconds={REPLY_SECONDS} running={ready && !busy && !micActive} onExpire={submit} />
          <label htmlFor="reply" className="sr-only">
            Your excuse
          </label>
          <textarea
            id="reply"
            value={text}
            maxLength={MAX_REPLY_CHARS}
            rows={2}
            disabled={busy}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={busy ? 'Bhonpu is fuming...' : 'Talk your way out...'}
            className="pixel-box resize-none bg-muted px-3 py-2 text-base leading-relaxed text-ink placeholder:text-muted-foreground focus:outline-4 focus:outline-teal disabled:opacity-60"
          />
          <p className="-mt-2 text-right text-xs text-muted-foreground">
            {micActive ? 'Fuse paused while you speak' : `${text.length}/${MAX_REPLY_CHARS}`}
          </p>
          <div className="flex items-stretch gap-4 pb-2">
            <div className="flex" onPointerDownCapture={voice.stop}>
            <MicButton
              matchId={match.id}
              disabled={busy}
              onText={(t) => setText((prev) => `${prev} ${t}`.trim().slice(0, MAX_REPLY_CHARS))}
              onError={onError}
              onActive={setMicActive}
            />
            </div>
            <PixelButton onClick={submit} disabled={busy || micActive} className="flex-1">
              {busy ? 'Wait...' : current.replies + 1 === current.maxReplies ? 'Final excuse' : 'Defend'}
            </PixelButton>
          </div>
        </div>
      )}
    </div>
  )
}

function VerdictPanel({
  match,
  ready,
  busy,
  onVote,
}: {
  match: PublicMatch
  ready: boolean
  busy: boolean
  onVote: (forgiven: boolean) => void
}) {
  const [stamp, setStamp] = useState<boolean | null>(null)
  const verdict = match.current.verdict
  const line = match.current.lines.at(-1)

  const vote = (forgiven: boolean) => {
    if (stamp !== null || busy) return
    setStamp(forgiven)
    honk(!forgiven)
    window.setTimeout(() => onVote(forgiven), 1100)
  }

  return (
    <section className="mt-auto flex flex-col gap-4 pb-2" aria-labelledby="verdict-heading">
      {verdict && ready && (
        <div className="flex flex-col items-center gap-4">
          <p id="verdict-heading" className="font-display text-xs uppercase">
            {"Bhonpu's lie detector says"}
          </p>
          <div
            className={cn(
              'pixel-box animate-stamp px-5 py-2 font-display text-2xl font-bold uppercase',
              verdict.forgiven ? 'bg-teal text-cream' : 'bg-chilli text-cream',
            )}
          >
            {verdict.odds === null
              ? 'Detector broke. You decide'
              : `${verdict.forgiven ? 'Forgiven' : 'Cooked'} · ${verdict.odds}%`}
          </div>
          {match.current.roast && !repeats(match.current.roast, line?.text) && (
            <p className="animate-pop-in text-pretty text-center text-base italic leading-relaxed">
              {`"${match.current.roast}"`}
            </p>
          )}
        </div>
      )}

      {match.players.length === 1 && verdict && verdict.odds !== null ? (
        <PixelButton size="lg" disabled={busy || !ready} onClick={() => onVote(verdict.forgiven)}>
          {match.daily !== null ? 'See my result' : 'Next case'}
        </PixelButton>
      ) : (
      <>
      <p className="text-center font-display text-sm font-bold uppercase">The room decides</p>
      <div className="relative flex gap-4">
        <PixelButton
          variant="teal"
          size="lg"
          className="flex-1"
          disabled={busy || stamp !== null}
          onClick={() => vote(true)}
        >
          Forgiven
        </PixelButton>
        <PixelButton size="lg" className="flex-1" disabled={busy || stamp !== null} onClick={() => vote(false)}>
          Cooked
        </PixelButton>
        {stamp !== null && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center" role="status">
            <span
              className={cn(
                'pixel-box animate-stamp px-6 py-3 font-display text-3xl font-bold uppercase',
                stamp ? 'bg-teal text-cream' : 'bg-chilli text-cream',
              )}
            >
              {stamp ? 'Forgiven!' : 'Cooked!'}
            </span>
          </div>
        )}
      </div>
      </>
      )}
    </section>
  )
}
