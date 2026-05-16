export function AuthGlowBackground() {
  return (
    <div className="auth-glow pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      <div className="auth-glow-orb auth-glow-orb-a" />
      <div className="auth-glow-orb auth-glow-orb-b" />
      <div className="auth-glow-orb auth-glow-orb-c" />
    </div>
  )
}
