import { useEffect, useState } from 'react'
import api, { getErrorMessage } from '../api/axios'
import JobCard from '../components/JobCard'

const EMPTY_FILTERS = {
  keyword: '',
  location: '',
  jobType: '',
  minSalary: '',
  sort: 'postedAt|desc',
}

export default function Home() {
  const [filters, setFilters] = useState(EMPTY_FILTERS) // form mein jo likha hai
  const [applied, setApplied] = useState(EMPTY_FILTERS) // jo Search dabane par lagu hua
  const [page, setPage] = useState(0)
  const [result, setResult] = useState({
    key: '',
    jobs: [],
    totalPages: 0,
    totalElements: 0,
    error: '',
  })

  // Backend ko bhejne wali query string banao
  const [sortBy, direction] = applied.sort.split('|')
  const params = new URLSearchParams()
  const values = {
    keyword: applied.keyword,
    location: applied.location,
    jobType: applied.jobType,
    minSalary: applied.minSalary,
    sortBy,
    direction,
    page,
    size: 6,
  }
  Object.entries(values).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined) params.set(key, value)
  })
  const query = params.toString()

  useEffect(() => {
    let ignore = false

    api
      .get(`/jobs?${query}`)
      .then(({ data }) => {
        if (ignore) return
        setResult({
          key: query,
          jobs: data.content,
          totalPages: data.totalPages,
          totalElements: data.totalElements,
          error: '',
        })
      })
      .catch((err) => {
        if (ignore) return
        setResult({ key: query, jobs: [], totalPages: 0, totalElements: 0, error: getErrorMessage(err) })
      })

    return () => {
      ignore = true
    }
  }, [query])

  const loading = result.key !== query

  const handleChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value })

  const handleSearch = (e) => {
    e.preventDefault()
    setApplied(filters)
    setPage(0)
  }

  const handleReset = () => {
    setFilters(EMPTY_FILTERS)
    setApplied(EMPTY_FILTERS)
    setPage(0)
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Find your next job</h1>

      <form onSubmit={handleSearch} className="mb-6 grid gap-3 rounded-lg border bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-3">
        <input
          name="keyword" placeholder="Title ya skill (jaise Java)"
          value={filters.keyword} onChange={handleChange}
          className="rounded border p-2"
        />
        <input
          name="location" placeholder="City (jaise Pune)"
          value={filters.location} onChange={handleChange}
          className="rounded border p-2"
        />
        <select name="jobType" value={filters.jobType} onChange={handleChange} className="rounded border p-2">
          <option value="">All job types</option>
          <option value="FULL_TIME">Full time</option>
          <option value="PART_TIME">Part time</option>
          <option value="INTERNSHIP">Internship</option>
          <option value="CONTRACT">Contract</option>
        </select>
        <input
          name="minSalary" type="number" min="0" placeholder="Min salary (₹ per year)"
          value={filters.minSalary} onChange={handleChange}
          className="rounded border p-2"
        />
        <select name="sort" value={filters.sort} onChange={handleChange} className="rounded border p-2">
          <option value="postedAt|desc">Newest first</option>
          <option value="salaryMax|desc">Salary: high to low</option>
          <option value="salaryMax|asc">Salary: low to high</option>
          <option value="title|asc">Title: A to Z</option>
        </select>
        <div className="flex gap-2">
          <button type="submit" className="flex-1 rounded bg-blue-600 p-2 text-white">Search</button>
          <button type="button" onClick={handleReset} className="rounded border p-2">Reset</button>
        </div>
      </form>

      {result.error && <p className="rounded bg-red-100 p-3 text-red-700">{result.error}</p>}

      {loading ? (
        <p className="text-gray-500">Loading jobs...</p>
      ) : (
        <>
          <p className="mb-3 text-sm text-gray-600">{result.totalElements} job(s) found</p>

          {result.jobs.length === 0 && !result.error && (
            <p className="rounded bg-yellow-50 p-3 text-yellow-800">Koi job nahi mili. Filter badal ke dekho.</p>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            {result.jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>

          {result.totalPages > 1 && (
            <div className="mt-6 flex items-center justify-center gap-4">
              <button
                onClick={() => setPage(page - 1)} disabled={page === 0}
                className="rounded border px-3 py-1 disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-sm">Page {page + 1} of {result.totalPages}</span>
              <button
                onClick={() => setPage(page + 1)} disabled={page + 1 >= result.totalPages}
                className="rounded border px-3 py-1 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}