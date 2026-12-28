'use client'

import { Plus, Volume2, X } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { DECK_LABELS, LANGUAGE_LABELS } from '@/lib/game/deck-names'
import { DECK_IDS, LANGUAGES, MAX_NAME_CHARS, MAX_PLAYERS, MIN_PLAYERS, type DeckId, type Lang } from '@/lib/game/types'
import { Bhonpu } from './bhonpu'
import { DailyCard } from './daily-card'
import { PixelButton } from './pixel'
import { Avatar, DeckIcon } from './sprites'

export interface LobbySettings {
  names: string[]
  language: Lang
  deckId: DeckId
  daily?: boolean
}

export function Lobby({
  onHelp,
  initial,
  busy,
  onStart,
}: {
  onHelp: () => void
  initial: LobbySettings
  busy: boolean
  onStart: (settings: LobbySettings) => void
}) {
  const [names, setNames] = useState(initial.names)
  const [language, setLanguage] = useState<Lang>(initial.language)
  const [deckId, setDeckId] = useState<DeckId>(initial.deckId)

  // one tap into the daily case, no setup
  const playDaily = () => onStart({ names: cleaned.slice(0, 1), language, deckId, daily: true })
  const [step, setStep] = useState<'home' | 'names' | 'deck'>('home')
  const cleaned = names.map((n) => n.trim()).filter(Boolean)
  const duplicate = new Set(cleaned.map((n) => n.toLowerCase())).size !== cleaned.length
  const ready = cleaned.length >= MIN_PLAYERS && !duplicate

  return (
    <div className="flex flex-1 flex-col gap-6 px-4 py-5">
      {step === 'home' && (
        <>
      <header className="flex flex-col gap-3">
        <div className="flex items-center gap-4">
          <Bhonpu anger={35} mood="happy" size="sm" />
          <h1 className="font-display text-3xl font-bold uppercase leading-none text-chilli">Nice Try</h1>
        </div>
        <p className="text-pretty text-base leading-relaxed">
          {"I'm Bhonpu, the pettiest horn in India. I accuse. You talk your way out. "}
          <span className="font-bold text-teal">FORGIVEN</span> or <span className="font-bold text-chilli">COOKED</span>?
        </p>
      </header>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 flex items-center gap-2 font-display text-sm font-bold uppercase">
          <Volume2 className="size-4" aria-hidden="true" /> Bhonpu speaks
        </legend>
        <div className="pixel-box grid grid-cols-5">
          {LANGUAGES.map((lang) => (
            <label
              key={lang}
              className={cn(
                'flex cursor-pointer items-center justify-center px-1 py-2 text-center text-sm has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-teal',
                language === lang ? 'bg-ink text-cream' : 'bg-cream text-ink',
              )}
            >
              <input
                type="radio"
                name="language"
                value={lang}
                checked={language === lang}
                onChange={() => setLanguage(lang)}
                className="sr-only"
              />
              {LANGUAGE_LABELS[lang]}
            </label>
          ))}
        </div>
      </fieldset>

      <DailyCard busy={busy} onPlay={playDaily} />

      <div className="mt-auto flex flex-col gap-5 pb-2">
        <PixelButton variant="teal" disabled={busy} onClick={() => setStep('names')}>
          Party mode
        </PixelButton>
        <PixelButton variant="cream" onClick={onHelp}>
          How to play
        </PixelButton>
      </div>
        </>
      )}

      {step === 'names' && (
        <>
          <p className="font-display text-xs uppercase">Step 1 of 2</p>
      <section className="flex flex-col gap-3" aria-labelledby="players-heading">
        <h2 id="players-heading" className="font-display text-sm font-bold uppercase">
          Party mode ({cleaned.length}/{MAX_PLAYERS})
        </h2>
        <ul className="flex flex-col gap-3">
          {names.map((name, i) => (
            <li key={i} className="flex items-center gap-3">
              <Avatar index={i} className="size-9 shrink-0" />
              <label className="sr-only" htmlFor={`player-${i}`}>
                Player {i + 1} name
              </label>
              <input
                id={`player-${i}`}
                value={name}
                maxLength={MAX_NAME_CHARS}
                autoComplete="off"
                placeholder={i === 0 ? 'Your name' : `Player ${i + 1}`}
                enterKeyHint="next"
                autoFocus={i > 0 && i === names.length - 1 && !name}
                onKeyDown={(e) => {
                  if (e.key !== 'Enter' || e.nativeEvent.isComposing) return
                  e.preventDefault()
                  if (name.trim() && i === names.length - 1 && names.length < MAX_PLAYERS) setNames([...names, ''])
                }}
                onChange={(e) => setNames(names.map((n, j) => (j === i ? e.target.value : n)))}
                className="pixel-box min-w-0 flex-1 bg-muted px-3 py-2 text-base text-ink placeholder:text-muted-foreground focus:outline-4 focus:outline-teal"
              />
              {names.length > MIN_PLAYERS && (
                <button
                  type="button"
                  onClick={() => setNames(names.filter((_, j) => j !== i))}
                  className="pixel-box flex size-9 shrink-0 items-center justify-center bg-cream text-ink focus-visible:outline-4 focus-visible:outline-teal"
                  aria-label={`Remove ${name || `player ${i + 1}`}`}
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              )}
            </li>
          ))}
        </ul>
        {names.length < MAX_PLAYERS && (
          <PixelButton
            variant="cream"
            size="sm"
            onClick={() => setNames([...names, ''])}
            className="mt-1 self-start"
          >
            <Plus className="size-4" aria-hidden="true" /> Add a friend
          </PixelButton>
        )}
        {cleaned.length < 2 && <p className="text-sm text-muted-foreground">Solo works too: the lie detector judges you.</p>}
        {duplicate && <p className="text-sm text-chilli">Two people with one name? Suspicious. Make them unique.</p>}
      </section>
        </>
      )}

      {step === 'deck' && (
        <>
          <p className="font-display text-xs uppercase">Step 2 of 2</p>
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 font-display text-sm font-bold uppercase">Pick the deck</legend>
        <div className="grid grid-cols-2 gap-4">
          {DECK_IDS.map((id) => (
            <label
              key={id}
              className={cn(
                'pixel-box flex cursor-pointer flex-col gap-1 px-3 py-2.5 has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-teal',
                deckId === id ? 'bg-marigold text-ink' : 'bg-cream text-ink',
              )}
            >
              <input
                type="radio"
                name="deck"
                value={id}
                checked={deckId === id}
                onChange={() => setDeckId(id)}
                className="sr-only"
              />
              <DeckIcon id={id} className="mb-1 size-10" />
              <span className="font-display text-xs font-bold uppercase leading-snug">{DECK_LABELS[id].name}</span>
              <span className="text-sm leading-snug">{DECK_LABELS[id].tagline}</span>
            </label>
          ))}
        </div>
      </fieldset>
        </>
      )}

      {step !== 'home' && (
        <div className="sticky bottom-0 z-[5] -mx-4 -mb-5 mt-auto flex gap-4 bg-cream px-5 pb-5 pt-3">
          <PixelButton variant="cream" disabled={busy} onClick={() => setStep(step === 'deck' ? 'names' : 'home')}>
            Back
          </PixelButton>
          <PixelButton
            disabled={!ready || busy}
            onClick={() => (step === 'names' ? setStep('deck') : onStart({ names: cleaned, language, deckId }))}
            className="flex-1"
          >
            {step === 'names' ? 'Pick a deck' : 'Open the court'}
          </PixelButton>
        </div>
      )}
    </div>
  )
}
