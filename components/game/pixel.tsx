import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

const VARIANTS = {
  chilli: 'bg-chilli text-cream',
  teal: 'bg-teal text-cream',
  marigold: 'bg-marigold text-ink',
  cream: 'bg-cream text-ink',
  ink: 'bg-ink text-cream',
} as const

export function PixelButton({
  variant = 'chilli',
  size = 'md',
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof VARIANTS
  size?: 'sm' | 'md' | 'lg'
}) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        'pixel-btn font-display uppercase leading-tight tracking-wide select-none',
        'flex items-center justify-center gap-2 text-sm',
        // one height for every main button; small ones are for inline extras
        size === 'sm' ? 'min-h-11 px-3 text-xs' : 'min-h-14 px-4',
        VARIANTS[variant],
        className,
      )}
    />
  )
}

export function PixelBox({
  children,
  className,
  tone = 'cream',
}: {
  children: ReactNode
  className?: string
  tone?: keyof typeof VARIANTS
}) {
  return <div className={cn('pixel-box', VARIANTS[tone], className)}>{children}</div>
}

export function PixelHeart({ full, className }: { full: boolean; className?: string }) {
  const rows = ['.xx.xx.', 'xooxoox', 'xooooox', 'xooooox', '.xooox.', '..xox..', '...x...']
  return (
    <svg viewBox="0 0 7 7" className={cn('size-6', className)} shapeRendering="crispEdges" aria-hidden="true">
      {rows.flatMap((row, y) =>
        row.split('').map((ch, x) =>
          ch === '.' ? null : (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width={1}
              height={1}
              fill={ch === 'x' ? 'var(--ink)' : full ? 'var(--chilli)' : 'var(--cream)'}
            />
          ),
        ),
      )}
    </svg>
  )
}

export function SpeechBubble({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('relative', className)}>
      <div className="pixel-box bg-cream px-4 py-3 text-ink">{children}</div>
      <div className="absolute -top-3 left-1/2 size-3 -translate-x-1/2 bg-ink" aria-hidden="true" />
      <div className="absolute -top-6 left-1/2 size-3 translate-x-1 bg-ink" aria-hidden="true" />
    </div>
  )
}
