import { Link } from 'react-router-dom'
import { formatDate, formatJobType, formatSalary } from '../utils/format'

export default function JobCard({ job }) {
  const skills = job.skillsRequired
    ? job.skillsRequired.split(',').map((s) => s.trim()).filter(Boolean)
    : []

  return (
    <div className="rounded-lg border bg-white p-4 shadow-sm hover:shadow">
      <Link to={`/jobs/${job.id}`} className="text-lg font-semibold text-blue-600 hover:underline">
        {job.title}
      </Link>
      <p className="text-sm text-gray-700">{job.companyName}</p>

      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-600">
        <span>📍 {job.location || 'Not specified'}</span>
        <span className="capitalize">💼 {formatJobType(job.jobType)}</span>
        <span>💰 {formatSalary(job.salaryMin, job.salaryMax)}</span>
      </div>

      <div className="mt-2 flex flex-wrap gap-2">
        {skills.map((skill) => (
          <span key={skill} className="rounded bg-blue-50 px-2 py-0.5 text-xs text-blue-700">
            {skill}
          </span>
        ))}
      </div>

      <p className="mt-2 text-xs text-gray-400">Posted: {formatDate(job.postedAt)}</p>
    </div>
  )
}