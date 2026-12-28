export interface DailyResult {
  day: number
  odds: number | null
  forgiven: boolean
  streak: number
}

const KEY = 'nice-try:daily'

export function readDaily(): DailyResult | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? 'null')
  } catch {
    return null
  }
}

/** Only the first try of the day counts. */
export function saveDaily(day: number, odds: number | null, forgiven: boolean): DailyResult {
  const last = readDaily()
  if (last?.day === day) return last
  const result = { day, odds, forgiven, streak: last?.day === day - 1 ? last.streak + 1 : 1 }
  try {
    localStorage.setItem(KEY, JSON.stringify(result))
  } catch {}
  return result
}

export function shareText({ day, odds, forgiven, streak }: DailyResult) {
  const filled = odds === null ? 0 : Math.round(odds / 10)
  const bar = (forgiven ? '🟩' : '🟥').repeat(filled) + '⬜'.repeat(10 - filled)
  return [
    `Nice Try #${day} 📯 ${forgiven ? 'FORGIVEN' : 'COOKED'}`,
    odds === null ? 'The lie detector broke' : `${odds}% believed`,
    bar,
    streak > 1 ? `🔥 ${streak} day streak` : null,
    'nice-try-game-build.vercel.app',
  ]
    .filter(Boolean)
    .join('\n')
}
