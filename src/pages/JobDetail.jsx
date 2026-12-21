import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api, { getErrorMessage } from '../api/axios'
import { useAuth } from '../context/AuthContext'
import { formatDate, formatJobType, formatSalary } from '../utils/format'

export default function JobDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const [state, setState] = useState({ id: null, job: null, error: '' })
  const [coverNote, setCoverNote] = useState('')
  const [applyMsg, setApplyMsg] = useState({ type: '', text: '' })
  const [applying, setApplying] = useState(false)

  useEffect(() => {
    let ignore = false

    api
      .get(`/jobs/${id}`)
      .then(({ data }) => {
        if (!ignore) setState({ id, job: data, error: '' })
      })
      .catch((err) => {
        if (!ignore) setState({ id, job: null, error: getErrorMessage(err) })
      })

    return () => {
      ignore = true
    }
  }, [id])

  const handleApply = async () => {
    setApplying(true)
    setApplyMsg({ type: '', text: '' })
    try {
      await api.post(`/candidate/jobs/${id}/apply`, { coverNote })
      setApplyMsg({ type: 'success', text: 'Application submit ho gayi! 🎉' })
      setCoverNote('')
    } catch (err) {
      setApplyMsg({ type: 'error', text: getErrorMessage(err) })
    } finally {
      setApplying(false)
    }
  }

  if (state.id !== id) return <p className="text-gray-500">Loading...</p>
  if (state.error) return <p className="rounded bg-red-100 p-3 text-red-700">{state.error}</p>

  const job = state.job
  const skills = job.skillsRequired
    ? job.skillsRequired.split(',').map((s) => s.trim()).filter(Boolean)
    : []

  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      <Link to="/" className="text-sm text-blue-600 hover:underline">← Back to jobs</Link>

      <h1 className="mt-2 text-2xl font-bold">{job.title}</h1>
      <p className="text-gray-700">{job.companyName}</p>

      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-gray-600">
        <span>📍 {job.location || 'Not specified'}</span>
        <span className="capitalize">💼 {formatJobType(job.jobType)}</span>
        <span>💰 {formatSalary(job.salaryMin, job.salaryMax)}</span>
        <span>🗓 Posted {formatDate(job.postedAt)}</span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {skills.map((skill) => (
          <span key={skill} className="rounded bg-blue-50 px-2 py-0.5 text-xs text-blue-700">{skill}</span>
        ))}
      </div>

      <h2 className="mt-5 text-lg font-semibold">Description</h2>
      <p className="mt-1 whitespace-pre-line text-gray-700">{job.description}</p>

      <hr className="my-5" />

      {!user && (
        <p>
          Apply karne ke liye <Link to="/login" className="text-blue-600 underline">Login</Link> karo.
        </p>
      )}

      {user && user.role === 'CANDIDATE' && (
        <div>
          <h2 className="mb-2 text-lg font-semibold">Apply for this job</h2>
          {applyMsg.text && (
            <p className={`mb-3 rounded p-2 ${applyMsg.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {applyMsg.text}
            </p>
          )}
          <textarea
            value={coverNote} onChange={(e) => setCoverNote(e.target.value)}
            placeholder="Cover note (optional): aap is job ke liye kyun fit ho?"
            rows="4" className="w-full rounded border p-2"
          />
          <button
            onClick={handleApply} disabled={applying}
            className="mt-2 rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
          >
            {applying ? 'Applying...' : 'Apply now'}
          </button>
        </div>
      )}

      {user && user.role !== 'CANDIDATE' && (
        <p className="text-sm text-gray-500">Sirf candidates jobs par apply kar sakte hain.</p>
      )}
    </div>
  )
}