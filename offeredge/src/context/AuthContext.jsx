import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

const AUTH_KEY = 'offeredge_user'
const LEGACY_KEY = 'fc_user'

function readStoredUser() {
  let raw = localStorage.getItem(AUTH_KEY)
  if (!raw) {
    raw = localStorage.getItem(LEGACY_KEY)
    if (raw) {
      localStorage.setItem(AUTH_KEY, raw)
      localStorage.removeItem(LEGACY_KEY)
    }
  }
  return raw ? JSON.parse(raw) : null
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readStoredUser())

  const login = userData => {
    const u = {
      id: userData.id ?? 1,
      name: userData.name || 'Demo User',
      email: userData.email,
      token: userData.token || userData.access_token || 'mock-jwt-token',
    }
    localStorage.setItem(AUTH_KEY, JSON.stringify(u))
    setUser(u)
  }

  const logout = () => {
    localStorage.removeItem(AUTH_KEY)
    localStorage.removeItem(LEGACY_KEY)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
