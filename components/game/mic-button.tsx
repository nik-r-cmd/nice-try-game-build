'use client'

import { Mic, Square } from 'lucide-react'
import { useEffect, useState } from 'react'
import { setRecording } from '@/lib/client/music'
import { dictateAudio } from '@/lib/client/api'
import { useRecorder } from '@/hooks/use-recorder'
import { PixelButton } from './pixel'

export function MicButton({
  matchId,
  disabled,
  onText,
  onError,
  onActive,
}: {
  matchId: string
  disabled?: boolean
  onText: (text: string) => void
  onError: (message: string) => void
  /** true while recording or transcribing */
  onActive?: (active: boolean) => void
}) {
  const [decoding, setDecoding] = useState(false)
  const recorder = useRecorder(async (blob) => {
    setDecoding(true)
    try {
      onText(await dictateAudio(matchId, blob))
    } catch (err) {
      onError(err instanceof Error ? err.message : 'I could not hear that properly. Try again or just type it.')
    } finally {
      setDecoding(false)
    }
  })

  useEffect(() => {
    setRecording(recorder.recording)
    return () => setRecording(false)
  }, [recorder.recording])

  const active = recorder.recording || decoding
  useEffect(() => {
    onActive?.(active)
  }, [active, onActive])

  const toggle = async () => {
    if (recorder.recording) {
      recorder.stop()
      return
    }
    try {
      await recorder.start()
    } catch {
      onError('I need your microphone to hear that excuse. Allow it, or just type.')
    }
  }

  return (
    <PixelButton
      variant={recorder.recording ? 'chilli' : 'teal'}
      size="sm"
      onClick={toggle}
      disabled={disabled || decoding}
      aria-pressed={recorder.recording}
      className="flex items-center gap-2"
    >
      {recorder.recording ? (
        <>
          <Square className="size-4 animate-blink" aria-hidden="true" />
          Stop
        </>
      ) : (
        <>
          <Mic className="size-4" aria-hidden="true" />
          {decoding ? 'Listening...' : 'Speak'}
        </>
      )}
    </PixelButton>
  )
}
