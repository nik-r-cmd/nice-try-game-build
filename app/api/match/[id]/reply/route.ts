import { DECKS } from '@/lib/game/decks'
import { MAX_REPLY_CHARS } from '@/lib/game/types'
import { prismForgivenOdds, translate } from '@/lib/sarvam'
import { bhonpuReply } from '@/lib/server/bhonpu'
import { errorResponse, GameError } from '@/lib/server/errors'
import { currentPlayerIndex, maxReplies, speakNewLine, toPublic, withClaim } from '@/lib/server/match'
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
      if (s.turn.replies >= maxReplies(s)) throw new GameError('limit', 429)

      s.turn.conversation.push({ speaker: 'player', text })
      s.turn.replies += 1
      const isFinal = s.turn.replies === maxReplies(s)
      const accusation =
        s.turn.opener ? DECKS[s.turn.opener.deckId].openers[s.turn.opener.index] : s.turn.conversation[0]?.text ?? ''

      // the lie detector and the comeback run side by side, so the player waits less
      const started = Date.now()
      const detector = isFinal
        ? prismForgivenOdds(
            s.turn.conversation.map((c) => ({
              speaker: c.speaker === 'bhonpu' ? 'Bhonpu' : 'Player',
              text: c.text || '(stayed silent)',
            })),
          ).catch((err) => {
            console.error('[nice-try] lie detector failed:', err)
            return null
          })
        : null

      const reply = await bhonpuReply({
        lang: s.language,
        playerName: s.players[currentPlayerIndex(s)].name,
        accusation,
        conversation: s.turn.conversation,
        isFinal,
      }).catch(async (err) => {
        console.error('[nice-try] comeback failed, using a stock line:', err)
        const stocks = isFinal
          ? ['Enough! The room will decide your fate.', 'I have heard enough. Friends, judge this one.']
          : [
              'Nice story. I do not believe one word. Try again.',
              'Interesting. Very interesting. Very fake. Once more.',
              'My horn is itching. That means you are lying. Explain.',
              'Is that the best you have? Give me another one.',
            ]
        const stock = stocks[Math.floor(Math.random() * stocks.length)]
        return { say: await translate(stock, s.language).catch(() => stock), mood: 'angry' as const, anger: 75, roast: null }
      })
      if (detector) {
        const odds = await detector
        s.turn.verdict = { forgiven: odds !== null && odds >= 0.5, odds }
      }
      const thought = Date.now()
      const line = await speakNewLine(id, reply.say, reply.mood, reply.anger, s.language)
      console.log(`[nice-try] timing: comeback ${thought - started}ms, voice ${Date.now() - thought}ms`)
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
