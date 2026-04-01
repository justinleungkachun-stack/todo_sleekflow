import { apiFetch, clearTokens, parseJson, readApiError, setTokens } from './http'
import type { AuthResponse, UserPublic } from '../types/models'

export async function register(email: string, password: string): Promise<AuthResponse> {
  const res = await apiFetch('/api/v1/auth/register', {
    method: 'POST',
    skipAuth: true,
    body: JSON.stringify({ email, password }),
  })
  if (!res.ok) throw new Error(await readApiError(res))
  const data = await parseJson<AuthResponse>(res)
  setTokens(data.access_token, data.refresh_token)
  return data
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  const res = await apiFetch('/api/v1/auth/login', {
    method: 'POST',
    skipAuth: true,
    body: JSON.stringify({ email, password }),
  })
  if (!res.ok) throw new Error(await readApiError(res))
  const data = await parseJson<AuthResponse>(res)
  setTokens(data.access_token, data.refresh_token)
  return data
}

export async function fetchMe(): Promise<UserPublic> {
  const res = await apiFetch('/api/v1/users/me')
  if (!res.ok) throw new Error(await readApiError(res))
  return parseJson<UserPublic>(res)
}

export async function logout(): Promise<void> {
  const refresh = localStorage.getItem('todo_refresh_token')
  if (refresh) {
    await apiFetch('/api/v1/auth/logout', {
      method: 'POST',
      body: JSON.stringify({ refresh_token: refresh }),
    }).catch(() => {})
  }
  clearTokens()
}
