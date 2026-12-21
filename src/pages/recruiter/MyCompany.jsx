import { useEffect, useState } from 'react'
import api, { getErrorMessage } from '../../api/axios'

const EMPTY = { name: '', location: '', website: '', description: '' }

export default function MyCompany() {
  const [loaded, setLoaded] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [exists, setExists] = useState(false)
  const [msg, setMsg] = useState({ type: '', text: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let ignore = false

    api
      .get('/recruiter/company')
      .then(({ data }) => {
        if (ignore) return
        setForm({
          name: data.name ?? '',
          location: data.location ?? '',
          website: data.website ?? '',
          description: data.description ?? '',
        })
        setExists(true)
        setLoaded(true)
      })
      .catch((err) => {
        if (ignore) return
        // 400 = company abhi bani nahi, khali form dikhao
        if (err.response?.status !== 400) {
          setMsg({ type: 'error', text: getErrorMessage(err) })
        }
        setLoaded(true)
      })

    return () => {
      ignore = true
    }
  }, [])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMsg({ type: '', text: '' })
    try {
      await api.post('/recruiter/company', form)
      setExists(true)
      setMsg({ type: 'success', text: 'Company save ho gayi ✅' })
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) })
    } finally {
      setSaving(false)
    }
  }

  if (!loaded) return <p className="text-gray-500">Loading...</p>

  return (
    <form onSubmit={handleSave} className="max-w-xl space-y-3 rounded-lg border bg-white p-4 shadow-sm">
      <h2 className="text-lg font-semibold">{exists ? 'Edit company' : 'Create your company'}</h2>

      {msg.text && (
        <p className={`rounded p-2 ${msg.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {msg.text}
        </p>
      )}

      <input name="name" placeholder="Company name" required value={form.name} onChange={handleChange} className="w-full rounded border p-2" />
      <input name="location" placeholder="Location" value={form.location} onChange={handleChange} className="w-full rounded border p-2" />
      <input name="website" placeholder="Website" value={form.website} onChange={handleChange} className="w-full rounded border p-2" />
      <textarea name="description" placeholder="Description" rows="3" value={form.description} onChange={handleChange} className="w-full rounded border p-2" />
      <button type="submit" disabled={saving} className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50">
        {saving ? 'Saving...' : 'Save company'}
      </button>
    </form>
  )
}