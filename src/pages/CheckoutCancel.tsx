import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { XCircle, ArrowLeft } from 'lucide-react'

export function CheckoutCancel() {
  const { t } = useTranslation()

  return (
    <div className="min-h-screen bg-dark-950 flex items-center justify-center px-4 pt-16">
      {/* Background */}
      <div className="fixed top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-rose-600/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-md text-center">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-10">
          {/* Cancel icon */}
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-rose-500/10 border border-rose-500/20 mb-6">
            <XCircle size={40} className="text-rose-400" />
          </div>

          <h1 className="text-2xl font-bold text-white mb-3">{t('checkout.cancel.title')}</h1>
          <p className="text-gray-400 mb-8">{t('checkout.cancel.subtitle')}</p>

          <Link
            to="/#pricing"
            className="inline-flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl border border-white/10 hover:border-white/20 transition-all duration-200"
          >
            <ArrowLeft size={16} />
            {t('checkout.cancel.back_pricing')}
          </Link>
        </div>
      </div>
    </div>
  )
}
