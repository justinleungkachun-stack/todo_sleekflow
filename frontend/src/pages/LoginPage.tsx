import { Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { useId, useState } from 'react'
import { useAuth } from '../context/use-auth'

const inputClass =
  'w-full rounded-lg border border-indigo-100 bg-white px-4 py-3 pr-12 text-sm text-slate-800 shadow-sm placeholder:text-slate-400 transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/25'

export function LoginPage() {
  const { login, register } = useAuth()
  const emailId = useId()
  const passwordId = useId()
  const confirmPasswordId = useId()

  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (mode === 'signup' && password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    setPending(true)
    try {
      if (mode === 'signin') await login(email, password)
      else await register(email, password)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="relative min-h-dvh overflow-hidden bg-gradient-to-br from-sky-100 via-indigo-100 to-violet-200">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_90%_60%_at_50%_-10%,rgba(255,255,255,0.55),transparent)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_100%_100%,rgba(196,181,253,0.35),transparent)]" />

      <div className="relative mx-auto flex min-h-dvh max-w-lg flex-col px-4 py-8 sm:px-6">
        <div className="mt-auto mb-auto flex w-full flex-col items-center">
          <div className="mb-6 flex items-center justify-center gap-2.5 sm:mb-8">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500 to-indigo-600 text-lg font-bold text-white shadow-lg shadow-indigo-900/15">
              T
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-800">ToDo List</span>
          </div>

          <div className="w-full rounded-lg border border-white/60 bg-white/90 p-8 shadow-xl shadow-indigo-900/10 ring-1 ring-indigo-100/80 backdrop-blur-md sm:p-10">
            <div className="mb-8 flex flex-col items-center gap-2 text-center">
              <h1 className="text-2xl font-bold tracking-tight text-slate-800">
                {mode === 'signin' ? 'Welcome back' : 'Create your account'}
              </h1>
              <p className="text-sm text-indigo-900/60">
                {mode === 'signin'
                  ? 'Sign in to pick up where you left off.'
                  : 'Start organizing work in one place.'}
              </p>
            </div>

            <form onSubmit={submit} className="space-y-5">
            {error && (
              <p
                className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm font-medium text-rose-800"
                role="alert"
              >
                {error}
              </p>
            )}

            <div>
              <label
                htmlFor={emailId}
                className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-slate-800"
              >
                <Mail className="size-4 text-sky-600" aria-hidden strokeWidth={2} />
                Email
              </label>
              <input
                id={emailId}
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className={`${inputClass} pr-4`}
              />
            </div>

            <div>
              <label
                htmlFor={passwordId}
                className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-slate-800"
              >
                <Lock className="size-4 text-violet-600" aria-hidden strokeWidth={2} />
                Password
              </label>
              <div className="relative">
                <input
                  id={passwordId}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-indigo-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="size-5" aria-hidden strokeWidth={2} />
                  ) : (
                    <Eye className="size-5" aria-hidden strokeWidth={2} />
                  )}
                </button>
              </div>
              {mode === 'signup' && (
                <p className="mt-1.5 text-xs font-medium text-indigo-600/80">At least 8 characters</p>
              )}
            </div>

            {mode === 'signup' && (
              <div>
                <label
                  htmlFor={confirmPasswordId}
                  className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-slate-800"
                >
                  <Lock className="size-4 text-violet-600" aria-hidden strokeWidth={2} />
                  Confirm password
                </label>
                <div className="relative">
                  <input
                    id={confirmPasswordId}
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Enter password again"
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-indigo-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                    aria-label={showConfirmPassword ? 'Hide password confirmation' : 'Show password confirmation'}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="size-5" aria-hidden strokeWidth={2} />
                    ) : (
                      <Eye className="size-5" aria-hidden strokeWidth={2} />
                    )}
                  </button>
                </div>
                {confirmPassword.length > 0 && password !== confirmPassword && (
                  <p className="mt-1.5 text-xs font-medium text-rose-600" role="status">
                    Passwords do not match
                  </p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-lg bg-gradient-to-r from-indigo-500 to-indigo-700 py-3.5 text-sm font-bold text-white shadow-md shadow-indigo-900/20 transition hover:brightness-[1.03] active:scale-[0.99] disabled:opacity-60"
            >
              {pending ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
            </button>
            </form>

            <p className="mt-8 text-center text-sm text-indigo-900/65">
            {mode === 'signin' ? (
              <>
                Don&apos;t have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup')
                    setError(null)
                    setConfirmPassword('')
                  }}
                  className="font-bold text-indigo-600 hover:text-violet-700 hover:underline"
                >
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin')
                    setError(null)
                    setConfirmPassword('')
                  }}
                  className="font-bold text-indigo-600 hover:text-violet-700 hover:underline"
                >
                  Sign in
                </button>
              </>
            )}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
