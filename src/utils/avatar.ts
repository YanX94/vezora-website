/**
 * Avatar utility using DiceBear API
 * https://dicebear.com
 * 
 * Available styles:
 * - avataaars: Cartoon avatars
 * - bottts: Robot avatars
 * - personas: Minimalist personas
 * - initials: Simple initials
 * - lorelei: Female avatars
 * - micah: Diverse avatars
 */

export type AvatarStyle = 
  | 'avataaars'
  | 'bottts'
  | 'personas'
  | 'initials'
  | 'lorelei'
  | 'micah'
  | 'pixel-art'
  | 'adventurer';

export const AVATAR_STYLES: { value: AvatarStyle; label: string }[] = [
  { value: 'avataaars', label: '🎭 Cartoon' },
  { value: 'bottts', label: '🤖 Robot' },
  { value: 'personas', label: '👤 Minimal' },
  { value: 'pixel-art', label: '🎮 Pixel Art' },
  { value: 'adventurer', label: '🧙 Adventurer' },
  { value: 'lorelei', label: '👩 Lorelei' },
  { value: 'micah', label: '🧑 Micah' },
  { value: 'initials', label: '🔤 Initials' },
];

/**
 * Generate avatar URL from DiceBear API
 * @param seed - Username or email to generate consistent avatar
 * @param style - Avatar style
 * @param size - Size in pixels (default: 200)
 */
export function getAvatarUrl(
  seed: string,
  style: AvatarStyle = 'avataaars',
  size: number = 200
): string {
  const encodedSeed = encodeURIComponent(seed);
  return `https://api.dicebear.com/7.x/${style}/svg?seed=${encodedSeed}&size=${size}`;
}

/**
 * Get initials from name or email
 */
export function getInitials(name: string): string {
  if (!name) return '?';
  
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
}
