import { DECKS } from './decks'
import { DECK_IDS } from './types'

const DAY = 86_400_000
const IST = 5.5 * 60 * 60 * 1000
const FIRST_DAY = Date.UTC(2026, 11, 28) / DAY

/** Case #1 is 28 December 2026; a new one starts at midnight in India. */
export function dayNumber(now = Date.now()) {
  return Math.floor((now + IST) / DAY) - FIRST_DAY + 1
}

/** The same accusation for everyone on a given day. */
export function todaysOpener(day: number) {
  const all = DECK_IDS.flatMap((deckId) => DECKS[deckId].openers.map((_, index) => ({ deckId, index })))
  const i = (((day - 1) * 13 + 3) % all.length + all.length) % all.length
  return all[i]
}
