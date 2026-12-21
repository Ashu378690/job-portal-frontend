import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="bg-blue-600 text-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between p-4">
        <Link to="/" className="text-xl font-bold">Job Portal</Link>

        <div className="flex items-center gap-4">
          <Link to="/" className="hover:underline">Jobs</Link>
          {user ? (
            <>
              <Link to="/dashboard" className="hover:underline">Dashboard</Link>
              <span className="text-sm opacity-90">{user.name} ({user.role})</span>
              <button onClick={handleLogout} className="rounded bg-white px-3 py-1 text-blue-600">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:underline">Login</Link>
              <Link to="/register" className="rounded bg-white px-3 py-1 text-blue-600">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}