import { audioExtension, dictate } from '@/lib/sarvam'
import { errorResponse, GameError } from '@/lib/server/errors'
import { withClaim } from '@/lib/server/match'
import { getVisitor } from '@/lib/server/visitor'

export const maxDuration = 60

const MAX_BYTES = 2_000_000
const MAX_DICTATIONS_PER_TURN = 6

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params
    let form: FormData
    try {
      form = await req.formData()
    } catch {
      throw new GameError('invalid')
    }
    const file = form.get('file')
    if (!(file instanceof Blob) || file.size === 0 || file.size > MAX_BYTES || !audioExtension(file.type)) {
      throw new GameError('audio')
    }
    const visitor = await getVisitor()
    let text = ''
    await withClaim(id, visitor.id, async (s) => {
      if (s.status !== 'playing' || s.turn.phase === 'voting') throw new GameError('wrong_phase', 409)
      if (s.turn.dictations >= MAX_DICTATIONS_PER_TURN) throw new GameError('limit', 429)
      s.turn.dictations += 1
      try {
        text = await dictate(file, s.language)
      } catch (err) {
        console.error('[nice-try] dictate failed:', err)
        text = ''
      }
      return s
    })
    if (!text) throw new GameError('audio', 422)
    return Response.json({ text: text.slice(0, 300) })
  } catch (err) {
    return errorResponse(err)
  }
}
