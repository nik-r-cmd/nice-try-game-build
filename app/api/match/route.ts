import { errorResponse } from '@/lib/server/errors'
import { createMatch, toPublic } from '@/lib/server/match'
import { consumeMatchSlot } from '@/lib/server/rate-limit'
import { parseNewMatch, readJson } from '@/lib/server/validate'
import { getVisitor } from '@/lib/server/visitor'

export async function POST(req: Request) {
  try {
    const input = parseNewMatch(await readJson(req))
    const visitor = await getVisitor()
    await consumeMatchSlot(visitor)
    const { id, state } = await createMatch(visitor.id, input.names, input.language, input.deckId, input.daily)
    return Response.json({ match: toPublic(id, state) })
  } catch (err) {
    return errorResponse(err)
  }
}
