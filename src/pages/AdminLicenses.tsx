import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import type { Profile } from '../lib/supabase'
import { 
  Crown, 
  Zap, 
  Loader2, 
  RefreshCw, 
  AlertCircle, 
  Search,
  Filter,
  Download,
  Users,
  TrendingUp,
  DollarSign,
  Calendar,
  Mail,
  Shield,
  Trash2,
  Edit,
  Eye,
  X
} from 'lucide-react'
import Swal from 'sweetalert2'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../hooks/useAuth'
import { Avatar } from '../components/Avatar'
import { formatLocaleDate, formatLocaleDateTime } from '../lib/locale'

type FilterType = 'all' | 'free' | 'pro' | 'lifetime' | 'admin'
type SortField = 'email' | 'username' | 'created_at' | 'license_type'
type SortOrder = 'asc' | 'desc'

export function AdminLicenses() {
  const { t } = useTranslation()
  const { user, profile, loading: authLoading } = useAuth()
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [filteredProfiles, setFilteredProfiles] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  
  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState<FilterType>('all')
  const [sortField, setSortField] = useState<SortField>('created_at')
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc')
  
  // Selected user for details
  const [selectedUser, setSelectedUser] = useState<Profile | null>(null)

  // Check if user is admin
  const isAdmin = profile?.is_admin === true

  useEffect(() => {
    if (!authLoading && user && isAdmin) {
      loadProfiles()
    } else if (!authLoading && !isAdmin) {
      setLoading(false)
    }
  }, [authLoading, user, isAdmin])

  // Apply filters and search
  useEffect(() => {
    let result = [...profiles]

    // Filter by type
    if (filterType !== 'all') {
      if (filterType === 'admin') {
        result = result.filter(p => p.is_admin)
      } else {
        result = result.filter(p => p.license_type === filterType)
      }
    }

    // Search
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      result = result.filter(p => 
        p.email.toLowerCase().includes(query) ||
        p.username?.toLowerCase().includes(query) ||
        p.id.toLowerCase().includes(query)
      )
    }

    // Sort
    result.sort((a, b) => {
      let aVal: any = a[sortField]
      let bVal: any = b[sortField]

      if (sortField === 'created_at') {
        aVal = new Date(aVal).getTime()
        bVal = new Date(bVal).getTime()
      }

      if (sortOrder === 'asc') {
        return aVal > bVal ? 1 : -1
      } else {
        return aVal < bVal ? 1 : -1
      }
    })

    setFilteredProfiles(result)
  }, [profiles, searchQuery, filterType, sortField, sortOrder])

  const loadProfiles = async () => {
    setLoading(true)
    setError(null)
    try {
      const { data, error: fetchError } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })

      if (fetchError) throw fetchError
      setProfiles(data || [])
    } catch (error: any) {
      console.error('Error loading profiles:', error)
      setError(error.message || t('admin.errors.loadProfiles'))
    } finally {
      setLoading(false)
    }
  }

  const updateLicense = async (userId: string, newLicense: 'free' | 'pro' | 'lifetime') => {
    setUpdating(userId)
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ license_type: newLicense })
        .eq('id', userId)

      if (error) throw error

      await loadProfiles()
      
      Swal.fire({
        title: t('admin.swal.success'),
        text: t('admin.swal.licenseUpdated', {
          license: t(`admin.license.${newLicense}`),
        }),
        icon: 'success',
        background: '#1a1a2e',
        color: '#fff',
        timer: 2000,
      })
    } catch (error: any) {
      console.error('Error updating license:', error)
      Swal.fire({
        title: t('admin.swal.error'),
        text: error.message,
        icon: 'error',
        background: '#1a1a2e',
        color: '#fff',
      })
    } finally {
      setUpdating(null)
    }
  }

  const toggleAdmin = async (userId: string, currentStatus: boolean) => {
    const result = await Swal.fire({
      title: currentStatus ? t('admin.swal.revokeAdminTitle') : t('admin.swal.grantAdminTitle'),
      text: t('admin.swal.adminPermissionsHint'),
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: t('admin.swal.confirm'),
      cancelButtonText: t('admin.swal.cancel'),
      background: '#1a1a2e',
      color: '#fff',
    })

    if (!result.isConfirmed) return

    setUpdating(userId)
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_admin: !currentStatus })
        .eq('id', userId)

      if (error) throw error

      await loadProfiles()
      
      Swal.fire({
        title: t('admin.swal.success'),
        text: !currentStatus ? t('admin.swal.adminGranted') : t('admin.swal.adminRevoked'),
        icon: 'success',
        background: '#1a1a2e',
        color: '#fff',
        timer: 2000,
      })
    } catch (error: any) {
      Swal.fire({
        title: t('admin.swal.error'),
        text: error.message,
        icon: 'error',
        background: '#1a1a2e',
        color: '#fff',
      })
    } finally {
      setUpdating(null)
    }
  }

  const deleteUser = async (userId: string, email: string) => {
    const result = await Swal.fire({
      title: t('admin.swal.deleteUserTitle'),
      html: t('admin.swal.deleteUserHtml', { email }),
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: t('admin.swal.deletePermanently'),
      cancelButtonText: t('admin.swal.cancel'),
      confirmButtonColor: '#ef4444',
      background: '#1a1a2e',
      color: '#fff',
    })

    if (!result.isConfirmed) return

    setUpdating(userId)
    try {
      // Get current session token
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        throw new Error('No active session')
      }

      // Call Edge Function to delete user
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/delete-user`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ userId }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete user')
      }

      await loadProfiles()
      
      Swal.fire({
        title: t('admin.swal.success'),
        text: t('admin.swal.userDeleted'),
        icon: 'success',
        background: '#1a1a2e',
        color: '#fff',
        timer: 2000,
      })
    } catch (error: any) {
      console.error('Delete error:', error)
      Swal.fire({
        title: t('admin.swal.error'),
        text: error.message || t('admin.swal.deleteUserFailed'),
        icon: 'error',
        background: '#1a1a2e',
        color: '#fff',
      })
    } finally {
      setUpdating(null)
    }
  }

  const exportToCSV = () => {
    const headers = [
      t('admin.csv.email'),
      t('admin.csv.username'),
      t('admin.csv.license'),
      t('admin.csv.admin'),
      t('admin.csv.createdAt'),
    ]
    const rows = filteredProfiles.map(p => [
      p.email,
      p.username || '',
      t(`admin.license.${p.license_type}`),
      p.is_admin ? t('admin.csv.yes') : t('admin.csv.no'),
      formatLocaleDate(p.created_at),
    ])

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `vezora-users-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  const getLicenseBadge = (type: string) => {
    const label = t(`admin.license.${type}`, { defaultValue: t('admin.license.free') })
    switch (type) {
      case 'pro':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Zap size={12} />
            {label}
          </span>
        )
      case 'lifetime':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Crown size={12} />
            {label}
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-gray-500/10 text-gray-400 border border-gray-500/20">
            {label}
          </span>
        )
    }
  }

  // Stats
  const stats = {
    total: profiles.length,
    free: profiles.filter(p => p.license_type === 'free').length,
    pro: profiles.filter(p => p.license_type === 'pro').length,
    lifetime: profiles.filter(p => p.license_type === 'lifetime').length,
    admins: profiles.filter(p => p.is_admin).length,
    revenue: profiles.filter(p => p.license_type === 'pro').length * 3 + profiles.filter(p => p.license_type === 'lifetime').length * 10,
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <Loader2 className="animate-spin text-indigo-400" size={32} />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="mx-auto mb-4 text-rose-400" size={48} />
          <h2 className="text-xl font-bold text-white mb-2">{t('admin.auth.unauthorized')}</h2>
          <p className="text-gray-400">{t('admin.auth.loginRequired')}</p>
        </div>
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="mx-auto mb-4 text-rose-400" size={48} />
          <h2 className="text-xl font-bold text-white mb-2">{t('admin.auth.accessDenied')}</h2>
          <p className="text-gray-400">{t('admin.auth.adminRequired')}</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <div className="text-center max-w-md">
          <AlertCircle className="mx-auto mb-4 text-rose-400" size={48} />
          <h2 className="text-xl font-bold text-white mb-2">{t('admin.swal.error')}</h2>
          <p className="text-gray-400 mb-4">{error}</p>
          <button
            onClick={loadProfiles}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors"
          >
            {t('admin.actions.retry')}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-950 pt-24 pb-8 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">{t('admin.panel.title')}</h1>
            <p className="text-gray-400">{t('admin.panel.subtitle')}</p>
          </div>
          <div className="flex gap-2">
            <Link
              to="/admin"
              className="px-4 py-2 rounded-lg text-sm font-medium bg-indigo-600 text-white"
            >
              {t('admin.nav.users')}
            </Link>
            <Link
              to="/admin/downloads"
              className="px-4 py-2 rounded-lg text-sm font-medium bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10 hover:text-white transition-colors"
            >
              {t('admin.nav.downloads')}
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <Users className="text-indigo-400" size={24} />
              <span className="text-2xl font-bold text-white">{stats.total}</span>
            </div>
            <p className="text-sm text-gray-400">{t('admin.stats.totalUsers')}</p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="text-emerald-400" size={24} />
              <span className="text-2xl font-bold text-white">{stats.pro + stats.lifetime}</span>
            </div>
            <p className="text-sm text-gray-400">{t('admin.stats.payingCustomers')}</p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <DollarSign className="text-amber-400" size={24} />
              <span className="text-2xl font-bold text-white">${stats.revenue}</span>
            </div>
            <p className="text-sm text-gray-400">{t('admin.stats.monthlyRevenue')}</p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <Shield className="text-rose-400" size={24} />
              <span className="text-2xl font-bold text-white">{stats.admins}</span>
            </div>
            <p className="text-sm text-gray-400">{t('admin.stats.administrators')}</p>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-6 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('admin.search.users')}
                  className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* Filter */}
            <div className="flex gap-2">
              <button
                onClick={() => setFilterType('all')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filterType === 'all'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white/5 text-gray-400 hover:bg-white/10'
                }`}
              >
                {t('admin.filters.all')} ({stats.total})
              </button>
              <button
                onClick={() => setFilterType('free')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filterType === 'free'
                    ? 'bg-gray-600 text-white'
                    : 'bg-white/5 text-gray-400 hover:bg-white/10'
                }`}
              >
                {t('admin.filters.free')} ({stats.free})
              </button>
              <button
                onClick={() => setFilterType('pro')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filterType === 'pro'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white/5 text-gray-400 hover:bg-white/10'
                }`}
              >
                {t('admin.filters.pro')} ({stats.pro})
              </button>
              <button
                onClick={() => setFilterType('lifetime')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filterType === 'lifetime'
                    ? 'bg-amber-600 text-white'
                    : 'bg-white/5 text-gray-400 hover:bg-white/10'
                }`}
              >
                {t('admin.filters.lifetime')} ({stats.lifetime})
              </button>
              <button
                onClick={() => setFilterType('admin')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filterType === 'admin'
                    ? 'bg-rose-600 text-white'
                    : 'bg-white/5 text-gray-400 hover:bg-white/10'
                }`}
              >
                {t('admin.filters.admins')} ({stats.admins})
              </button>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={exportToCSV}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors"
              >
                <Download size={16} />
                {t('admin.actions.exportCsv')}
              </button>
              <button
                onClick={loadProfiles}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors"
              >
                <RefreshCw size={16} />
                {t('admin.actions.refresh')}
              </button>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white/5 border-b border-white/10">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">{t('admin.table.user')}</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">{t('admin.table.email')}</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">{t('admin.table.license')}</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">{t('admin.table.status')}</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">{t('admin.table.createdAt')}</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">{t('admin.table.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredProfiles.map((profile) => (
                  <tr key={profile.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar
                          username={profile.username}
                          email={profile.email}
                          avatarStyle={profile.avatar_style as any}
                          size={40}
                        />
                        <div>
                          <p className="text-sm font-medium text-white">{profile.username || t('admin.userDetails.notAvailable')}</p>
                          <p className="text-xs text-gray-500">{profile.id.substring(0, 8)}...</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Mail size={14} className="text-gray-500" />
                        <span className="text-sm text-white">{profile.email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">{getLicenseBadge(profile.license_type)}</td>
                    <td className="px-6 py-4">
                      {profile.is_admin && (
                        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                          <Shield size={12} />
                          {t('admin.status.admin')}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-gray-500" />
                        <span className="text-sm text-gray-400">
                          {formatLocaleDate(profile.created_at)}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelectedUser(profile)}
                          className="p-2 text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 rounded-lg transition-colors"
                          title={t('admin.actions.viewDetails')}
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() => toggleAdmin(profile.id, profile.is_admin)}
                          disabled={updating === profile.id}
                          className="p-2 text-amber-400 hover:text-amber-300 hover:bg-amber-500/10 rounded-lg transition-colors disabled:opacity-50"
                          title={profile.is_admin ? t('admin.actions.revokeAdmin') : t('admin.actions.grantAdmin')}
                        >
                          <Shield size={16} />
                        </button>
                        <button
                          onClick={() => deleteUser(profile.id, profile.email)}
                          disabled={updating === profile.id || profile.email === user.email}
                          className="p-2 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-lg transition-colors disabled:opacity-50"
                          title={t('admin.actions.delete')}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredProfiles.length === 0 && (
            <div className="text-center py-12">
              <Users className="mx-auto mb-4 text-gray-600" size={48} />
              <p className="text-gray-400">{t('admin.empty.noUsers')}</p>
            </div>
          )}
        </div>

        {/* User Details Modal */}
        {selectedUser && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="bg-dark-900 border border-white/10 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-white/10 flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">{t('admin.userDetails.title')}</h2>
                <button
                  onClick={() => setSelectedUser(null)}
                  className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-6 space-y-6">
                {/* Avatar & Basic Info */}
                <div className="flex items-center gap-4">
                  <Avatar
                    username={selectedUser.username}
                    email={selectedUser.email}
                    avatarStyle={selectedUser.avatar_style as any}
                    size={80}
                  />
                  <div>
                    <h3 className="text-2xl font-bold text-white">{selectedUser.username}</h3>
                    <p className="text-gray-400">{selectedUser.email}</p>
                    <div className="flex items-center gap-2 mt-2">
                      {getLicenseBadge(selectedUser.license_type)}
                      {selectedUser.is_admin && (
                        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                          <Shield size={12} />
                          {t('admin.status.admin')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white/5 rounded-lg p-4">
                    <p className="text-xs text-gray-500 mb-1">{t('admin.userDetails.userId')}</p>
                    <p className="text-sm text-white font-mono">{selectedUser.id}</p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-4">
                    <p className="text-xs text-gray-500 mb-1">{t('admin.userDetails.createdAt')}</p>
                    <p className="text-sm text-white">{formatLocaleDateTime(selectedUser.created_at)}</p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-4">
                    <p className="text-xs text-gray-500 mb-1">{t('admin.userDetails.stripeCustomerId')}</p>
                    <p className="text-sm text-white font-mono">
                      {selectedUser.stripe_customer_id || t('admin.userDetails.notAvailable')}
                    </p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-4">
                    <p className="text-xs text-gray-500 mb-1">{t('admin.userDetails.avatarStyle')}</p>
                    <p className="text-sm text-white">{selectedUser.avatar_style}</p>
                  </div>
                </div>

                {/* License Management */}
                <div className="bg-white/5 rounded-lg p-4">
                  <h4 className="text-sm font-semibold text-white mb-3">{t('admin.userDetails.licenseManagement')}</h4>
                  <div className="flex gap-2">
                    {selectedUser.license_type !== 'free' && (
                      <button
                        onClick={() => {
                          updateLicense(selectedUser.id, 'free')
                          setSelectedUser(null)
                        }}
                        disabled={updating === selectedUser.id}
                        className="flex-1 px-3 py-2 text-sm font-medium text-gray-400 hover:text-white bg-gray-500/10 hover:bg-gray-500/20 rounded-lg border border-gray-500/20 transition-colors disabled:opacity-50"
                      >
                        {t('admin.license.free')}
                      </button>
                    )}
                    {selectedUser.license_type !== 'pro' && (
                      <button
                        onClick={() => {
                          updateLicense(selectedUser.id, 'pro')
                          setSelectedUser(null)
                        }}
                        disabled={updating === selectedUser.id}
                        className="flex-1 px-3 py-2 text-sm font-medium text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 rounded-lg border border-indigo-500/20 transition-colors disabled:opacity-50"
                      >
                        {t('admin.license.pro')}
                      </button>
                    )}
                    {selectedUser.license_type !== 'lifetime' && (
                      <button
                        onClick={() => {
                          updateLicense(selectedUser.id, 'lifetime')
                          setSelectedUser(null)
                        }}
                        disabled={updating === selectedUser.id}
                        className="flex-1 px-3 py-2 text-sm font-medium text-amber-400 hover:text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 rounded-lg border border-amber-500/20 transition-colors disabled:opacity-50"
                      >
                        {t('admin.license.lifetime')}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
