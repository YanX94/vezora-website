import { useTranslation } from 'react-i18next'
import { Globe } from 'lucide-react'
import { normalizeLanguage } from '../lib/locale'

export function LanguageSwitcher() {
  const { t, i18n } = useTranslation()
  const currentLang = normalizeLanguage(i18n.language)

  const setLanguage = (lang: 'en' | 'fr') => {
    if (currentLang !== lang) {
      i18n.changeLanguage(lang)
    }
  }

  return (
    <div
      role="group"
      aria-label={t('language.label')}
      className="flex shrink-0 items-center gap-1 rounded-lg border border-white/10 bg-white/5 p-0.5"
    >
      <Globe size={14} className="ml-1.5 text-gray-500 shrink-0" />
      <button
        type="button"
        onClick={() => setLanguage('fr')}
        className={`rounded-md px-2 py-1 text-xs font-semibold transition-colors ${
          currentLang === 'fr'
            ? 'bg-white/15 text-white'
            : 'text-gray-500 hover:text-gray-300'
        }`}
        aria-pressed={currentLang === 'fr'}
      >
        {t('language.fr')}
      </button>
      <button
        type="button"
        onClick={() => setLanguage('en')}
        className={`rounded-md px-2 py-1 text-xs font-semibold transition-colors ${
          currentLang === 'en'
            ? 'bg-white/15 text-white'
            : 'text-gray-500 hover:text-gray-300'
        }`}
        aria-pressed={currentLang === 'en'}
      >
        {t('language.en')}
      </button>
    </div>
  )
}
