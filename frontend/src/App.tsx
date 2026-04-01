import { Loader2 } from 'lucide-react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/auth-provider'
import { useAuth } from './context/use-auth'
import { ProtectedRoute } from './components/ProtectedRoute'
import { DashboardPage } from './pages/DashboardPage'
import { LoginPage } from './pages/LoginPage'

function HomeRoute() {
  const { user, ready } = useAuth()
  if (!ready) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-gradient-to-br from-sky-50 via-indigo-50/80 to-violet-100/90 text-indigo-800">
        <Loader2 className="size-9 animate-spin text-indigo-500" aria-hidden strokeWidth={2} />
        <span className="text-sm font-semibold">Loading…</span>
      </div>
    )
  }
  if (user) {
    return <Navigate to="/dashboard" replace />
  }
  return <LoginPage />
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<HomeRoute />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
