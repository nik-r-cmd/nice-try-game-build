export const LANGUAGES = ['en-IN', 'hi-IN', 'te-IN', 'ta-IN', 'bn-IN', 'mr-IN', 'gu-IN', 'kn-IN', 'pa-IN', 'od-IN'] as const
export type Lang = (typeof LANGUAGES)[number]

export const MOODS = ['angry', 'shout', 'whisper', 'sad', 'happy'] as const
export type Mood = (typeof MOODS)[number]

export const DECK_IDS = ['exes', 'groupchat', 'ghar', 'campus', 'newyear', 'nonsense'] as const
export type DeckId = (typeof DECK_IDS)[number]

export const MAX_REPLIES = 2
export const MAX_REPLY_CHARS = 300
export const MAX_ACCUSATION_CHARS = 150
export const ROUNDS = 2
export const MIN_PLAYERS = 1
export const MAX_PLAYERS = 8
export const MAX_NAME_CHARS = 16

export type Speaker = 'bhonpu' | 'player'

export interface ConversationEntry {
  speaker: Speaker
  text: string
}

export interface SpokenLine {
  id: string
  text: string
  mood: Mood
  anger: number
  hasAudio: boolean
}

export interface TurnState {
  phase: 'handoff' | 'replying' | 'voting'
  accusation: string | null
  opener: { deckId: DeckId; index: number } | null
  conversation: ConversationEntry[]
  lines: SpokenLine[]
  replies: number
  dictations: number
  accuseAttempts: number
  verdict: { forgiven: boolean; odds: number | null } | null
  roast: string | null
}

export interface PlayerState {
  name: string
  score: number
  oddsTotal: number
}

export interface MatchState {
  version: number
  busyUntil: number | null
  status: 'playing' | 'finished'
  language: Lang
  deckId: DeckId
  players: PlayerState[]
  turnIndex: number
  usedOpeners: string[]
  flaggedLineIds: string[]
  turn: TurnState
  /** day number when this match is Today's Case */
  daily?: number
}

export interface PublicMatch {
  id: string
  status: MatchState['status']
  language: Lang
  deckId: DeckId
  daily: number | null
  round: number
  totalRounds: number
  turnNumber: number
  totalTurns: number
  players: { name: string; score: number; odds: number }[]
  current: {
    playerName: string
    phase: TurnState['phase']
    hasAccusation: boolean
    replies: number
    maxReplies: number
    conversation: ConversationEntry[]
    lines: SpokenLine[]
    verdict: TurnState['verdict']
    roast: string | null
  }
  podium: { name: string; score: number; odds: number }[] | null
  flaggedLineIds: string[]
}
