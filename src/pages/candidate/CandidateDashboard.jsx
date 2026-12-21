import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import MyApplications from './MyApplications'
import MyProfile from './MyProfile'

export default function CandidateDashboard() {
  const { user } = useAuth()
  const [tab, setTab] = useState('applications')

  const tabClass = (name) =>
    `px-4 py-2 border-b-2 ${tab === name ? 'border-blue-600 font-semibold text-blue-600' : 'border-transparent text-gray-600'}`

  return (
    <div>
      <h1 className="text-2xl font-bold">Welcome, {user.name}!</h1>

      <div className="mt-4 flex gap-2 border-b">
        <button className={tabClass('applications')} onClick={() => setTab('applications')}>
          My Applications
        </button>
        <button className={tabClass('profile')} onClick={() => setTab('profile')}>
          My Profile
        </button>
      </div>

      <div className="mt-4">
        {tab === 'applications' ? <MyApplications /> : <MyProfile />}
      </div>
    </div>
  )
}