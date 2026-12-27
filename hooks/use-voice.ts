'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { audioContext } from '@/lib/client/audio-context'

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
    ctxRef.current = audioContext()
    ctxRef.current?.resume().catch(() => {})
  }, [])

  const stop = useCallback(() => {
    finishRef.current?.()
  }, [])

  const play = useCallback(
    (src: string) =>
      new Promise<void>((resolve) => {
        finishRef.current?.()
        const ctx = ctxRef.current
        const samples = new Uint8Array(128)
        let analyser: AnalyserNode | null = null
        let source: AudioBufferSourceNode | null = null
        let element: HTMLAudioElement | null = null
        let raf = 0
        let done = false
        let last: MouthOpen = 0
        let frame = 0

        const tick = () => {
          let level: number
          if (analyser) {
            analyser.getByteTimeDomainData(samples)
            let sum = 0
            for (const v of samples) sum += ((v - 128) / 128) ** 2
            level = Math.sqrt(sum / samples.length) * 5
          } else {
            level = frame++ % 8 < 4 ? 0.6 : 0.1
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
          try {
            source?.stop()
          } catch {}
          element?.pause()
          finishRef.current = null
          setMouth(0)
          setSpeaking(false)
          resolve()
        }
        const playElement = () => {
          element = new Audio(src)
          element.onended = finish
          element.onerror = finish
          element.play().then(() => {
            raf = requestAnimationFrame(tick)
          }, finish)
        }

        finishRef.current = finish
        setSpeaking(true)
        if (!ctx) {
          playElement()
          return
        }
        // the phone may have paused audio after using the mic: try to wake it first
        Promise.race([ctx.resume(), new Promise((r) => setTimeout(r, 600))])
          .then(() => {
            if (ctx.state !== 'running') throw new Error('audio paused')
            return fetch(src)
          })
          .then((res) => {
            if (!res.ok) throw new Error(`audio ${res.status}`)
            return res.arrayBuffer()
          })
          .then((bytes) => ctx.decodeAudioData(bytes))
          .then((buffer) => {
            if (done) return
            source = ctx.createBufferSource()
            source.buffer = buffer
            analyser = ctx.createAnalyser()
            analyser.fftSize = 256
            source.connect(analyser)
            analyser.connect(ctx.destination)
            source.onended = finish
            source.start()
            raf = requestAnimationFrame(tick)
          })
          .catch(() => {
            if (!done) playElement()
          })
      }),
    [],
  )

  useEffect(() => () => finishRef.current?.(), [])

  return { mouth, speaking, unlock, play, stop }
}
