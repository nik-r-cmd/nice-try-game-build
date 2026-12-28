import { todaysOpener } from '@/lib/game/daily'
import { errorResponse, GameError } from '@/lib/server/errors'
import { pickOpener, speakDeckOpener, speakNewLine, toPublic, withClaim } from '@/lib/server/match'
import { consumeTurnSlot } from '@/lib/server/rate-limit'
import { readJson } from '@/lib/server/validate'
import { getVisitor } from '@/lib/server/visitor'

export const maxDuration = 60

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params
    const body = await readJson(req)
    const useAccusation = body.useAccusation === true
    const visitor = await getVisitor()
    const state = await withClaim(id, visitor.id, async (s) => {
      if (s.status !== 'playing' || s.turn.phase !== 'handoff') throw new GameError('wrong_phase', 409)
      await consumeTurnSlot(visitor.id)
      let line
      if (useAccusation && s.turn.accusation && !s.daily) {
        line = await speakNewLine(id, s.turn.accusation, 'angry', 90, s.language)
      } else {
        const opener = s.daily ? todaysOpener(s.daily) : pickOpener(s)
        line = await speakDeckOpener(id, opener.deckId, opener.index, s.language)
        s.turn.opener = opener
        s.usedOpeners.push(`${opener.deckId}:${opener.index}`)
        s.turn.accusation = null
      }
      s.turn.conversation.push({ speaker: 'bhonpu', text: line.text })
      s.turn.lines.push(line)
      s.turn.phase = 'replying'
      return s
    })
    return Response.json({ match: toPublic(id, state) })
  } catch (err) {
    return errorResponse(err)
  }
}
