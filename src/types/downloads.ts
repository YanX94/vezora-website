export type DownloadCategory = 'page' | 'iconpack' | 'plugin'
export type DownloadApprovalStatus = 'pending' | 'approved' | 'rejected'

export interface Download {
  id: string
  title: string
  description: string
  category: DownloadCategory
  author_id: string
  file_url: string
  file_name?: string
  file_format?: string
  file_size: number
  thumbnail_url: string | null
  version: string
  approval_status?: DownloadApprovalStatus
  approved_by?: string | null
  approved_at?: string | null
  rejection_reason?: string | null
  has_pending_update?: boolean
  pending_title?: string | null
  pending_description?: string | null
  pending_version?: string | null
  pending_file_url?: string | null
  pending_file_name?: string | null
  pending_file_format?: string | null
  pending_file_size?: number | null
  pending_thumbnail_url?: string | null
  pending_change_notes?: string | null
  pending_submitted_at?: string | null
  downloads_count: number
  likes_count: number
  created_at: string
  updated_at: string
  // Joined data
  author?: {
    username: string
    email: string
    avatar_style: string
  }
  user_has_liked?: boolean
}

export interface DownloadLike {
  id: string
  download_id: string
  user_id: string
  created_at: string
}

export interface DownloadComment {
  id: string
  download_id: string
  user_id: string
  comment: string
  created_at: string
  updated_at: string
  // Joined data
  user?: {
    username: string
    email: string
    avatar_style: string
  }
}
