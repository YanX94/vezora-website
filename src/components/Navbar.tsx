import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Menu, X, Home, Tag, LayoutDashboard, LogOut, Shield, Download } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { LanguageSwitcher } from './LanguageSwitcher'
import { Logo } from './Logo'

type NavItem = {
  label: string
  to?: string
  icon: LucideIcon
  onClick?: (e: React.MouseEvent) => void
  isActive?: boolean
}

export function Navbar() {
  const { t } = useTranslation()
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const isAdmin = profile?.is_admin === true

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname, location.hash])

  const scrollToPricingSection = () => {
    const pricingSection = document.getElementById('pricing')
    if (!pricingSection) return false
    pricingSection.scrollIntoView({ behavior: 'smooth', block: 'start' })
    return true
  }

  const handleHomeClick = (e: React.MouseEvent) => {
    e.preventDefault()

    if (location.pathname !== '/' || location.hash) {
      navigate('/')
      window.setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }, 80)
      return
    }

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handlePricingClick = (e: React.MouseEvent) => {
    e.preventDefault()
    if (location.pathname !== '/') {
      navigate('/#pricing')
      return
    }

    navigate('/#pricing')
    if (!scrollToPricingSection()) {
      window.setTimeout(() => {
        scrollToPricingSection()
      }, 120)
    }
  }

  useEffect(() => {
    if (location.pathname !== '/' || location.hash !== '#pricing') {
      return
    }

    if (!scrollToPricingSection()) {
      const timer = window.setTimeout(() => {
        scrollToPricingSection()
      }, 120)
      return () => window.clearTimeout(timer)
    }
  }, [location.pathname, location.hash])

  const handleLogoClick = (e: React.MouseEvent) => {
    if (location.pathname === '/' && !location.hash) {
      e.preventDefault()
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    if (location.pathname === '/' && location.hash) {
      e.preventDefault()
      navigate('/')
      window.setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }, 80)
    }
  }

  const handleDownloadsClick = (e: React.MouseEvent) => {
    e.preventDefault()

    if (location.pathname !== '/downloads' || location.hash) {
      navigate('/downloads')
      window.setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }, 80)
      return
    }

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSignOut = async () => {
    try {
      await signOut()
    } catch (err) {
      console.error('Sign out error:', err)
    }
    window.location.href = '/'
  }

  const navItems: NavItem[] = [
    {
      label: t('nav.home'),
      to: '/',
      icon: Home,
      onClick: handleHomeClick,
      isActive: location.pathname === '/' && location.hash !== '#pricing',
    },
    {
      label: t('nav.pricing'),
      icon: Tag,
      onClick: handlePricingClick,
      isActive: location.hash === '#pricing',
    },
    {
      label: t('nav.downloads'),
      to: '/downloads',
      icon: Download,
      onClick: handleDownloadsClick,
      isActive: location.pathname.startsWith('/downloads'),
    },
  ]

  const navControlClass = (active?: boolean) =>
    `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 ${
      active
        ? 'bg-white/10 text-white'
        : 'text-gray-400 hover:bg-white/10 hover:text-white'
    }`

  const mobileControlClass = (active?: boolean) =>
    `flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all duration-200 ${
      active
        ? 'bg-white/10 text-white'
        : 'text-gray-300 hover:bg-white/10 hover:text-white'
    }`

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-black/[0.92] backdrop-blur-md border-b border-white/10 shadow-xl shadow-black/20'
          : 'bg-black/[0.85] backdrop-blur-sm border-b border-white/5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid h-16 grid-cols-[auto_1fr_auto] items-center gap-4">
          {/* Logo */}
          <Link to="/" onClick={handleLogoClick} className="group flex min-w-0 items-center gap-3">
            <Logo size={32} />
            <span className="text-xl font-bold text-white tracking-tight group-hover:text-indigo-400 transition-colors duration-200">
              Vezora
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex justify-center items-center gap-3">
            <div className="flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon
                const content = (
                  <>
                    <Icon size={15} className="shrink-0" />
                    <span>{item.label}</span>
                  </>
                )

                return item.to ? (
                  <Link key={item.label} to={item.to} onClick={item.onClick} className={navControlClass(item.isActive)}>
                    {content}
                  </Link>
                ) : (
                  <button key={item.label} onClick={item.onClick} className={navControlClass(item.isActive)}>
                    {content}
                  </button>
                )
              })}
            </div>
            <LanguageSwitcher />
          </div>

          {/* Desktop right side */}
          <div className="hidden md:flex items-center justify-end gap-1">
            {user ? (
              <div className="flex items-center gap-1">
                <Link
                  to="/dashboard"
                  className={navControlClass(location.pathname === '/dashboard')}
                >
                  <LayoutDashboard size={15} />
                  {t('nav.dashboard')}
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className={`flex items-center gap-2 rounded-lg border border-amber-400/25 bg-amber-400/10 px-3 py-2 text-sm font-semibold text-amber-300 transition-all duration-200 hover:bg-amber-400/15 hover:text-amber-200 ${
                      location.pathname.startsWith('/admin') ? 'ring-1 ring-amber-300/30' : ''
                    }`}
                    title={t('nav.adminPanel')}
                  >
                    <Shield size={15} />
                    {t('nav.admin')}
                  </Link>
                )}
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-gray-400 transition-all duration-200 hover:bg-white/10 hover:text-white"
                >
                  <LogOut size={15} />
                  {t('nav.logout')}
                </button>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg px-4 py-2 text-sm font-medium text-gray-300 transition-all duration-200 hover:bg-white/10 hover:text-white"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  to="/signup"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-all duration-200 hover:bg-indigo-500 hover:shadow-lg hover:shadow-indigo-500/25"
                >
                  {t('nav.signup')}
                </Link>
              </>
            )}
          </div>

          {/* Mobile: language + hamburger */}
          <div className="flex items-center justify-end gap-2 md:hidden">
            <LanguageSwitcher />
            <button
              className="rounded-lg p-2 text-gray-400 transition-all duration-200 hover:bg-white/10 hover:text-white"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-black/95 backdrop-blur-md border-t border-white/10">
          <div className="px-4 py-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const content = (
                <>
                  <Icon size={16} />
                  <span>{item.label}</span>
                </>
              )

              return item.to ? (
                <Link key={item.label} to={item.to} onClick={item.onClick} className={mobileControlClass(item.isActive)}>
                  {content}
                </Link>
              ) : (
                <button key={item.label} onClick={item.onClick} className={mobileControlClass(item.isActive)}>
                  {content}
                </button>
              )
            })}

            <div className="pt-2 border-t border-white/10 space-y-1">
              {user ? (
                <>
                  <Link
                    to="/dashboard"
                    className={mobileControlClass(location.pathname === '/dashboard')}
                  >
                    <LayoutDashboard size={16} />
                    {t('nav.dashboard')}
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="flex items-center gap-3 rounded-lg border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-sm font-medium text-amber-300 transition-all duration-200 hover:text-amber-200"
                    >
                      <Shield size={16} />
                      {t('nav.adminPanel')}
                    </Link>
                  )}
                  <button
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-medium text-gray-400 transition-all duration-200 hover:bg-red-500/10 hover:text-red-200"
                  >
                    <LogOut size={16} />
                    {t('nav.logout')}
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="block px-4 py-3 text-sm font-medium text-gray-300 hover:text-white rounded-lg hover:bg-white/10 transition-all duration-200"
                  >
                    {t('nav.login')}
                  </Link>
                  <Link
                    to="/signup"
                    className="block px-4 py-3 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-all duration-200 text-center"
                  >
                    {t('nav.signup')}
                  </Link>
                </>
              )}
            </div>

          </div>
        </div>
      )}
    </nav>
  )
}
