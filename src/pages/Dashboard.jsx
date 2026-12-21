import { useAuth } from '../context/AuthContext'
import AdminDashboard from './admin/AdminDashboard'
import CandidateDashboard from './candidate/CandidateDashboard'
import RecruiterDashboard from './recruiter/RecruiterDashboard'

export default function Dashboard() {
  const { user } = useAuth()

  if (user.role === 'CANDIDATE') return <CandidateDashboard />
  if (user.role === 'RECRUITER') return <RecruiterDashboard />
  return <AdminDashboard />
}