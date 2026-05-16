import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { Download, DownloadApprovalStatus, DownloadCategory } from '../types/downloads'
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Eye,
  FileCheck2,
  FileX2,
  Loader2,
  Pencil,
  Search,
  Trash2,
} from 'lucide-react'
import Swal from 'sweetalert2'
import { useTranslation } from 'react-i18next'
import { formatLocaleDate } from '../lib/locale'

type StatusFilter = DownloadApprovalStatus | 'all'
type CategoryFilter = DownloadCategory | 'all'

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function statusClass(item: Download): string {
  if (item.has_pending_update) return 'bg-indigo-500/15 text-indigo-300 border-indigo-500/40'
  if (item.approval_status === 'approved') return 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
  if (item.approval_status === 'rejected') return 'bg-rose-500/10 text-rose-300 border-rose-500/30'
  return 'bg-amber-500/10 text-amber-300 border-amber-500/30'
}

export function AdminDownloads() {
  const { t } = useTranslation()
  const { user, profile, loading: authLoading } = useAuth()

  const statusLabel = (item: Download): string => {
    if (item.has_pending_update) return t('admin.status.updatePending')
    if (item.approval_status === 'approved') return t('admin.status.approved')
    if (item.approval_status === 'rejected') return t('admin.status.rejected')
    return t('admin.status.pending')
  }

  const categoryLabel = (category: DownloadCategory): string => {
    return t(`admin.category.${category}`)
  }
  const isAdmin = profile?.is_admin === true
  const client = supabase!

  const [submissions, setSubmissions] = useState<Download[]>([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('pending')
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all')

  const isMissingUpdateColumnsError = (error: unknown): boolean => {
    const message = (error as { message?: string })?.message?.toLowerCase() || ''
    return (
      message.includes('has_pending_update') ||
      message.includes('pending_title') ||
      message.includes('pending_description') ||
      message.includes('pending_version') ||
      message.includes('pending_file_')
    )
  }

  const applyFilters = (
    query: any,
    supportsUpdateColumns: boolean
  ) => {
    let nextQuery = query

    if (statusFilter === 'pending') {
      nextQuery = supportsUpdateColumns
        ? nextQuery.or('approval_status.eq.pending,has_pending_update.eq.true')
        : nextQuery.eq('approval_status', 'pending')
    } else if (statusFilter !== 'all') {
      nextQuery = nextQuery.eq('approval_status', statusFilter)
      if (statusFilter === 'approved' && supportsUpdateColumns) {
        nextQuery = nextQuery.eq('has_pending_update', false)
      }
    }

    if (categoryFilter !== 'all') {
      nextQuery = nextQuery.eq('category', categoryFilter)
    }

    return nextQuery
  }

  const fetchSubmissions = async (supportsUpdateColumns: boolean): Promise<Download[]> => {
    let query = client
      .from('downloads')
      .select(
        `
        *,
        author:profiles!downloads_author_id_fkey(username, email, avatar_style)
      `
      )
      .order('created_at', { ascending: false })

    query = applyFilters(query, supportsUpdateColumns)

    const { data, error } = await query
    if (error) throw error

    const rows = (data || []) as Download[]
    if (supportsUpdateColumns) {
      return rows
    }

    // Legacy fallback: DB sans colonnes pending_*.
    return rows.map((item) => ({
      ...item,
      has_pending_update: false,
    }))
  }

  const loadSubmissions = async () => {
    if (!isAdmin) return

    setLoading(true)
    try {
      const data = await fetchSubmissions(true)
      setSubmissions(data)
    } catch (error: unknown) {
      if (isMissingUpdateColumnsError(error)) {
        try {
          const fallbackData = await fetchSubmissions(false)
          setSubmissions(fallbackData)
          return
        } catch (fallbackError) {
          console.error('Fallback error loading submissions:', fallbackError)
          setSubmissions([])
          return
        }
      }

      console.error('Error loading submissions:', error)
      setSubmissions([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!authLoading && isAdmin) {
      loadSubmissions()
    } else if (!authLoading) {
      setLoading(false)
    }
  }, [authLoading, isAdmin, statusFilter, categoryFilter])

  const filteredSubmissions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return submissions

    return submissions.filter((item) => {
      const authorName = item.author?.username?.toLowerCase() || ''
      return (
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        (item.pending_title || '').toLowerCase().includes(query) ||
        (item.pending_description || '').toLowerCase().includes(query) ||
        authorName.includes(query)
      )
    })
  }, [submissions, searchQuery])

  const approveSubmission = async (item: Download) => {
    if (!user) return

    setUpdatingId(item.id)
    try {
      const isUpdate = item.has_pending_update === true
      const now = new Date().toISOString()
      const payload = isUpdate
        ? {
            title: item.pending_title ?? item.title,
            description: item.pending_description ?? item.description,
            version: item.pending_version ?? item.version,
            file_url: item.pending_file_url ?? item.file_url,
            file_name: item.pending_file_name ?? item.file_name ?? '',
            file_format: item.pending_file_format ?? item.file_format ?? 'bin',
            file_size: item.pending_file_size ?? item.file_size,
            thumbnail_url: item.pending_thumbnail_url ?? item.thumbnail_url,
            approval_status: 'approved',
            approved_by: user.id,
            approved_at: now,
            rejection_reason: null,
            has_pending_update: false,
            pending_title: null,
            pending_description: null,
            pending_version: null,
            pending_file_url: null,
            pending_file_name: null,
            pending_file_format: null,
            pending_file_size: null,
            pending_thumbnail_url: null,
            pending_change_notes: null,
            pending_submitted_at: null,
          }
        : {
            approval_status: 'approved',
            approved_by: user.id,
            approved_at: now,
            rejection_reason: null,
          }

      const { error } = await client
        .from('downloads')
        .update(payload)
        .eq('id', item.id)

      if (error) throw error

      await loadSubmissions()
      Swal.fire({
        title: t('admin.swal.approveTitle'),
        text: isUpdate ? t('admin.swal.approveUpdate') : t('admin.swal.approveNew'),
        icon: 'success',
        background: '#1a1a2e',
        color: '#fff',
        timer: 1800,
      })
    } catch (error: any) {
      Swal.fire({
        title: t('admin.swal.error'),
        text: error.message || t('admin.swal.approveFailed'),
        icon: 'error',
        background: '#1a1a2e',
        color: '#fff',
      })
    } finally {
      setUpdatingId(null)
    }
  }

  const rejectSubmission = async (item: Download) => {
    if (!user) return

    const result = await Swal.fire({
      title: t('admin.swal.rejectTitle'),
      input: 'textarea',
      inputPlaceholder: t('admin.swal.rejectReasonPlaceholder'),
      inputAttributes: {
        maxlength: '300',
      },
      showCancelButton: true,
      confirmButtonText: t('admin.swal.reject'),
      cancelButtonText: t('admin.swal.cancel'),
      confirmButtonColor: '#ef4444',
      background: '#1a1a2e',
      color: '#fff',
      inputValidator: (value) => {
        if (!value || !value.trim()) return t('admin.swal.rejectReasonRequired')
        return null
      },
    })

    if (!result.isConfirmed) return

    setUpdatingId(item.id)
    try {
      const isUpdate = item.has_pending_update === true
      const payload = isUpdate
        ? {
            has_pending_update: false,
            pending_title: null,
            pending_description: null,
            pending_version: null,
            pending_file_url: null,
            pending_file_name: null,
            pending_file_format: null,
            pending_file_size: null,
            pending_thumbnail_url: null,
            pending_change_notes: null,
            pending_submitted_at: null,
            rejection_reason: result.value.trim(),
          }
        : {
            approval_status: 'rejected',
            approved_by: null,
            approved_at: null,
            rejection_reason: result.value.trim(),
          }

      const { error } = await client
        .from('downloads')
        .update(payload)
        .eq('id', item.id)

      if (error) throw error

      await loadSubmissions()
      Swal.fire({
        title: t('admin.swal.rejectedTitle'),
        text: isUpdate ? t('admin.swal.rejectUpdate') : t('admin.swal.rejectNew'),
        icon: 'success',
        background: '#1a1a2e',
        color: '#fff',
        timer: 1800,
      })
    } catch (error: any) {
      Swal.fire({
        title: t('admin.swal.error'),
        text: error.message || t('admin.swal.rejectFailed'),
        icon: 'error',
        background: '#1a1a2e',
        color: '#fff',
      })
    } finally {
      setUpdatingId(null)
    }
  }

  const deleteSubmission = async (item: Download) => {
    if (!user) return

    const result = await Swal.fire({
      title: t('admin.swal.deleteSubmissionTitle'),
      text: t('admin.swal.deleteSubmissionText'),
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: t('admin.actions.delete'),
      cancelButtonText: t('admin.swal.cancel'),
      confirmButtonColor: '#ef4444',
      background: '#1a1a2e',
      color: '#fff',
    })

    if (!result.isConfirmed) return

    setUpdatingId(item.id)
    try {
      const { error } = await client
        .from('downloads')
        .delete()
        .eq('id', item.id)

      if (error) throw error

      await loadSubmissions()
      Swal.fire({
        title: t('admin.swal.success'),
        text: t('admin.swal.submissionDeleted'),
        icon: 'success',
        background: '#1a1a2e',
        color: '#fff',
        timer: 1800,
      })
    } catch (error: any) {
      Swal.fire({
        title: t('admin.swal.error'),
        text: error.message || t('admin.swal.deleteSubmissionFailed'),
        icon: 'error',
        background: '#1a1a2e',
        color: '#fff',
      })
    } finally {
      setUpdatingId(null)
    }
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
          <p className="text-gray-400">{t('admin.auth.loginRequiredShort')}</p>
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
          <p className="text-gray-400">{t('admin.auth.adminRequiredShort')}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-950 pt-24 pb-8 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto">
        <Link to="/admin" className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-6">
          <ArrowLeft size={18} />
          {t('admin.submissions.back')}
        </Link>

        <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white mb-1">{t('admin.submissions.title')}</h1>
            <p className="text-gray-400">{t('admin.submissions.subtitle')}</p>
          </div>
          <Link
            to="/downloads"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-300 hover:text-white hover:bg-white/10"
          >
            <Eye size={16} />
            {t('admin.actions.viewPublic')}
          </Link>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-xl p-5 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('admin.search.submissions')}
                  className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setStatusFilter('pending')}
                className={`px-3 py-2 rounded-lg text-sm ${
                  statusFilter === 'pending'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    : 'bg-white/5 text-gray-400 border border-white/10'
                }`}
              >
                {t('admin.filters.pending')}
              </button>
              <button
                onClick={() => setStatusFilter('approved')}
                className={`px-3 py-2 rounded-lg text-sm ${
                  statusFilter === 'approved'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-white/5 text-gray-400 border border-white/10'
                }`}
              >
                {t('admin.filters.approved')}
              </button>
              <button
                onClick={() => setStatusFilter('rejected')}
                className={`px-3 py-2 rounded-lg text-sm ${
                  statusFilter === 'rejected'
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    : 'bg-white/5 text-gray-400 border border-white/10'
                }`}
              >
                {t('admin.filters.rejected')}
              </button>
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-2 rounded-lg text-sm ${
                  statusFilter === 'all'
                    ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                    : 'bg-white/5 text-gray-400 border border-white/10'
                }`}
              >
                {t('admin.filters.all')}
              </button>
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as CategoryFilter)}
              className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none"
            >
              <option value="all">{t('admin.filters.allCategories')}</option>
              <option value="page">{t('admin.category.page')}</option>
              <option value="iconpack">{t('admin.category.iconpack')}</option>
              <option value="plugin">{t('admin.category.plugin')}</option>
            </select>
          </div>
        </div>

        <div className="space-y-4">
          {filteredSubmissions.length === 0 ? (
            <div className="bg-white/5 border border-white/10 rounded-xl p-10 text-center text-gray-400">
              {t('admin.empty.noSubmissions')}
            </div>
          ) : (
            filteredSubmissions.map((item) => {
              const isUpdate = item.has_pending_update === true
              const displayTitle = isUpdate ? item.pending_title || item.title : item.title
              const displayDescription = isUpdate ? item.pending_description || item.description : item.description
              const displayVersion = isUpdate ? item.pending_version || item.version : item.version
              const displayFileName = isUpdate ? item.pending_file_name || item.file_name : item.file_name
              const displayFileFormat = isUpdate ? item.pending_file_format || item.file_format : item.file_format
              const displayFileSize = isUpdate ? item.pending_file_size || item.file_size : item.file_size
              const reviewDate = isUpdate ? item.pending_submitted_at || item.updated_at : item.created_at
              const fileHref = isUpdate ? item.pending_file_url || item.file_url : item.file_url

              return (
                <div key={item.id} className="bg-white/5 border border-white/10 rounded-xl p-5">
                  <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <h3 className="text-lg font-semibold text-white">{displayTitle}</h3>
                        <span className={`px-2 py-0.5 border rounded text-xs ${statusClass(item)}`}>
                          {statusLabel(item)}
                        </span>
                        {isUpdate && (
                          <span className="px-2 py-0.5 border border-indigo-500/40 rounded text-xs text-indigo-300 bg-indigo-500/10">
                            {t('admin.submissions.update')}
                          </span>
                        )}
                        <span className="px-2 py-0.5 border border-white/20 rounded text-xs text-gray-300">
                          {categoryLabel(item.category)}
                        </span>
                      </div>

                      <p className="text-sm text-gray-400 mb-3 line-clamp-2">{displayDescription}</p>

                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                        <span>
                          {t('admin.submissions.author')}:{' '}
                          {item.author?.username || t('admin.submissions.unknownAuthor')}
                        </span>
                        <span>
                          {t('admin.submissions.type')}:{' '}
                          {isUpdate ? t('admin.submissions.update') : t('admin.submissions.newSubmission')}
                        </span>
                        <span>
                          {t('admin.submissions.version')}: {displayVersion || t('admin.userDetails.notAvailable')}
                        </span>
                        <span>
                          {t('admin.submissions.format')}: {displayFileFormat || t('admin.userDetails.notAvailable')}
                        </span>
                        <span>
                          {t('admin.submissions.fileName')}: {displayFileName || t('admin.userDetails.notAvailable')}
                        </span>
                        <span>
                          {t('admin.submissions.size')}: {formatFileSize(displayFileSize)}
                        </span>
                        <span>
                          {t('admin.submissions.submittedAt')}: {formatLocaleDate(reviewDate)}
                        </span>
                      </div>

                      {isUpdate && item.pending_change_notes && (
                        <p className="mt-3 text-xs text-indigo-200/90">
                          {t('admin.submissions.updateNotes')}: {item.pending_change_notes}
                        </p>
                      )}

                      {!isUpdate && item.rejection_reason && (
                        <p className="mt-3 text-xs text-rose-300/90">
                          {t('admin.submissions.lastRejection')}: {item.rejection_reason}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-nowrap gap-1.5 xl:justify-end shrink-0 max-w-full overflow-x-auto pb-1">
                      <Link
                        to={`/downloads/${item.id}`}
                        className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm bg-white/5 border border-white/10 text-gray-200 hover:bg-white/10"
                      >
                        <Eye size={14} />
                        {t('admin.actions.detail')}
                      </Link>
                      <a
                        href={fileHref}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm bg-white/5 border border-white/10 text-gray-200 hover:bg-white/10"
                      >
                        <FileCheck2 size={14} />
                        {isUpdate ? t('admin.actions.viewUpdateFile') : t('admin.actions.viewFile')}
                      </a>
                      <Link
                        to={`/downloads/${item.id}/edit?from=admin`}
                        className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 hover:bg-indigo-500/25"
                      >
                        <Pencil size={14} />
                        {t('admin.actions.edit')}
                      </Link>
                      <button
                        onClick={() => approveSubmission(item)}
                        disabled={updatingId === item.id || (item.approval_status === 'approved' && !isUpdate)}
                        className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/30 disabled:opacity-40"
                      >
                        {updatingId === item.id ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
                        {t('admin.actions.approve')}
                      </button>
                      <button
                        onClick={() => rejectSubmission(item)}
                        disabled={updatingId === item.id}
                        className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm bg-rose-500/20 border border-rose-500/30 text-rose-300 hover:bg-rose-500/30 disabled:opacity-40"
                      >
                        {updatingId === item.id ? <Clock3 size={14} className="animate-spin" /> : <FileX2 size={14} />}
                        {t('admin.actions.reject')}
                      </button>
                      <button
                        onClick={() => deleteSubmission(item)}
                        disabled={updatingId === item.id}
                        className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm bg-red-500/20 border border-red-500/30 text-red-300 hover:bg-red-500/30 disabled:opacity-40"
                      >
                        {updatingId === item.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                        {t('admin.actions.delete')}
                      </button>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
