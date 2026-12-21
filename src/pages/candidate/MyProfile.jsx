import { useEffect, useState } from 'react'
import api, { getErrorMessage } from '../../api/axios'

const EMPTY = { phone: '', skills: '', experienceYears: '', education: '' }

export default function MyProfile() {
  const [loaded, setLoaded] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [resumeUploaded, setResumeUploaded] = useState(false)
  const [msg, setMsg] = useState({ type: '', text: '' })
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    let ignore = false

    api
      .get('/candidate/profile')
      .then(({ data }) => {
        if (ignore) return
        setForm({
          phone: data.phone ?? '',
          skills: data.skills ?? '',
          experienceYears: data.experienceYears ?? '',
          education: data.education ?? '',
        })
        setResumeUploaded(data.resumeUploaded)
        setLoaded(true)
      })
      .catch((err) => {
        if (ignore) return
        setMsg({ type: 'error', text: getErrorMessage(err) })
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
      await api.put('/candidate/profile', {
        ...form,
        experienceYears: form.experienceYears === '' ? null : Number(form.experienceYears),
      })
      setMsg({ type: 'success', text: 'Profile save ho gayi ✅' })
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) })
    } finally {
      setSaving(false)
    }
  }

  const handleUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    const data = new FormData()
    data.append('file', file)

    setUploading(true)
    setMsg({ type: '', text: '' })
    try {
      const res = await api.post('/candidate/profile/resume', data)
      setResumeUploaded(res.data.resumeUploaded)
      setMsg({ type: 'success', text: 'Resume upload ho gaya ✅' })
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) })
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  if (!loaded) return <p className="text-gray-500">Loading...</p>

  return (
    <div className="max-w-xl space-y-6">
      {msg.text && (
        <p className={`rounded p-2 ${msg.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {msg.text}
        </p>
      )}

      <form onSubmit={handleSave} className="space-y-3 rounded-lg border bg-white p-4 shadow-sm">
        <h2 className="text-lg font-semibold">Profile details</h2>
        <input
          name="phone" placeholder="Phone" value={form.phone} onChange={handleChange}
          className="w-full rounded border p-2"
        />
        <input
          name="skills" placeholder="Skills (comma se alag: Java, Spring Boot, MySQL)"
          value={form.skills} onChange={handleChange} className="w-full rounded border p-2"
        />
        <input
          name="experienceYears" type="number" min="0" placeholder="Experience (years)"
          value={form.experienceYears} onChange={handleChange} className="w-full rounded border p-2"
        />
        <input
          name="education" placeholder="Education (jaise B.E. CSE, 2024)"
          value={form.education} onChange={handleChange} className="w-full rounded border p-2"
        />
        <button
          type="submit" disabled={saving}
          className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save profile'}
        </button>
      </form>

      <div className="rounded-lg border bg-white p-4 shadow-sm">
        <h2 className="mb-2 text-lg font-semibold">Resume (PDF)</h2>
        <p className="mb-2 text-sm">
          {resumeUploaded ? '✅ Resume uploaded hai. Naya upload karoge to purana replace ho jayega.' : '❌ Abhi resume upload nahi hua.'}
        </p>
        <input type="file" accept=".pdf,application/pdf" onChange={handleUpload} disabled={uploading} />
        {uploading && <p className="mt-2 text-sm text-gray-500">Uploading...</p>}
      </div>
    </div>
  )
}