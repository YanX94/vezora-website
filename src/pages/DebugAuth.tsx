import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase, clearAuthStorage } from '../lib/supabase'
import { AlertCircle, CheckCircle2, XCircle, Loader2, Trash2 } from 'lucide-react'

export function DebugAuth() {
  const [status, setStatus] = useState<'checking' | 'success' | 'error'>('checking')
  const [details, setDetails] = useState<any>({})
  const [clearing, setClearing] = useState(false)

  const checkAuth = async () => {
    setStatus('checking')
    const results: any = {
      timestamp: new Date().toISOString(),
      localStorage: {},
      supabase: {},
      network: {},
    }

    try {
      // Check localStorage
      results.localStorage.available = true
      results.localStorage.authToken = localStorage.getItem('sb-auth-token') ? 'present' : 'missing'
      results.localStorage.keys = Object.keys(localStorage).filter(k => k.includes('supabase') || k.includes('sb-'))
    } catch (e: any) {
      results.localStorage.available = false
      results.localStorage.error = e.message
    }

    try {
      // Check Supabase session with timeout
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('getSession timeout after 3s')), 3000)
      )
      
      const sessionPromise = supabase.auth.getSession()
      
      const result = await Promise.race([sessionPromise, timeoutPromise]) as any
      
      results.supabase.sessionCheck = 'success'
      results.supabase.hasSession = !!result.data?.session
      results.supabase.hasUser = !!result.data?.session?.user
      results.supabase.userEmail = result.data?.session?.user?.email || null
      results.supabase.error = result.error?.message || null
    } catch (e: any) {
      results.supabase.sessionCheck = 'failed'
      results.supabase.error = e.message
    }

    try {
      // Check network connectivity to Supabase
      const response = await fetch('https://oiyymcwiprwhrighvxop.supabase.co/rest/v1/', {
        method: 'HEAD',
      })
      results.network.supabaseReachable = response.ok
      results.network.status = response.status
    } catch (e: any) {
      results.network.supabaseReachable = false
      results.network.error = e.message
    }

    setDetails(results)
    
    // Determine overall status
    if (results.supabase.sessionCheck === 'failed' || !results.network.supabaseReachable) {
      setStatus('error')
    } else {
      setStatus('success')
    }
  }

  useEffect(() => {
    checkAuth()
  }, [])

  const handleClearStorage = () => {
    setClearing(true)
    try {
      clearAuthStorage()
      setTimeout(() => {
        setClearing(false)
        checkAuth()
      }, 500)
    } catch (e) {
      setClearing(false)
    }
  }

  return (
    <div className="min-h-screen bg-dark-950 pt-16 px-4">
      <div className="max-w-3xl mx-auto py-12">
        <div className="mb-8">
          <Link to="/" className="text-indigo-400 hover:text-indigo-300 text-sm mb-4 inline-block">
            ← Retour
          </Link>
          <h1 className="text-3xl font-bold text-white mb-2">Debug Authentication</h1>
          <p className="text-gray-400">Diagnostic de l'authentification Supabase</p>
        </div>

        {/* Status Card */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            {status === 'checking' && <Loader2 className="animate-spin text-indigo-400" size={24} />}
            {status === 'success' && <CheckCircle2 className="text-emerald-400" size={24} />}
            {status === 'error' && <XCircle className="text-rose-400" size={24} />}
            <h2 className="text-xl font-semibold text-white">
              {status === 'checking' && 'Vérification en cours...'}
              {status === 'success' && 'Tout fonctionne'}
              {status === 'error' && 'Problème détecté'}
            </h2>
          </div>

          {status === 'error' && (
            <div className="flex items-start gap-2 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm mb-4">
              <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold mb-1">Action recommandée:</p>
                <p>Essayez de vider le cache d'authentification avec le bouton ci-dessous.</p>
              </div>
            </div>
          )}

          <button
            onClick={handleClearStorage}
            disabled={clearing}
            className="flex items-center gap-2 px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-lg border border-rose-500/20 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {clearing ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
            Vider le cache d'authentification
          </button>
        </div>

        {/* Details */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Détails techniques</h3>
          
          <div className="space-y-4">
            {/* localStorage */}
            <div>
              <h4 className="text-sm font-semibold text-gray-300 mb-2">localStorage</h4>
              <pre className="bg-black/30 rounded-lg p-4 text-xs text-gray-300 overflow-x-auto">
                {JSON.stringify(details.localStorage, null, 2)}
              </pre>
            </div>

            {/* Supabase */}
            <div>
              <h4 className="text-sm font-semibold text-gray-300 mb-2">Supabase Auth</h4>
              <pre className="bg-black/30 rounded-lg p-4 text-xs text-gray-300 overflow-x-auto">
                {JSON.stringify(details.supabase, null, 2)}
              </pre>
            </div>

            {/* Network */}
            <div>
              <h4 className="text-sm font-semibold text-gray-300 mb-2">Réseau</h4>
              <pre className="bg-black/30 rounded-lg p-4 text-xs text-gray-300 overflow-x-auto">
                {JSON.stringify(details.network, null, 2)}
              </pre>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-white/10">
            <button
              onClick={checkAuth}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-all duration-200"
            >
              Rafraîchir le diagnostic
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex gap-4">
          <Link
            to="/login"
            className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg border border-white/10 transition-all duration-200"
          >
            Aller à la page de connexion
          </Link>
          <Link
            to="/dashboard"
            className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg border border-white/10 transition-all duration-200"
          >
            Aller au dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
