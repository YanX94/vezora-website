import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { useAuth } from './hooks/useAuth'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import { DocumentHead } from './components/DocumentHead'
import { Home } from './pages/Home'
import { Login } from './pages/Login'
import { Signup } from './pages/Signup'
import { Dashboard } from './pages/Dashboard'
import { CheckoutSuccess } from './pages/CheckoutSuccess'
import { CheckoutCancel } from './pages/CheckoutCancel'
import { AdminLicenses } from './pages/AdminLicenses'
import { AdminDownloads } from './pages/AdminDownloads'
import { DebugAuth } from './pages/DebugAuth'
import { Downloads } from './pages/Downloads'
import { DownloadDetail } from './pages/DownloadDetail'
import { DownloadUpload } from './pages/DownloadUpload'
import { DownloadEdit } from './pages/DownloadEdit'
import { Loader2 } from 'lucide-react'

// Protected route wrapper
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <Loader2 className="animate-spin text-indigo-400" size={32} />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}

// Layout wrapper — shows Navbar + Footer on all pages
function Layout() {
  return (
    <div className="flex flex-col min-h-screen bg-dark-950">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route path="/checkout/success" element={<CheckoutSuccess />} />
          <Route path="/checkout/cancel" element={<CheckoutCancel />} />
          {/* Downloads routes */}
          <Route path="/downloads" element={<Downloads />} />
          <Route path="/downloads/:id" element={<DownloadDetail />} />
          <Route
            path="/downloads/upload"
            element={
              <ProtectedRoute>
                <DownloadUpload />
              </ProtectedRoute>
            }
          />
          <Route
            path="/downloads/:id/edit"
            element={
              <ProtectedRoute>
                <DownloadEdit />
              </ProtectedRoute>
            }
          />
          {/* Admin route */}
          <Route path="/admin" element={<AdminLicenses />} />
          <Route path="/admin/downloads" element={<AdminDownloads />} />
          {/* Debug route */}
          <Route path="/debug/auth" element={<DebugAuth />} />
          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <DocumentHead />
      <Layout />
    </AuthProvider>
  )
}
