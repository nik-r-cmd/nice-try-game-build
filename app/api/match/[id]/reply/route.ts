import { DECKS } from '@/lib/game/decks'
import { MAX_REPLIES, MAX_REPLY_CHARS } from '@/lib/game/types'
import { prismForgivenOdds } from '@/lib/sarvam'
import { bhonpuReply } from '@/lib/server/bhonpu'
import { errorResponse, GameError } from '@/lib/server/errors'
import { currentPlayerIndex, speakNewLine, toPublic, withClaim } from '@/lib/server/match'
import { parseText, readJson } from '@/lib/server/validate'
import { getVisitor } from '@/lib/server/visitor'

export const maxDuration = 120

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params
    const body = await readJson(req)
    const text = parseText(body.text, MAX_REPLY_CHARS, { allowEmpty: true })
    const visitor = await getVisitor()
    const state = await withClaim(id, visitor.id, async (s) => {
      if (s.status !== 'playing' || s.turn.phase !== 'replying') throw new GameError('wrong_phase', 409)
      if (s.turn.replies >= MAX_REPLIES) throw new GameError('limit', 429)

      s.turn.conversation.push({ speaker: 'player', text })
      s.turn.replies += 1
      const isFinal = s.turn.replies === MAX_REPLIES
      const accusation =
        s.turn.opener ? DECKS[s.turn.opener.deckId].openers[s.turn.opener.index] : s.turn.conversation[0]?.text ?? ''

      let outcome: 'forgiven' | 'cooked' | null = null
      if (isFinal) {
        const odds = await prismForgivenOdds(
          s.turn.conversation.map((c) => ({
            speaker: c.speaker === 'bhonpu' ? 'Bhonpu' : 'Player',
            text: c.text || '(stayed silent)',
          })),
        )
        const forgiven = odds >= 0.5
        s.turn.verdict = { forgiven, odds }
        outcome = forgiven ? 'forgiven' : 'cooked'
      }

      const reply = await bhonpuReply({
        lang: s.language,
        playerName: s.players[currentPlayerIndex(s)].name,
        accusation,
        conversation: s.turn.conversation,
        outcome,
      })
      const line = await speakNewLine(id, reply.say, reply.mood, reply.anger, s.language)
      s.turn.conversation.push({ speaker: 'bhonpu', text: line.text })
      s.turn.lines.push(line)
      if (reply.roast) s.turn.roast = reply.roast
      if (isFinal) s.turn.phase = 'voting'
      return s
    })
    return Response.json({ match: toPublic(id, state) })
  } catch (err) {
    return errorResponse(err)
  }
}
