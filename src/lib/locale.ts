import { LANGUAGE_STORAGE_KEY } from '../constants/storage'

export type AppLanguage = 'en' | 'fr'

export function normalizeLanguage(lng?: string): AppLanguage {
  if (!lng) return 'en'
  return lng.startsWith('fr') ? 'fr' : 'en'
}

export function getStoredLanguage(): AppLanguage | null {
  try {
    const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY)
    if (stored === 'en' || stored === 'fr') return stored
  } catch {
    // localStorage unavailable (SSR / private mode)
  }
  return null
}

export function getInitialLanguage(): AppLanguage {
  const stored = getStoredLanguage()
  if (stored) return stored

  if (typeof navigator !== 'undefined') {
    return navigator.language.toLowerCase().startsWith('fr') ? 'fr' : 'en'
  }

  return 'en'
}

export function persistLanguage(lang: AppLanguage): void {
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, lang)
  } catch {
    // ignore
  }
  document.documentElement.lang = lang
}

export function formatLocaleDate(
  date: string | Date,
  options?: Intl.DateTimeFormatOptions
): string {
  const lang = normalizeLanguage(
    typeof document !== 'undefined' ? document.documentElement.lang : 'en'
  )
  return new Date(date).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', options)
}

export function formatLocaleDateTime(date: string | Date): string {
  const lang = normalizeLanguage(
    typeof document !== 'undefined' ? document.documentElement.lang : 'en'
  )
  return new Date(date).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')
}
