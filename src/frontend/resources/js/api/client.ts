import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  timeout: 10000,

  headers: {
    Accept: 'application/json',
  },
})

api.interceptors.response.use(
  (response) => response,

  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const isUnauthorized =
        error.response?.status === 401

      const isLoginRequest =
        error.config?.url === '/login'

      if (isUnauthorized && !isLoginRequest) {
        const isPublicPage = [
          '/login',
          '/register',
        ].includes(window.location.pathname)

        if (!isPublicPage) {
          window.location.replace('/login')
        }
      }
    }

    return Promise.reject(error)
  },
)

export default api