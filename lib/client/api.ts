import type { PublicMatch } from '@/lib/game/types'

const FALLBACK = 'My horn choked on that one. Give it another go.'

export class ApiError extends Error {
  constructor(
    message: string,
    public code: string,
    public status: number,
  ) {
    super(message)
  }
}

export async function api<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response
  try {
    res = await fetch(url, init)
  } catch {
    throw new ApiError('No signal in this courtroom. Check your internet and try again.', 'network', 0)
  }
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    throw new ApiError(data?.error?.message ?? FALLBACK, data?.error?.code ?? 'upstream', res.status)
  }
  return data as T
}

export function postJson<T = { match: PublicMatch }>(url: string, body: unknown) {
  return api<T>(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
}

export async function dictateAudio(matchId: string, blob: Blob) {
  const ext = blob.type.includes('mp4') ? 'mp4' : blob.type.includes('ogg') ? 'ogg' : 'webm'
  const form = new FormData()
  form.append('file', new File([blob], `voice.${ext}`, { type: blob.type }))
  const { text } = await api<{ text: string }>(`/api/match/${matchId}/dictate`, { method: 'POST', body: form })
  return text
}
