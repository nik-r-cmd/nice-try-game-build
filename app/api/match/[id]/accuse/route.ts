import { MAX_ACCUSATION_CHARS } from '@/lib/game/types'
import { accusationOpener } from '@/lib/server/bhonpu'
import { errorResponse, GameError } from '@/lib/server/errors'
import { currentPlayerIndex, toPublic, withClaim } from '@/lib/server/match'
import { parseText, readJson } from '@/lib/server/validate'
import { getVisitor } from '@/lib/server/visitor'

export const maxDuration = 60

const MAX_ATTEMPTS = 3

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params
    const body = await readJson(req)
    const text = parseText(body.text, MAX_ACCUSATION_CHARS, { allowEmpty: false })
    const visitor = await getVisitor()
    let refused = false
    const state = await withClaim(id, visitor.id, async (s) => {
      if (s.status !== 'playing' || s.turn.phase !== 'handoff') throw new GameError('wrong_phase', 409)
      if (s.turn.accuseAttempts >= MAX_ATTEMPTS) throw new GameError('limit', 429)
      s.turn.accuseAttempts += 1
      const accused = s.players[currentPlayerIndex(s)].name
      try {
        s.turn.accusation = await accusationOpener({ lang: s.language, accusedName: accused, text })
      } catch (err) {
        if (!(err instanceof GameError && err.code === 'refused')) throw err
        // Commit the used attempt instead of rolling back, so refusals still count toward the limit.
        refused = true
        s.turn.accusation = null
      }
      return s
    })
    if (refused) throw new GameError('refused')
    return Response.json({ match: toPublic(id, state) })
  } catch (err) {
    return errorResponse(err)
  }
}
