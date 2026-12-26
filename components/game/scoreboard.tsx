import { cn } from '@/lib/utils'

export function Scoreboard({
  players,
  current,
  className,
}: {
  players: { name: string; score: number }[]
  current?: string
  className?: string
}) {
  return (
    <section aria-label="Scores" className={cn('flex flex-wrap justify-center gap-x-4 gap-y-3 pt-2', className)}>
      {players.map((p) => (
        <div
          key={p.name}
          className={cn(
            'pixel-box flex items-center gap-2 px-2 py-1 text-sm',
            p.name === current ? 'bg-marigold text-ink' : 'bg-cream text-ink',
          )}
        >
          <span className="max-w-24 truncate">{p.name}</span>
          <span className="font-display text-xs font-bold tabular-nums">{p.score}</span>
        </div>
      ))}
    </section>
  )
}
