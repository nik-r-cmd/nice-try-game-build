let ctx: AudioContext | null = null

export function audioContext() {
  if (!ctx) {
    const Ctor =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (Ctor) ctx = new Ctor()
  }
  return ctx
}

/** iPhones need telling whether we are playing or recording, or sound can drop after the mic is used. */
export function audioMode(mode: 'playback' | 'play-and-record') {
  const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession
  if (session) session.type = mode
}
