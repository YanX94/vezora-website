import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Download,
  Smartphone,
  Crown,
  Zap,
  LogOut,
  Mail,
  Key,
  CheckCircle2,
  ArrowUpRight,
  Loader2,
  Monitor,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { supabase } from '../lib/supabase'
import { checkoutSubscription, checkoutOneTime, PRICE_PRO_MONTHLY, PRICE_LIFETIME } from '../lib/stripe'
import { Avatar } from '../components/Avatar'
import { DashboardSubmissionsSection } from '../components/DashboardSubmissionsSection'

function LicenseBadge({ type }: { type: string }) {
  const { t } = useTranslation()

  const config = {
    free: {
      label: t('dashboard.license.free'),
      className: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
      icon: null,
    },
    pro: {
      label: t('dashboard.license.pro'),
      className: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      icon: <Zap size={12} />,
    },
    lifetime: {
      label: t('dashboard.license.lifetime'),
      className: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      icon: <Crown size={12} />,
    },
  }

  const c = config[type as keyof typeof config] ?? config.free

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${c.className}`}
    >
      {c.icon}
      {c.label}
    </span>
  )
}

export function Dashboard() {
  const { t } = useTranslation()
  const { user, profile, signOut, loading } = useAuth()
  const [signingOut, setSigningOut] = useState(false)
  const [resetSent, setResetSent] = useState(false)
  const [resetLoading, setResetLoading] = useState(false)
  const [checkoutLoading, setCheckoutLoading] = useState<'pro' | 'lifetime' | null>(null)
  const [checkoutError, setCheckoutError] = useState<string | null>(null)
  const [profileTimeout, setProfileTimeout] = useState(false)

  // Debug: log profile changes
  useEffect(() => {
    console.log('🎯 Dashboard - Profile state:', {
      hasProfile: !!profile,
      licenseType: profile?.license_type,
      email: profile?.email,
      fullProfile: profile
    })
  }, [profile])

  // Safety timeout for profile loading
  useEffect(() => {
    if (user && !profile && !loading) {
      const timer = setTimeout(() => {
        console.warn('⏰ Profile loading timeout - continuing anyway')
        setProfileTimeout(true)
      }, 3000)
      
      return () => clearTimeout(timer)
    }
  }, [user, profile, loading])

  const handleSignOut = async () => {
    setSigningOut(true)
    try {
      await signOut()
    } catch (err) {
      console.error('Sign out error:', err)
    }
    window.location.href = '/'
  }

  const handleProCheckout = async () => {
    setCheckoutLoading('pro')
    setCheckoutError(null)
    try {
      await checkoutSubscription(PRICE_PRO_MONTHLY, user?.email ?? undefined, user?.id ?? undefined)
    } catch (err: any) {
      console.error('Pro checkout error:', err)
      setCheckoutError(err?.message || t('dashboard.checkout_error'))
    } finally {
      setCheckoutLoading(null)
    }
  }

  const handleLifetimeCheckout = async () => {
    setCheckoutLoading('lifetime')
    setCheckoutError(null)
    try {
      await checkoutOneTime(PRICE_LIFETIME, user?.email ?? undefined, user?.id ?? undefined)
    } catch (err: any) {
      console.error('Lifetime checkout error:', err)
      setCheckoutError(err?.message || t('dashboard.checkout_error'))
    } finally {
      setCheckoutLoading(null)
    }
  }

  const handlePasswordReset = async () => {
    if (!user?.email) return
    setResetLoading(true)
    try {
      await supabase.auth.resetPasswordForEmail(user.email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })
      setResetSent(true)
    } catch (err) {
      console.error('Password reset error:', err)
    } finally {
      setResetLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <Loader2 className="animate-spin text-indigo-400" size={32} />
      </div>
    )
  }

  // Wait for profile to load if user is authenticated (with timeout)
  if (user && !profile && !loading && !profileTimeout) {
    console.log('⏳ Waiting for profile to load...')
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <Loader2 className="animate-spin text-indigo-400" size={32} />
      </div>
    )
  }

  const licenseType = profile?.license_type ?? 'free'
  const isPaid = licenseType === 'pro' || licenseType === 'lifetime'

  console.log('🎨 Rendering Dashboard with license:', licenseType)

  return (
    <div className="min-h-screen bg-dark-950 pt-16">
      {/* Background */}
      <div className="fixed top-0 right-0 w-96 h-96 bg-indigo-600/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-10 flex items-center gap-4">
          <Avatar 
            username={profile?.username}
            email={user?.email || ''}
            avatarStyle={profile?.avatar_style as any}
            size={64}
          />
          <div>
            <p className="text-gray-400 text-sm mb-1">{t('dashboard.welcome')}</p>
            <h1 className="text-3xl font-bold text-white">
              {profile?.username || user?.email}
            </h1>
          </div>
        </div>

        <div className="space-y-6">
          {/* License Card */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-lg font-semibold text-white mb-1">
                  {t('dashboard.license.title')}
                </h2>
                <p className="text-sm text-gray-400">{t('dashboard.license.current_plan')}</p>
              </div>
              <LicenseBadge type={licenseType} />
            </div>

            {!isPaid && (
              <div className="p-4 rounded-xl bg-indigo-600/5 border border-indigo-500/20">
                <p className="text-sm font-semibold text-white mb-1">
                  {t('dashboard.license.upgrade_title')}
                </p>
                <p className="text-sm text-gray-400 mb-4">
                  {t('dashboard.license.upgrade_subtitle')}
                </p>
                {checkoutError && (
                  <div className="mb-3 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
                    {checkoutError}
                  </div>
                )}
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={handleProCheckout}
                    disabled={checkoutLoading === 'pro'}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-lg transition-all duration-200 hover:shadow-lg hover:shadow-indigo-500/25 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {checkoutLoading === 'pro' ? <Loader2 size={14} className="animate-spin" /> : <Zap size={14} />}
                    {t('dashboard.license.upgrade_pro')}
                  </button>
                  <button
                    onClick={handleLifetimeCheckout}
                    disabled={checkoutLoading === 'lifetime'}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 text-sm font-semibold rounded-lg border border-amber-500/20 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {checkoutLoading === 'lifetime' ? <Loader2 size={14} className="animate-spin" /> : <Crown size={14} />}
                    {t('dashboard.license.upgrade_lifetime')}
                  </button>
                </div>
              </div>
            )}

            {isPaid && (
              <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
                <CheckCircle2 size={20} className="text-emerald-400 flex-shrink-0" />
                <p className="text-sm text-emerald-300">
                  {licenseType === 'lifetime'
                    ? t('dashboard.license.lifetime_access')
                    : t('dashboard.license.pro_access')}
                </p>
              </div>
            )}
          </div>

          {/* Downloads */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-white mb-6">{t('dashboard.download.title')}</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Desktop */}
              <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center">
                    <Monitor size={18} className="text-indigo-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {t('dashboard.download.desktop_title')}
                    </p>
                    <p className="text-xs text-gray-500">{t('dashboard.download.desktop_subtitle')}</p>
                  </div>
                </div>
                <a
                  href="#"
                  className="inline-flex items-center gap-2 w-full justify-center px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-lg transition-all duration-200 hover:shadow-lg hover:shadow-indigo-500/25"
                >
                  <Download size={14} />
                  {t('dashboard.download.desktop_button')}
                </a>
              </div>

              {/* Mobile */}
              <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center">
                    <Smartphone size={18} className="text-purple-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {t('dashboard.download.mobile_title')}
                    </p>
                    <p className="text-xs text-gray-500">{t('dashboard.download.mobile_subtitle')}</p>
                  </div>
                </div>
                <div className="relative">
                  <button
                    disabled
                    className="inline-flex items-center gap-2 w-full justify-center px-4 py-2.5 bg-white/5 text-gray-500 text-sm font-semibold rounded-lg border border-white/10 cursor-not-allowed"
                  >
                    <ArrowUpRight size={14} />
                    {t('dashboard.download.mobile_button')}
                  </button>
                  <span className="absolute -top-2 -right-2 px-2 py-0.5 bg-amber-500/20 text-amber-400 text-[10px] font-semibold rounded-full border border-amber-500/30">
                    {t('dashboard.download.coming_soon')}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {user?.id && <DashboardSubmissionsSection userId={user.id} />}

          {/* Account */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-white mb-6">{t('dashboard.account.title')}</h2>

            <div className="space-y-4">
              {/* Email */}
              <div className="flex items-center gap-3 p-4 rounded-xl bg-white/5 border border-white/10">
                <Mail size={16} className="text-gray-500 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-500 mb-0.5">{t('dashboard.account.email_label')}</p>
                  <p className="text-sm text-white truncate">{user?.email}</p>
                </div>
              </div>

              {/* Change password */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
                <div className="flex items-center gap-3">
                  <Key size={16} className="text-gray-500 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-white">
                      {t('dashboard.account.change_password')}
                    </p>
                    <p className="text-xs text-gray-500">
                      {t('dashboard.account.change_password_subtitle')}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handlePasswordReset}
                  disabled={resetLoading || resetSent}
                  className="flex-shrink-0 px-4 py-2 text-sm font-medium text-indigo-400 hover:text-indigo-300 bg-indigo-600/10 hover:bg-indigo-600/20 rounded-lg border border-indigo-500/20 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {resetLoading && <Loader2 size={12} className="animate-spin" />}
                  {resetSent ? `✓ ${t('dashboard.account.reset_sent')}` : t('dashboard.account.change_password_button')}
                </button>
              </div>

              {/* Sign out */}
              <button
                onClick={handleSignOut}
                disabled={signingOut}
                className="flex items-center gap-3 w-full p-4 rounded-xl bg-rose-500/5 border border-rose-500/20 text-rose-400 hover:bg-rose-500/10 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {signingOut ? (
                  <Loader2 size={16} className="animate-spin flex-shrink-0" />
                ) : (
                  <LogOut size={16} className="flex-shrink-0" />
                )}
                <span className="text-sm font-medium">{t('dashboard.account.signout')}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
