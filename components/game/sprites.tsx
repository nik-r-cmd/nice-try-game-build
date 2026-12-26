import type { DeckId } from '@/lib/game/types'

const COLORS: Record<string, string> = {
  k: 'var(--ink)',
  r: 'var(--chilli)',
  y: 'var(--marigold)',
  t: 'var(--teal)',
  w: 'var(--cream)',
}

function Sprite({ rows, className }: { rows: string[]; className?: string }) {
  return (
    <svg viewBox={`0 0 ${rows[0].length} ${rows.length}`} className={className} shapeRendering="crispEdges" aria-hidden="true">
      {rows.flatMap((row, y) =>
        row.split('').map((c, x) => (c === '.' ? null : <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={COLORS[c]} />)),
      )}
    </svg>
  )
}

const DECK_ART: Record<DeckId, string[]> = {
  exes: ['.kk...kk.', 'krrk.krrk', 'krrrk.rrk', 'krrk.rrrk', 'krrrk.rrk', '.krk.rrk.', '..kk.rk..', '...k.k...', '....k....'],
  groupchat: ['.kkkkkkk.', 'kwwwwwwwk', 'kwtwtwtwk', 'kwwwwwwwk', '.kkkkkkk.', '..kwk....', '..kk.....', '..k......', '.........'],
  ghar: ['..kkkkk..', '..kyyyk..', '.kkkkkkk.', 'krrrrrrrk', 'krwwwwwrk', 'krwrrrwrk', 'krwwwwwrk', 'krrrrrrrk', '.kkkkkkk.'],
  campus: ['....k....', '..kkkkk..', 'kkkkkkkkk', '..kkkkk.y', '..kkkkk.y', '..kwwwk.y', '...kkk.yy', '.......yy', '.........'],
  newyear: ['....y....', '.y..y..y.', '..y.y.y..', '...yry...', 'yyyrrryyy', '...yry...', '..y.y.y..', '.y..y..y.', '....y....'],
  nonsense: ['kk.....kk', '.kk...kk.', '..kkkkk..', '.kwwwwwk.', '.kwkwkwk.', 'kkwwwwwkk', '..kwwwk..', '..kkrkk..', '...kkk...'],
}

export function DeckIcon({ id, className }: { id: DeckId; className?: string }) {
  return <Sprite rows={DECK_ART[id]} className={className} />
}

const FACE = ['..kkkkk..', '.khhhhhk.', 'khhhhhhhk', 'khwwwwwhk', 'kwkwwwkwk', 'kwwwwwwwk', '.kwkkkwk.', '..kwwwk..', '...kkk...']
const HAIR = ['k', 'r', 't', 'y']

export function Avatar({ index, className }: { index: number; className?: string }) {
  const hair = HAIR[index % HAIR.length]
  const rows = FACE.map((row) => row.replace(/h/g, hair))
  return <Sprite rows={index >= HAIR.length ? rows.map((r, i) => (i === 4 ? 'kkkkkkkkk' : r)) : rows} className={className} />
}
