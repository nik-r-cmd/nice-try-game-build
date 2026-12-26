'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

const MIME_CANDIDATES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']
const MAX_RECORDING_MS = 15_000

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
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    const mime = MIME_CANDIDATES.find((m) => MediaRecorder.isTypeSupported(m))
    const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined)
    const chunks: Blob[] = []
    discardRef.current = false
    rec.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data)
    }
    rec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop())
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
