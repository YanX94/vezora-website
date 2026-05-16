import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { DownloadCategory } from '../types/downloads'
import { DOWNLOADS_BUCKET } from '../constants/storage'
import {
  Upload,
  FileText,
  Package,
  Puzzle,
  ArrowLeft,
  Image as ImageIcon,
  File,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import Swal from 'sweetalert2'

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
    return `Le bucket '${DOWNLOADS_BUCKET}' est introuvable dans Supabase. Lancez configure_vezora_storage_bucket.sql.`
  }

  if (lower.includes('row-level security policy') || lower.includes('violates')) {
    return "Permissions Storage insuffisantes pour ce bucket. Lancez add_vezora_storage_policies.sql dans Supabase SQL Editor."
  }

  if (lower.includes('relation') && lower.includes('downloads')) {
    return "La table 'downloads' est absente. Appliquez les migrations SQL du dossier website/supabase/migrations."
  }

  if (lower.includes("could not find the table 'public.downloads'")) {
    return "La table 'public.downloads' est absente. Lancez create_downloads_tables.sql puis add_download_approval_workflow.sql."
  }

  if (lower.includes('/rest/v1/downloads') && lower.includes('404')) {
    return "Endpoint downloads introuvable: la table 'downloads' n est pas creee. Lancez create_downloads_tables.sql."
  }

  if (lower.includes('approval_status') || lower.includes('file_format') || lower.includes('file_name')) {
    return 'La migration de moderation n est pas appliquee. Lancez add_download_approval_workflow.sql.'
  }

  return message || "Impossible d'uploader le fichier"
}

export function DownloadUpload() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const client = supabase!
  const [uploading, setUploading] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'page' as DownloadCategory,
    version: '1.0.0',
  })
  const [file, setFile] = useState<File | null>(null)
  const [thumbnail, setThumbnail] = useState<File | null>(null)

  const isPageCategory = formData.category === 'page'
  const acceptedFileTypes = isPageCategory ? '.vez' : '.zip,.json,.js,.jsx,.ts,.tsx'
  const fileInputLabel = isPageCategory
    ? 'Fichier * (.vez)'
    : 'Fichier * (.zip, .json, .js, etc.)'

  const handleCategoryChange = (category: DownloadCategory) => {
    setFormData({ ...formData, category })
    setFile(null)
  }

  const validateUploadFile = async (inputFile: File): Promise<string | null> => {
    const ext = getFileExtension(inputFile.name)

    if (isPageCategory && ext !== 'vez') {
      return 'Les profils doivent etre envoyes en fichier .vez'
    }

    if (!isPageCategory && ext === 'vez') {
      return 'Un fichier .vez doit etre publie dans la categorie Profil'
    }

    if (!isPageCategory) {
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

  if (!user) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center px-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Connexion requise</h2>
          <p className="text-gray-400 mb-6">Vous devez etre connecte pour uploader des fichiers</p>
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!file) {
      Swal.fire({
        title: 'Fichier manquant',
        text: 'Veuillez selectionner un fichier a uploader',
        icon: 'warning',
        background: '#1a1a2e',
        color: '#fff',
      })
      return
    }

    const fileValidationError = await validateUploadFile(file)
    if (fileValidationError) {
      Swal.fire({
        title: 'Format invalide',
        text: fileValidationError,
        icon: 'warning',
        background: '#1a1a2e',
        color: '#fff',
      })
      return
    }

    setUploading(true)

    try {
      const fileExt = getFileExtension(file.name) || 'bin'
      const safeOriginalName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
      const storagePath = `${user.id}/${Date.now()}-${safeOriginalName}`

      const { error: fileError } = await client.storage.from(DOWNLOADS_BUCKET).upload(storagePath, file)

      if (fileError) throw fileError

      const {
        data: { publicUrl: fileUrl },
      } = client.storage.from(DOWNLOADS_BUCKET).getPublicUrl(storagePath)

      let thumbnailUrl: string | null = null
      if (thumbnail) {
        const thumbExt = getFileExtension(thumbnail.name) || 'png'
        const thumbPath = `${user.id}/${Date.now()}_thumb.${thumbExt}`
        const { error: thumbError } = await client.storage
          .from(DOWNLOADS_BUCKET)
          .upload(thumbPath, thumbnail)

        if (thumbError) throw thumbError

        const {
          data: { publicUrl },
        } = client.storage.from(DOWNLOADS_BUCKET).getPublicUrl(thumbPath)

        thumbnailUrl = publicUrl
      }

      const { error: insertError } = await client.from('downloads').insert({
        title: formData.title,
        description: formData.description,
        category: formData.category,
        version: formData.version,
        author_id: user.id,
        file_url: fileUrl,
        file_name: file.name,
        file_format: fileExt,
        file_size: file.size,
        thumbnail_url: thumbnailUrl,
        approval_status: 'pending',
      })

      if (insertError) throw insertError

      Swal.fire({
        title: 'Soumission envoyee',
        text: 'Votre fichier est en attente de validation admin',
        icon: 'success',
        background: '#1a1a2e',
        color: '#fff',
        timer: 2200,
      })

      navigate('/downloads')
    } catch (error: any) {
      console.error('Upload error:', error)
      Swal.fire({
        title: 'Erreur',
        text: formatUploadErrorMessage(error),
        icon: 'error',
        background: '#1a1a2e',
        color: '#fff',
      })
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="min-h-screen bg-dark-950 pt-24 pb-16 px-4 sm:px-8">
      <div className="max-w-3xl mx-auto">
        <Link
          to="/downloads"
          className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors"
        >
          <ArrowLeft size={20} />
          Retour aux telechargements
        </Link>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Uploader un fichier</h1>
          <p className="text-gray-400">Partagez vos creations avec la communaute</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white/5 border border-white/10 rounded-xl p-8">
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-2">Titre *</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
              placeholder="Mon preset Vezora"
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-2">Description *</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
              rows={4}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 resize-none"
              placeholder="Expliquez le preset et son usage..."
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-2">Categorie *</label>
            <div className="grid grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() => handleCategoryChange('page')}
                className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all ${
                  formData.category === 'page'
                    ? 'border-blue-500 bg-blue-500/10 text-blue-400'
                    : 'border-white/10 bg-white/5 text-gray-400 hover:border-white/20'
                }`}
              >
                <FileText size={32} />
                <span className="font-medium">Profil</span>
              </button>
              <button
                type="button"
                onClick={() => handleCategoryChange('iconpack')}
                className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all ${
                  formData.category === 'iconpack'
                    ? 'border-purple-500 bg-purple-500/10 text-purple-400'
                    : 'border-white/10 bg-white/5 text-gray-400 hover:border-white/20'
                }`}
              >
                <Package size={32} />
                <span className="font-medium">Iconpack</span>
              </button>
              <button
                type="button"
                onClick={() => handleCategoryChange('plugin')}
                className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all ${
                  formData.category === 'plugin'
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
                    : 'border-white/10 bg-white/5 text-gray-400 hover:border-white/20'
                }`}
              >
                <Puzzle size={32} />
                <span className="font-medium">Plugin</span>
              </button>
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-2">Version</label>
            <input
              type="text"
              value={formData.version}
              onChange={(e) => setFormData({ ...formData, version: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
              placeholder="1.0.0"
            />
          </div>

          <div className="mb-3">
            <label className="block text-sm font-medium text-gray-300 mb-2">{fileInputLabel}</label>
            <div className="relative">
              <input
                type="file"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                required
                className="hidden"
                id="file-upload"
                accept={acceptedFileTypes}
              />
              <label
                htmlFor="file-upload"
                className="flex items-center justify-center gap-3 w-full p-8 border-2 border-dashed border-white/20 rounded-lg cursor-pointer hover:border-primary-500 hover:bg-primary-500/5 transition-all"
              >
                {file ? (
                  <>
                    <File className="text-primary-400" size={32} />
                    <div className="text-left">
                      <p className="text-white font-medium">{file.name}</p>
                      <p className="text-sm text-gray-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                  </>
                ) : (
                  <>
                    <Upload className="text-gray-400" size={32} />
                    <div className="text-center">
                      <p className="text-white font-medium">Cliquez pour uploader</p>
                      <p className="text-sm text-gray-400">
                        {isPageCategory ? 'Format attendu: .vez' : 'ou glissez-deposez votre fichier'}
                      </p>
                    </div>
                  </>
                )}
              </label>
            </div>
          </div>

          {isPageCategory && (
            <p className="mb-6 text-xs text-amber-300/90">
              Les presets Profil en .vez sont valides automatiquement puis passes en revue admin.
            </p>
          )}

          <div className="mb-8">
            <label className="block text-sm font-medium text-gray-300 mb-2">Miniature (optionnel)</label>
            <div className="relative">
              <input
                type="file"
                onChange={(e) => setThumbnail(e.target.files?.[0] || null)}
                className="hidden"
                id="thumbnail-upload"
                accept="image/*"
              />
              <label
                htmlFor="thumbnail-upload"
                className="flex items-center justify-center gap-3 w-full p-8 border-2 border-dashed border-white/20 rounded-lg cursor-pointer hover:border-primary-500 hover:bg-primary-500/5 transition-all"
              >
                {thumbnail ? (
                  <>
                    <ImageIcon className="text-primary-400" size={32} />
                    <div className="text-left">
                      <p className="text-white font-medium">{thumbnail.name}</p>
                      <p className="text-sm text-gray-400">{(thumbnail.size / 1024).toFixed(2)} KB</p>
                    </div>
                  </>
                ) : (
                  <>
                    <ImageIcon className="text-gray-400" size={32} />
                    <div className="text-center">
                      <p className="text-white font-medium">Ajouter une image</p>
                      <p className="text-sm text-gray-400">PNG, JPG jusqu a 5MB</p>
                    </div>
                  </>
                )}
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={uploading}
            className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg font-medium hover:from-primary-500 hover:to-primary-600 transition-all shadow-lg shadow-primary-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {uploading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                Upload en cours...
              </>
            ) : (
              <>
                <Upload size={20} />
                Uploader
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}
