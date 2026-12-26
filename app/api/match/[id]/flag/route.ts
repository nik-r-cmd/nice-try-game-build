import { and, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { flags, lines } from '@/lib/db/schema'
import type { Lang } from '@/lib/game/types'
import { speechToText } from '@/lib/sarvam'
import { errorResponse, GameError } from '@/lib/server/errors'
import { toPublic, withClaim } from '@/lib/server/match'
import { readJson } from '@/lib/server/validate'
import { getVisitor } from '@/lib/server/visitor'

export const maxDuration = 60

const MAX_FLAGS_PER_MATCH = 10

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params
    const body = await readJson(req)
    const lineId = typeof body.lineId === 'string' ? body.lineId : ''
    if (!/^[0-9a-f-]{36}$/.test(lineId)) throw new GameError('invalid')
    const visitor = await getVisitor()
    const state = await withClaim(id, visitor.id, async (s) => {
      if (s.flaggedLineIds.includes(lineId)) return s
      if (s.flaggedLineIds.length >= MAX_FLAGS_PER_MATCH) throw new GameError('limit', 429)
      const [line] = await db.select().from(lines).where(and(eq(lines.id, lineId), eq(lines.matchId, id)))
      if (!line) throw new GameError('not_found', 404)
      let transcript: string | null = null
      if (line.audio) {
        const result = await speechToText(Buffer.from(line.audio, 'base64'), line.language as Lang)
        transcript = result.transcript
      }
      await db.insert(flags).values({
        line: line.text,
        mood: line.mood,
        language: line.language,
        transcript,
        requestId: line.requestId,
      })
      s.flaggedLineIds.push(lineId)
      return s
    })
    return Response.json({ match: toPublic(id, state) })
  } catch (err) {
    return errorResponse(err)
  }
}
