'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

const WARN_AT = 8

export function FuseTimer({
  seconds,
  running,
  onExpire,
}: {
  seconds: number
  running: boolean
  onExpire: () => void
}) {
  const [left, setLeft] = useState(seconds)
  const onExpireRef = useRef(onExpire)
  onExpireRef.current = onExpire
  const leftRef = useRef(seconds)

  useEffect(() => {
    if (!running) return
    const startedAt = Date.now()
    const startLeft = leftRef.current
    const id = window.setInterval(() => {
      const next = Math.max(0, startLeft - (Date.now() - startedAt) / 1000)
      leftRef.current = next
      setLeft(next)
      if (next <= 0) {
        window.clearInterval(id)
        onExpireRef.current()
      }
    }, 100)
    return () => window.clearInterval(id)
  }, [running])

  const pct = (left / seconds) * 100
  const warn = left <= WARN_AT
  const whole = Math.ceil(left)

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between font-display text-xs uppercase">
        <span className={cn(warn && running && 'animate-blink text-chilli font-bold')}>
          {!running ? 'Fuse ready' : warn ? `${whole} seconds! Talk faster!` : 'Fuse is burning'}
        </span>
        <span className="tabular-nums" aria-live="off">
          {whole}s
        </span>
      </div>
      <div
        className="pixel-box relative h-4 bg-cream"
        role="progressbar"
        aria-label="Time left to reply"
        aria-valuemin={0}
        aria-valuemax={seconds}
        aria-valuenow={whole}
      >
        <div
          className={cn('absolute inset-y-0 left-0', warn ? 'bg-chilli' : 'bg-marigold')}
          style={{ width: `${pct}%` }}
        />
        {running && (
          <div
            className="absolute -top-1.5 size-3 -translate-x-1/2 animate-blink bg-chilli [animation-duration:0.2s]"
            style={{ left: `${pct}%` }}
            aria-hidden="true"
          />
        )}
      </div>
      {warn && running && whole === WARN_AT && (
        <p className="sr-only" role="status">
          {WARN_AT} seconds left
        </p>
      )}
    </div>
  )
}
