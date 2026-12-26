import { errorResponse } from '@/lib/server/errors'
import { loadOwned, toPublic } from '@/lib/server/match'
import { getVisitor } from '@/lib/server/visitor'

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params
    const visitor = await getVisitor()
    const state = await loadOwned(id, visitor.id)
    return Response.json({ match: toPublic(id, state) })
  } catch (err) {
    return errorResponse(err)
  }
}
