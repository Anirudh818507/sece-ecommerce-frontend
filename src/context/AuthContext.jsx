import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const AuthContext = createContext(null)

function decodeJwtPayload(token) {
  if (!token || typeof token !== 'string') return null
  const parts = token.split('.')
  if (parts.length !== 3) return null
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=')
    const payload = JSON.parse(atob(padded))
    if (payload.exp && payload.exp * 1000 <= Date.now()) {
      return null
    }
    return {
      sub: payload.sub || '',
      email: payload.useremail || '',
      role: payload.role || 'buyer',
    }
  } catch {
    return null
  }
}

function readInitialAuth() {
  const storedToken = localStorage.getItem('token')
  const parsedUser = decodeJwtPayload(storedToken)
  if (!parsedUser) {
    localStorage.removeItem('token')
    return { token: null, user: null }
  }
  return { token: storedToken, user: parsedUser }
}

export function AuthProvider({ children }) {
  const [{ token, user }, setAuth] = useState(readInitialAuth)

  const loginWithToken = useCallback((newToken) => {
    const parsedUser = decodeJwtPayload(newToken)
    if (!parsedUser) {
      localStorage.removeItem('token')
      setAuth({ token: null, user: null })
      return false
    }
    localStorage.setItem('token', newToken)
    setAuth({ token: newToken, user: parsedUser })
    return true
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    setAuth({ token: null, user: null })
  }, [])

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      isSellerOrAdmin: user?.role === 'seller' || user?.role === 'admin',
      loginWithToken,
      logout,
    }),
    [token, user, loginWithToken, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider')
  }
  return ctx
}
