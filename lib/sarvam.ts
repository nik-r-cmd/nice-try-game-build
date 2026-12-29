import { MOODS, type Lang, type Mood } from '@/lib/game/types'

const BASE_URL = 'https://api.sarvam.ai'

export class SarvamError extends Error {
  constructor(
    public endpoint: string,
    public status: number,
    public detail: string,
  ) {
    super(`Sarvam ${endpoint} failed with status ${status}`)
  }
}

export const LANGUAGE_NAMES: Record<Lang, string> = {
  'en-IN': 'Indian English',
  'hi-IN': 'Hindi',
  'te-IN': 'Telugu',
  'ta-IN': 'Tamil',
  'bn-IN': 'Bengali',
  'mr-IN': 'Marathi',
  'gu-IN': 'Gujarati',
  'kn-IN': 'Kannada',
  'pa-IN': 'Punjabi',
  'od-IN': 'Odia',
}

function apiKey() {
  const key = process.env.SARVAM_API_KEY
  if (!key) throw new SarvamError('config', 0, 'SARVAM_API_KEY is not set')
  return key
}

async function request<T>(path: string, init: { json?: unknown; form?: FormData }, timeoutMs: number): Promise<T> {
  const headers: Record<string, string> = { 'api-subscription-key': apiKey() }
  if (init.json !== undefined) headers['content-type'] = 'application/json'
  let res: Response
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method: 'POST',
      headers,
      body: init.form ?? JSON.stringify(init.json),
      signal: AbortSignal.timeout(timeoutMs),
      cache: 'no-store',
    })
  } catch (err) {
    throw new SarvamError(path, 0, err instanceof Error ? err.message : 'network error')
  }
  if (!res.ok) {
    const detail = await res.text().catch(() => '')
    throw new SarvamError(path, res.status, detail.slice(0, 500))
  }
  return (await res.json()) as T
}

function speakerFor(lang: Lang) {
  try {
    const voices = JSON.parse(process.env.VOICES ?? '{}')
    if (typeof voices?.[lang] === 'string') return voices[lang] as string
  } catch {
    console.error('[nice-try] VOICES is not valid JSON')
  }
  return process.env.SARVAM_TTS_SPEAKER || undefined
}

let moodTagsCache: Partial<Record<Mood, string>> | null = null
function moodTag(mood: Mood) {
  if (!moodTagsCache) {
    try {
      const parsed = JSON.parse(process.env.MOOD_TAGS ?? '{}')
      moodTagsCache = typeof parsed === 'object' && parsed ? parsed : {}
    } catch {
      console.error('[nice-try] MOOD_TAGS is not valid JSON')
      moodTagsCache = {}
    }
  }
  const tag = moodTagsCache?.[mood]
  return typeof tag === 'string' ? tag : ''
}

// the released voice model, used when the configured one is unavailable (early access ends with the hackathon)
const PUBLIC_TTS_MODEL = 'bulbul:v3'

async function synthesise(body: Record<string, unknown>, timeoutMs: number) {
  const data = await request<{ audios?: string[]; request_id?: string }>('/text-to-speech', { json: body }, timeoutMs)
  const audio = data.audios?.[0]
  if (!audio) throw new SarvamError('/text-to-speech', 200, 'no audio returned')
  return { audio, requestId: data.request_id ?? null }
}

export async function textToSpeech(line: string, mood: Mood, lang: Lang) {
  const model = process.env.SARVAM_TTS_MODEL
  if (model && model !== PUBLIC_TTS_MODEL) {
    const tag = moodTag(mood)
    const text = (tag ? `${tag} ${line}` : line).slice(0, 500)
    try {
      return await synthesise({ text, language_code: lang, model, speaker: speakerFor(lang) }, 30_000)
    } catch (err) {
      console.error('[nice-try] configured voice failed, using the public one:', err)
    }
  }
  // mood tags and voice names above belong to the configured model, so send neither
  return synthesise({ text: line.slice(0, 500), language_code: lang, model: PUBLIC_TTS_MODEL, speaker: 'shubh' }, 25_000)
}

export async function translate(input: string, target: Lang) {
  if (target === 'en-IN') return input
  const data = await request<{ translated_text?: string }>(
    '/translate',
    { json: { input, source_language_code: 'en-IN', target_language_code: target, model: 'mayura:v1', mode: 'code-mixed' } },
    20_000,
  )
  if (!data.translated_text) throw new SarvamError('/translate', 200, 'no translation returned')
  return data.translated_text
}

const EXTENSIONS: Record<string, string> = {
  'audio/webm': 'webm',
  'audio/ogg': 'ogg',
  'audio/mp4': 'm4a',
  'audio/mpeg': 'mp3',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
  'audio/aac': 'aac',
}

export function audioExtension(mime: string) {
  return EXTENSIONS[mime.split(';')[0].trim().toLowerCase()] ?? null
}

export async function dictate(file: Blob, lang: Lang) {
  const baseType = file.type.split(';')[0].trim().toLowerCase()
  const ext = audioExtension(baseType) ?? 'webm'
  const form = new FormData()
  form.append('file', new File([file], `reply.${ext}`, { type: baseType }))
  form.append('language_code', lang)
  try {
    const data = await request<{ text?: string; transcript?: string }>('/v2/dictate', { form }, 30_000)
    const text = (data.text ?? data.transcript ?? '').trim()
    if (text) return text
  } catch (err) {
    console.error('[nice-try] dictate failed, trying speech-to-text:', err)
  }
  const stt = new FormData()
  stt.append('file', new File([file], `reply.${ext}`, { type: baseType }))
  stt.append('model', 'saaras:v4')
  stt.append('language_code', lang)
  const data = await request<{ transcript?: string }>('/speech-to-text', { form: stt }, 30_000)
  return (data.transcript ?? '').trim()
}

export async function chat(content: string) {
  const data = await request<{ choices?: { message?: { content?: string | null } }[] }>(
    '/v1/chat/completions',
    // reasoning is on by default, which is slow and can leave the reply empty
    { json: { model: 'sarvam-105b', messages: [{ role: 'user', content }], reasoning_effort: null, max_tokens: 400 } },
    20_000,
  )
  const text = data.choices?.[0]?.message?.content ?? ''
  return text.replace(/<think>[\s\S]*?<\/think>/g, '').trim()
}

export async function prismForgivenOdds(conversation: { speaker: string; text: string }[]) {
  const data = await request<{ answers?: { forgiven?: { noul?: number } } }>(
    '/v2/systemone',
    {
      json: {
        model: 'sarvam-prism',
        state: { conversation },
        questions: {
          forgiven: {
            type: 'noul',
            instructions:
              "Did the player's excuses work well enough to be forgiven? Reward creative, consistent, charming excuses.",
          },
        },
      },
    },
    30_000,
  )
  const odds = data.answers?.forgiven?.noul
  if (typeof odds !== 'number' || Number.isNaN(odds)) throw new SarvamError('/v2/systemone', 200, 'no odds returned')
  return Math.min(1, Math.max(0, odds))
}

export async function speechToText(wav: Buffer, lang: Lang) {
  const form = new FormData()
  form.append('file', new File([new Uint8Array(wav)], 'line.wav', { type: 'audio/wav' }))
  form.append('model', 'saaras:v4')
  form.append('mode', 'verbatim')
  form.append('language_code', lang)
  const data = await request<{ transcript?: string; request_id?: string }>('/speech-to-text', { form }, 30_000)
  return { transcript: data.transcript ?? '', requestId: data.request_id ?? null }
}

export function isMood(value: unknown): value is Mood {
  return typeof value === 'string' && (MOODS as readonly string[]).includes(value)
}
