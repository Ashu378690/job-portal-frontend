import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../api/axios'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(form.email, form.password)
      navigate('/dashboard')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto mt-10 max-w-md rounded-lg border bg-white p-6 shadow">
      <h1 className="mb-4 text-2xl font-bold">Login</h1>

      {location.state?.registered && (
        <p className="mb-3 rounded bg-green-100 p-2 text-green-700">
          Registration successful. Please login.
        </p>
      )}
      {error && <p className="mb-3 rounded bg-red-100 p-2 text-red-700">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          name="email" type="email" placeholder="Email" required
          value={form.email} onChange={handleChange}
          className="w-full rounded border p-2"
        />
        <input
          name="password" type="password" placeholder="Password" required
          value={form.password} onChange={handleChange}
          className="w-full rounded border p-2"
        />
        <button
          type="submit" disabled={loading}
          className="w-full rounded bg-blue-600 p-2 text-white disabled:opacity-50"
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>

      <p className="mt-4 text-sm">
        Naya user? <Link to="/register" className="text-blue-600 underline">Register</Link>
      </p>
    </div>
  )
}