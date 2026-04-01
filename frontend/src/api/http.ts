import type { ApiErrorBody } from '../types/models'

const STORAGE_ACCESS = 'todo_access_token'
const STORAGE_REFRESH = 'todo_refresh_token'

function apiBase(): string {
  const v = import.meta.env.VITE_API_URL
  if (v === undefined || v === '') return ''
  return v.replace(/\/$/, '')
}

export function getStoredAccessToken(): string | null {
  return localStorage.getItem(STORAGE_ACCESS)
}

export function getStoredRefreshToken(): string | null {
  return localStorage.getItem(STORAGE_REFRESH)
}

export function setTokens(access: string, refresh: string) {
  localStorage.setItem(STORAGE_ACCESS, access)
  localStorage.setItem(STORAGE_REFRESH, refresh)
}

export function clearTokens() {
  localStorage.removeItem(STORAGE_ACCESS)
  localStorage.removeItem(STORAGE_REFRESH)
}

async function tryRefresh(): Promise<boolean> {
  const refresh = getStoredRefreshToken()
  if (!refresh) return false
  const base = apiBase()
  const url = `${base}/api/v1/auth/refresh`
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: refresh }),
  })
  if (!res.ok) {
    clearTokens()
    return false
  }
  const data = (await res.json()) as { access_token: string; refresh_token?: string }
  const nextRefresh = data.refresh_token ?? refresh
  setTokens(data.access_token, nextRefresh)
  return true
}

export async function apiFetch(
  path: string,
  init: RequestInit & { skipAuth?: boolean } = {},
): Promise<Response> {
  const { skipAuth, ...rest } = init
  const base = apiBase()
  const url = path.startsWith('http') ? path : `${base}${path}`
  const headers = new Headers(rest.headers)
  if (rest.body && typeof rest.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  if (!skipAuth) {
    const t = getStoredAccessToken()
    if (t) headers.set('Authorization', `Bearer ${t}`)
  }
  let res = await fetch(url, { ...rest, headers })
  if (res.status === 401 && !skipAuth) {
    const ok = await tryRefresh()
    if (ok) {
      const t2 = getStoredAccessToken()
      if (t2) headers.set('Authorization', `Bearer ${t2}`)
      res = await fetch(url, { ...rest, headers })
    }
  }
  return res
}

export async function parseJson<T>(res: Response): Promise<T> {
  const text = await res.text()
  if (!text) return undefined as T
  return JSON.parse(text) as T
}

export async function readApiError(res: Response): Promise<string> {
  try {
    const j = (await res.json()) as ApiErrorBody
    return j.message || j.error || res.statusText
  } catch {
    return res.statusText
  }
}
