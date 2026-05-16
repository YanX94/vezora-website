import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { CheckCircle2, Loader2, ArrowRight } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { supabase } from '../lib/supabase'
import type { LicenseType } from '../lib/supabase'

export function CheckoutSuccess() {
  const { t } = useTranslation()
  const { user, refreshProfile } = useAuth()
  const [searchParams] = useSearchParams()
  const [updating, setUpdating] = useState(true)
  const [updated, setUpdated] = useState(false)

  const plan = searchParams.get('plan') as LicenseType | null

  useEffect(() => {
    async function updateLicense() {
      if (!user || !plan) {
        setUpdating(false)
        return
      }

      // Only update for valid paid plans
      if (plan !== 'pro' && plan !== 'lifetime') {
        setUpdating(false)
        return
      }

      try {
        const { error } = await supabase
          .from('profiles')
          .update({ license_type: plan })
          .eq('id', user.id)

        if (error) {
          console.error('Error updating license:', error)
        } else {
          await refreshProfile()
          setUpdated(true)
        }
      } catch (err) {
        console.error('Unexpected error updating license:', err)
      } finally {
        setUpdating(false)
      }
    }

    updateLicense()
  }, [user, plan, refreshProfile])

  return (
    <div className="min-h-screen bg-dark-950 flex items-center justify-center px-4 pt-16">
      {/* Background */}
      <div className="fixed top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-md text-center">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-10">
          {updating ? (
            <div className="flex flex-col items-center gap-4">
              <Loader2 size={40} className="animate-spin text-indigo-400" />
              <p className="text-gray-400">{t('common.loading')}</p>
            </div>
          ) : (
            <>
              {/* Success icon */}
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-6">
                <CheckCircle2 size={40} className="text-emerald-400" />
              </div>

              <h1 className="text-2xl font-bold text-white mb-3">
                {t('checkout.success.title')}
              </h1>
              <p className="text-gray-400 mb-2">{t('checkout.success.subtitle')}</p>

              {updated && plan && (
                <div className="mt-4 mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium">
                  <CheckCircle2 size={14} />
                  {plan === 'lifetime' ? 'Lifetime' : 'Pro'} license activated
                </div>
              )}

              {!updated && !updating && (
                <p className="text-sm text-gray-500 mt-2 mb-6">
                  Your license will be activated shortly.
                </p>
              )}

              <div className="mt-6">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-indigo-500/25"
                >
                  {t('checkout.success.go_dashboard')}
                  <ArrowRight size={16} />
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
