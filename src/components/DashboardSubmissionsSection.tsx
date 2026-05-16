import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Download } from '../types/downloads'
import { ExternalLink, FileText, PencilLine, Plus, Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { formatLocaleDate } from '../lib/locale'

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function statusClass(item: Download): string {
  if (item.has_pending_update) return 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30'
  if (item.approval_status === 'approved') return 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
  if (item.approval_status === 'rejected') return 'bg-rose-500/10 text-rose-300 border-rose-500/30'
  return 'bg-amber-500/10 text-amber-300 border-amber-500/30'
}

type DashboardSubmissionsSectionProps = {
  userId: string
}

export function DashboardSubmissionsSection({ userId }: DashboardSubmissionsSectionProps) {
  const { t } = useTranslation()
  const client = supabase!

  const categoryLabel = (category: Download['category']) => t(`admin.category.${category}`)

  const statusLabel = (item: Download) => {
    if (item.has_pending_update) return t('submissions.status.updatePending')
    if (item.approval_status === 'approved') return t('submissions.status.published')
    if (item.approval_status === 'rejected') return t('submissions.status.rejected')
    return t('submissions.status.pending')
  }
  const [loading, setLoading] = useState(true)
  const [submissions, setSubmissions] = useState<Download[]>([])

  const loadSubmissions = async () => {
    setLoading(true)
    try {
      const { data, error } = await client
        .from('downloads')
        .select('*')
        .eq('author_id', userId)
        .order('updated_at', { ascending: false })

      if (error) throw error
      setSubmissions(data || [])
    } catch (error) {
      console.error('Error loading user submissions:', error)
      setSubmissions([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSubmissions()
  }, [userId])

  const stats = useMemo(() => {
    const total = submissions.length
    const pending = submissions.filter((item) => item.approval_status === 'pending').length
    const updates = submissions.filter((item) => item.has_pending_update).length
    return { total, pending, updates }
  }, [submissions])

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <div>
          <h2 className="text-lg font-semibold text-white">{t('submissions.title')}</h2>
          <p className="text-sm text-gray-400 mt-1">
            {t('submissions.stats', {
              total: stats.total,
              pending: stats.pending,
              updates: stats.updates,
            })}
          </p>
        </div>
        <Link
          to="/downloads/upload"
          className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-500 transition-colors"
        >
          <Plus size={15} />
          {t('submissions.new')}
        </Link>
      </div>

      {loading ? (
        <div className="py-8 flex items-center justify-center">
          <Loader2 className="animate-spin text-indigo-400" size={20} />
        </div>
      ) : submissions.length === 0 ? (
        <div className="py-8 text-center text-sm text-gray-400 border border-white/10 rounded-xl bg-white/5">
          {t('submissions.empty')}
        </div>
      ) : (
        <div className="overflow-hidden border border-white/10 rounded-xl">
          {submissions.map((item) => {
            const isUpdate = item.has_pending_update === true
            const reviewDate = isUpdate ? item.pending_submitted_at || item.updated_at : item.updated_at
            const targetVersion = isUpdate ? item.pending_version || item.version : item.version
            return (
              <div
                key={item.id}
                className="px-4 py-4 border-b border-white/10 last:border-b-0 bg-white/[0.02]"
              >
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <p className="text-sm font-semibold text-white truncate">{item.title}</p>
                      <span className={`px-2 py-0.5 border rounded text-[11px] ${statusClass(item)}`}>
                        {statusLabel(item)}
                      </span>
                      <span className="px-2 py-0.5 border border-white/15 rounded text-[11px] text-gray-300">
                        {categoryLabel(item.category)}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">
                      {t('submissions.targetVersion')}: {targetVersion} | {t('admin.submissions.format')}:{' '}
                      {(isUpdate ? item.pending_file_format : item.file_format) || t('admin.userDetails.notAvailable')}{' '}
                      | {t('admin.submissions.size')}:{' '}
                      {formatFileSize(isUpdate ? item.pending_file_size || item.file_size : item.file_size)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {t('submissions.lastSubmission')}: {formatLocaleDate(reviewDate)}
                    </p>
                    {item.rejection_reason && !item.has_pending_update && (
                      <p className="mt-2 text-xs text-rose-300/90">
                        {t('submissions.lastRejection')}: {item.rejection_reason}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Link
                      to={`/downloads/${item.id}`}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-xs text-gray-200 hover:bg-white/10"
                    >
                      <ExternalLink size={14} />
                      {t('submissions.view')}
                    </Link>
                    <Link
                      to={`/downloads/${item.id}/edit`}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-500/15 border border-indigo-500/30 text-xs text-indigo-300 hover:bg-indigo-500/20"
                    >
                      <PencilLine size={14} />
                      {t('submissions.update')}
                    </Link>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div className="mt-4 text-xs text-gray-500 flex items-center gap-1.5">
        <FileText size={13} />
        {t('submissions.privacyNote')}
      </div>
    </div>
  )
}
