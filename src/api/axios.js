import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
})

// Har request ke saath token apne aap lag jaye
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Backend ke error se readable message nikalta hai
export function getErrorMessage(err) {
  const data = err.response?.data
  if (data?.errors) return Object.values(data.errors).join(', ')
  return data?.message || 'Something went wrong. Is the backend running?'
}

export default api