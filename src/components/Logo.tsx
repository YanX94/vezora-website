interface LogoProps {
  size?: number
  className?: string
}

export function Logo({ size = 32, className = '' }: LogoProps) {
  return (
    <img
      src="/app-icon.png"
      alt="Vezora"
      width={size}
      height={size}
      className={`${className} rounded-lg`}
      style={{ width: size, height: size, objectFit: 'contain' }}
    />
  )
}
