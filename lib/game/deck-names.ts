import type { DeckId, Lang } from './types'

export const DECK_LABELS: Record<DeckId, { name: string; tagline: string }> = {
  exes: { name: 'Situationships & Exes', tagline: 'Online at 3 AM, again' },
  groupchat: { name: 'Group Chat Crimes', tagline: 'Seen. Not replied.' },
  ghar: { name: 'Ghar Ka Scandal', tagline: 'Who finished the pickle?' },
  campus: { name: 'Campus Cooked', tagline: 'Proxy caught live' },
  newyear: { name: 'New Year, Same Liar', tagline: 'Resolutions: deceased' },
  nonsense: { name: 'Absolute Nonsense', tagline: 'There is a goat. Talk.' },
}

export const LANGUAGE_LABELS: Record<Lang, string> = {
  'en-IN': 'English',
  'hi-IN': 'हिंदी',
  'te-IN': 'తెలుగు',
  'ta-IN': 'தமிழ்',
  'bn-IN': 'বাংলা',
  'mr-IN': 'मराठी',
  'gu-IN': 'ગુજરાતી',
  'kn-IN': 'ಕನ್ನಡ',
  'pa-IN': 'ਪੰਜਾਬੀ',
  'od-IN': 'ଓଡ଼ିଆ',
}
