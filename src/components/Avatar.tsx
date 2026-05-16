import { getAvatarUrl, getInitials, type AvatarStyle } from '../utils/avatar'

interface AvatarProps {
  username?: string
  email?: string
  avatarStyle?: AvatarStyle
  size?: number
  className?: string
}

export function Avatar({ 
  username, 
  email, 
  avatarStyle = 'avataaars', 
  size = 40,
  className = '' 
}: AvatarProps) {
  const seed = username || email || 'user'
  const avatarUrl = getAvatarUrl(seed, avatarStyle, size * 2) // 2x for retina
  const initials = getInitials(username || email || '?')

  return (
    <div 
      className={`relative rounded-full overflow-hidden bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      <img
        src={avatarUrl}
        alt={`${username || email}'s avatar`}
        className="w-full h-full object-cover"
        onError={(e) => {
          // Fallback to initials if image fails to load
          e.currentTarget.style.display = 'none'
        }}
      />
      <span 
        className="absolute inset-0 flex items-center justify-center text-white font-bold"
        style={{ fontSize: size * 0.4 }}
      >
        {initials}
      </span>
    </div>
  )
}
