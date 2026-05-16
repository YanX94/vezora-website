import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Github } from 'lucide-react'
import { Logo } from './Logo'
import { LanguageSwitcher } from './LanguageSwitcher'

export function Footer() {
  const { t } = useTranslation()
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-white/10 bg-dark-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          {/* Logo + tagline */}
          <div className="flex flex-col items-center md:items-start gap-3">
            <div className="flex items-center gap-3">
              <Logo size={28} />
              <span className="text-lg font-bold text-white">Vezora</span>
            </div>
            <p className="text-sm text-gray-500">{t('footer.tagline')}</p>
          </div>

          {/* Links + language */}
          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
            <LanguageSwitcher />
            <Link
              to="/privacy"
              className="text-sm text-gray-500 hover:text-gray-300 transition-colors duration-200"
            >
              {t('footer.privacy')}
            </Link>
            <Link
              to="/terms"
              className="text-sm text-gray-500 hover:text-gray-300 transition-colors duration-200"
            >
              {t('footer.terms')}
            </Link>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-300 transition-colors duration-200"
            >
              <Github size={14} />
              {t('footer.github')}
            </a>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-8 pt-8 border-t border-white/5 text-center">
          <p className="text-sm text-gray-600">
            {t('footer.copyright', { year })}
          </p>
        </div>
      </div>
    </footer>
  )
}
