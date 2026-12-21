import { useAuth } from '../context/AuthContext'
import CandidateDashboard from './candidate/CandidateDashboard'
import RecruiterDashboard from './recruiter/RecruiterDashboard'

export default function Dashboard() {
  const { user } = useAuth()

  if (user.role === 'CANDIDATE') return <CandidateDashboard />
  if (user.role === 'RECRUITER') return <RecruiterDashboard />

  return (
    <div>
      <h1 className="text-2xl font-bold">Welcome, {user.name}!</h1>
      <p className="mt-2 text-gray-600">Aapka role: {user.role}</p>
    </div>
  )
}