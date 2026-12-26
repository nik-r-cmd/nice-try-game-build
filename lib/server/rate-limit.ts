import { and, count, eq, gt, inArray, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { ensureSchema } from '@/lib/db/ensure'
import { usageEvents } from '@/lib/db/schema'
import { GameError } from './errors'

const MATCHES_PER_WINDOW = 4
const MATCH_WINDOW_MINUTES = 10
const TURNS_PER_DAY = 60

export async function consumeMatchSlot(visitor: { id: string; ipKey: string }) {
  await ensureSchema()
  const since = sql`now() - make_interval(mins => ${MATCH_WINDOW_MINUTES})`
  const rows = await db
    .select({ key: usageEvents.visitorId, n: count() })
    .from(usageEvents)
    .where(
      and(
        eq(usageEvents.kind, 'match'),
        inArray(usageEvents.visitorId, [visitor.id, visitor.ipKey]),
        gt(usageEvents.createdAt, since),
      ),
    )
    .groupBy(usageEvents.visitorId)
  if (rows.some((r) => r.n >= MATCHES_PER_WINDOW)) throw new GameError('rate_matches', 429)
  await db.insert(usageEvents).values([
    { visitorId: visitor.id, kind: 'match' },
    { visitorId: visitor.ipKey, kind: 'match' },
  ])
}

export async function consumeTurnSlot(visitorId: string) {
  const [row] = await db
    .select({ n: count() })
    .from(usageEvents)
    .where(and(eq(usageEvents.kind, 'turn'), gt(usageEvents.createdAt, sql`date_trunc('day', now())`)))
  if ((row?.n ?? 0) >= TURNS_PER_DAY) throw new GameError('rate_daily', 429)
  await db.insert(usageEvents).values({ visitorId, kind: 'turn' })
}
