import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api, { getErrorMessage } from '../api/axios'

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'CANDIDATE' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/auth/register', form)
      navigate('/login', { state: { registered: true } })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto mt-10 max-w-md rounded-lg border bg-white p-6 shadow">
      <h1 className="mb-4 text-2xl font-bold">Register</h1>

      {error && <p className="mb-3 rounded bg-red-100 p-2 text-red-700">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          name="name" placeholder="Full name" required
          value={form.name} onChange={handleChange}
          className="w-full rounded border p-2"
        />
        <input
          name="email" type="email" placeholder="Email" required
          value={form.email} onChange={handleChange}
          className="w-full rounded border p-2"
        />
        <input
          name="password" type="password" placeholder="Password (min 6 characters)" required
          value={form.password} onChange={handleChange}
          className="w-full rounded border p-2"
        />
        <select
          name="role" value={form.role} onChange={handleChange}
          className="w-full rounded border p-2"
        >
          <option value="CANDIDATE">Candidate (job dhoondhna hai)</option>
          <option value="RECRUITER">Recruiter (job post karni hai)</option>
        </select>
        <button
          type="submit" disabled={loading}
          className="w-full rounded bg-blue-600 p-2 text-white disabled:opacity-50"
        >
          {loading ? 'Creating account...' : 'Register'}
        </button>
      </form>

      <p className="mt-4 text-sm">
        Pehle se account hai? <Link to="/login" className="text-blue-600 underline">Login</Link>
      </p>
    </div>
  )
}