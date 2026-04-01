import { createContext } from 'react'
import type { UserPublic } from '../types/models'

export type AuthState = {
  user: UserPublic | null
  ready: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

export const AuthContext = createContext<AuthState | null>(null)
