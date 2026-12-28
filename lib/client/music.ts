// An original chiptune loop made in the browser, so there is nothing to license.
import { audioContext, audioMode } from './audio-context'

export type Tune = 'lobby' | 'trial' | 'podium'

const _ = undefined
const TUNES = {
  lobby: { bpm: 112, bass: [0, _, 0, _, 7, _, 5, _, 3, _, 3, _, 5, _, 7, _], lead: [12, _, 15, 17, _, 19, _, 17, 15, _, 12, _, 10, 12, _, _, 19, _, 22, 19, _, 17, _, 15, 17, _, 15, 12, _, 10, _, _], drum: 'D..dt.D.D..dt.dt' },
  trial: { bpm: 84, bass: [0, _, _, _, _, _, 1, _, 0, _, _, _, _, _, -2, _], lead: [] as (number | undefined)[], drum: 'D.....t.d...t.t.' },
  podium: { bpm: 132, bass: [0, _, 7, _, 5, _, 7, _, 3, _, 10, _, 5, _, 7, _], lead: [12, 16, 19, _, 24, _, 19, _, 17, 21, 24, _, 19, _, _, _], drum: 'D.ttd.ttD.ttdtdt' },
}

let ctx: AudioContext | null = null
let out: GainNode | null = null
let tune: Tune = 'lobby'
let step = 0
let nextAt = 0
let muted = false
let speaking = false
let recording = false

const note = (n: number) => 220 * 2 ** (n / 12)

function hit(t: number, freq: number, dur: number, type: OscillatorType, vol: number, to?: number) {
  if (!ctx || !out) return
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur)
  g.gain.setValueAtTime(vol, t)
  g.gain.exponentialRampToValueAtTime(0.001, t + dur)
  o.connect(g).connect(out)
  o.start(t)
  o.stop(t + dur)
}

function schedule() {
  if (!ctx) return
  const T = TUNES[tune]
  const len = 15 / T.bpm
  if (nextAt < ctx.currentTime) nextAt = ctx.currentTime + 0.05
  while (nextAt < ctx.currentTime + 0.25) {
    const i = step % 16
    const d = T.drum[i]
    const b = T.bass[i]
    const l = T.lead.length ? T.lead[step % T.lead.length] : undefined
    if (d === 'D') hit(nextAt, 140, 0.22, 'sine', 0.5, 45)
    if (d === 'd') hit(nextAt, 220, 0.12, 'triangle', 0.3, 130)
    if (d === 't') hit(nextAt, 6000, 0.03, 'square', 0.03)
    if (b !== undefined) hit(nextAt, note(b - 12), len * 1.8, 'triangle', 0.28)
    if (l !== undefined) hit(nextAt, note(l), len * 1.6, 'square', 0.07)
    step++
    nextAt += len
  }
}

function volume() {
  if (ctx && out) out.gain.setTargetAtTime(muted || recording ? 0 : speaking ? 0.08 : 0.35, ctx.currentTime, 0.08)
}

/** Browsers only allow sound after a tap, so call this from one. */
export function wakeMusic() {
  if (!ctx) {
    ctx = audioContext()
    if (!ctx) return
    audioMode('playback')
    out = ctx.createGain()
    out.gain.value = 0
    out.connect(ctx.destination)
    volume()
    window.setInterval(schedule, 80)
    // phones keep playing web audio in the background unless we pause it ourselves
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) ctx?.suspend().catch(() => {})
      else ctx?.resume().catch(() => {})
    })
  }
  ctx.resume().catch(() => {})
}

export function setTune(next: Tune) {
  if (next !== tune) {
    tune = next
    step = 0
  }
}

export function setMuted(value: boolean) {
  muted = value
  volume()
}

export function setDuck(value: boolean) {
  speaking = value
  volume()
}

export function setRecording(value: boolean) {
  recording = value
  volume()
}

/** A two-tone truck horn: "paa-paaam". */
export function honk(long = false) {
  wakeMusic()
  if (!ctx || muted) return
  const start = ctx.currentTime + 0.02
  const blasts: [number, number, number][] = long
    ? [[0, 0.18, 1], [0.22, 0.18, 1], [0.44, 0.6, 0.84]]
    : [[0, 0.14, 1], [0.18, 0.34, 0.84]]
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 2600
  filter.connect(ctx.destination)
  for (const [at, length, pitch] of blasts) {
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.001, start + at)
    gain.gain.exponentialRampToValueAtTime(0.11, start + at + 0.02)
    gain.gain.setValueAtTime(0.11, start + at + length - 0.04)
    gain.gain.exponentialRampToValueAtTime(0.001, start + at + length)
    gain.connect(filter)
    // two reeds a third apart, plus a slightly detuned one for the rasp
    for (const freq of [311, 392, 314]) {
      const o = ctx.createOscillator()
      o.type = 'sawtooth'
      o.frequency.value = freq * pitch
      o.connect(gain)
      o.start(start + at)
      o.stop(start + at + length)
    }
  }
}
