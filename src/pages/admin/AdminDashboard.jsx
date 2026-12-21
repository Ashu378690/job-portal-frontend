import { useEffect, useState } from 'react'
import api, { getErrorMessage } from '../../api/axios'
import { useAuth } from '../../context/AuthContext'
import { formatJobType } from '../../utils/format'

function UsersTab() {
  const { user: me } = useAuth()
  const [state, setState] = useState({ loaded: false, users: [], error: '' })
  const [refresh, setRefresh] = useState(0)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    let ignore = false
    api
      .get('/admin/users')
      .then(({ data }) => {
        if (!ignore) setState({ loaded: true, users: data, error: '' })
      })
      .catch((err) => {
        if (!ignore) setState({ loaded: true, users: [], error: getErrorMessage(err) })
      })
    return () => {
      ignore = true
    }
  }, [refresh])

  const handleDelete = async (u) => {
    if (!window.confirm(`User "${u.name}" delete karna hai?`)) return
    setMsg('')
    try {
      await api.delete(`/admin/users/${u.id}`)
      setRefresh((r) => r + 1)
    } catch (err) {
      setMsg(getErrorMessage(err))
    }
  }

  if (!state.loaded) return <p className="text-gray-500">Loading...</p>
  if (state.error) return <p className="rounded bg-red-100 p-3 text-red-700">{state.error}</p>

  return (
    <div>
      {msg && <p className="mb-3 rounded bg-red-100 p-2 text-red-700">{msg}</p>}
      <div className="overflow-x-auto rounded-lg border bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2">ID</th>
              <th className="p-2">Name</th>
              <th className="p-2">Email</th>
              <th className="p-2">Role</th>
              <th className="p-2"></th>
            </tr>
          </thead>
          <tbody>
            {state.users.map((u) => (
              <tr key={u.id} className="border-t">
                <td className="p-2">{u.id}</td>
                <td className="p-2">{u.name}</td>
                <td className="p-2">{u.email}</td>
                <td className="p-2">{u.role}</td>
                <td className="p-2">
                  {u.role !== 'ADMIN' && u.email !== me.email && (
                    <button onClick={() => handleDelete(u)} className="text-red-600 hover:underline">Delete</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function JobsTab() {
  const [state, setState] = useState({ loaded: false, jobs: [], error: '' })
  const [refresh, setRefresh] = useState(0)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    let ignore = false
    api
      .get('/jobs?size=50&sortBy=postedAt&direction=desc')
      .then(({ data }) => {
        if (!ignore) setState({ loaded: true, jobs: data.content, error: '' })
      })
      .catch((err) => {
        if (!ignore) setState({ loaded: true, jobs: [], error: getErrorMessage(err) })
      })
    return () => {
      ignore = true
    }
  }, [refresh])

  const handleDelete = async (job) => {
    if (!window.confirm(`Job "${job.title}" delete karni hai?`)) return
    setMsg('')
    try {
      await api.delete(`/admin/jobs/${job.id}`)
      setRefresh((r) => r + 1)
    } catch (err) {
      setMsg(getErrorMessage(err))
    }
  }

  if (!state.loaded) return <p className="text-gray-500">Loading...</p>
  if (state.error) return <p className="rounded bg-red-100 p-3 text-red-700">{state.error}</p>

  return (
    <div>
      {msg && <p className="mb-3 rounded bg-red-100 p-2 text-red-700">{msg}</p>}
      <div className="overflow-x-auto rounded-lg border bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2">ID</th>
              <th className="p-2">Title</th>
              <th className="p-2">Company</th>
              <th className="p-2">Location</th>
              <th className="p-2">Type</th>
              <th className="p-2"></th>
            </tr>
          </thead>
          <tbody>
            {state.jobs.map((job) => (
              <tr key={job.id} className="border-t">
                <td className="p-2">{job.id}</td>
                <td className="p-2">{job.title}</td>
                <td className="p-2">{job.companyName}</td>
                <td className="p-2">{job.location}</td>
                <td className="p-2 capitalize">{formatJobType(job.jobType)}</td>
                <td className="p-2">
                  <button onClick={() => handleDelete(job)} className="text-red-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const { user } = useAuth()
  const [tab, setTab] = useState('users')

  const tabClass = (name) =>
    `px-4 py-2 border-b-2 ${tab === name ? 'border-blue-600 font-semibold text-blue-600' : 'border-transparent text-gray-600'}`

  return (
    <div>
      <h1 className="text-2xl font-bold">Admin panel ({user.name})</h1>

      <div className="mt-4 flex gap-2 border-b">
        <button className={tabClass('users')} onClick={() => setTab('users')}>Users</button>
        <button className={tabClass('jobs')} onClick={() => setTab('jobs')}>Jobs</button>
      </div>

      <div className="mt-4">{tab === 'users' ? <UsersTab /> : <JobsTab />}</div>
    </div>
  )
}