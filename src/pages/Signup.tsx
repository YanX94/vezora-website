import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Mail, Lock, AlertCircle, Loader2, CheckCircle2, User } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { Logo } from '../components/Logo'
import { AuthGlowBackground } from '../components/AuthGlowBackground'
import { getAvatarUrl, AVATAR_STYLES, type AvatarStyle } from '../utils/avatar'

export function Signup() {
  const { t } = useTranslation()
  const { signUp, user, loading } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [avatarStyle, setAvatarStyle] = useState<AvatarStyle>('avataaars')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  // Redirect if already logged in
  useEffect(() => {
    if (!loading && user) {
      navigate('/dashboard', { replace: true })
    }
  }, [user, loading, navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!username.trim()) {
      setError('Username is required')
      return
    }

    if (username.length < 3) {
      setError('Username must be at least 3 characters')
      return
    }

    if (!/^[a-zA-Z0-9_-]+$/.test(username)) {
      setError('Username can only contain letters, numbers, hyphens and underscores')
      return
    }

    if (password !== confirmPassword) {
      setError(t('auth.signup.error_password_match'))
      return
    }

    if (password.length < 8) {
      setError(t('auth.signup.error_password_length'))
      return
    }

    setSubmitting(true)

    try {
      await signUp(email, password, { username, avatar_style: avatarStyle })
      setSuccess(true)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : ''
      console.error('Signup error:', message)
      
      if (message.includes('duplicate') || message.includes('unique')) {
        setError('Username or email already taken')
      } else {
        setError(t('auth.signup.error_generic'))
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <Loader2 className="animate-spin text-indigo-400" size={32} />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-950 flex items-center justify-center px-4 pt-16">
      <AuthGlowBackground />

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3 group">
            <Logo size={36} />
            <span className="text-2xl font-bold text-white">Vezora</span>
          </Link>
        </div>

        {/* Card */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8">
          {success ? (
            /* Success state */
            <div className="text-center py-4">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-6">
                <CheckCircle2 size={32} className="text-emerald-400" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-3">
                {t('auth.signup.success_title')}
              </h2>
              <p className="text-gray-400 leading-relaxed mb-6">
                {t('auth.signup.success_message')}
              </p>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-all duration-200"
              >
                {t('auth.login.submit')}
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-8">
                <h1 className="text-2xl font-bold text-white mb-2">{t('auth.signup.title')}</h1>
                <p className="text-gray-400">{t('auth.signup.subtitle')}</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Avatar Preview */}
                <div className="flex justify-center">
                  <div className="relative">
                    <img
                      src={getAvatarUrl(username || email || 'user', avatarStyle, 120)}
                      alt="Avatar preview"
                      className="w-24 h-24 rounded-full border-2 border-white/10"
                    />
                  </div>
                </div>

                {/* Avatar Style Selector */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Avatar Style
                  </label>
                  <select
                    value={avatarStyle}
                    onChange={(e) => setAvatarStyle(e.target.value as AvatarStyle)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors duration-200"
                  >
                    {AVATAR_STYLES.map((style) => (
                      <option key={style.value} value={style.value} className="bg-dark-900">
                        {style.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Username */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Username
                  </label>
                  <div className="relative">
                    <User
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                    />
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
                      required
                      autoComplete="username"
                      className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors duration-200"
                      placeholder="johndoe"
                      minLength={3}
                      maxLength={20}
                    />
                  </div>
                  <p className="mt-1 text-xs text-gray-500">
                    3-20 characters, letters, numbers, hyphens and underscores only
                  </p>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    {t('auth.signup.email')}
                  </label>
                  <div className="relative">
                    <Mail
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                    />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      autoComplete="email"
                      className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors duration-200"
                      placeholder="you@example.com"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    {t('auth.signup.password')}
                  </label>
                  <div className="relative">
                    <Lock
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                    />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      autoComplete="new-password"
                      className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors duration-200"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    {t('auth.signup.confirm_password')}
                  </label>
                  <div className="relative">
                    <Lock
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                    />
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      autoComplete="new-password"
                      className={`w-full bg-white/5 border rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:ring-1 transition-colors duration-200 ${
                        confirmPassword && password !== confirmPassword
                          ? 'border-rose-500/50 focus:border-rose-500 focus:ring-rose-500'
                          : 'border-white/10 focus:border-indigo-500 focus:ring-indigo-500'
                      }`}
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                {/* Error */}
                {error && (
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
                    <AlertCircle size={16} className="flex-shrink-0" />
                    {error}
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-6 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-indigo-500/25 active:scale-95 flex items-center justify-center gap-2"
                >
                  {submitting && <Loader2 size={16} className="animate-spin" />}
                  {t('auth.signup.submit')}
                </button>
              </form>

              {/* Login link */}
              <p className="mt-6 text-center text-sm text-gray-400">
                {t('auth.signup.has_account')}{' '}
                <Link
                  to="/login"
                  className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors duration-200"
                >
                  {t('auth.signup.login_link')}
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
