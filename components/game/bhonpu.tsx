import { cn } from '@/lib/utils'
import type { Mood } from '@/lib/game/types'
import type { MouthOpen } from '@/hooks/use-voice'

const W = 22
const H = 18
const CY = 9

type Cell = { x: number; y: number; k: 'o' | 'body' | 'shine' | 'rim' }

function half(c: number) {
  if (c < 1 || c > 19) return -1
  if (c <= 6) return 2
  return Math.min(8, Math.round(2 + ((c - 6) * 6) / 13))
}

function inside(c: number, r: number) {
  const h = half(c)
  return h >= 0 && Math.abs(r - CY) <= h
}

// The horn is generated from a flare profile so it stays a crisp pixel sprite at any size.
const BODY: Cell[] = (() => {
  const cells: Cell[] = []
  for (let c = 0; c < W; c++) {
    for (let r = 0; r < H; r++) {
      if (!inside(c, r)) continue
      const edge = !inside(c - 1, r) || !inside(c + 1, r) || !inside(c, r - 1) || !inside(c, r + 1)
      let k: Cell['k'] = 'body'
      if (edge) k = 'o'
      else if (c === 18) k = 'rim'
      else if (r === CY - half(c) + 1 && c >= 3 && c <= 15) k = 'shine'
      cells.push({ x: c, y: r, k })
    }
  }
  for (let r = 12; r <= 15; r++) cells.push({ x: 3, y: r, k: 'o' }, { x: 4, y: r, k: 'o' })
  for (let c = 1; c <= 6; c++) cells.push({ x: c, y: 16, k: 'o' })
  return cells
})()

type Px = [number, number]

function brows(mood: Mood, anger: number): Px[] {
  if (mood === 'sad' || mood === 'whisper') return [[11, 7], [12, 6], [14, 6], [15, 7]]
  if (mood === 'happy' && anger < 50) return [[11, 6], [12, 5], [14, 5], [15, 6]]
  if (anger >= 45 || mood === 'angry' || mood === 'shout') return [[11, 6], [12, 7], [14, 7], [15, 6]]
  return [[11, 6], [12, 6], [14, 6], [15, 6]]
}

function mouthPx(open: MouthOpen, mood: Mood): { teeth: Px[]; dark: Px[] } {
  if (open === 0) {
    if (mood === 'happy') return { teeth: [], dark: [[11, 11], [12, 12], [13, 12], [14, 12], [15, 11]] }
    if (mood === 'sad') return { teeth: [], dark: [[11, 13], [12, 12], [13, 12], [14, 12], [15, 13]] }
    return { teeth: [], dark: [[12, 12], [13, 12], [14, 12]] }
  }
  const teeth: Px[] = [[12, 11], [13, 11], [14, 11]]
  const dark: Px[] = [[12, 12], [13, 12], [14, 12]]
  if (open === 2) dark.push([12, 13], [13, 13], [14, 13])
  return { teeth, dark }
}

export function Bhonpu({
  anger = 30,
  mood = 'angry',
  mouth = 0,
  speaking = false,
  size = 'lg',
  className,
}: {
  anger?: number
  mood?: Mood
  mouth?: MouthOpen
  speaking?: boolean
  size?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  const a = Math.max(0, Math.min(100, anger))
  const bodyColor = `color-mix(in oklab, var(--chilli) ${a}%, var(--marigold))`
  const scale = 1 + a / 400
  const { teeth, dark } = mouthPx(mouth, mood)
  const width = size === 'sm' ? 'w-24' : size === 'md' ? 'w-36' : 'w-44 sm:w-52'

  return (
    <div className={cn('flex justify-center', className)} aria-hidden="true">
      <div style={{ transform: `scale(${scale})` }} className="transition-transform duration-300">
        <div className={cn(speaking ? 'animate-bob [animation-duration:0.35s]' : 'animate-bob')}>
          <div className={cn(a >= 70 && 'animate-jitter', a >= 90 && '[animation-duration:0.09s]')}>
            <svg viewBox={`0 0 ${W} ${H}`} className={cn(width, 'h-auto')} shapeRendering="crispEdges">
              {BODY.map(({ x, y, k }) => (
                <rect
                  key={`${x}-${y}`}
                  x={x}
                  y={y}
                  width={1}
                  height={1}
                  fill={k === 'o' ? 'var(--ink)' : k === 'body' ? bodyColor : 'var(--cream)'}
                  fillOpacity={k === 'shine' ? 0.55 : 1}
                />
              ))}
              {[11, 12, 14, 15].map((x) =>
                [8, 9].map((y) => <rect key={`e${x}-${y}`} x={x} y={y} width={1} height={1} fill="var(--cream)" />),
              )}
              <rect x={12} y={9} width={1} height={1} fill="var(--ink)" />
              <rect x={15} y={9} width={1} height={1} fill="var(--ink)" />
              {brows(mood, a).map(([x, y]) => (
                <rect key={`b${x}-${y}`} x={x} y={y} width={1} height={1} fill="var(--ink)" />
              ))}
              {teeth.map(([x, y]) => (
                <rect key={`t${x}-${y}`} x={x} y={y} width={1} height={1} fill="var(--cream)" />
              ))}
              {dark.map(([x, y]) => (
                <rect key={`m${x}-${y}`} x={x} y={y} width={1} height={1} fill="var(--ink)" />
              ))}
              {a >= 80 && (
                <>
                  <rect x={20} y={4} width={1} height={1} fill="var(--ink)" />
                  <rect x={21} y={2} width={1} height={1} fill="var(--ink)" />
                  <rect x={20} y={13} width={1} height={1} fill="var(--ink)" />
                  <rect x={21} y={15} width={1} height={1} fill="var(--ink)" />
                </>
              )}
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}
