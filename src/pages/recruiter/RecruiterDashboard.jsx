import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import MyCompany from './MyCompany'
import MyJobs from './MyJobs'

export default function RecruiterDashboard() {
  const { user } = useAuth()
  const [tab, setTab] = useState('jobs')

  const tabClass = (name) =>
    `px-4 py-2 border-b-2 ${tab === name ? 'border-blue-600 font-semibold text-blue-600' : 'border-transparent text-gray-600'}`

  return (
    <div>
      <h1 className="text-2xl font-bold">Welcome, {user.name}!</h1>

      <div className="mt-4 flex gap-2 border-b">
        <button className={tabClass('jobs')} onClick={() => setTab('jobs')}>My Jobs</button>
        <button className={tabClass('company')} onClick={() => setTab('company')}>My Company</button>
      </div>

      <div className="mt-4">{tab === 'jobs' ? <MyJobs /> : <MyCompany />}</div>
    </div>
  )
}