'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

export type MouthOpen = 0 | 1 | 2

export interface Voice {
  mouth: MouthOpen
  speaking: boolean
  unlock: () => void
  play: (src: string) => Promise<void>
  stop: () => void
}

export function useVoice(): Voice {
  const ctxRef = useRef<AudioContext | null>(null)
  const finishRef = useRef<(() => void) | null>(null)
  const [mouth, setMouth] = useState<MouthOpen>(0)
  const [speaking, setSpeaking] = useState(false)

  const unlock = useCallback(() => {
    if (!ctxRef.current) {
      const Ctor =
        window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (Ctor) ctxRef.current = new Ctor()
    }
    ctxRef.current?.resume().catch(() => {})
  }, [])

  const stop = useCallback(() => {
    finishRef.current?.()
  }, [])

  const play = useCallback(
    (src: string) =>
      new Promise<void>((resolve) => {
        finishRef.current?.()
        const audio = new Audio(src)
        let raf = 0
        let analyser: AnalyserNode | null = null
        let done = false
        const ctx = ctxRef.current
        if (ctx && ctx.state === 'running') {
          try {
            const source = ctx.createMediaElementSource(audio)
            analyser = ctx.createAnalyser()
            analyser.fftSize = 256
            source.connect(analyser)
            analyser.connect(ctx.destination)
          } catch {
            analyser = null
          }
        }
        const samples = new Uint8Array(128)
        let last: MouthOpen = 0
        let fakeTick = 0
        const tick = () => {
          let level: number
          if (analyser) {
            analyser.getByteTimeDomainData(samples)
            let sum = 0
            for (const v of samples) {
              const d = (v - 128) / 128
              sum += d * d
            }
            level = Math.sqrt(sum / samples.length) * 5
          } else {
            fakeTick += 1
            level = fakeTick % 8 < 4 ? 0.6 : 0.1
          }
          const next: MouthOpen = level < 0.12 ? 0 : level < 0.4 ? 1 : 2
          if (next !== last) {
            last = next
            setMouth(next)
          }
          raf = requestAnimationFrame(tick)
        }
        const finish = () => {
          if (done) return
          done = true
          cancelAnimationFrame(raf)
          audio.pause()
          finishRef.current = null
          setMouth(0)
          setSpeaking(false)
          resolve()
        }
        finishRef.current = finish
        audio.onended = finish
        audio.onerror = finish
        setSpeaking(true)
        audio
          .play()
          .then(() => {
            raf = requestAnimationFrame(tick)
          })
          .catch(finish)
      }),
    [],
  )

  useEffect(() => () => finishRef.current?.(), [])

  return { mouth, speaking, unlock, play, stop }
}
