import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import {
  Grid3X3,
  Zap,
  Keyboard,
  Layers,
  Move,
  Maximize2,
  ArrowRight,
  Check,
  Star,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { checkoutSubscription, checkoutOneTime, PRICE_PRO_MONTHLY, PRICE_LIFETIME } from '../lib/stripe'

// ─── iPhone Mockup ────────────────────────────────────────────────────────────

function IPhoneMockup() {
  return (
    <div className="relative mx-auto" style={{ width: 220 }}>
      {/* Phone body */}
      <div
        className="relative rounded-[2.5rem] border-2 border-white/20 bg-dark-900 shadow-2xl shadow-indigo-500/10"
        style={{ height: 440 }}
      >
        {/* Notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-6 bg-dark-950 rounded-b-2xl z-10" />

        {/* Screen content */}
        <div className="absolute inset-2 rounded-[2rem] bg-dark-950 overflow-hidden">
          {/* Status bar */}
          <div className="flex items-center justify-between px-4 pt-8 pb-2">
            <span className="text-xs text-gray-500 font-medium">9:41</span>
            <div className="flex items-center gap-1">
              <div className="w-3 h-1.5 bg-gray-500 rounded-sm" />
              <div className="w-1 h-1.5 bg-gray-500 rounded-sm" />
              <div className="w-3 h-1.5 bg-green-400 rounded-sm" />
            </div>
          </div>

          {/* App header */}
          <div className="px-3 pb-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-white">Gaming</span>
              <div className="w-5 h-5 rounded-md bg-indigo-600/30 flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-indigo-400" />
              </div>
            </div>
          </div>

          {/* Button grid */}
          <div className="px-3 grid grid-cols-3 gap-2">
            {[
              { color: 'bg-indigo-600', label: 'OBS', icon: '●' },
              { color: 'bg-purple-600', label: 'Mute', icon: '🎙' },
              { color: 'bg-cyan-700', label: 'Scene 1', icon: '▶' },
              { color: 'bg-rose-700', label: 'Clip', icon: '✂' },
              { color: 'bg-amber-700', label: 'Vol+', icon: '🔊' },
              { color: 'bg-emerald-700', label: 'Vol-', icon: '🔉' },
              { color: 'bg-dark-800 border border-white/10', label: 'Win+D', icon: '⌨' },
              { color: 'bg-dark-800 border border-white/10', label: 'Macro', icon: '⚡' },
              { color: 'bg-indigo-900', label: 'Next', icon: '⏭' },
            ].map((btn, i) => (
              <div
                key={i}
                className={`${btn.color} rounded-xl flex flex-col items-center justify-center gap-1 aspect-square`}
              >
                <span className="text-base leading-none">{btn.icon}</span>
                <span className="text-[9px] text-white/80 font-medium">{btn.label}</span>
              </div>
            ))}
          </div>

          {/* Bottom nav */}
          <div className="absolute bottom-0 left-0 right-0 flex items-center justify-around px-4 py-3 border-t border-white/5">
            {['⊞', '☰', '⚙'].map((icon, i) => (
              <div
                key={i}
                className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm ${
                  i === 0 ? 'bg-indigo-600/30 text-indigo-400' : 'text-gray-600'
                }`}
              >
                {icon}
              </div>
            ))}
          </div>
        </div>

        {/* Side buttons */}
        <div className="absolute -right-1 top-20 w-1 h-12 bg-white/10 rounded-r-sm" />
        <div className="absolute -left-1 top-16 w-1 h-8 bg-white/10 rounded-l-sm" />
        <div className="absolute -left-1 top-28 w-1 h-8 bg-white/10 rounded-l-sm" />
      </div>

      {/* Glow */}
      <div className="hero-device-glow absolute inset-0 rounded-[2.5rem] bg-indigo-500/10 blur-2xl -z-10 scale-110" />
    </div>
  )
}

// ─── Feature Card ─────────────────────────────────────────────────────────────

interface FeatureCardProps {
  icon: React.ReactNode
  title: string
  description: string
}

function FeatureCard({ icon, title, description }: FeatureCardProps) {
  return (
    <div className="group p-6 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/8 hover:border-white/20 hover:-translate-y-1 transition-all duration-300">
      <div className="w-12 h-12 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-4 group-hover:bg-indigo-600/30 transition-colors duration-300">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-white mb-2">{title}</h3>
      <p className="text-sm text-gray-400 leading-relaxed">{description}</p>
    </div>
  )
}

// ─── Pricing Card ─────────────────────────────────────────────────────────────

interface PricingCardProps {
  name: string
  price: string
  period: string
  description: string
  features: string[]
  cta: string
  highlighted?: boolean
  badge?: string
  onCta: () => void
}

function PricingCard({
  name,
  price,
  period,
  description,
  features,
  cta,
  highlighted,
  badge,
  onCta,
}: PricingCardProps) {
  return (
    <div
      className={`relative flex flex-col p-8 rounded-2xl border transition-all duration-300 ${
        highlighted
          ? 'bg-indigo-600/10 border-indigo-500/50 shadow-2xl shadow-indigo-500/10 scale-105'
          : 'bg-white/5 border-white/10 hover:bg-white/8 hover:border-white/20'
      }`}
    >
      {badge && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span
            className={`px-3 py-1 text-xs font-semibold rounded-full ${
              highlighted
                ? 'bg-indigo-600 text-white'
                : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
            }`}
          >
            {badge}
          </span>
        </div>
      )}

      <div className="mb-6">
        <h3 className="text-lg font-bold text-white mb-1">{name}</h3>
        <p className="text-sm text-gray-400">{description}</p>
      </div>

      <div className="mb-6">
        <div className="flex items-end gap-1">
          <span className="text-4xl font-bold text-white">{price}</span>
          <span className="text-gray-400 mb-1 text-sm">{period}</span>
        </div>
      </div>

      <ul className="space-y-3 mb-8 flex-1">
        {features.map((feature, i) => (
          <li key={i} className="flex items-start gap-3">
            <div
              className={`mt-0.5 w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 ${
                highlighted ? 'bg-indigo-600' : 'bg-white/10'
              }`}
            >
              <Check size={10} className="text-white" />
            </div>
            <span className="text-sm text-gray-300">{feature}</span>
          </li>
        ))}
      </ul>

      <button
        onClick={onCta}
        className={`w-full py-3 px-6 rounded-xl font-semibold text-sm transition-all duration-200 active:scale-95 ${
          highlighted
            ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40'
            : 'bg-white/10 hover:bg-white/20 text-white border border-white/10 hover:border-white/20'
        }`}
      >
        {cta}
      </button>
    </div>
  )
}

// ─── Home Page ────────────────────────────────────────────────────────────────

export function Home() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const navigate = useNavigate()

  const handleProCheckout = async () => {
    if (!user) {
      navigate('/signup')
      return
    }
    try {
      await checkoutSubscription(PRICE_PRO_MONTHLY, user.email ?? undefined)
    } catch (err) {
      console.error('Checkout error:', err)
    }
  }

  const handleLifetimeCheckout = async () => {
    if (!user) {
      navigate('/signup')
      return
    }
    try {
      await checkoutOneTime(PRICE_LIFETIME, user.email ?? undefined)
    } catch (err) {
      console.error('Checkout error:', err)
    }
  }

  const features = [
    {
      icon: <Grid3X3 size={22} />,
      title: t('features.items.grids.title'),
      description: t('features.items.grids.description'),
    },
    {
      icon: <Zap size={22} />,
      title: t('features.items.websocket.title'),
      description: t('features.items.websocket.description'),
    },
    {
      icon: <Keyboard size={22} />,
      title: t('features.items.shortcuts.title'),
      description: t('features.items.shortcuts.description'),
    },
    {
      icon: <Layers size={22} />,
      title: t('features.items.profiles.title'),
      description: t('features.items.profiles.description'),
    },
    {
      icon: <Move size={22} />,
      title: t('features.items.dragdrop.title'),
      description: t('features.items.dragdrop.description'),
    },
    {
      icon: <Maximize2 size={22} />,
      title: t('features.items.fullscreen.title'),
      description: t('features.items.fullscreen.description'),
    },
  ]

  // steps variable removed — used inline below

  return (
    <div className="min-h-screen bg-dark-950">
      {/* ── Hero ── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
        {/* Background orbs — fixed to viewport center, not content */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="hero-glow-orb absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-indigo-500/20 rounded-full blur-3xl" />
          <div className="hero-glow-orb hero-glow-orb-b absolute top-1/3 right-1/4 w-[400px] h-[400px] bg-purple-500/15 rounded-full blur-3xl" />
          <div className="hero-glow-orb hero-glow-orb-c absolute bottom-1/4 left-1/2 w-[300px] h-[300px] bg-cyan-500/10 rounded-full blur-3xl" />
        </div>

        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            {/* Left: text */}
            <div className="flex-1 text-center lg:text-left">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 text-xs font-medium mb-6">
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                {t('hero.badge')}
              </div>

              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-tight mb-6">
                {t('hero.tagline').split(' ').slice(0, 3).join(' ')}{' '}
                <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
                  {t('hero.tagline').split(' ').slice(3).join(' ')}
                </span>
              </h1>

              <p className="text-lg text-gray-400 leading-relaxed mb-10 max-w-xl mx-auto lg:mx-0">
                {t('hero.subtitle')}
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link
                  to="/signup"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-all duration-200 hover:shadow-xl hover:shadow-indigo-500/30 active:scale-95 text-base"
                >
                  {t('hero.cta_primary')}
                  <ArrowRight size={18} />
                </Link>
                <button
                  onClick={() =>
                    document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl border border-white/10 hover:border-white/20 transition-all duration-200 active:scale-95 text-base"
                >
                  {t('hero.cta_secondary')}
                </button>
              </div>

              {/* Social proof */}
              <div className="mt-10 flex items-center gap-4 justify-center lg:justify-start">
                <div className="flex -space-x-2">
                  {['bg-indigo-500', 'bg-purple-500', 'bg-cyan-500', 'bg-rose-500'].map(
                    (color, i) => (
                      <div
                        key={i}
                        className={`w-8 h-8 rounded-full ${color} border-2 border-dark-950 flex items-center justify-center text-xs font-bold text-white`}
                      >
                        {String.fromCharCode(65 + i)}
                      </div>
                    )
                  )}
                </div>
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={12} className="text-amber-400 fill-amber-400" />
                  ))}
                  <span className="text-sm text-gray-400 ml-1">Loved by creators</span>
                </div>
              </div>
            </div>

            {/* Right: iPhone mockup */}
            <div className="flex-shrink-0">
              <IPhoneMockup />
            </div>
          </div>
        </div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-dark-950 to-transparent" />
      </section>

      {/* ── Features ── */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              {t('features.title')}
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">{t('features.subtitle')}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <FeatureCard key={i} {...feature} />
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-transparent via-dark-900/50 to-transparent">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              {t('howItWorks.title')}
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">{t('howItWorks.subtitle')}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                number: t('howItWorks.steps.step1.number'),
                title: t('howItWorks.steps.step1.title'),
                description: t('howItWorks.steps.step1.description'),
              },
              {
                number: t('howItWorks.steps.step2.number'),
                title: t('howItWorks.steps.step2.title'),
                description: t('howItWorks.steps.step2.description'),
              },
              {
                number: t('howItWorks.steps.step3.number'),
                title: t('howItWorks.steps.step3.title'),
                description: t('howItWorks.steps.step3.description'),
              },
            ].map((step, i) => (
              <div key={i} className="relative text-center flex flex-col items-center">
                {/* Connector line to next step */}
                {i < 2 && (
                  <div className="hidden md:block absolute top-10 left-[calc(50%+2.5rem)] right-[calc(-50%+2.5rem)] h-px bg-gradient-to-r from-indigo-500/50 to-indigo-500/20" />
                )}
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-indigo-600/10 border border-indigo-500/30 mb-6 relative z-10">
                  <span className="text-2xl font-bold text-indigo-400">{step.number}</span>
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">{step.title}</h3>
                <p className="text-gray-400 leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ── */}
      <section id="pricing" className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              {t('pricing.title')}
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">{t('pricing.subtitle')}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
            <PricingCard
              name={t('pricing.plans.free.name')}
              price={t('pricing.plans.free.price')}
              period={t('pricing.forever')}
              description={t('pricing.plans.free.description')}
              features={t('pricing.plans.free.features', { returnObjects: true }) as string[]}
              cta={t('pricing.plans.free.cta')}
              onCta={() => navigate('/signup')}
            />
            <PricingCard
              name={t('pricing.plans.pro.name')}
              price={t('pricing.plans.pro.price')}
              period={t('pricing.per_month')}
              description={t('pricing.plans.pro.description')}
              features={t('pricing.plans.pro.features', { returnObjects: true }) as string[]}
              cta={t('pricing.plans.pro.cta')}
              highlighted
              badge={t('pricing.badge_popular')}
              onCta={handleProCheckout}
            />
            <PricingCard
              name={t('pricing.plans.lifetime.name')}
              price={t('pricing.plans.lifetime.price')}
              period={t('pricing.one_time')}
              description={t('pricing.plans.lifetime.description')}
              features={t('pricing.plans.lifetime.features', { returnObjects: true }) as string[]}
              cta={t('pricing.plans.lifetime.cta')}
              badge={t('pricing.badge_value')}
              onCta={handleLifetimeCheckout}
            />
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600/20 via-purple-600/10 to-cyan-600/10 border border-indigo-500/20 p-12 text-center">
            {/* Background orbs */}
            <div className="absolute top-0 left-0 w-64 h-64 bg-indigo-600/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 right-0 w-64 h-64 bg-purple-600/20 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />

            <div className="relative z-10">
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">{t('cta.title')}</h2>
              <p className="text-gray-400 text-lg mb-8 max-w-xl mx-auto">{t('cta.subtitle')}</p>
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-all duration-200 hover:shadow-xl hover:shadow-indigo-500/30 active:scale-95 text-base"
              >
                {t('cta.button')}
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
