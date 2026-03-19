import { reactive } from 'vue'

interface AuthState {
  token: string | null
  user: {
    id: string
    email: string
    role: string
  } | null
  isLoading: boolean
  error: string | null
}

export const authState = reactive<AuthState>({
  token: localStorage.getItem('auth_token'),
  user: JSON.parse(localStorage.getItem('auth_user') || 'null'),
  isLoading: false,
  error: null
})

export const authStore = {
  setToken(token: string) {
    authState.token = token
    localStorage.setItem('auth_token', token)
  },
  setUser(user: any) {
    authState.user = user
    localStorage.setItem('auth_user', JSON.stringify(user))
  },
  clearAuth() {
    authState.token = null
    authState.user = null
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
  },
  setLoading(loading: boolean) {
    authState.isLoading = loading
  },
  setError(error: string | null) {
    authState.error = error
  }
}
