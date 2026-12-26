const MESSAGES = {
  rate_matches: 'BHOOONK! Four matches in ten minutes? Even a truck horn needs a chai break. Come back in a bit.',
  rate_daily: 'My horn is out of breath for today. The court reopens tomorrow, criminals.',
  busy: 'One thing at a time! I am still honking at the last one.',
  invalid: 'That made no sense, even for me. Try again.',
  not_found: 'This match vanished like your excuses. Start a new one.',
  wrong_phase: 'Order in the court! That is not what happens next.',
  limit: 'Nice try. That is all you get for this turn.',
  refused: 'Arre, not that one. Keep it funny, not cruel. Try a different accusation, or skip it.',
  upstream: 'My horn choked on that one. Give it another go.',
  audio: 'I could not hear that properly. Try again or just type it.',
} as const

export type ErrorCode = keyof typeof MESSAGES

export class GameError extends Error {
  constructor(
    public code: ErrorCode,
    public status = 400,
  ) {
    super(code)
  }
}

export function errorResponse(err: unknown) {
  if (err instanceof GameError) {
    return Response.json({ error: { code: err.code, message: MESSAGES[err.code] } }, { status: err.status })
  }
  console.error('[nice-try] unexpected error:', err)
  return Response.json({ error: { code: 'upstream', message: MESSAGES.upstream } }, { status: 502 })
}
