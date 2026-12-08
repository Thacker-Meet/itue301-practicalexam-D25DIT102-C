import { createContext, useCallback, useState } from 'react'

const AUTH_STORAGE_KEY = 'swiftparcel_auth'

// Read saved authentication state from localStorage safely
function loadStoredAuth() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    if (!raw) {
      return { customer: null, token: null, role: null }
    }

    const parsed = JSON.parse(raw)
    return {
      customer: parsed.customer || null,
      token: parsed.token || null,
      role: parsed.role || null,
    }
  } catch {
    return { customer: null, token: null, role: null }
  }
}

export const AuthContext = createContext({
  customer: null,
  token: null,
  role: null,
  login: () => {},
  logout: () => {},
})

export function AuthProvider({ children }) {
  const initialAuth = loadStoredAuth()

  const [customer, setCustomer] = useState(initialAuth.customer)
  const [token, setToken] = useState(initialAuth.token)
  const [role, setRole] = useState(initialAuth.role)

  const login = useCallback((customerDetails, authToken, userRole) => {
    const resolvedRole = userRole || customerDetails?.role || 'customer'

    // Strip any password field so credentials are never stored in state or localStorage
    const safeCustomer = customerDetails
      ? {
          _id: customerDetails._id || customerDetails.id,
          id: customerDetails.id || customerDetails._id,
          name: customerDetails.name,
          email: customerDetails.email,
          phone: customerDetails.phone,
          role: resolvedRole,
        }
      : null

    setCustomer(safeCustomer)
    setToken(authToken)
    setRole(resolvedRole)

    localStorage.setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify({
        customer: safeCustomer,
        token: authToken,
        role: resolvedRole,
      })
    )
  }, [])

  const logout = useCallback(() => {
    setCustomer(null)
    setToken(null)
    setRole(null)
    localStorage.removeItem(AUTH_STORAGE_KEY)
  }, [])

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
