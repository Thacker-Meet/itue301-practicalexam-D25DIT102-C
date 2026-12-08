import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  try {
    const rawAuth = localStorage.getItem('swiftparcel_auth')
    if (rawAuth) {
      const parsed = JSON.parse(rawAuth)
      if (parsed?.token && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${parsed.token}`
      }
    }
  } catch {
    // Ignore invalid localStorage state
  }

  return config
})

export default api
