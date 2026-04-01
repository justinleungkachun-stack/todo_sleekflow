import { Loader2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/use-auth'

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, ready } = useAuth()
  const loc = useLocation()

  if (!ready) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-gradient-to-br from-sky-50 via-indigo-50/80 to-violet-100/90 text-indigo-800">
        <Loader2 className="size-9 animate-spin text-indigo-500" aria-hidden strokeWidth={2} />
        <span className="text-sm font-semibold">Loading…</span>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/" state={{ from: loc }} replace />
  }

  return <>{children}</>
}
