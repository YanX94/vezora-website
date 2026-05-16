import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'

/** Syncs <title> and meta description with the active i18n language. */
export function DocumentHead() {
  const { t, i18n } = useTranslation()

  useEffect(() => {
    document.title = t('meta.title')

    const descriptionTag = document.querySelector('meta[name="description"]')
    if (descriptionTag) {
      descriptionTag.setAttribute('content', t('meta.description'))
    }
  }, [t, i18n.language])

  return null
}
