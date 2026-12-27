'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { audioMode } from '@/lib/client/audio-context'

const MIME_CANDIDATES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']
const MAX_RECORDING_MS = 28_000

export function useRecorder(onRecorded: (blob: Blob) => void) {
  const [recording, setRecording] = useState(false)
  const recRef = useRef<MediaRecorder | null>(null)
  const discardRef = useRef(false)
  const timerRef = useRef<number | null>(null)
  const onRecordedRef = useRef(onRecorded)
  onRecordedRef.current = onRecorded

  const stop = useCallback((discard = false) => {
    discardRef.current = discard
    if (timerRef.current) window.clearTimeout(timerRef.current)
    const rec = recRef.current
    if (rec && rec.state !== 'inactive') rec.stop()
  }, [])

  const start = useCallback(async () => {
    if (recRef.current?.state === 'recording') return
    audioMode('play-and-record')
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true }).catch((err) => {
      audioMode('playback')
      throw err
    })
    const mime = MIME_CANDIDATES.find((m) => MediaRecorder.isTypeSupported(m))
    const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined)
    const chunks: Blob[] = []
    discardRef.current = false
    rec.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data)
    }
    rec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop())
      audioMode('playback')
      recRef.current = null
      setRecording(false)
      if (discardRef.current || chunks.length === 0) return
      onRecordedRef.current(new Blob(chunks, { type: rec.mimeType || mime || 'audio/webm' }))
    }
    rec.start()
    recRef.current = rec
    setRecording(true)
    timerRef.current = window.setTimeout(() => stop(), MAX_RECORDING_MS)
  }, [stop])

  useEffect(() => () => stop(true), [stop])

  return { recording, start, stop }
}
