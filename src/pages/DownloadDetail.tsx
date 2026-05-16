import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Download, DownloadComment } from '../types/downloads'
import { 
  Download as DownloadIcon, 
  Heart, 
  MessageCircle,
  ArrowLeft,
  Calendar,
  Package as PackageIcon,
  Trash2,
  Send
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { Avatar } from '../components/Avatar'
import Swal from 'sweetalert2'

export function DownloadDetail() {
  const { id } = useParams<{ id: string }>()
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [download, setDownload] = useState<Download | null>(null)
  const [comments, setComments] = useState<DownloadComment[]>([])
  const [loading, setLoading] = useState(true)
  const [newComment, setNewComment] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (id) {
      loadDownload()
      loadComments()
    }
  }, [id, user])

  const loadDownload = async () => {
    try {
      const { data, error } = await supabase
        .from('downloads')
        .select(`
          *,
          author:profiles!downloads_author_id_fkey(username, email, avatar_style)
        `)
        .eq('id', id)
        .single()

      if (error) throw error

      // Check if user has liked
      if (user) {
        const { data: like } = await supabase
          .from('download_likes')
          .select('id')
          .eq('download_id', id)
          .eq('user_id', user.id)
          .maybeSingle()

        setDownload({ ...data, user_has_liked: !!like })
      } else {
        setDownload(data)
      }
    } catch (error) {
      console.error('Error loading download:', error)
      Swal.fire({
        title: 'Erreur',
        text: 'Impossible de charger ce téléchargement',
        icon: 'error',
        background: '#1a1a2e',
        color: '#fff',
      })
      navigate('/downloads')
    } finally {
      setLoading(false)
    }
  }

  const loadComments = async () => {
    try {
      const { data, error } = await supabase
        .from('download_comments')
        .select(`
          *,
          user:profiles!download_comments_user_id_fkey(username, email, avatar_style)
        `)
        .eq('download_id', id)
        .order('created_at', { ascending: false })

      if (error) throw error
      setComments(data || [])
    } catch (error) {
      console.error('Error loading comments:', error)
    }
  }

  const handleDownload = async () => {
    if (!download) return

    try {
      // Increment download count
      await supabase.rpc('increment_download_count', { download_uuid: download.id })

      // Download file
      window.open(download.file_url, '_blank')

      // Reload to update count
      loadDownload()
    } catch (error) {
      console.error('Error downloading:', error)
    }
  }

  const handleLike = async () => {
    if (!user || !download) {
      Swal.fire({
        title: 'Connexion requise',
        text: 'Vous devez être connecté pour liker',
        icon: 'info',
        background: '#1a1a2e',
        color: '#fff',
      })
      return
    }

    try {
      if (download.user_has_liked) {
        // Unlike
        await supabase
          .from('download_likes')
          .delete()
          .eq('download_id', download.id)
          .eq('user_id', user.id)
      } else {
        // Like
        await supabase
          .from('download_likes')
          .insert({
            download_id: download.id,
            user_id: user.id
          })
      }

      loadDownload()
    } catch (error) {
      console.error('Error toggling like:', error)
    }
  }

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !newComment.trim()) return

    setSubmitting(true)
    try {
      const { error } = await supabase
        .from('download_comments')
        .insert({
          download_id: id,
          user_id: user.id,
          comment: newComment.trim()
        })

      if (error) throw error

      setNewComment('')
      loadComments()
    } catch (error) {
      console.error('Error posting comment:', error)
      Swal.fire({
        title: 'Erreur',
        text: 'Impossible de poster le commentaire',
        icon: 'error',
        background: '#1a1a2e',
        color: '#fff',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteComment = async (commentId: string) => {
    const result = await Swal.fire({
      title: 'Supprimer le commentaire ?',
      text: 'Cette action est irréversible',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Supprimer',
      cancelButtonText: 'Annuler',
      confirmButtonColor: '#ef4444',
      background: '#1a1a2e',
      color: '#fff',
    })

    if (!result.isConfirmed) return

    try {
      const { error } = await supabase
        .from('download_comments')
        .delete()
        .eq('id', commentId)

      if (error) throw error

      loadComments()
    } catch (error) {
      console.error('Error deleting comment:', error)
      Swal.fire({
        title: 'Erreur',
        text: 'Impossible de supprimer le commentaire',
        icon: 'error',
        background: '#1a1a2e',
        color: '#fff',
      })
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
      </div>
    )
  }

  if (!download) return null

  return (
    <div className="min-h-screen bg-dark-950 pt-24 pb-16 px-4 sm:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Back Button */}
        <Link
          to="/downloads"
          className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors"
        >
          <ArrowLeft size={20} />
          Retour aux téléchargements
        </Link>

        {/* Main Content */}
        <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden mb-8">
          <div className="grid md:grid-cols-2 gap-8 p-8">
            {/* Left: Image */}
            <div>
              <div className="aspect-video bg-gradient-to-br from-primary-600 to-purple-600 rounded-xl flex items-center justify-center overflow-hidden">
                {download.thumbnail_url ? (
                  <img
                    src={download.thumbnail_url}
                    alt={download.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <PackageIcon className="text-white/50" size={64} />
                )}
              </div>
            </div>

            {/* Right: Info */}
            <div>
              <div className="inline-block px-3 py-1 bg-primary-500/20 text-primary-400 rounded-lg text-sm font-medium mb-4">
                {download.category === 'page' && 'Profil'}
                {download.category === 'iconpack' && 'Icon Pack'}
                {download.category === 'plugin' && 'Plugin'}
              </div>

              <h1 className="text-3xl font-bold text-white mb-4">{download.title}</h1>
              
              <p className="text-gray-400 mb-6">{download.description}</p>

              {/* Author */}
              <div className="flex items-center gap-3 mb-6 pb-6 border-b border-white/10">
                <Avatar
                  username={download.author?.username}
                  email={download.author?.email}
                  avatarStyle={download.author?.avatar_style as any}
                  size={40}
                />
                <div>
                  <p className="text-sm text-gray-500">Créé par</p>
                  <p className="text-white font-medium">{download.author?.username}</p>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="text-center">
                  <p className="text-2xl font-bold text-white">{download.downloads_count}</p>
                  <p className="text-sm text-gray-500">Téléchargements</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-white">{download.likes_count}</p>
                  <p className="text-sm text-gray-500">Likes</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-white">{comments.length}</p>
                  <p className="text-sm text-gray-500">Commentaires</p>
                </div>
              </div>

              {/* Meta */}
              <div className="space-y-2 mb-6 text-sm text-gray-400">
                <div className="flex items-center gap-2">
                  <PackageIcon size={16} />
                  <span>Version {download.version}</span>
                </div>
                <div className="flex items-center gap-2">
                  <DownloadIcon size={16} />
                  <span>{formatFileSize(download.file_size)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar size={16} />
                  <span>{new Date(download.created_at).toLocaleDateString('fr-FR')}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <button
                  onClick={handleDownload}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg font-medium hover:from-primary-500 hover:to-primary-600 transition-all shadow-lg shadow-primary-500/30"
                >
                  <DownloadIcon size={20} />
                  Télécharger
                </button>
                <button
                  onClick={handleLike}
                  className={`px-6 py-3 rounded-lg font-medium transition-all ${
                    download.user_has_liked
                      ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                      : 'bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10'
                  }`}
                >
                  <Heart size={20} className={download.user_has_liked ? 'fill-current' : ''} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Comments Section */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-8">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <MessageCircle size={24} />
            Commentaires ({comments.length})
          </h2>

          {/* Comment Form */}
          {user ? (
            <form onSubmit={handleSubmitComment} className="mb-8">
              <div className="flex gap-3">
                <Avatar
                  username={profile?.username}
                  email={profile?.email}
                  avatarStyle={profile?.avatar_style as any}
                  size={40}
                />
                <div className="flex-1">
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Ajouter un commentaire..."
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 resize-none"
                    rows={3}
                  />
                  <div className="flex justify-end mt-2">
                    <button
                      type="submit"
                      disabled={!newComment.trim() || submitting}
                      className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Send size={16} />
                      {submitting ? 'Envoi...' : 'Commenter'}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          ) : (
            <div className="mb-8 p-4 bg-white/5 border border-white/10 rounded-lg text-center">
              <p className="text-gray-400">
                <Link to="/login" className="text-primary-400 hover:text-primary-300">
                  Connectez-vous
                </Link>
                {' '}pour commenter
              </p>
            </div>
          )}

          {/* Comments List */}
          <div className="space-y-4">
            {comments.length === 0 ? (
              <p className="text-center text-gray-500 py-8">Aucun commentaire pour le moment</p>
            ) : (
              comments.map((comment) => (
                <div key={comment.id} className="flex gap-3 p-4 bg-white/5 rounded-lg">
                  <Avatar
                    username={comment.user?.username}
                    email={comment.user?.email}
                    avatarStyle={comment.user?.avatar_style as any}
                    size={40}
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className="text-white font-medium">{comment.user?.username}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(comment.created_at).toLocaleDateString('fr-FR', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                      {(user?.id === comment.user_id || profile?.is_admin) && (
                        <button
                          onClick={() => handleDeleteComment(comment.id)}
                          className="p-2 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-lg transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                    <p className="text-gray-300">{comment.comment}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
