import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { getErrorMessage } from '../../api/axios'
import { formatDate } from '../../utils/format'

const STATUS_STYLES = {
  APPLIED: 'bg-blue-100 text-blue-700',
  SHORTLISTED: 'bg-yellow-100 text-yellow-800',
  REJECTED: 'bg-red-100 text-red-700',
  HIRED: 'bg-green-100 text-green-700',
}

export default function MyApplications() {
  const [state, setState] = useState({ loaded: false, items: [], error: '' })

  useEffect(() => {
    let ignore = false

    api
      .get('/candidate/applications')
      .then(({ data }) => {
        if (!ignore) setState({ loaded: true, items: data, error: '' })
      })
      .catch((err) => {
        if (!ignore) setState({ loaded: true, items: [], error: getErrorMessage(err) })
      })

    return () => {
      ignore = true
    }
  }, [])

  if (!state.loaded) return <p className="text-gray-500">Loading...</p>
  if (state.error) return <p className="rounded bg-red-100 p-3 text-red-700">{state.error}</p>

  if (state.items.length === 0) {
    return (
      <p className="rounded bg-yellow-50 p-3 text-yellow-800">
        Aapne abhi kisi job par apply nahi kiya. <Link to="/" className="underline">Jobs dekho</Link>
      </p>
    )
  }

  return (
    <div className="space-y-3">
      {state.items.map((app) => (
        <div key={app.id} className="rounded-lg border bg-white p-4 shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div>
              <Link to={`/jobs/${app.jobId}`} className="text-lg font-semibold text-blue-600 hover:underline">
                {app.jobTitle}
              </Link>
              <p className="text-sm text-gray-700">{app.companyName}</p>
            </div>
            <span className={`rounded px-2 py-1 text-xs font-medium ${STATUS_STYLES[app.status] || ''}`}>
              {app.status}
            </span>
          </div>
          {app.coverNote && <p className="mt-2 text-sm text-gray-600">“{app.coverNote}”</p>}
          <p className="mt-2 text-xs text-gray-400">Applied on {formatDate(app.appliedAt)}</p>
        </div>
      ))}
    </div>
  )
}