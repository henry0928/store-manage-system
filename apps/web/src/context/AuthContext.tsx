'use client'

import { createContext, useContext, useState, useEffect } from 'react'
import Cookie from 'js-cookie'
import type { UserDto } from '@pepper-ops/types'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

interface AuthContextType {
  user: UserDto | null
  token: string | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserDto | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const savedToken = Cookie.get('auth_token')
    const savedUser = Cookie.get('auth_user')
    if (savedToken) {
      setToken(savedToken)
    }
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser))
      } catch {
        Cookie.remove('auth_user')
      }
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    setIsLoading(true)
    try {
      const response = await fetch(
        `${API_URL}/auth/login`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        }
      )
      if (!response.ok) throw new Error('Login failed')
      const data = await response.json()
      setToken(data.access_token)
      setUser(data.user)
      Cookie.set('auth_token', data.access_token)
      Cookie.set('auth_user', JSON.stringify(data.user))
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    Cookie.remove('auth_token')
    Cookie.remove('auth_user')
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
