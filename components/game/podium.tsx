import { cn } from '@/lib/utils'
import type { PublicMatch } from '@/lib/game/types'
import { Bhonpu } from './bhonpu'
import { PixelButton } from './pixel'

const STEP = [
  { place: 2, height: 'h-20', tone: 'bg-teal text-cream', delay: '0.3s' },
  { place: 1, height: 'h-28', tone: 'bg-chilli text-cream', delay: '0.6s' },
  { place: 3, height: 'h-14', tone: 'bg-marigold text-ink', delay: '0s' },
]

export function Podium({ match, onPlayAgain }: { match: PublicMatch; onPlayAgain: () => void }) {
  const ranked = match.podium ?? [...match.players].sort((a, b) => b.score - a.score || b.odds - a.odds)
  const top = ranked.slice(0, 3)
  const rest = ranked.slice(3)
  const winner = ranked[0]

  return (
    <div className="flex flex-1 flex-col gap-5 px-4 py-5">
      <header className="flex flex-col items-center gap-2 text-center">
        <Bhonpu anger={20} mood="happy" size="sm" />
        <p className="font-display text-xs uppercase">{ranked.length === 1 ? `Court adjourned. Forgiven ${winner?.score} of ${match.totalRounds}:` : 'Court adjourned. Most believable liar:'}</p>
        <h1 className="break-all font-display text-3xl font-bold uppercase leading-none text-chilli">{winner?.name}</h1>
      </header>

      <ol className={cn('flex items-end justify-center gap-3 pt-6', ranked.length === 1 && 'hidden')} aria-label="Podium">
        {STEP.map(({ place, height, tone, delay }) => {
          const p = top[place - 1]
          if (!p) return null
          return (
            <li key={place} className="flex w-1/3 flex-col items-center gap-2">
              <span className="w-full truncate text-center text-base">{p.name}</span>
              <div
                className={cn('pixel-box flex w-full origin-bottom animate-rise flex-col items-center justify-start gap-1 pt-2', height, tone)}
                style={{ animationDelay: delay }}
              >
                <span className="font-display text-xl font-bold">{place}</span>
                <span className="text-xs">{p.score} pts</span>
              </div>
            </li>
          )
        })}
      </ol>

      {rest.length > 0 && (
        <ol start={4} className="flex flex-col gap-2">
          {rest.map((p, i) => (
            <li key={p.name} className="flex items-center justify-between border-b-4 border-dotted border-ink py-1.5 text-base">
              <span>
                <span className="font-display text-xs">{i + 4}.</span> {p.name}
              </span>
              <span className="font-display text-xs tabular-nums">{p.score} pts</span>
            </li>
          ))}
        </ol>
      )}

      <p className="text-center text-sm leading-relaxed text-muted-foreground">
        {ranked.length === 1
          ? 'Bring friends next time. They are harsher than the detector.'
          : "Points come from the room. Ties are broken by how convincing Bhonpu's lie detector found you."}
      </p>

      <PixelButton size="lg" onClick={onPlayAgain} className="mb-3 mt-auto">
        Play again
      </PixelButton>
    </div>
  )
}
