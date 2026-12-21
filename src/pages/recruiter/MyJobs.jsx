import { useEffect, useState } from 'react'
import api, { getErrorMessage } from '../../api/axios'
import { formatJobType, formatSalary } from '../../utils/format'
import Applicants from './Applicants'

const EMPTY = {
  title: '',
  description: '',
  location: '',
  jobType: 'FULL_TIME',
  salaryMin: '',
  salaryMax: '',
  skillsRequired: '',
}

export default function MyJobs() {
  const [state, setState] = useState({ loaded: false, jobs: [], error: '' })
  const [refresh, setRefresh] = useState(0)
  const [editing, setEditing] = useState(null) // null | 'new' | job id
  const [form, setForm] = useState(EMPTY)
  const [msg, setMsg] = useState({ type: '', text: '' })
  const [saving, setSaving] = useState(false)
  const [viewing, setViewing] = useState(null) // job id jiske applicants dekhne hain

  useEffect(() => {
    let ignore = false

    api
      .get('/recruiter/jobs')
      .then(({ data }) => {
        if (!ignore) setState({ loaded: true, jobs: data, error: '' })
      })
      .catch((err) => {
        if (!ignore) setState({ loaded: true, jobs: [], error: getErrorMessage(err) })
      })

    return () => {
      ignore = true
    }
  }, [refresh])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const startNew = () => {
    setForm(EMPTY)
    setEditing('new')
    setMsg({ type: '', text: '' })
  }

  const startEdit = (job) => {
    setForm({
      title: job.title ?? '',
      description: job.description ?? '',
      location: job.location ?? '',
      jobType: job.jobType ?? 'FULL_TIME',
      salaryMin: job.salaryMin ?? '',
      salaryMax: job.salaryMax ?? '',
      skillsRequired: job.skillsRequired ?? '',
    })
    setEditing(job.id)
    setMsg({ type: '', text: '' })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMsg({ type: '', text: '' })

    const body = {
      ...form,
      salaryMin: form.salaryMin === '' ? null : Number(form.salaryMin),
      salaryMax: form.salaryMax === '' ? null : Number(form.salaryMax),
    }

    try {
      if (editing === 'new') {
        await api.post('/recruiter/jobs', body)
      } else {
        await api.put(`/recruiter/jobs/${editing}`, body)
      }
      setEditing(null)
      setRefresh((r) => r + 1)
      setMsg({ type: 'success', text: 'Job save ho gayi ✅' })
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (job) => {
    if (!window.confirm(`"${job.title}" delete karni hai?`)) return
    setMsg({ type: '', text: '' })
    try {
      await api.delete(`/recruiter/jobs/${job.id}`)
      setRefresh((r) => r + 1)
      setMsg({ type: 'success', text: 'Job delete ho gayi' })
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) })
    }
  }

  if (viewing) return <Applicants jobId={viewing} onBack={() => setViewing(null)} />

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">My jobs</h2>
        {editing === null && (
          <button onClick={startNew} className="rounded bg-blue-600 px-3 py-1 text-white">+ Post new job</button>
        )}
      </div>

      {msg.text && (
        <p className={`mb-3 rounded p-2 ${msg.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {msg.text}
        </p>
      )}

      {editing !== null && (
        <form onSubmit={handleSubmit} className="mb-6 space-y-3 rounded-lg border bg-white p-4 shadow-sm">
          <h3 className="font-semibold">{editing === 'new' ? 'Post a new job' : 'Edit job'}</h3>
          <input name="title" placeholder="Job title" required value={form.title} onChange={handleChange} className="w-full rounded border p-2" />
          <textarea name="description" placeholder="Description" required rows="4" value={form.description} onChange={handleChange} className="w-full rounded border p-2" />
          <div className="grid gap-3 sm:grid-cols-2">
            <input name="location" placeholder="Location" value={form.location} onChange={handleChange} className="rounded border p-2" />
            <select name="jobType" value={form.jobType} onChange={handleChange} className="rounded border p-2">
              <option value="FULL_TIME">Full time</option>
              <option value="PART_TIME">Part time</option>
              <option value="INTERNSHIP">Internship</option>
              <option value="CONTRACT">Contract</option>
            </select>
            <input name="salaryMin" type="number" min="0" placeholder="Min salary (₹/year)" value={form.salaryMin} onChange={handleChange} className="rounded border p-2" />
            <input name="salaryMax" type="number" min="0" placeholder="Max salary (₹/year)" value={form.salaryMax} onChange={handleChange} className="rounded border p-2" />
          </div>
          <input name="skillsRequired" placeholder="Skills (comma se alag: Java, Spring Boot)" value={form.skillsRequired} onChange={handleChange} className="w-full rounded border p-2" />
          <div className="flex gap-2">
            <button type="submit" disabled={saving} className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50">
              {saving ? 'Saving...' : 'Save job'}
            </button>
            <button type="button" onClick={() => setEditing(null)} className="rounded border px-4 py-2">Cancel</button>
          </div>
        </form>
      )}

      {!state.loaded && <p className="text-gray-500">Loading...</p>}
      {state.error && (
        <p className="rounded bg-red-100 p-3 text-red-700">
          {state.error} (Pehle "My Company" tab mein company bana lo.)
        </p>
      )}
      {state.loaded && !state.error && state.jobs.length === 0 && (
        <p className="rounded bg-yellow-50 p-3 text-yellow-800">Aapne abhi koi job post nahi ki.</p>
      )}

      <div className="space-y-3">
        {state.jobs.map((job) => (
          <div key={job.id} className="rounded-lg border bg-white p-4 shadow-sm">
            <p className="text-lg font-semibold">{job.title}</p>
            <p className="text-sm text-gray-600">
              📍 {job.location || 'Not specified'} · <span className="capitalize">{formatJobType(job.jobType)}</span> · 💰 {formatSalary(job.salaryMin, job.salaryMax)}
            </p>
            <div className="mt-3 flex gap-3 text-sm">
              <button onClick={() => setViewing(job.id)} className="text-blue-600 hover:underline">View applicants</button>
              <button onClick={() => startEdit(job)} className="text-gray-700 hover:underline">Edit</button>
              <button onClick={() => handleDelete(job)} className="text-red-600 hover:underline">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}