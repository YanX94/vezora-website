import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Download } from '../types/downloads'
import { DOWNLOADS_BUCKET } from '../constants/storage'
import { useAuth } from '../hooks/useAuth'
import Swal from 'sweetalert2'
import {
  ArrowLeft,
  File,
  Image as ImageIcon,
  Loader2,
  Upload,
  FileText,
  Package,
  Puzzle,
} from 'lucide-react'

function getFileExtension(fileName: string): string {
  const parts = fileName.split('.')
  if (parts.length < 2) return ''
  return parts[parts.length - 1].toLowerCase()
}

function validateVezPayload(payload: unknown): string | null {
  if (!payload || typeof payload !== 'object') {
    return 'Format .vez invalide'
  }

  const data = payload as Record<string, unknown>
  const profile = data.profile as Record<string, unknown> | undefined

  if (!profile || typeof profile !== 'object') {
    return 'Le fichier .vez doit contenir un objet profile'
  }

  const pages = profile.pages
  const buttons = profile.buttons
  const folders = profile.folders

  if (!Array.isArray(pages) || pages.length === 0) {
    return 'Le profile doit contenir au moins une page'
  }

  if (!Array.isArray(buttons) || !Array.isArray(folders)) {
    return 'Le profile doit contenir des listes buttons et folders'
  }

  return null
}

function formatUploadErrorMessage(error: unknown): string {
  const message = (error as { message?: string })?.message || ''
  const lower = message.toLowerCase()

  if (lower.includes('bucket not found')) {
    return `Le bucket '${DOWNLOADS_BUCKET}' est introuvable dans Supabase.`
  }

  if (lower.includes('row-level security policy') || lower.includes('violates')) {
    return "Permissions Storage insuffisantes pour ce bucket."
  }

  if (lower.includes('has_pending_update') || lower.includes('pending_title')) {
    return 'Migration manquante: lancez add_download_update_workflow.sql.'
  }

  return message || "Impossible d'enregistrer la mise a jour"
}

function parseSemver(version: string): [number, number, number] | null {
  const match = version.trim().match(/^(\d+)\.(\d+)\.(\d+)$/)
  if (!match) return null
  return [Number(match[1]), Number(match[2]), Number(match[3])]
}

function bumpVersion(version: string, level: 'patch' | 'minor' | 'major'): string | null {
  const parsed = parseSemver(version)
  if (!parsed) return null
  const [major, minor, patch] = parsed
  if (level === 'major') return `${major + 1}.0.0`
  if (level === 'minor') return `${major}.${minor + 1}.0`
  return `${major}.${minor}.${patch + 1}`
}

export function DownloadEdit() {
  const { id } = useParams<{ id: string }>()
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const client = supabase!
  const isAdmin = profile?.is_admin === true
  const fromAdmin = searchParams.get('from') === 'admin'
  const canAdminEditAnySubmission = isAdmin && fromAdmin

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [download, setDownload] = useState<Download | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [thumbnail, setThumbnail] = useState<File | null>(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    version: '',
    changeNotes: '',
  })

  useEffect(() => {
    if (!id || !user) {
      setLoading(false)
      return
    }
    loadSubmission(id, user.id, canAdminEditAnySubmission)
  }, [id, user?.id, canAdminEditAnySubmission])

  const loadSubmission = async (downloadId: string, userId: string, adminMode: boolean) => {
    setLoading(true)
    try {
      let query = client
        .from('downloads')
        .select('*')
        .eq('id', downloadId)

      if (!adminMode) {
        query = query.eq('author_id', userId)
      }

      const { data, error } = await query.single()

      if (error) throw error

      const hasPendingUpdate = data.has_pending_update === true
      setDownload(data)
      setFormData({
        title: hasPendingUpdate ? data.pending_title || data.title : data.title,
        description: hasPendingUpdate ? data.pending_description || data.description : data.description,
        version: hasPendingUpdate ? data.pending_version || data.version : data.version,
        changeNotes: data.pending_change_notes || '',
      })
    } catch (error) {
      console.error('Error loading submission:', error)
      Swal.fire({
        title: 'Erreur',
        text: 'Soumission introuvable ou non autorisee',
        icon: 'error',
        background: '#1a1a2e',
        color: '#fff',
      })
      navigate(adminMode ? '/admin/downloads' : '/dashboard')
    } finally {
      setLoading(false)
    }
  }

  const validateUploadFile = async (inputFile: File, category: Download['category']): Promise<string | null> => {
    const ext = getFileExtension(inputFile.name)
    const isProfileCategory = category === 'page'

    if (isProfileCategory && ext !== 'vez') {
      return 'Les profils doivent etre envoyes en fichier .vez'
    }

    if (!isProfileCategory && ext === 'vez') {
      return 'Un fichier .vez doit etre publie dans la categorie Profil'
    }

    if (!isProfileCategory) {
      return null
    }

    try {
      const content = await inputFile.text()
      const parsed = JSON.parse(content) as unknown
      return validateVezPayload(parsed)
    } catch {
      return 'Le fichier .vez doit contenir un JSON valide'
    }
  }

  const handleVersionBump = (level: 'patch' | 'minor' | 'major') => {
    const bumped = bumpVersion(formData.version, level)
    if (!bumped) {
      Swal.fire({
        title: 'Version invalide',
        text: 'Utilisez le format semver: x.y.z',
        icon: 'warning',
        background: '#1a1a2e',
        color: '#fff',
      })
      return
    }

    setFormData((prev) => ({ ...prev, version: bumped }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!download || !user) return

    if (!formData.title.trim() || !formData.description.trim() || !formData.version.trim()) {
      Swal.fire({
        title: 'Champs requis',
        text: 'Titre, description et version sont obligatoires',
        icon: 'warning',
        background: '#1a1a2e',
        color: '#fff',
      })
      return
    }

    if (file) {
      const validationError = await validateUploadFile(file, download.category)
      if (validationError) {
        Swal.fire({
          title: 'Format invalide',
          text: validationError,
          icon: 'warning',
          background: '#1a1a2e',
          color: '#fff',
        })
        return
      }
    }

    setSaving(true)
    try {
      const hasPendingUpdate = download.has_pending_update === true

      let effectiveFileUrl = hasPendingUpdate ? download.pending_file_url || download.file_url : download.file_url
      let effectiveFileName = hasPendingUpdate
        ? download.pending_file_name || download.file_name || ''
        : download.file_name || ''
      let effectiveFileFormat = hasPendingUpdate
        ? download.pending_file_format || download.file_format || 'bin'
        : download.file_format || 'bin'
      let effectiveFileSize = hasPendingUpdate
        ? download.pending_file_size || download.file_size
        : download.file_size
      let effectiveThumbnailUrl = hasPendingUpdate
        ? download.pending_thumbnail_url || download.thumbnail_url
        : download.thumbnail_url

      if (file) {
        const safeOriginalName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
        const storagePath = `${user.id}/${Date.now()}-${safeOriginalName}`
        const { error: fileError } = await client.storage.from(DOWNLOADS_BUCKET).upload(storagePath, file)
        if (fileError) throw fileError

        const {
          data: { publicUrl },
        } = client.storage.from(DOWNLOADS_BUCKET).getPublicUrl(storagePath)

        effectiveFileUrl = publicUrl
        effectiveFileName = file.name
        effectiveFileFormat = getFileExtension(file.name) || 'bin'
        effectiveFileSize = file.size
      }

      if (thumbnail) {
        const thumbExt = getFileExtension(thumbnail.name) || 'png'
        const thumbPath = `${user.id}/${Date.now()}_thumb.${thumbExt}`
        const { error: thumbError } = await client.storage.from(DOWNLOADS_BUCKET).upload(thumbPath, thumbnail)
        if (thumbError) throw thumbError

        const {
          data: { publicUrl },
        } = client.storage.from(DOWNLOADS_BUCKET).getPublicUrl(thumbPath)

        effectiveThumbnailUrl = publicUrl
      }

      const isInitialPendingSubmission = download.approval_status === 'pending' && !hasPendingUpdate
      const now = new Date().toISOString()

      const payload = canAdminEditAnySubmission
        ? {
            title: formData.title.trim(),
            description: formData.description.trim(),
            version: formData.version.trim(),
            file_url: effectiveFileUrl,
            file_name: effectiveFileName,
            file_format: effectiveFileFormat,
            file_size: effectiveFileSize,
            thumbnail_url: effectiveThumbnailUrl,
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
            updated_at: now,
          }
        : isInitialPendingSubmission
        ? {
            title: formData.title.trim(),
            description: formData.description.trim(),
            version: formData.version.trim(),
            file_url: effectiveFileUrl,
            file_name: effectiveFileName,
            file_format: effectiveFileFormat,
            file_size: effectiveFileSize,
            thumbnail_url: effectiveThumbnailUrl,
            updated_at: now,
          }
        : {
            has_pending_update: true,
            pending_title: formData.title.trim(),
            pending_description: formData.description.trim(),
            pending_version: formData.version.trim(),
            pending_file_url: effectiveFileUrl,
            pending_file_name: effectiveFileName,
            pending_file_format: effectiveFileFormat,
            pending_file_size: effectiveFileSize,
            pending_thumbnail_url: effectiveThumbnailUrl,
            pending_change_notes: formData.changeNotes.trim() || null,
            pending_submitted_at: now,
            updated_at: now,
          }

      let updateQuery = client
        .from('downloads')
        .update(payload)
        .eq('id', download.id)

      if (!canAdminEditAnySubmission) {
        updateQuery = updateQuery.eq('author_id', user.id)
      }

      const { error } = await updateQuery

      if (error) throw error

      Swal.fire({
        title: 'Enregistre',
        text: canAdminEditAnySubmission
          ? 'Modification admin appliquee'
          : isInitialPendingSubmission
          ? 'La soumission en attente a ete mise a jour'
          : 'La modification a ete soumise a la moderation admin',
        icon: 'success',
        background: '#1a1a2e',
        color: '#fff',
        timer: 2200,
      })

      navigate(canAdminEditAnySubmission ? '/admin/downloads' : '/dashboard')
    } catch (error) {
      console.error('Update submission error:', error)
      Swal.fire({
        title: 'Erreur',
        text: formatUploadErrorMessage(error),
        icon: 'error',
        background: '#1a1a2e',
        color: '#fff',
      })
    } finally {
      setSaving(false)
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center px-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Connexion requise</h2>
          <p className="text-gray-400 mb-6">Vous devez etre connecte pour modifier une soumission</p>
          <Link
            to="/login"
            className="inline-block px-6 py-3 bg-primary-600 hover:bg-primary-500 text-white rounded-lg font-medium transition-colors"
          >
            Se connecter
          </Link>
        </div>
      </div>
    )
  }

  if (loading || !download) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <Loader2 className="animate-spin text-indigo-400" size={32} />
      </div>
    )
  }

  const isProfileCategory = download.category === 'page'
  const acceptedFileTypes = isProfileCategory ? '.vez' : '.zip,.json,.js,.jsx,.ts,.tsx'
  const fileHint = isProfileCategory ? 'Format attendu: .vez' : '.zip, .json, .js, .ts, etc.'
  const isInitialPendingSubmission = download.approval_status === 'pending' && !download.has_pending_update

  const categoryIcon =
    download.category === 'page' ? <FileText size={20} /> : download.category === 'iconpack' ? <Package size={20} /> : <Puzzle size={20} />
  const categoryLabel =
    download.category === 'page' ? 'Profil' : download.category === 'iconpack' ? 'Iconpack' : 'Plugin'

  return (
    <div className="min-h-screen bg-dark-950 pt-24 pb-16 px-4 sm:px-8">
      <div className="max-w-3xl mx-auto">
        <Link
          to={canAdminEditAnySubmission ? '/admin/downloads' : '/dashboard'}
          className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors"
        >
          <ArrowLeft size={20} />
          {canAdminEditAnySubmission ? 'Retour aux soumissions admin' : 'Retour au dashboard'}
        </Link>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Mettre a jour la soumission</h1>
          <p className="text-gray-400">
            {canAdminEditAnySubmission
              ? 'Mode admin: vos modifications sont appliquees directement.'
              : isInitialPendingSubmission
              ? 'Vous modifiez une soumission initiale en attente.'
              : 'Cette modification sera validee par un admin avant publication.'}
          </p>
        </div>

        <div className="mb-6 p-4 rounded-xl border border-white/10 bg-white/5">
          <div className="flex items-center gap-2 text-sm text-gray-300">
            {categoryIcon}
            Categorie: {categoryLabel}
          </div>
          <p className="mt-2 text-xs text-gray-500">
            Statut actuel: {download.has_pending_update ? 'Modification en attente' : download.approval_status}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white/5 border border-white/10 rounded-xl p-8">
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-2">Titre *</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
              required
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-2">Description *</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              required
              rows={4}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 resize-none"
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-2">Version *</label>
            <div className="space-y-3">
              <input
                type="text"
                value={formData.version}
                onChange={(e) => setFormData((prev) => ({ ...prev, version: e.target.value }))}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                placeholder="1.0.0"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleVersionBump('patch')}
                  className="px-3 py-1.5 text-xs rounded-lg border border-white/15 text-gray-200 hover:bg-white/10"
                >
                  + Patch
                </button>
                <button
                  type="button"
                  onClick={() => handleVersionBump('minor')}
                  className="px-3 py-1.5 text-xs rounded-lg border border-white/15 text-gray-200 hover:bg-white/10"
                >
                  + Minor
                </button>
                <button
                  type="button"
                  onClick={() => handleVersionBump('major')}
                  className="px-3 py-1.5 text-xs rounded-lg border border-white/15 text-gray-200 hover:bg-white/10"
                >
                  + Major
                </button>
              </div>
            </div>
          </div>

          {!isInitialPendingSubmission && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-300 mb-2">Notes de mise a jour (optionnel)</label>
              <textarea
                value={formData.changeNotes}
                onChange={(e) => setFormData((prev) => ({ ...prev, changeNotes: e.target.value }))}
                rows={3}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 resize-none"
                placeholder="Ex: nouveau layout, correction des icons, optimisation performance..."
              />
            </div>
          )}

          <div className="mb-3">
            <label className="block text-sm font-medium text-gray-300 mb-2">Nouveau fichier (optionnel)</label>
            <div className="relative">
              <input
                type="file"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="hidden"
                id="file-update-upload"
                accept={acceptedFileTypes}
              />
              <label
                htmlFor="file-update-upload"
                className="flex items-center justify-center gap-3 w-full p-6 border-2 border-dashed border-white/20 rounded-lg cursor-pointer hover:border-primary-500 hover:bg-primary-500/5 transition-all"
              >
                {file ? (
                  <>
                    <File className="text-primary-400" size={28} />
                    <div className="text-left">
                      <p className="text-white font-medium">{file.name}</p>
                      <p className="text-sm text-gray-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                  </>
                ) : (
                  <>
                    <Upload className="text-gray-400" size={28} />
                    <div className="text-center">
                      <p className="text-white font-medium">Conserver le fichier actuel ou remplacer</p>
                      <p className="text-sm text-gray-400">{fileHint}</p>
                    </div>
                  </>
                )}
              </label>
            </div>
          </div>

          <div className="mb-8">
            <label className="block text-sm font-medium text-gray-300 mb-2">Nouvelle miniature (optionnel)</label>
            <div className="relative">
              <input
                type="file"
                onChange={(e) => setThumbnail(e.target.files?.[0] || null)}
                className="hidden"
                id="thumbnail-update-upload"
                accept="image/*"
              />
              <label
                htmlFor="thumbnail-update-upload"
                className="flex items-center justify-center gap-3 w-full p-6 border-2 border-dashed border-white/20 rounded-lg cursor-pointer hover:border-primary-500 hover:bg-primary-500/5 transition-all"
              >
                {thumbnail ? (
                  <>
                    <ImageIcon className="text-primary-400" size={28} />
                    <div className="text-left">
                      <p className="text-white font-medium">{thumbnail.name}</p>
                      <p className="text-sm text-gray-400">{(thumbnail.size / 1024).toFixed(2)} KB</p>
                    </div>
                  </>
                ) : (
                  <>
                    <ImageIcon className="text-gray-400" size={28} />
                    <div className="text-center">
                      <p className="text-white font-medium">Conserver la miniature actuelle ou remplacer</p>
                      <p className="text-sm text-gray-400">PNG, JPG jusqu a 5MB</p>
                    </div>
                  </>
                )}
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg font-medium hover:from-primary-500 hover:to-primary-600 transition-all shadow-lg shadow-primary-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? (
              <>
                <Loader2 className="animate-spin" size={18} />
                Enregistrement...
              </>
            ) : (
              <>
                <Upload size={20} />
                {canAdminEditAnySubmission
                  ? 'Sauvegarder (admin)'
                  : isInitialPendingSubmission
                  ? 'Sauvegarder la soumission'
                  : 'Soumettre la modification'}
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}
