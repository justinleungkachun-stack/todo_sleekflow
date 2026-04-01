import { ChevronDown, LogOut } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { useAuth } from '../../context/use-auth'

export function DashboardHeader() {
  const { user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const menuId = useId()

  useEffect(() => {
    if (!menuOpen) return
    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current?.contains(e.target as Node)) return
      setMenuOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  const closeAndSignOut = () => {
    setMenuOpen(false)
    void logout()
  }

  return (
    <header className="sticky top-0 z-40 border-b border-indigo-100/90 bg-white/85 shadow-sm shadow-indigo-900/5 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500 to-indigo-600 text-sm font-bold text-white shadow-md shadow-indigo-900/15">
            T
          </div>
          <span className="text-lg font-bold tracking-tight text-slate-800">ToDo List</span>
        </div>
        <div ref={containerRef} className="relative flex items-center">
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-controls={menuId}
            onClick={() => setMenuOpen((o) => !o)}
            className="flex max-w-full items-center gap-2 rounded-lg border border-transparent px-2 py-1.5 text-left transition hover:border-indigo-100 hover:bg-indigo-50/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/40"
          >
            <span className="hidden max-w-[200px] truncate text-sm font-medium text-indigo-900/80 sm:inline">
              {user?.email}
            </span>
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-indigo-600 text-sm font-bold text-white shadow-sm ring-2 ring-white"
              aria-hidden
            >
              {user?.email?.[0]?.toUpperCase() ?? '?'}
            </div>
            <ChevronDown
              className={`size-4 shrink-0 text-indigo-400 transition-transform ${menuOpen ? 'rotate-180' : ''}`}
              aria-hidden
              strokeWidth={2.5}
            />
          </button>
          {menuOpen && (
            <div
              id={menuId}
              role="menu"
              aria-orientation="vertical"
              className="absolute right-0 top-full z-50 mt-1 min-w-[11rem] rounded-lg border border-indigo-100/90 bg-white py-1 shadow-lg shadow-indigo-900/10 ring-1 ring-indigo-100/50"
            >
              <p className="border-b border-indigo-100/80 px-3 py-2 text-xs font-medium text-indigo-900/50 sm:hidden">
                {user?.email}
              </p>
              <button
                type="button"
                role="menuitem"
                onClick={closeAndSignOut}
                className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm font-semibold text-indigo-900 transition hover:bg-indigo-50"
              >
                <LogOut className="size-4 shrink-0 text-indigo-500" aria-hidden strokeWidth={2} />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
