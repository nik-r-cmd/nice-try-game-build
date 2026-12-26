import { and, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { lines, matches } from '@/lib/db/schema'
import { errorResponse, GameError } from '@/lib/server/errors'
import { getVisitor } from '@/lib/server/visitor'

export async function GET(_req: Request, ctx: { params: Promise<{ lineId: string }> }) {
  try {
    const { lineId } = await ctx.params
    if (!/^[0-9a-f-]{36}$/.test(lineId)) throw new GameError('not_found', 404)
    const visitor = await getVisitor()
    const [row] = await db
      .select({ audio: lines.audio })
      .from(lines)
      .innerJoin(matches, eq(matches.id, lines.matchId))
      .where(and(eq(lines.id, lineId), eq(matches.visitorId, visitor.id)))
    if (!row?.audio) throw new GameError('not_found', 404)
    const bytes = Buffer.from(row.audio, 'base64')
    return new Response(new Uint8Array(bytes), {
      headers: {
        'content-type': 'audio/wav',
        'content-length': String(bytes.length),
        'cache-control': 'private, max-age=3600',
      },
    })
  } catch (err) {
    return errorResponse(err)
  }
}
