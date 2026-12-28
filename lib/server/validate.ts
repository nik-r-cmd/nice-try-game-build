import { DECK_IDS, LANGUAGES, MAX_NAME_CHARS, MAX_PLAYERS, MIN_PLAYERS, type DeckId, type Lang } from '@/lib/game/types'
import { GameError } from './errors'

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  try {
    const body = await req.json()
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('not an object')
    return body as Record<string, unknown>
  } catch {
    throw new GameError('invalid')
  }
}

export function parseNewMatch(body: Record<string, unknown>) {
  const { names, language, deckId } = body
  const daily = body.daily === true
  if (!Array.isArray(names)) throw new GameError('invalid')
  const cleaned = names
    .map((n) => (typeof n === 'string' ? n.replace(/[^\p{L}\p{N} ._'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, MAX_NAME_CHARS) : ''))
    .filter(Boolean)
  if (daily) cleaned.splice(0, cleaned.length, cleaned[0] ?? 'You')
  const unique = new Set(cleaned.map((n) => n.toLowerCase()))
  if (cleaned.length < MIN_PLAYERS || cleaned.length > MAX_PLAYERS || unique.size !== cleaned.length) {
    throw new GameError('invalid')
  }
  if (typeof language !== 'string' || !(LANGUAGES as readonly string[]).includes(language)) throw new GameError('invalid')
  if (typeof deckId !== 'string' || !(DECK_IDS as readonly string[]).includes(deckId)) throw new GameError('invalid')
  return { names: cleaned, language: language as Lang, deckId: deckId as DeckId, daily }
}

export function parseText(value: unknown, maxChars: number, { allowEmpty }: { allowEmpty: boolean }) {
  if (value === undefined || value === null) value = ''
  if (typeof value !== 'string') throw new GameError('invalid')
  const text = value.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim()
  if (text.length > maxChars) throw new GameError('invalid')
  if (!allowEmpty && !text) throw new GameError('invalid')
  return text
}
