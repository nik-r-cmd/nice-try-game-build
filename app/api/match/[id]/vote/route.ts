import { errorResponse, GameError } from '@/lib/server/errors'
import { currentPlayerIndex, freshTurn, toPublic, totalTurns, withClaim } from '@/lib/server/match'
import { readJson } from '@/lib/server/validate'
import { getVisitor } from '@/lib/server/visitor'

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params
    const body = await readJson(req)
    if (typeof body.forgiven !== 'boolean') throw new GameError('invalid')
    const forgiven = body.forgiven
    const visitor = await getVisitor()
    const state = await withClaim(id, visitor.id, async (s) => {
      if (s.status !== 'playing' || s.turn.phase !== 'voting' || !s.turn.verdict) {
        throw new GameError('wrong_phase', 409)
      }
      const player = s.players[currentPlayerIndex(s)]
      // Playing alone there is no room, so the lie detector's verdict stands.
      const solo = s.players.length === 1 && s.turn.verdict.odds !== null
      if (solo ? s.turn.verdict.forgiven : forgiven) player.score += 1
      player.oddsTotal += s.turn.verdict.odds ?? 0
      s.turnIndex += 1
      if (s.turnIndex >= totalTurns(s)) s.status = 'finished'
      s.turn = freshTurn()
      return s
    })
    return Response.json({ match: toPublic(id, state) })
  } catch (err) {
    return errorResponse(err)
  }
}
