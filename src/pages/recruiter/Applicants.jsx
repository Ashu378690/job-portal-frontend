import { useEffect, useState } from 'react'
import api, { getErrorMessage } from '../../api/axios'
import { formatDate } from '../../utils/format'

const STATUSES = ['APPLIED', 'SHORTLISTED', 'REJECTED', 'HIRED']

export default function Applicants({ jobId, onBack }) {
  const [state, setState] = useState({ loaded: false, items: [], error: '' })
  const [refresh, setRefresh] = useState(0)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    let ignore = false

    api
      .get(`/recruiter/jobs/${jobId}/applicants`)
      .then(({ data }) => {
        if (!ignore) setState({ loaded: true, items: data, error: '' })
      })
      .catch((err) => {
        if (!ignore) setState({ loaded: true, items: [], error: getErrorMessage(err) })
      })

    return () => {
      ignore = true
    }
  }, [jobId, refresh])

  const changeStatus = async (applicationId, status) => {
    setMsg('')
    try {
      await api.patch(`/recruiter/applications/${applicationId}/status`, { status })
      setRefresh((r) => r + 1)
    } catch (err) {
      setMsg(getErrorMessage(err))
    }
  }

  // Resume ke liye token chahiye, isliye blob ki tarah mangwa ke naye tab mein kholte hain
  const openResume = async (applicationId) => {
    setMsg('')
    try {
      const res = await api.get(`/recruiter/applications/${applicationId}/resume`, { responseType: 'blob' })
      window.open(URL.createObjectURL(res.data), '_blank')
    } catch (err) {
      setMsg(err.response?.status === 404 ? 'Candidate ne resume upload nahi kiya.' : 'Resume open nahi ho paya.')
    }
  }

  return (
    <div>
      <button onClick={onBack} className="mb-3 text-sm text-blue-600 hover:underline">← Back to my jobs</button>
      <h2 className="mb-3 text-lg font-semibold">Applicants</h2>

      {msg && <p className="mb-3 rounded bg-red-100 p-2 text-red-700">{msg}</p>}
      {!state.loaded && <p className="text-gray-500">Loading...</p>}
      {state.error && <p className="rounded bg-red-100 p-3 text-red-700">{state.error}</p>}
      {state.loaded && !state.error && state.items.length === 0 && (
        <p className="rounded bg-yellow-50 p-3 text-yellow-800">Abhi tak kisi ne apply nahi kiya.</p>
      )}

      <div className="space-y-3">
        {state.items.map((a) => (
          <div key={a.applicationId} className="rounded-lg border bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-semibold">{a.candidateName}</p>
                <p className="text-sm text-gray-600">{a.candidateEmail}</p>
              </div>
              <select
                value={a.status}
                onChange={(e) => changeStatus(a.applicationId, e.target.value)}
                className="rounded border p-1 text-sm"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            {a.coverNote && <p className="mt-2 text-sm text-gray-700">“{a.coverNote}”</p>}
            <div className="mt-2 flex items-center justify-between text-xs text-gray-400">
              <span>Applied on {formatDate(a.appliedAt)}</span>
              <button onClick={() => openResume(a.applicationId)} className="text-sm text-blue-600 hover:underline">
                View resume
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}