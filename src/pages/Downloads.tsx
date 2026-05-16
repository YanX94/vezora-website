import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Download, DownloadCategory } from '../types/downloads'
import { 
  Download as DownloadIcon, 
  Heart, 
  FileText, 
  Package, 
  Puzzle,
  Search,
  TrendingUp,
  Clock,
  Plus
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../hooks/useAuth'
import { Avatar } from '../components/Avatar'

export function Downloads() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const [downloads, setDownloads] = useState<Download[]>([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState<DownloadCategory | 'all'>('all')
  const [sortBy, setSortBy] = useState<'recent' | 'popular' | 'downloads'>('recent')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    loadDownloads()
  }, [category, sortBy])

  const loadDownloads = async () => {
    setLoading(true)
    try {
      let query = supabase
        .from('downloads')
        .select(`
          *,
          author:profiles!downloads_author_id_fkey(username, email, avatar_style)
        `)
        .eq('approval_status', 'approved')

      // Filter by category
      if (category !== 'all') {
        query = query.eq('category', category)
      }

      // Sort
      if (sortBy === 'recent') {
        query = query.order('created_at', { ascending: false })
      } else if (sortBy === 'popular') {
        query = query.order('likes_count', { ascending: false })
      } else if (sortBy === 'downloads') {
        query = query.order('downloads_count', { ascending: false })
      }

      const { data, error } = await query

      if (error) throw error

      // Check if user has liked each download
      if (user && data) {
        const { data: likes } = await supabase
          .from('download_likes')
          .select('download_id')
          .eq('user_id', user.id)

        const likedIds = new Set(likes?.map(l => l.download_id) || [])
        
        const downloadsWithLikes = data.map(d => ({
          ...d,
          user_has_liked: likedIds.has(d.id)
        }))

        setDownloads(downloadsWithLikes)
      } else {
        setDownloads(data || [])
      }
    } catch (error) {
      console.error('Error loading downloads:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredDownloads = downloads.filter(d =>
    d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.description.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getCategoryIcon = (cat: DownloadCategory) => {
    switch (cat) {
      case 'page': return <FileText size={20} />
      case 'iconpack': return <Package size={20} />
      case 'plugin': return <Puzzle size={20} />
    }
  }

  const getCategoryColor = (cat: DownloadCategory) => {
    switch (cat) {
      case 'page': return 'from-blue-600 to-blue-700'
      case 'iconpack': return 'from-purple-600 to-purple-700'
      case 'plugin': return 'from-emerald-600 to-emerald-700'
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  return (
    <div className="min-h-screen bg-dark-950 pt-24 pb-16 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            {t('downloads.title')}{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-purple-400">
              {t('downloads.titleHighlight')}
            </span>
          </h1>
          <p className="text-xl text-gray-400 mb-8">{t('downloads.subtitle')}</p>

          {user && (
            <Link
              to="/downloads/upload"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg font-medium hover:from-primary-500 hover:to-primary-600 transition-all shadow-lg shadow-primary-500/30"
            >
              <Plus size={20} />
              {t('downloads.upload')}
            </Link>
          )}
        </div>

        {/* Filters */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('downloads.search')}
                  className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                />
              </div>
            </div>

            {/* Category Filter */}
            <div className="flex gap-2">
              <button
                onClick={() => setCategory('all')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  category === 'all'
                    ? 'bg-primary-600 text-white'
                    : 'bg-white/5 text-gray-400 hover:bg-white/10'
                }`}
              >
                {t('downloads.categories.all')}
              </button>
              <button
                onClick={() => setCategory('page')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  category === 'page'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white/5 text-gray-400 hover:bg-white/10'
                }`}
              >
                <FileText size={16} />
                {t('downloads.categories.page')}
              </button>
              <button
                onClick={() => setCategory('iconpack')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  category === 'iconpack'
                    ? 'bg-purple-600 text-white'
                    : 'bg-white/5 text-gray-400 hover:bg-white/10'
                }`}
              >
                <Package size={16} />
                {t('downloads.categories.iconpack')}
              </button>
              <button
                onClick={() => setCategory('plugin')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  category === 'plugin'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white/5 text-gray-400 hover:bg-white/10'
                }`}
              >
                <Puzzle size={16} />
                {t('downloads.categories.plugin')}
              </button>
            </div>

            {/* Sort */}
            <div className="flex gap-2">
              <button
                onClick={() => setSortBy('recent')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  sortBy === 'recent'
                    ? 'bg-primary-600 text-white'
                    : 'bg-white/5 text-gray-400 hover:bg-white/10'
                }`}
              >
                <Clock size={16} />
                {t('downloads.sort.recent')}
              </button>
              <button
                onClick={() => setSortBy('popular')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  sortBy === 'popular'
                    ? 'bg-primary-600 text-white'
                    : 'bg-white/5 text-gray-400 hover:bg-white/10'
                }`}
              >
                <Heart size={16} />
                {t('downloads.sort.popular')}
              </button>
              <button
                onClick={() => setSortBy('downloads')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  sortBy === 'downloads'
                    ? 'bg-primary-600 text-white'
                    : 'bg-white/5 text-gray-400 hover:bg-white/10'
                }`}
              >
                <TrendingUp size={16} />
                {t('downloads.sort.downloads')}
              </button>
            </div>
          </div>
        </div>

        {/* Downloads Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
            <p className="text-gray-400 mt-4">{t('downloads.loading')}</p>
          </div>
        ) : filteredDownloads.length === 0 ? (
          <div className="text-center py-12">
            <DownloadIcon className="mx-auto mb-4 text-gray-600" size={48} />
            <p className="text-gray-400">{t('downloads.empty')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDownloads.map((download) => (
              <Link
                key={download.id}
                to={`/downloads/${download.id}`}
                className="group bg-white/5 border border-white/10 rounded-xl overflow-hidden hover:border-primary-500/50 transition-all hover:shadow-lg hover:shadow-primary-500/20"
              >
                {/* Thumbnail */}
                <div className={`h-48 bg-gradient-to-br ${getCategoryColor(download.category)} flex items-center justify-center relative overflow-hidden`}>
                  {download.thumbnail_url ? (
                    <img
                      src={download.thumbnail_url}
                      alt={download.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-white/50">
                      {getCategoryIcon(download.category)}
                    </div>
                  )}
                  <div className="absolute top-3 right-3 px-2 py-1 bg-black/50 backdrop-blur-sm rounded-lg text-xs text-white font-medium">
                    v{download.version}
                  </div>
                </div>

                {/* Content */}
                <div className="p-5">
                  <h3 className="text-lg font-bold text-white mb-2 group-hover:text-primary-400 transition-colors">
                    {download.title}
                  </h3>
                  <p className="text-sm text-gray-400 mb-4 line-clamp-2">
                    {download.description}
                  </p>

                  {/* Author */}
                  <div className="flex items-center gap-2 mb-4">
                    <Avatar
                      username={download.author?.username}
                      email={download.author?.email}
                      avatarStyle={download.author?.avatar_style as any}
                      size={24}
                    />
                    <span className="text-sm text-gray-400">
                      {download.author?.username}
                    </span>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center gap-4">
                      <span className="flex items-center gap-1">
                        <DownloadIcon size={14} />
                        {download.downloads_count}
                      </span>
                      <span className="flex items-center gap-1">
                        <Heart size={14} className={download.user_has_liked ? 'fill-rose-500 text-rose-500' : ''} />
                        {download.likes_count}
                      </span>
                    </div>
                    <span className="text-xs">
                      {formatFileSize(download.file_size)}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
