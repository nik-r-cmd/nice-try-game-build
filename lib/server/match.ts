import { randomUUID } from 'node:crypto'
import { and, eq, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { lines, matches, ttsCache } from '@/lib/db/schema'
import { dayNumber } from '@/lib/game/daily'
import { DECKS } from '@/lib/game/decks'
import {
  DECK_IDS,
  MAX_REPLIES,
  ROUNDS,
  type DeckId,
  type Lang,
  type MatchState,
  type Mood,
  type PublicMatch,
  type SpokenLine,
  type TurnState,
} from '@/lib/game/types'
import { textToSpeech, translate } from '@/lib/sarvam'
import { GameError } from './errors'

const BUSY_MS = 90_000

export function freshTurn(): TurnState {
  return {
    phase: 'handoff',
    accusation: null,
    opener: null,
    conversation: [],
    lines: [],
    replies: 0,
    dictations: 0,
    accuseAttempts: 0,
    verdict: null,
    roast: null,
  }
}

export function totalTurns(state: MatchState) {
  return state.daily ? 1 : state.players.length * ROUNDS
}

export function maxReplies(state: MatchState) {
  return state.daily ? 1 : MAX_REPLIES
}

export function currentPlayerIndex(state: MatchState) {
  return state.turnIndex % state.players.length
}

export function currentRound(state: MatchState) {
  return Math.floor(state.turnIndex / state.players.length) + 1
}

function ranking(state: MatchState) {
  return state.players
    .map((p) => ({ name: p.name, score: p.score, odds: Math.round(p.oddsTotal * 100) }))
    .sort((a, b) => b.score - a.score || b.odds - a.odds)
}

export function toPublic(id: string, state: MatchState): PublicMatch {
  const player = state.players[currentPlayerIndex(state)]
  return {
    id,
    status: state.status,
    language: state.language,
    deckId: state.deckId,
    daily: state.daily ?? null,
    round: state.daily ? 1 : Math.min(currentRound(state), ROUNDS),
    totalRounds: state.daily ? 1 : ROUNDS,
    turnNumber: Math.min(state.turnIndex + 1, totalTurns(state)),
    totalTurns: totalTurns(state),
    players: state.players.map((p) => ({ name: p.name, score: p.score, odds: Math.round(p.oddsTotal * 100) })),
    current: {
      playerName: player.name,
      phase: state.turn.phase,
      hasAccusation: Boolean(state.turn.accusation),
      replies: state.turn.replies,
      maxReplies: maxReplies(state),
      conversation: state.turn.conversation,
      lines: state.turn.lines,
      verdict: state.turn.verdict && {
        forgiven: state.turn.verdict.forgiven,
        odds: state.turn.verdict.odds === null ? null : Math.round(state.turn.verdict.odds * 100),
      },
      roast: state.turn.roast,
    },
    podium: state.status === 'finished' ? ranking(state) : null,
    flaggedLineIds: state.flaggedLineIds,
  }
}

export async function createMatch(visitorId: string, names: string[], language: Lang, deckId: DeckId, daily = false) {
  const id = randomUUID()
  const state: MatchState = {
    version: 1,
    busyUntil: null,
    status: 'playing',
    language,
    deckId,
    players: names.map((name) => ({ name, score: 0, oddsTotal: 0 })),
    turnIndex: 0,
    usedOpeners: [],
    flaggedLineIds: [],
    turn: freshTurn(),
    ...(daily && { daily: dayNumber() }),
  }
  await db.insert(matches).values({ id, visitorId, state })
  return { id, state }
}

export async function loadOwned(id: string, visitorId: string) {
  if (!/^[0-9a-f-]{36}$/.test(id)) throw new GameError('not_found', 404)
  const [row] = await db.select().from(matches).where(and(eq(matches.id, id), eq(matches.visitorId, visitorId)))
  if (!row) throw new GameError('not_found', 404)
  return row.state
}

async function writeIfVersion(id: string, expectedVersion: number, next: MatchState) {
  const updated = await db
    .update(matches)
    .set({ state: next, updatedAt: new Date() })
    .where(and(eq(matches.id, id), sql`(${matches.state}->>'version')::int = ${expectedVersion}`))
    .returning({ id: matches.id })
  return updated.length > 0
}

/**
 * Claims the match so only one paid operation runs at a time, then commits the result.
 * If the work throws, the claim is released and state is left unchanged so the player can retry.
 */
export async function withClaim(
  id: string,
  visitorId: string,
  work: (state: MatchState) => Promise<MatchState>,
): Promise<MatchState> {
  const state = await loadOwned(id, visitorId)
  if (state.busyUntil && state.busyUntil > Date.now()) throw new GameError('busy', 409)
  const claimed: MatchState = { ...state, version: state.version + 1, busyUntil: Date.now() + BUSY_MS }
  if (!(await writeIfVersion(id, state.version, claimed))) throw new GameError('busy', 409)

  let result: MatchState
  try {
    result = await work(structuredClone(claimed))
  } catch (err) {
    await writeIfVersion(id, claimed.version, { ...claimed, version: claimed.version + 1, busyUntil: null })
    throw err
  }
  const committed: MatchState = { ...result, version: claimed.version + 1, busyUntil: null }
  if (!(await writeIfVersion(id, claimed.version, committed))) throw new GameError('busy', 409)
  return committed
}

export function pickOpener(state: MatchState): { deckId: DeckId; index: number } {
  const mixDecks = currentRound(state) >= 2 && state.players.length >= 5
  const pool = (deckIds: readonly DeckId[]) =>
    deckIds.flatMap((deckId) =>
      DECKS[deckId].openers.map((_, index) => ({ deckId, index })).filter((o) => !state.usedOpeners.includes(`${o.deckId}:${o.index}`)),
    )
  let candidates = pool(mixDecks ? DECK_IDS : [state.deckId])
  if (candidates.length === 0) candidates = pool(DECK_IDS)
  return candidates[Math.floor(Math.random() * candidates.length)]
}

async function storeLine(
  matchId: string,
  text: string,
  mood: Mood,
  anger: number,
  lang: Lang,
  audio: { audio: string; requestId: string | null } | null,
): Promise<SpokenLine> {
  const id = randomUUID()
  await db.insert(lines).values({
    id,
    matchId,
    text,
    mood,
    language: lang,
    audio: audio?.audio ?? null,
    requestId: audio?.requestId ?? null,
  })
  return { id, text, mood, anger, hasAudio: Boolean(audio) }
}

async function speakSafely(text: string, mood: Mood, lang: Lang) {
  try {
    return await textToSpeech(text, mood, lang)
  } catch (err) {
    console.error('[nice-try] text-to-speech failed, continuing with text only:', err)
    return null
  }
}

export async function speakNewLine(matchId: string, text: string, mood: Mood, anger: number, lang: Lang) {
  const audio = await speakSafely(text, mood, lang)
  return storeLine(matchId, text, mood, anger, lang, audio)
}

export async function speakDeckOpener(matchId: string, deckId: DeckId, index: number, lang: Lang) {
  const cacheKey = `${deckId}:${index}:${lang}:casual`
  const [cached] = await db.select().from(ttsCache).where(eq(ttsCache.cacheKey, cacheKey))
  if (cached) {
    return storeLine(matchId, cached.text, 'angry', 85, lang, { audio: cached.audio, requestId: cached.requestId })
  }
  const text = await translate(DECKS[deckId].openers[index], lang)
  const audio = await speakSafely(text, 'angry', lang)
  if (audio) {
    await db
      .insert(ttsCache)
      .values({ cacheKey, audio: audio.audio, requestId: audio.requestId, text })
      .onConflictDoNothing()
  }
  return storeLine(matchId, text, 'angry', 85, lang, audio)
}
